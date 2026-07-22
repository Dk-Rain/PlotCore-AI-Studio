"""
PABU Fine-Tuning Trainer
=========================
Fine-tunes a base LLM on PlotCore-specific creative director data
using LoRA (Low-Rank Adaptation) so it fits on a single GPU.

Requirements:
    pip install transformers peft datasets accelerate bitsandbytes torch

Usage:
    # Build dataset only
    python trainer.py --build-only

    # Full fine-tune run
    python trainer.py --epochs 3 --lr 2e-4

    # Resume from checkpoint
    python trainer.py --resume training/output/pabu-adapter
"""

import argparse
import json
import sys
from pathlib import Path

# Add parent to path
sys.path.insert(0, str(Path(__file__).parent.parent))
import config

OUTPUT_DIR = Path(config.TRAINING_OUTPUT_DIR)
DATA_DIR   = Path(__file__).parent / "data"


def build_dataset() -> list[dict]:
    """
    Load all JSONL files from training/data/ and convert them
    to the instruction-tuning format expected by the trainer.

    Expected input format (one JSON object per line):
        {"instruction": "...", "input": "...", "output": "..."}

    Returns a list of formatted chat samples.
    """
    samples: list[dict] = []
    jsonl_files = list(DATA_DIR.glob("*.jsonl"))

    if not jsonl_files:
        print(
            f"[Warning] No .jsonl files found in {DATA_DIR}.\n"
            "Add training samples as JSONL files (see README for format)."
        )
        return samples

    for path in jsonl_files:
        with open(path, encoding="utf-8") as f:
            for line_no, line in enumerate(f, 1):
                line = line.strip()
                if not line:
                    continue
                try:
                    obj = json.loads(line)
                    instruction = obj.get("instruction", "")
                    inp         = obj.get("input", "")
                    output      = obj.get("output", "")
                    if not (instruction and output):
                        continue
                    # Format as chat turns
                    user_text = f"{instruction}\n{inp}".strip()
                    samples.append({
                        "messages": [
                            {"role": "user",      "content": user_text},
                            {"role": "assistant", "content": output},
                        ]
                    })
                except json.JSONDecodeError as e:
                    print(f"[Skip] {path.name}:{line_no} — {e}")

    print(f"[Dataset] Loaded {len(samples)} samples from {len(jsonl_files)} file(s).")
    return samples


def run_training(epochs: int, lr: float, resume: str | None = None) -> None:
    """
    LoRA fine-tuning using HuggingFace transformers + peft.
    Saves the adapter to OUTPUT_DIR.
    """
    try:
        from transformers import (  # type: ignore
            AutoTokenizer, AutoModelForCausalLM,
            TrainingArguments, Trainer, DataCollatorForLanguageModeling,
        )
        from peft import LoraConfig, get_peft_model, TaskType  # type: ignore
        from datasets import Dataset  # type: ignore
        import torch  # type: ignore
    except ImportError as e:
        print(f"[Error] Missing dependency: {e}")
        print("Install with: pip install transformers peft datasets accelerate bitsandbytes torch")
        sys.exit(1)

    samples = build_dataset()
    if not samples:
        print("[Abort] No training data found. Add .jsonl files to training/data/")
        sys.exit(1)

    print(f"[Training] Base model : {config.TRAINING_BASE_MODEL}")
    print(f"[Training] Epochs     : {epochs}")
    print(f"[Training] LR         : {lr}")
    print(f"[Training] Output     : {OUTPUT_DIR}")

    tokenizer = AutoTokenizer.from_pretrained(
        config.TRAINING_BASE_MODEL,
        token=config.HF_TOKEN or None,
    )
    tokenizer.pad_token = tokenizer.eos_token

    def format_sample(sample: dict) -> str:
        turns = sample["messages"]
        return "".join(
            f"<|{m['role']}|>\n{m['content']}\n" for m in turns
        ) + "<|end|>"

    texts = [format_sample(s) for s in samples]
    encodings = tokenizer(texts, truncation=True, max_length=1024, padding="max_length")
    hf_dataset = Dataset.from_dict({
        "input_ids":      encodings["input_ids"],
        "attention_mask": encodings["attention_mask"],
        "labels":         encodings["input_ids"],
    })

    model = AutoModelForCausalLM.from_pretrained(
        config.TRAINING_BASE_MODEL,
        token=config.HF_TOKEN or None,
        torch_dtype=torch.float16,
        device_map="auto",
    )

    lora_cfg = LoraConfig(
        task_type=TaskType.CAUSAL_LM,
        r=16,
        lora_alpha=32,
        lora_dropout=0.05,
        bias="none",
        target_modules=["q_proj", "v_proj"],
    )
    model = get_peft_model(model, lora_cfg)
    model.print_trainable_parameters()

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    training_args = TrainingArguments(
        output_dir=str(OUTPUT_DIR),
        num_train_epochs=epochs,
        per_device_train_batch_size=config.TRAINING_BATCH_SIZE,
        learning_rate=lr,
        logging_steps=10,
        save_steps=100,
        fp16=True,
        report_to="none",
        resume_from_checkpoint=resume,
    )

    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=hf_dataset,
        data_collator=DataCollatorForLanguageModeling(tokenizer, mlm=False),
    )
    trainer.train(resume_from_checkpoint=resume)
    model.save_pretrained(str(OUTPUT_DIR))
    tokenizer.save_pretrained(str(OUTPUT_DIR))
    print(f"\n[Done] PABU adapter saved to {OUTPUT_DIR}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="PABU Fine-tuning Trainer")
    parser.add_argument("--build-only", action="store_true", help="Only build and inspect the dataset")
    parser.add_argument("--epochs",     type=int,   default=config.TRAINING_EPOCHS)
    parser.add_argument("--lr",         type=float, default=config.TRAINING_LR)
    parser.add_argument("--resume",     type=str,   default=None, help="Path to checkpoint to resume from")
    args = parser.parse_args()

    if args.build_only:
        data = build_dataset()
        print(f"\nSample 0:\n{json.dumps(data[0], indent=2)}" if data else "No data.")
    else:
        run_training(epochs=args.epochs, lr=args.lr, resume=args.resume)

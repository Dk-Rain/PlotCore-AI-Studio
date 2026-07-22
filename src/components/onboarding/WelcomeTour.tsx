"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Bot, Check, Clapperboard, FileText, Film, Globe2, Mic, Sparkles, Users } from "lucide-react";

const ONBOARDING_KEY = "pc_onboarding_pending";

const steps = [
  {
    icon: Sparkles,
    eyebrow: "WELCOME TO PLOTCORE STUDIO",
    title: "Your story has a studio now.",
    body: "This short guide shows you the core tools, what each one does, and the natural order to use them. You can skip it at any time.",
    features: ["One creative workspace", "Built-in Pabu AI Director", "Start with an idea or a script"],
  },
  {
    icon: Clapperboard,
    eyebrow: "1. START A PROJECT",
    title: "Give every story a home.",
    body: "Create New Project is where you set up the title, format, audience, and creative direction for the story you want to make.",
    features: ["Create New Project — start from a brief", "Projects — organise and revisit your work", "Dashboard — see your creative workflow at a glance"],
  },
  {
    icon: Users,
    eyebrow: "2. BUILD YOUR WORLD",
    title: "Create the people, voices, and places.",
    body: "Use these tools to develop the core building blocks of your story before you write or produce scenes.",
    features: ["Characters — design your cast and their backstories", "Voices — choose or create character voices", "Worlds — shape locations, mood, and atmosphere"],
    companionIcons: [Users, Mic, Globe2],
  },
  {
    icon: FileText,
    eyebrow: "3. TELL THE STORY",
    title: "Turn an idea into a screenplay.",
    body: "Use Story Ideas for a creative starting point, then move into Script and Scenes to shape every moment of the story.",
    features: ["Story Ideas — generate concepts when you need a spark", "Script — write, import, and refine your screenplay", "Scenes — plan shots, dialogue, and action"],
    companionIcons: [Sparkles, FileText, Film],
  },
  {
    icon: Bot,
    eyebrow: "PABU IS BUILT IN",
    title: "Your creative AI Director is always nearby.",
    body: "Ask Pabu for ideas, story feedback, or help with any tool. Pabu Live adds a voice conversation with live captions—without sharing your screen.",
    features: ["Pabu chat — ask for creative guidance", "Pabu Live — talk naturally with live captions", "AI Review — catch pacing and continuity issues"],
  },
  {
    icon: Check,
    eyebrow: "YOU'RE READY",
    title: "Start with one small scene.",
    body: "You do not need to master every tool before you begin. Create a project, make your first character or world, and let the workflow guide you from there.",
    features: ["You can reopen this guide from the help area later", "Every step is designed to work together", "Pabu is here whenever you get stuck"],
  },
];

export function WelcomeTour() {
  const router = useRouter();
  const [open, setOpen] = useState(() => typeof window !== "undefined" && window.localStorage.getItem(ONBOARDING_KEY) === "true");
  const [step, setStep] = useState(0);

  const finish = (startProject = false) => {
    window.localStorage.removeItem(ONBOARDING_KEY);
    setOpen(false);
    if (startProject) router.push("/projects/new");
  };

  if (!open) return null;

  const current = steps[step];
  const Icon = current.icon;

  return (
    <div className="welcome-tour" role="dialog" aria-modal="true" aria-labelledby="welcome-tour-title">
      <div className="welcome-tour__backdrop" />
      <section className="welcome-tour__card">
        <button type="button" className="welcome-tour__skip" onClick={() => finish()}>
          Skip introduction
        </button>
        <div className="welcome-tour__progress" aria-label={`Step ${step + 1} of ${steps.length}`}>
          {steps.map((item, index) => <span key={item.title} className={index <= step ? "welcome-tour__progress-dot--active" : ""} />)}
        </div>
        <div className="welcome-tour__icon"><Icon size={31} /></div>
        <p className="welcome-tour__eyebrow">{current.eyebrow}</p>
        <h1 id="welcome-tour-title">{current.title}</h1>
        <p className="welcome-tour__body">{current.body}</p>
        <ul className="welcome-tour__features">
          {current.features.map((feature, index) => {
            const FeatureIcon = current.companionIcons?.[index];
            return <li key={feature}>{FeatureIcon ? <FeatureIcon size={15} /> : <Check size={15} />}<span>{feature}</span></li>;
          })}
        </ul>
        <div className="welcome-tour__actions">
          {step > 0 && <button type="button" className="welcome-tour__back" onClick={() => setStep(step - 1)}>Back</button>}
          {step < steps.length - 1 ? (
            <button type="button" className="welcome-tour__next" onClick={() => setStep(step + 1)}>Next <ArrowRight size={16} /></button>
          ) : (
            <button type="button" className="welcome-tour__next" onClick={() => finish(true)}>Create my first project <ArrowRight size={16} /></button>
          )}
        </div>
      </section>
      <style>{`
        .welcome-tour { position: fixed; inset: 0; z-index: 3000; display: grid; place-items: center; padding: 20px; }
        .welcome-tour__backdrop { position: absolute; inset: 0; background: rgba(13, 6, 34, 0.76); backdrop-filter: blur(9px); }
        .welcome-tour__card { position: relative; inline-size: min(100%, 580px); overflow: hidden; padding: 40px; border: 1px solid rgba(196, 181, 253, 0.42); border-radius: 28px; background: radial-gradient(circle at 100% 0%, rgba(168, 85, 247, 0.26), transparent 42%), var(--surface); box-shadow: 0 30px 90px rgba(0,0,0,0.42); }
        .welcome-tour__skip { position: absolute; inset: 18px 18px auto auto; border: 0; background: transparent; color: var(--muted); font: inherit; font-size: 12px; cursor: pointer; }
        .welcome-tour__skip:hover { color: var(--text); text-decoration: underline; }
        .welcome-tour__progress { display: flex; gap: 6px; margin-block-end: 30px; }
        .welcome-tour__progress span { display: block; block-size: 4px; flex: 1; border-radius: 99px; background: var(--border); transition: background 0.2s, transform 0.2s; }
        .welcome-tour__progress .welcome-tour__progress-dot--active { background: linear-gradient(90deg, #8b5cf6, #ec4899); }
        .welcome-tour__icon { display: grid; place-items: center; inline-size: 64px; block-size: 64px; margin-block-end: 18px; border-radius: 20px; color: #fff; background: linear-gradient(135deg, #7c3aed, #ec4899); box-shadow: 0 12px 30px rgba(139,92,246,0.32); }
        .welcome-tour__eyebrow { margin: 0 0 9px; color: #a78bfa; font-size: 10px; font-weight: 850; letter-spacing: 0.13em; }
        .welcome-tour h1 { max-inline-size: 430px; margin: 0; color: var(--text); font-size: clamp(29px, 5vw, 42px); letter-spacing: -0.045em; line-height: 1.05; }
        .welcome-tour__body { margin: 16px 0 20px; color: var(--muted); font-size: 15px; line-height: 1.7; }
        .welcome-tour__features { display: grid; gap: 11px; margin: 0; padding: 0; list-style: none; }
        .welcome-tour__features li { display: flex; align-items: flex-start; gap: 9px; color: var(--text); font-size: 13px; line-height: 1.45; }
        .welcome-tour__features svg { flex: 0 0 auto; margin-block-start: 2px; color: #a78bfa; }
        .welcome-tour__actions { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-block-start: 30px; }
        .welcome-tour__back, .welcome-tour__next { display: inline-flex; align-items: center; gap: 7px; min-block-size: 42px; padding: 0 16px; border-radius: 11px; font: inherit; font-size: 13px; font-weight: 750; cursor: pointer; }
        .welcome-tour__back { margin-inline-end: auto; border: 1px solid var(--border); background: var(--surface); color: var(--muted); }
        .welcome-tour__next { border: 0; background: linear-gradient(135deg, #7c3aed, #db2777); color: #fff; box-shadow: 0 8px 22px rgba(124,58,237,0.3); }
        @media (max-width: 560px) { .welcome-tour__card { padding: 32px 23px 24px; border-radius: 22px; } .welcome-tour__skip { inset: 14px 14px auto auto; } .welcome-tour__progress { margin-block-end: 25px; } .welcome-tour h1 { font-size: 30px; } .welcome-tour__actions { margin-block-start: 24px; } }
      `}</style>
    </div>
  );
}

import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";

const mode = process.argv[2] === "start" ? "start" : "dev";
const root = process.cwd();
const aiEngineDir = resolve(root, "backend", "pabu-ai");
const venvPython = process.platform === "win32"
  ? resolve(aiEngineDir, ".venv", "Scripts", "python.exe")
  : resolve(aiEngineDir, ".venv", "bin", "python");
const pythonCommand = existsSync(venvPython) ? venvPython : (process.platform === "win32" ? "py" : "python3");
const pythonArgs = existsSync(venvPython)
  ? ["-m", "uvicorn", "api.server:app", "--port", "8000"]
  : (process.platform === "win32"
    ? ["-3.12", "-m", "uvicorn", "api.server:app", "--port", "8000"]
    : ["-m", "uvicorn", "api.server:app", "--port", "8000"]);

// Keep Pabu single-process when launched with Next.js. Uvicorn's reload mode
// spawns a second Python process, which conflicts with IDE auto-attach debuggers
// on Windows. Run Uvicorn directly from backend/pabu-ai when backend hot reload
// is needed.

const nextBin = resolve(root, "node_modules", "next", "dist", "bin", "next");
const children = [];

function stopChildren() {
  for (const child of children) child.kill();
}

console.log("Starting PlotCore Studio and the Pabu AI engine…");
const pabu = spawn(pythonCommand, pythonArgs, { cwd: aiEngineDir, stdio: "inherit" });
children.push(pabu);

pabu.on("error", () => {
  console.error("\nPabu could not start. Install Python 3.10+ and the AI dependencies with: cd backend/pabu-ai; python -m pip install -r requirements.txt");
  stopChildren();
  process.exitCode = 1;
});
pabu.on("exit", (code) => {
  if (code && code !== 0) {
    console.error("\nPabu stopped, so AI chat and Live captions are unavailable.");
  }
});

const next = spawn(process.execPath, [nextBin, mode], { cwd: root, stdio: "inherit" });
children.push(next);
next.on("exit", (code) => {
  stopChildren();
  process.exitCode = code ?? 0;
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    stopChildren();
    process.exit();
  });
}

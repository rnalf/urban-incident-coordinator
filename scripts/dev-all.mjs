import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

// `backend/.env` tidak ikut ter-commit. Buat otomatis dari .env.example
// supaya clone segar langsung bisa demo tanpa API key.
const backendEnv = path.join(root, "backend", ".env");
const backendEnvExample = path.join(root, "backend", ".env.example");
if (!fs.existsSync(backendEnv) && fs.existsSync(backendEnvExample)) {
  const content = fs
    .readFileSync(backendEnvExample, "utf8")
    .replace(/^GEMINI_API_KEY=.*$/m, "GEMINI_API_KEY=")
    .replace(/^DEMO_MODE=.*$/m, "DEMO_MODE=true");
  fs.writeFileSync(backendEnv, content);
  console.log("[setup] backend/.env dibuat otomatis (DEMO_MODE=true).\n");
}

const services = [
  { name: "frontend", cwd: root, color: "\x1b[36m" },
  { name: "backend", cwd: path.join(root, "backend"), color: "\x1b[35m" },
];

const children = [];

for (const service of services) {
  const child = spawn(npm, ["run", "dev"], {
    cwd: service.cwd,
    shell: process.platform === "win32",
    stdio: ["ignore", "pipe", "pipe"],
    // Grup proses agar Ctrl+C ikut menghentikan `next dev` / `node --watch`,
    // bukan hanya proses npm induknya.
    detached: process.platform !== "win32",
  });

  const prefix = `${service.color}[${service.name}]\x1b[0m `;
  const write = (stream, chunk) => {
    for (const line of chunk.toString().split("\n")) {
      if (line) stream.write(`${prefix}${line}\n`);
    }
  };
  child.stdout.on("data", (chunk) => write(process.stdout, chunk));
  child.stderr.on("data", (chunk) => write(process.stderr, chunk));
  child.on("exit", (code) => {
    console.log(`${prefix}exit dengan kode ${code}`);
  });

  children.push(child);
}

const shutdown = () => {
  for (const child of children) {
    if (process.platform !== "win32" && child.pid) {
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch {
        child.kill("SIGTERM");
      }
    } else {
      child.kill("SIGTERM");
    }
  }
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

console.log("Menjalankan frontend (http://localhost:3000) + backend (http://localhost:8000)");
console.log("Tekan Ctrl+C untuk menghentikan keduanya.\n");

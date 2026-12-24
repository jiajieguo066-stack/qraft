import { execSync, spawn, type ChildProcess } from "child_process";
import fs from "fs";
import path from "path";

export const TEST_PORT = 3456;
export const BASE = `http://127.0.0.1:${TEST_PORT}`;
const DB = path.join(process.cwd(), "data", "test-qraft.sqlite");

let child: ChildProcess | null = null;

export async function startServer() {
  if (fs.existsSync(DB)) fs.unlinkSync(DB);
  try {
    execSync(`fuser -k ${TEST_PORT}/tcp`, { stdio: "ignore" });
  } catch {
    // Port was already free, or fuser is unavailable.
  }
  try {
    execSync(`pkill -f "next start --port ${TEST_PORT}"`, { stdio: "ignore" });
  } catch {
    // No leftover test server.
  }
  execSync("npx next build", { cwd: process.cwd(), stdio: "inherit" });
  let logs = "";
  child = spawn("npx", ["next", "start", "--port", String(TEST_PORT)], {
    cwd: process.cwd(),
    env: { ...process.env, QRAFT_DB_PATH: DB, NEXT_PUBLIC_SITE_URL: BASE, CRON_SECRET: "test-cron-secret", DATABASE_URL: "" },
    stdio: "pipe",
  });
  child.stdout?.on("data", (chunk) => {
    logs += String(chunk);
  });
  child.stderr?.on("data", (chunk) => {
    logs += String(chunk);
  });
  const started = Date.now();
  while (Date.now() - started < 90000) {
    try {
      const res = await fetch(`${BASE}/api/auth/me`);
      if (res.ok) return;
    } catch {
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  throw new Error(`Server failed to start\n${logs.slice(-2000)}`);
}

export async function stopServer() {
  if (child) {
    child.kill("SIGTERM");
    child = null;
  }
}

export async function demoCookie() {
  const res = await fetch(`${BASE}/api/auth/demo`, { method: "POST" });
  const cookie = res.headers.get("set-cookie") || "";
  return cookie.split(";")[0];
}

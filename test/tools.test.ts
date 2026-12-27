import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import path from "node:path";

const port = 3213;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tsx = path.join(root, "node_modules", ".bin", "tsx");

async function waitForHealth() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/health`);
      if (response.ok) return;
    } catch {
      // starting
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error("mcp did not become healthy");
}

test("GET /tools lists warehouse read tools", async () => {
  const child = spawn(tsx, ["src/server.ts"], {
    cwd: root,
    stdio: "inherit",
    detached: true,
    env: { ...process.env, PORT: String(port), SERVICE_TOKEN: "ci-service-token" },
  });
  try {
    await waitForHealth();
    const response = await fetch(`http://127.0.0.1:${port}/tools`, {
      headers: { "x-service-token": "ci-service-token" },
    });
    const body = await response.json();
    assert.equal(response.ok, true);
    assert.deepEqual(
      body.tools.map((tool: { name: string }) => tool.name),
      ["list_stock", "list_catalog", "list_orders"],
    );
  } finally {
    if (child.pid) {
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch {
        child.kill("SIGTERM");
      }
    }
    await new Promise((resolve) => child.once("exit", resolve));
  }
});

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const roots = [".agents/plans", ".cursor/memory", "docs/plan"];

function statusOf(planDir) {
  const plan = join(planDir, "plan.md");
  if (!existsSync(plan)) return "unknown";
  const text = readFileSync(plan, "utf8");
  return text.match(/^status:\s*"?([^"\n]+)"?/m)?.[1]?.trim() ?? "unknown";
}

for (const root of roots) {
  if (!existsSync(root)) continue;
  for (const name of readdirSync(root).sort()) {
    const dir = join(root, name);
    if (!existsSync(join(dir, "plan.md"))) continue;
    console.log(`${name}\t${statusOf(dir)}\t${dir}`);
  }
}

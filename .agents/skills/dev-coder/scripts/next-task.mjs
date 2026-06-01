import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const slug = process.argv[2];
if (!slug) {
  console.error("usage: node scripts/next-task.mjs <slug>");
  process.exit(2);
}

const roots = [".agents/plans", ".cursor/memory", "docs/plan"];
const planRoot = roots.map((r) => join(r, slug)).find((d) => existsSync(join(d, "plan.md")));
if (!planRoot) {
  console.error(`plan not found: ${slug}`);
  process.exit(1);
}

const epics = readdirSync(planRoot)
  .filter((f) => /^epic-\d+\.md$/.test(f))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

const done = new Set();
const tasks = [];

for (const file of epics) {
  const text = readFileSync(join(planRoot, file), "utf8");
  const re = /^- \[([ x])\] \*\*(T\d+\.\d+)\*\*.*?\n\s*```yaml\n([\s\S]*?)\n\s*```/gm;
  let match;
  while ((match = re.exec(text))) {
    const [, checked, id, yaml] = match;
    if (checked === "x") done.add(id);
    const dep = yaml.match(/^depends_on:\s*(.+)$/m)?.[1]?.trim() ?? "nenhum";
    tasks.push({ file, id, checked, dependsOn: dep });
  }
}

const next = tasks.find((t) => {
  if (t.checked === "x") return false;
  if (["none", "nenhum"].includes(t.dependsOn)) return true;
  return done.has(t.dependsOn);
});

if (!next) {
  console.log(`${planRoot}\tNO_READY_TASK`);
} else {
  console.log(`${planRoot}\t${next.file}\t${next.id}`);
}

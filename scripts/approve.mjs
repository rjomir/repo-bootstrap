// Records and checks the user's sign-off on docs/bootstrap/decisions.md.
//   approve  — run only by /repo-bootstrap:approve, which the user types; the guard hook blocks Claude from running it
//   verify   — exit 0 when the decisions file is approved and unchanged since, 1 otherwise
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, relative } from "node:path";
import { approvalPath, decisionsPath, loadRun, readJson, sha256File } from "./lib.mjs";

function gitIdentity(repo) {
  const get = (key) => {
    try {
      return execFileSync("git", ["-C", repo, "config", key], { encoding: "utf8" }).trim();
    } catch {
      return "";
    }
  };
  const name = get("user.name");
  const email = get("user.email");
  return [name, email && `<${email}>`].filter(Boolean).join(" ") || "unknown";
}

function state(run) {
  const file = decisionsPath(run);
  if (!existsSync(file)) return { status: "missing", file };
  const sha256 = sha256File(file);
  const approval = readJson(approvalPath(run));
  if (!approval?.sha256) return { status: "unapproved", file, sha256 };
  if (approval.sha256 !== sha256) return { status: "changed", file, sha256, approval };
  return { status: "approved", file, sha256, approval };
}

const run = loadRun();
const cmd = process.argv[2];

if (!run?.repo) {
  console.log(cmd === "approve" ? "APPROVAL NOT RECORDED: no bootstrap run is active." : "NO RUN: no bootstrap run is active.");
  process.exit(cmd === "approve" ? 0 : 1);
}

const s = state(run);
const shown = relative(run.repo, s.file);

if (cmd === "approve") {
  if (s.status === "missing") {
    console.log(`APPROVAL NOT RECORDED: ${shown} does not exist yet.`);
  } else if (s.status === "approved") {
    console.log(`ALREADY APPROVED: ${shown} by ${s.approval.by} at ${s.approval.at}, unchanged since.`);
  } else {
    const approval = { file: shown, sha256: s.sha256, by: gitIdentity(run.repo), at: new Date().toISOString() };
    mkdirSync(dirname(approvalPath(run)), { recursive: true });
    writeFileSync(approvalPath(run), `${JSON.stringify(approval, null, 2)}\n`);
    console.log(`APPROVED: ${shown}`);
    console.log(`By: ${approval.by} at ${approval.at}`);
    console.log(`Fingerprint: ${s.sha256.slice(0, 12)} (editing the file after this voids the approval)`);
  }
  process.exit(0);
}

if (cmd === "verify") {
  const lines = {
    missing: `MISSING: ${shown} does not exist.`,
    unapproved: `NOT APPROVED: ${shown} is waiting for the user to run /repo-bootstrap:approve.`,
    changed: `CHANGED: ${shown} was edited after it was approved; the approval is void. Show the user the change and ask them to run /repo-bootstrap:approve again.`,
    approved: `APPROVED: ${shown} by ${s.approval?.by} at ${s.approval?.at}.`,
  };
  console.log(lines[s.status]);
  process.exit(s.status === "approved" ? 0 : 1);
}

console.log("usage: approve.mjs approve | verify");
process.exit(1);

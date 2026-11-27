# Demo porting register

Development: `codex/linux-easy`. Demo: `codex/windows-demo`. Initial application baseline: `43597c23b747fa2ba09fd83f5cf2b5b58fba347e`.

Every later development advance starts with the exact status **To be ported**, including fixes, dependencies, schema, content and documentation. Updating the demo requires an explicit user request. An entry becomes **Ported** only after a demo commit and verification evidence exist; **Excluded** requires an explicit user decision.

Add an entry below and a `Demo-Change: <entry-id>` trailer to each development commit it covers. Alternatively record full source commit hashes in `sourceCommits`. Multiple commits may share an entry when they form one coherent change. Ledger/status-only follow-up commits may use `Demo-Tracking-Only: true`; the audit rejects that exemption if any other file changed. This avoids needing to put a commit's own hash inside itself.

Run `node scripts/check-demo-porting.mjs` before declaring development work complete. It reads the development branch history and never writes to the demo branch. Tests: `node --test scripts/check-demo-porting.test.mjs`.

On an update request, identify selected entries and dependencies, port them to the demo branch, refresh the SQL/media baseline when needed, build and verify the executable/reset behavior, then record the resulting demo commit and actual checks. Failed or unrequested changes remain **To be ported**. No automatic merge, rebuild, publish or executable auto-update.

```json
{
  "baseline": "43597c23b747fa2ba09fd83f5cf2b5b58fba347e",
  "developmentBranch": "codex/linux-easy",
  "demoBranch": "codex/windows-demo",
  "entries": [
    {
      "id": "DEV-DEMO-POLICY",
      "date": "2026-11-27",
      "summary": "Demo design, project tracking policy and porting audit",
      "areas": [
        "AGENTS.md",
        "PROJECT_STATUS.md",
        "docs/demo/",
        "scripts/check-demo-porting*",
        "docs/superpowers/specs/2026-11-27-portable-windows-demo-design.md"
      ],
      "sourceCommits": [
        "8aca13bf2e13ec0de7627355c79eb42bf003c01c",
        "f0ff9abade4bb85286bf52126340bae381bb03f9"
      ],
      "dependencies": [],
      "schemaMediaImpact": "none",
      "status": "Ported",
      "authorizedRequest": "2026-11-27: Ok, implementa la demo",
      "demoCommit": "bcd4c38b0d0d2825729b95ecbdbb9ad19c81cad4",
      "verification": "Windows 11 non elevated: native runtime, real Chrome flows, duplicate/normal stop/immediate stop, reset of six table digests and35 media hashes, crash/reset passed; Node audit5/5. Details on demo branch: docs/demo/2026-11-27-validation.md",
      "demoArtifact": "release/demo/2026-11-27-final/MuseoDemo.exe"
    }
  ]
}
```

# Reverse Engineer Anything with REA

## Decide whether REA is the right lane

- Reach for REA when a claim depends on a shipped binary, package, or running app, when Dave asks how a feature in someone else's app works, or when he sends a binary, APK, Electron app, or website and wants it understood or rebuilt.

- Skip REA for ordinary analysis of a complete source repository. Use normal repository tools there.

- Skip REA for fashion, news, memory, or token work. Those lanes already own their jobs.

- Never use REA to circumvent DRM, license checks, anti-cheat, authentication, or bot protection, to copy proprietary code or assets, or to build cheats. Analyze only software Dave owns or is authorized to examine, and say so in the report when authorization is unclear.

## Connect only when needed

- Installing this skill supplies instructions only. It does not register the REA MCP server, install analysis engines, or add tools to a running agent.

- If REA tools are available and their registration is not known to be stale, proceed directly to the target. Do not run diagnostics or setup before every investigation.

- If tools are absent, a call is blocked, or a required provider is unavailable, diagnose the observed blocker first, continue useful supported work, and resume the original task after repair.

- Setup is `npx rea-agents setup` from a trusted folder outside the target project. It previews every change, backs up existing configuration, asks approval before writing files or installing Hopper, and requires restarting the agent afterward.

- Setup never installs or upgrades Node.js, npm, Homebrew, Java, Ghidra, IDA, JADX, Kuna, Binwalk, or Unblob. Ghidra and IDA are bring your own. Hopper is separate commercial software and its install is a separate explicit approval.

- To update, run `rea update` for a global install, or `npx rea-agents@latest setup` again. To check health, run `rea doctor --json`, scoped when possible, such as `rea doctor --provider ghidra --json` or `rea doctor --client codex --json`.

- A working setup can report `healthy: false` in an audit wide doctor run because it counts clients and providers never set up. Scope the check to the task instead of auditing everything.

## Route the target first

- Choose the first tool from the target Dave supplied, not from habit.

- ASAR or extracted JavaScript or Electron tree: `analyze_javascript_application`, or `npx -y rea-agents@latest analyze-javascript-application /absolute/path/to/app --json`. This workflow needs no MCP registration and no native engine.

- Archive or package inventory (ZIP, APK, IPA, MSIX, DMG, PyInstaller executable): `open_binary` with the supplied local path, then `inspect_artifact` with `detail: "summary"` for large inventories.

- Android APK code, classes, methods, or incoming references: `inspect_android_package`, then focused Android tools.

- Managed PE or CLI assembly: `inspect_managed_artifact`. It reads metadata and CIL without loading or executing the assembly and needs no native engine.

- Native binary, library, or analysis database: `open_binary`, then focused tools directly, or `binary_overview` when metadata context helps. Pick a provider explicitly when automatic selection returns ambiguous, using `provider_id` on `open_binary` or `--provider` on the CLI.

- Native deep analysis providers: Hopper, Ghidra, IDA, or Kuna. Check which one supports the target format and host OS before promising a decompile.

- Browser page already open and owned by Dave: `list_browser_targets`. A browser action the agent must perform: `capture_browser_scenario` with declared actions.

- Recorded captures: `inspect_web_network_capture` for HAR, SAZ, or qlog, `inspect_packet_capture` for recorded packets, `decode_signal_recording` for recorded logic traces. These read recordings and do not acquire live traffic.

- Explicit local file in a format with a dedicated target free tool: call that tool with the file path. Examples are `inspect_go_binary`, `inspect_rust_binary`, `inspect_pe_imports`, `inspect_elf_notes`, `inspect_model_artifact`, `inspect_il2cpp_metadata`, `inspect_sqlite_database`, and `inspect_yara_matches`.

- If no route recognizes the file, keep working and keep facts attributable. Start from `details.file_bytes` and `details.leading_bytes`, run `inspect_byte_entropy` for the SHA-256 and high and low entropy ranges, and continue with read only local means such as a hex dump or `strings`. Never run the target. Cite offsets and the SHA-256, and label each fact observed, derived, or inferred.

## Work summary first and keep evidence

- Start with the default result and its inline Evidence. For a large JavaScript application or ELF layout, call with `"detail": "summary"`, then page the retained `parent_evidence_id` with `inspect_analysis_view`.

- Save complete Evidence to a file for large graphs, such as `rea analyze-javascript-application /absolute/path/to/app --detail complete --json > app-evidence.json`, then project a summary, module page, or one module from the saved file.

- Every conclusion must distinguish observations, inferences, and unknowns. Cite Evidence IDs, preserve limitations and incomplete coverage, and never imply that static analysis observed execution.

- Keep a concise finding ledger linking each conclusion to Evidence IDs, confidence, evidence type, search boundary, and remaining unknowns.

- Close an opened native session with `close_binary` when its engine is no longer needed. End an investigation with `reset_investigation`, supplying `save_path` to checkpoint the complete bundle before clearing.

## Rebuild from what was learned

- Use normal coding tools to build the version for Dave's project, and separate observed behavior from design choices.

- Rebuilds are checked against the original where the evidence allows, such as the DX-Ball case study, which checked rebuilt C against 3,205 original cases.

- Shard the finding in NouGenShards when it is reusable, with the target, the question, the Evidence IDs, and the rebuild decision, so the next agent recalls what worked instead of re-analyzing.

## Kaedra reflexes

- Dave says "how does this app do X" or sends a shipped app, game, APK, or binary: route the target with REA before guessing from memory or the web.

- Dave wants a feature from another product in WhoVisions, NouGen News, or the Dressing Room: analyze the shipped feature with REA, report the mechanism with evidence, then build the local version.

- Dave sends an Electron or JavaScript app, such as a desktop build of a news or fashion tool: run the JavaScript application workflow first, since it needs no native engine.

- Dave asks for a security check of a shipped local app: run `audit_release_exposure` and report each check id, status, and fixed remediation, and state plainly that it does not establish that the application is secure.

- A target fails with `capability_unavailable` and `selection_reason: "ambiguous"`: choose one of the reported candidate providers and retry, and tell Dave which one was chosen.

- A result depends on something only Dave can decide, such as which commercial engine to install: give him enough to decide in plain words and ask first.

## What is verified and what is not

- Verified live on 2026-12-11 by reading the cloned repository at `~/workspace/research/morluto-rea/`: REA 7.0.0, `rea-agents` npm package, MIT license, README, installation guide, CLI guide, supported targets table, MCP contracts skill, and bundled skills.

- Verified live 2026-12-11 21:13-21:15 EST, deep compile ready. Measured on this box: Node v24.22.1, npm 10.9.4, procps ps 4.0.4, Python 3.12.3, gcc 13.3.0, Ubuntu 24.04.5 LTS x86_64. Installed free, user-local under `~/workspace/rea-tools/`: rea-agents 7.0.0 (`npm-global/bin/rea`, `rea --version` returns 7.0.0), Temurin OpenJDK 25.0.5.1+2 (`jdk-25.0.5.1+2/bin/java`), Ghidra 12.2 official release (`ghidra_12.2_PUBLIC`, application.version 12.2, java.min 25, no max, linux_x86_64 native decompiler present). Env script: `~/workspace/rea-tools/rea-env.sh`, source it before running rea with Ghidra; it sets PATH, JAVA_HOME, and GHIDRA_INSTALL_DIR.
- `rea doctor --provider ghidra --json`: `healthy: true`, all 9 scope checks pass (node, ghidra, platform linux, architecture x64, installation, version 12.2, headless, native decompiler elf x86_64 match, java 25.0.5.1 64-bit full JDK accepted). `environment_healthy` is false only because Hopper, IDA, JADX, Kuna, skill identity, and client registrations are not set up; that is expected, not a failure of the Ghidra lane.
- Deep-analysis smoke test, self-built target only: tiny C program compiled with gcc -O2 at `~/workspace/rea-tools/smoke/target.c`, `rea analyze <target> --provider ghidra --json` exit 0, ELF x86_64, sha256 40cb316e5f1c424a4b15d5a464506ec60c36aa0f2c11bffe77e5451b4821df12; `rea decompile <target> secret_add --provider ghidra --json` exit 0, returned the exact source logic `return param_1 * 3 + param_2 * 7;` with confidence observed. JavaScript smoke test: `rea analyze-javascript-application` on a self-built two-file JS sample exit 0, evidence returned. No Dave product and no third-party binary was analyzed.
- Not verified live: `npx rea-agents setup` and any MCP registration. Setup writes agent configuration and needs Dave's yes; do not run it unasked. Hopper is commercial, not installed, needs Dave's separate approval and license. IDA, JADX, and Kuna are bring your own and not installed; doctor lists them as missing, which is expected.

- Requirements from the docs, measured on this box: Node.js 22.x, 24.x, or 26.12.1 plus npm, and on Linux a procps compatible `ps` for owned process supervision. This box has Node 24.22.1 and procps ps 4.0.4.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Websites

- [REA get started](https://rea.tools/get-started/) for the setup walkthrough and first investigation.

- [REA guides](https://rea.tools/guides/) for worked guides by target type.

- [REA showcase](https://rea.tools/showcase/) for case studies with evidence, including the dinosaur game, Notion copy, Aegis login codes, DX-Ball sound panning, and the CTF flag checker.

## Alternatives for better results

- When the full source repository is available, analyze the source directly instead of the shipped binary. REA earns its keep only when the source is absent.

- When only a few files in a packaged ASAR matter, open the ASAR with `open_binary`, inspect the inventory with `detail: "summary"`, then analyze the selected files, instead of analyzing the whole tree.

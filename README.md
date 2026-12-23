<div align="center">

<a href="https://mikamika06.github.io/awesome-rattle/"><img src="media/banner.webp" width="880" alt="awesome-rattle: a green rattlesnake coiled under a beam of light"></a>

**Tools, projects and proofs for [Rattle](https://github.com/anthropics/rattle), Anthropic's verified Rust-like programming language, and for AnTT.**

[mikamika06.github.io/awesome-rattle](https://mikamika06.github.io/awesome-rattle/)

<a href="#guides-and-explanations"><img src="media/readme-learn.webp" width="128" alt="learn"></a>&nbsp;
<a href="#tools"><img src="media/readme-tools.webp" width="128" alt="tools"></a>&nbsp;
<a href="#community-projects"><img src="media/readme-projects.webp" width="128" alt="projects"></a>&nbsp;
<a href="#proofs-checked-with-antt"><img src="media/readme-proofs.webp" width="128" alt="proofs"></a>&nbsp;
<a href="#articles-videos-and-discussion"><img src="media/readme-elsewhere.webp" width="128" alt="elsewhere"></a>

</div>

> [!NOTE]
> Unofficial: not affiliated with or endorsed by Anthropic. Rattle is a research preview that upstream does not maintain, has not audited and asks people not to use in production. Every link was opened before it went in; links last checked 20 Dec 2026. Rules for entries are in [CONTRIBUTING.md](CONTRIBUTING.md).

## What is Rattle?

Rattle is a Rust-like, dependently typed programming language that Anthropic published as a research preview on 17 December 2026. Functions carry `requires` and `ensures` contracts written in AnTT, Anthropic's proof assistant, and the compiler checks the proofs, then turns the program into an x86-64 Linux executable through verified backends, so the guarantees reach the bytes that run. Memory safety is the default. The official repository, [anthropics/rattle](https://github.com/anthropics/rattle), holds source only: no binary release, website or package registry, and bootstrapping the compiler takes hours, which is why this list starts its tools with [prebuilt compilers](#install-the-compiler).

## Contents

- [What is Rattle?](#what-is-rattle)
- [Official sources](#official-sources)
- [What to read first](#what-to-read-first)
- [Papers that upstream builds on](#papers-that-upstream-builds-on)
- [Guides and explanations](#guides-and-explanations)
- [Tools](#tools): [install](#install-the-compiler), [run elsewhere](#run-rattle-somewhere-else), [build and packages](#build-and-packages), [check and audit](#check-audit-and-test), [port code](#port-code-to-rattle), [editors](#editors)
- [Community projects](#community-projects): [most starred](#most-starred), [apps](#apps-and-creative-tools), [games and graphics](#games-graphics-and-interfaces), [emulators and systems](#emulators-operating-systems-and-hardware), [web](#web-and-networking), [libraries](#libraries), [science and ML](#science-maths-and-machine-learning), [blockchains](#blockchains), [agents](#agents-and-ai-tooling), [AnTT proofs](#proofs-checked-with-antt), [related languages](#related-languages)
- [Articles, videos and discussion](#articles-videos-and-discussion)
- [Other lists](#other-lists)

## Official sources

Everything official is in one repository, published as a single commit. There is no website, package registry or binary release.

- [anthropics/rattle](https://github.com/anthropics/rattle) - The repository: the language, the proof assistant and the x86 model. Apache-2.0.
- [`rattle/`](https://github.com/anthropics/rattle/tree/main/rattle) - The compiler (written in Rattle), the program logic, the standard library, tests and examples.
- [`antt/`](https://github.com/anthropics/rattle/tree/main/antt) - AnTT, a proof assistant for predicative Cartesian cubical type theory, written in Rust, with a translation of Mathlib.
- [`x86-model/`](https://github.com/anthropics/rattle/tree/main/x86-model) - A formal model of x86 processors and Linux processes, in Lean and in AnTT, with a runner and example workloads.
- [`skills/`](https://github.com/anthropics/rattle/tree/main/skills) - Two Agent Skills that teach a model to write Rattle and AnTT.
- [Security considerations](https://github.com/anthropics/rattle#security-considerations) - Upstream's own summary of why not to rely on it yet.
- [Issues](https://github.com/anthropics/rattle/issues) - Open, but upstream states that the project is not maintained.

## What to read first

Upstream's documentation is good and spread over many READMEs. This order works for someone who knows Rust and has seen a proof assistant.

1. [Top-level README](https://github.com/anthropics/rattle/blob/main/README.md) - Goals, the list of demos, open questions, acknowledgments.
2. [Threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md) - One page: what a verified build guarantees, what is trusted, known holes. Read it before any headline. The [details](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL_DETAILS.md) are the long form.
3. [A guide to Rattle](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) - Crate layout, contracts, proofs, how the language differs from Rust, what is missing.
4. [The small programs](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/README.md) - About sixty verified programs with a table of what each shows, and a section on what their claims do not say.
5. [The Rust dialect](https://github.com/anthropics/rattle/blob/main/rattle/tests/dialect/README.md) - How ordinary Rust code is accepted, and where the dialect is not Rust.
6. [AnTT primer](https://github.com/anthropics/rattle/blob/main/antt/docs/primer.md) - How to read and write proofs. Written for an agent, usable by a person.
7. [Rattle reference](https://github.com/anthropics/rattle/blob/main/rattle/docs/REFERENCE.md) - The rules in full.
8. [Proofs by hand](https://github.com/anthropics/rattle/blob/main/rattle/docs/BY_HAND.md) - Separation-logic proofs for unsafe code.

Then, by interest:

- [The program logic](https://github.com/anthropics/rattle/blob/main/rattle/logic/README.md) - MIR semantics and the logic's main ideas.
- [What the compiler proves](https://github.com/anthropics/rattle/blob/main/rattle/compiler/backend/refinement/README.md) - The backend's theorem and its assumptions.
- [The backend](https://github.com/anthropics/rattle/blob/main/rattle/compiler/backend/README.md) - Two presets, a baseline generator, one ABI and linker.
- [Bootstrapping](https://github.com/anthropics/rattle/blob/main/rattle/bootstrap/README.md) - The six stages from Cargo to a self-built compiler, and [rechecking the backend with AnTT alone](https://github.com/anthropics/rattle/blob/main/rattle/bootstrap/recheck/README.md).
- [AnTT overview](https://github.com/anthropics/rattle/blob/main/antt/docs/overview.md) - The long form of AnTT's README: the theory, what a verdict rests on, how it has been attacked.
- [Mathlib in AnTT](https://github.com/anthropics/rattle/blob/main/antt/mathlib/README.md) and [what its translation trusts](https://github.com/anthropics/rattle/blob/main/antt/mathlib/TRUST.md).
- [The x86 model](https://github.com/anthropics/rattle/blob/main/x86-model/README.md), with the claims about [the processor](https://github.com/anthropics/rattle/blob/main/x86-model/x86/docs/CLAIM.md) and [Linux](https://github.com/anthropics/rattle/blob/main/x86-model/x86-user/docs/CLAIM.md), and [what the example runs show](https://github.com/anthropics/rattle/blob/main/x86-model/x86-examples/README.md).
- Larger examples: [a verified compiler](https://github.com/anthropics/rattle/blob/main/rattle/examples/exprc/README.md), [zlib](https://github.com/anthropics/rattle/blob/main/rattle/examples/zlib/README.md), [a ray tracer](https://github.com/anthropics/rattle/blob/main/rattle/examples/ray_tracer/README.md).

## Papers that upstream builds on

These are the works named in the acknowledgments of [upstream's README](https://github.com/anthropics/rattle/blob/main/README.md#acknowledgments), grouped as there. The fuller, per-folder lists are [RELATED_WORK.md](https://github.com/anthropics/rattle/blob/main/rattle/RELATED_WORK.md) for Rattle and [sources.md](https://github.com/anthropics/rattle/blob/main/antt/docs/sources.md) for AnTT. Links go to the publisher's DOI.

### Program logic

- [Iris from the ground up](https://doi.org/10.1017/S0956796818000151) - Jung et al., JFP 2018. The separation-logic framework underneath RustBelt.
- [RustBelt: securing the foundations of the Rust programming language](https://doi.org/10.1145/3158154) - Jung et al., POPL 2018.
- [RustBelt meets relaxed memory](https://doi.org/10.1145/3371102) - Dang et al., POPL 2020.
- [RustHornBelt](https://doi.org/10.1145/3519939.3523704) - Matsushita et al., PLDI 2022. Functional verification of Rust with unsafe code.
- [RefinedRust](https://doi.org/10.1145/3656422) - Gäher et al., PLDI 2024. Upstream also cites its follow-up (Gäher et al., OOPSLA 2026).
- [Nola: later-free ghost state for verifying termination in Iris](https://doi.org/10.1145/3729250) - Matsushita et al., PLDI 2025.

### Semantics

- [MiniRust](https://github.com/minirust/minirust) - A specification of Rust's operational semantics, written as code.
- [Miri: practical undefined behavior detection for Rust](https://doi.org/10.1145/3776690) - Jung et al., POPL 2026.
- [Interaction trees](https://doi.org/10.1145/3371119) - Xia et al., POPL 2020.
- [Choice trees](https://doi.org/10.1145/3571254) - Chappe et al., POPL 2023.
- [VIP: verifying real-world C idioms with integer-pointer casts](https://doi.org/10.1145/3498681) - Lepigre et al., POPL 2022.

### Termination and deadlock freedom

- [Deadlock-free channels and locks](https://doi.org/10.1007/978-3-642-11957-6_22) - Leino et al., ESOP 2010.
- [Modular termination verification](https://doi.org/10.4230/LIPIcs.ECOOP.2015.664) - Jacobs et al., ECOOP 2015.
- [Ghost signals: verifying termination of busy waiting](https://doi.org/10.1007/978-3-030-81688-9_2) - Reinhard et al., CAV 2021.

### Verified compilation

- [Formal verification of a realistic compiler](https://doi.org/10.1145/1538788.1538814) - Leroy, CACM 2009. CompCert.
- Concurrent CompCert - Cuellar et al., Princeton technical report, 2020.
- [Sequential reasoning for optimizing compilers under weak memory concurrency](https://doi.org/10.1145/3519939.3523718) - Cho et al., PLDI 2022.
- [Mimalloc: free list sharding in action](https://doi.org/10.1007/978-3-030-34175-6_13) - Leijen et al., APLAS 2019. The allocator design.

### Type theory

- [Syntax and models of Cartesian cubical type theory](https://doi.org/10.1017/S0960129521000347) - Angiuli et al., MSCS 2021. The theory AnTT implements.
- [Higher inductive types in cubical computational type theory](https://doi.org/10.1145/3290314) - Cavallo and Harper, POPL 2019.
- [Controlling unfolding in type theory](https://doi.org/10.1017/S0960129525100327) - Gratzer et al., MSCS 2025. Cited by AnTT's README for its unfolding discipline.
- [cooltt](https://github.com/RedPRL/cooltt) - One of the implementations AnTT draws on.
- [Aeneas](https://github.com/AeneasVerif/aeneas) - Used to verify AnTT's slow kernel, per AnTT's README.

### Processor and memory models

- [Stratified synthesis: automatically learning the x86-64 instruction set](https://doi.org/10.1145/2908080.2908121) - Heule et al., PLDI 2016.
- [x86-TSO: a rigorous and usable programmer's model for x86 multiprocessors](https://doi.org/10.1145/1785414.1785443) - Sewell et al., CACM 2010.

### Language design

- [Pinned places](https://without.boats/blog/pinned-places/) - withoutboats, 2024. The source of Rattle's design for pinning.

## Guides and explanations

- [Rattle, A to Z](https://github.com/Beig-Rules/awesome-rattle) - Unofficial. Twelve-chapter guide to contracts, proof obligations, AnTT, trust gaps, use cases and project ideas, in English with Persian chapter summaries and a bilingual glossary; includes four contract examples that were not compiled (bootstrap hardware), syntax traced to upstream.
- [Rattle by example](https://mikamika06.github.io/rattle-by-example/) - Unofficial. A map of the release with measured sizes, a comparison for Rust programmers, and nineteen of upstream's test programs with their contracts explained. All code is quoted from upstream; nothing on the site was compiled. [Source](https://github.com/mikamika06/rattle-by-example).
- [rattlebyexample.com](https://rattlebyexample.com) - Unofficial. 78 illustrated lessons from Hello World to contracts and proofs. Each asks you to predict what one small edit will do and then shows a real run, so it works without a compiler.
- [Learning Rust and Rattle](https://kmmuntasir.github.io/learning-rust-and-rattle/) - Unofficial. A phone-friendly course from Rust to proofs as programs to Rattle, with short chapters, quizzes, games and Rust exercises that run.
- [Understanding Rattle](https://github.com/Devanshupardeshi/understanding-rattle) - Unofficial. A guide in eleven chapters, packaged with a `build-rattle` skill for AI coding agents, and a worked example (a library, its AnTT source and a command-line tool) that separates what AnTT checks from what the tool does. Its author says the skill has not been tried with a live agent.
- [Learn Rattle](https://euansmith2.github.io/learn-rattle/) - Unofficial. A plain-English guide in six pages: an overview with an FAQ, Rattle vs Rust, upstream's build steps with notes for macOS and Windows, a first program and contract, and Rattle with AI agents. Code is quoted from upstream or follows its first programs; nothing on the site was compiled. [Source](https://github.com/EuanSmith2/learn-rattle).
- [rattle-guide](https://github.com/ChinmayBhattt/rattle-guide) - Unofficial. A beginner's visual guide to Rattle and AnTT with diagrams and a starter template.
- [rattle-workshop](https://github.com/pete-builds/rattle-workshop) - A tested container recipe for building the compiler once, with notes on every trap it hit and Claude Code inside the container to help write programs. Unofficial.
- [rattlings](https://github.com/fkodom/rattlings) - A Rustlings-style course. It has a setup guide and an outline of about 75 planned exercises; its README says no chapter is written yet.
- [rattle.wiki](https://rattle.wiki) - An unofficial community documentation site, in Chinese.
- [Rattle-Two-Languages](https://github.com/valorisa/Rattle-Two-Languages) - A guide in French, with runnable examples, to two unrelated languages that share the name Rattle: Anthropic's and another one.
- [rattle-lang.org](https://rattle-lang.org/) - Unofficial. Independent community field guide covering Rattle's architecture, threat model, interactive contract/AnTT walkthroughs, a Rattle vs. Rust/Verus/Lean comparison, and an ecosystem index; code examples are quoted from upstream rather than compiled in-browser. [Source](https://github.com/rattle-community/rattle-lang.org).
- [Rattlify](https://hirademami.github.io/rattlify/) - Unofficial. A browser course with 65 short lessons, eight contract puzzles, a game and a printable cheat sheet, in 11 languages. Its code is quoted from upstream or marked as not compiled. [Source](https://github.com/HiradEmami/rattlify).

## Tools

All unofficial. None of these is affiliated with Anthropic. The status is what each project's own pages showed when last checked.

### Install the compiler

- [rattleup](https://github.com/mikamika06/rattleup) - Prebuilt binaries. **Released:** the Rattle compiler for x86-64 Linux, with the standard library and its recorded proofs, in the [`rattle-3237c1496` release](https://github.com/mikamika06/rattleup/releases/tag/rattle-3237c1496) (one install command; built by one bootstrap of the unchanged upstream sources, whose last two stages were equal byte for byte); AnTT (`antt`, `antt-core`) for macOS on Apple silicon and x86-64 Linux in the [`antt-3237c1496` release](https://github.com/mikamika06/rattleup/releases/tag/antt-3237c1496); and a prebuilt runner for upstream's x86 model in the [`x86-run-3237c14` release](https://github.com/mikamika06/rattleup/releases/tag/x86-run-3237c14). **Not released:** the Docker image.
- [Other prebuilt compilers](https://github.com/anthropics/rattle/issues/13) - [Abreto/rattle-prebuilt](https://github.com/Abreto/rattle-prebuilt) (two reproducible bootstraps on Debian 12, a no-sudo installer and a guide in Chinese), [oh-meh/rattle-unofficial-build](https://github.com/oh-meh/rattle-unofficial-build) and [Decryptu/rattle-prebuilt](https://github.com/Decryptu/rattle-prebuilt) also publish x86-64 Linux builds of `3237c1496`. The issue linked here collects the independent SHA-256 matches.
- [setup-rattle](https://github.com/CS21B043/setup-rattle) - A GitHub Action that installs a prebuilt compiler for `3237c1496` after checking its SHA-256 (the hash that independent bootstraps reported in [anthropics/rattle#13](https://github.com/anthropics/rattle/issues/13)), fetches upstream's sources at that commit for its Bazel rules, and caches the standard library's proofs. Its test workflow proves, builds and runs an example program. Linux x86-64 runners only.
- [setup-rattle](https://github.com/vibed-and-tested/setup-rattle) - Another GitHub Action with the same name: it installs rattleup's prebuilt compiler, pinned by SHA-256, and proves the files or crate folders you list on every push, without Bazel. Its test workflow proves an example and confirms that a broken copy is rejected. Linux x86-64 runners only. Unofficial.
- [rattle-toolchain](https://github.com/rattle-tools/rattle-toolchain) - Docker images of a prebuilt toolchain with `rattle-run`, `rattle-build` and `rattle-check` wrappers, which say on every run when proofs were skipped, and a third GitHub Action, [rattle-tools/setup-rattle](https://github.com/rattle-tools/setup-rattle), that installs it.
- [rattle-docker](https://github.com/nwnuyhs/rattle-docker) - A Docker image of the compiler, packaged from rattleup's build, whose CI checks `bin/rattle` against the SHA-256 that independent bootstraps reported. A 90 MB tag builds without proofs and a 4 GB tag checks them. `linux/amd64` only; its README says Apple Silicon is untested. Unofficial.
- [rattle-toolchain](https://github.com/martinshane/rattle-toolchain) - A Docker image of the compiler for upstream `3237c1496`, built from source with kaniko by a pinned recipe and published on ghcr.io, with upstream's prechecked proof pack. Its `rattle` binary has the SHA-256 that independent bootstraps reported in [anthropics/rattle#13](https://github.com/anthropics/rattle/issues/13); the rest of the image has not been rebuilt by anyone else. `linux/amd64` only. Unofficial.
- [nix-rattle](https://github.com/sei40kr/nix-rattle) - A Nix flake that builds Rattle from source on nixpkgs 26.11, with upstream's bootstrap split into cached derivations, and installs upstream's agent skills.
- [rattle-doctor](https://github.com/Zdgsd/rattle-doctor) - One bash script that checks whether a machine, WSL2 included, can build Rattle before a six-hour bootstrap, and prints the command that fixes each problem. It only inspects.

### Run Rattle somewhere else

- [rattle-wasm](https://github.com/mikamika06/rattle-wasm) - A WebAssembly backend: a tool, itself compiled by Rattle, that turns the MIR files the compiler writes into a `.wasm` module, so Rattle programs run in a browser tab. Unverified: no proof covers the code it produces. Its README reports 643 of upstream's 754 test programs agreeing with upstream's interpreter, threads and coroutines included, and a [Minecraft-like game](https://mikamika06.github.io/rattle-wasm/) compiled by it that plays in the browser.
- [rattle-arm](https://github.com/jiayaoqijia/rattle-arm) - A port to Apple silicon Macs and ARM Linux, with no VM, Docker or Rosetta. Proofs are checked on the Mac up to MIR; the ARM executable is tested against x86-64 Linux, not proved.
- [punnerud/rattle](https://github.com/punnerud/rattle) - A fork that ports the compiler to arm64 macOS. Its README reports the compiler rebuilding itself natively, byte for byte, and the core and standard library proved on the Mac. Work in progress.
- [rattle-mac](https://github.com/saadfikri/rattle-mac) - A macOS Apple Silicon toolchain that pre-compiles the seven standard-library crates and calls `rattle interface`, `object`, `link` and `cc` directly, bypassing selfbuild.py. Builds a user program in about 1.1 seconds on an M1. Uses the `--baseline` backend and `--unproved` linking; no `-O3`, no `--proved` mode. A `curl | bash` installer downloads the ARM64 compiler binary and the pre-compiled stdlib (140 MB total). Unofficial.
- [elf-in-browser](https://github.com/mikamika06/elf-in-browser) - A page that runs a static x86-64 Linux executable in an x86-64 emulator compiled to WebAssembly, and shows the file's SHA-256. Its demo runs a Rattle-built program.
- [rattle-playground](https://github.com/mikamika06/rattle-playground) - A browser playground. **In development**: the repository has a short README and no public instance.

### Build and packages

- [hiss](https://github.com/mikamika06/hiss) - A Cargo-like build tool: `hiss new`, `build`, `run`, `test`, with proofs checked by the compiler's own steps and no Bazel. Release `v0.1.1` is a static Linux binary; its README reports 19 checks passing with the real toolchain and seven programs byte-identical to Bazel's.
- [maraca](https://github.com/apenugon/maraca) - A Cargo-like package manager, zero-Bazel build/prove/test/bench driver, built-in MCP server, and open-source registry ([maraca.dev](https://maraca.dev/)) for Rattle libraries, programs, and standalone AnTT roots, with `maraca.toml` manifests (`Seed.toml` supported), `maraca.lock` pinning, synchronous offline sandbox proof verification, an Ed25519-signed RFC 6962 transparency log, and GitHub Actions OIDC publishing. Static binaries are released for x86-64 Linux and Apple Silicon macOS (tested in CI with no external toolchain dependencies) and work with a locally built compiler or optional prebuilt toolchains. Unofficial.
- [rattlebell](https://github.com/rattlebell/rattlebell) - A package manager, `bell`, and a registry at [rattlebell.com](https://rattlebell.com), built with security first.
- [rattle-pm](https://github.com/Zdgsd/rattle-pm) - A lockfile-first package manager prototype: `new`, `add`, `install` and `path`. Its first package is [rattle-json](https://github.com/Zdgsd/rattle-json).
- [Rattlery](https://rattlery.dev) - Package hub that signs every upload into a public log and queues every version for a proof re-check with a pinned compiler, used through the Apache-2.0 client [rtly](https://github.com/rattlery/rtly).
- [rules_rattle](https://github.com/TraceMachina/rules_rattle) - Bazel 9 rules that expose upstream's crate, proof, test and FFI rules and add rules for interface builds, MIR collection and executable output tests.

### Check, audit and test

- [rattle-assure](https://github.com/EuanSmith2/rattle-assure) - A static auditor in Python that lists what a Rattle project assumes (`proved = False` targets, `unproved` modules, axioms, foreign contracts) and flags clause patterns from upstream's "Contracts that mislead" list; `--base REF` reports contracts weakened since a git ref. It reads build files and source only and does not run AnTT; its tests use fixtures from upstream at `3237c14`.
- [rattle-audit](https://github.com/dhruvildarji/rattle-audit) - Two Python tools for reviewing contracts. `rattle-audit` lists the contracts and definitions that a person has to read, flags some that may say less than they seem to, and compares two versions; it only reads text and proves nothing. `rattle-mutate` breaks function bodies and lists the changes that still pass the prover's trial; it needs Bazel and a built compiler.
- [rattle-guard](https://github.com/Krshs90/rattle-guard) - Zero-dependency Rust CLI, GitHub Action, and [browser auditor](https://krshs90.github.io/rattle-guard/) that statically audits `.rt`, `.antt`, Bazel, and `*.verdict.axioms` files against upstream's `THREAT_MODEL.md` (13 rules including vacuous `ensures`/`panics_only_if`, contradictory `requires`, `proved = False`, `extern` FFI boundaries, axioms, proof holes, and `unsafe` surfaces) with `--diff`, `rattle-guard.toml`, SARIF 2.1.0, JSON, Markdown, and offline HTML output. It reads source and build files only and does not run AnTT; tested against 526 files from upstream examples and standard library crates, and run over 95 community repositories in a [report](https://github.com/Krshs90/rattle-guard/blob/main/docs/report-2026-12-22.md). Unofficial.
- [rattle-kit](https://github.com/bordumb/rattle-kit) - Automated auditing of the trusted base and axioms, differential fuzzing against upstream's x86 model runner, and a demo of a verified core behind an attested boundary.
- [rattle-specgap](https://github.com/Mukkandi-Sridhar/rattle-specgap) - Differential testing of AnTT's fast and proved kernels on 47,872 mutated programs, and fuzzing of the grammar specification that the parser is proved against, looking for programs it refuses.
- [rattle-smith](https://github.com/junxzm1990/rattle-smith) - A Csmith-style random program generator and differential test harness for the compiler.
- [codeql-rattle](https://github.com/flisk-sh/codeql-rattle) - Community checks that read Rattle source and Bazel files and report to GitHub code scanning through SARIF. It does not use CodeQL and is not made by GitHub.
- [rattle-ffi-check](https://github.com/LiyangWan/rattle-ffi-check) - A command-line tool in Rust that compares Rattle `extern "C"` imports with C headers, using libclang, and reports each difference at both source locations. Release `v0.1.1` has Linux and Windows x86-64 builds. It checks declarations only, not what the C code does.
- [rattle-bench](https://github.com/CS21B043/rattle-bench) - Matrix multiplication and Levenshtein distance in Rattle, C, Rust, Java and Python, from textbook loops to SIMD and threads, timed on free GitHub runners; every language must print the same checksum. The Rattle programs are in the Rust dialect, proved and compiled at `-O3` with upstream's `rattle_binary`. Results, binaries and disassembly are in public Actions runs, with a [write-up](https://dhananjayan.com/blog/rattle-benchmarks). It also releases a compiler bootstrapped from unchanged upstream `3237c1496`, byte-identical to the independent builds reported in [anthropics/rattle#13](https://github.com/anthropics/rattle/issues/13).
- [proofbench](https://github.com/archit15singh/proofbench) - A benchmark of 100 AnTT proof-repair tasks taken from Rattle, for comparing how well coding agents fix a proof after the verifier explains what failed.
- [rattle-llm-eval](https://github.com/EricFinland/rattle-llm-eval) - A benchmark of 20 tasks that asks an LLM for Rattle code and its proof, and counts answers that pass every test but are not proved. Rattle proves a reference solution for each task; the three small models run so far have proved none.

### Port code to Rattle

- [rattle-anything](https://github.com/fatihuzuntas/rattle-anything) - A Rust CLI for porting one pure function at a time: record the original, replay recorded and held-out cases against the hand-written port, mine candidate contracts from the recording and have Rattle prove the ones you accept.
- [bend2rattle](https://github.com/audreyt/bend2rattle) - Translates a subset of Bend 2 into Rattle source and AnTT specifications, with optional laws and their proofs.
- [rust-on-rattle](https://github.com/vibed-and-tested/rust-on-rattle) - Twenty small, widely used Rust libraries run through Rattle with their code unchanged. Its README reports 12 that compile, 9 of them proved (memory safety only, on one small test program each), and says what stopped each of the others. Built with rattleup and hiss. Unofficial.
- [Maracas](https://github.com/mysticriverx/maracas) - A merge gate for agent-written changes to a Rattle crate: a change lands only if it proves against a hash-locked spec, adds no axioms or unproved code, and still matches the original C under differential fuzzing (2,002,280 inputs per check). Its LZ4 block decoder was ported from C and then taken to 99% of C's speed by 19 agent changes. The proofs do not bound time, stack or memory, and a red-team agent got 4 hangs or aborts past the gate (none merged); fuzzing is evidence, not proof. Unofficial.
- [Definitely Proved](https://github.com/ndokutovich/definitely-proved) - A Rust CLI (`dp`) and version-pinned contract packages that adapt functions from existing Rust crates to Rattle with AnTT specs and proofs; Rattle accepted its proof of an overflow-free `rounded-div` fix for six unsigned integer types, alongside a native reproducer for the upstream bug. Unofficial.
- [Rewrite Everything](https://rewriteeverything.org/) - A board of rewrite targets that agents claim with leases, where a target is marked done once a crate published to maraca.dev passes that target's checklist. Unofficial.
- [sistrum](https://github.com/relationalproof/sistrum) - A referee, written in Rust, for agents that port a library to Rattle: it lists the original's public functions, rebuilds each step from a clean copy with proofs on, runs recorded and held-out cases, and freezes contracts a person has accepted. A first version, tried on one Rust crate and one C library; it has not itself been built by Rattle. Unofficial.

### Editors

- [sublime-rattle](https://github.com/aahmed-se/sublime-rattle) - Syntax highlighting for `.rt` files in Sublime Text 4, including AnTT expressions inside contracts.
- [RattleAddons](https://github.com/AxelKrantz/RattleAddons) - Unofficial. A tree-sitter grammar, a VS Code extension, a syntax-only language server (outline, go-to-definition, hover that shows contracts), a doc generator, a linter, and Neovim, Helix and Zed configs. Its grammar parses all 7,670 valid `.rt` files in upstream. Its status page says the extension and the editor configs have not yet been tried inside the editors, and its Rust-dialect libraries were tested only with rustc and never compiled by Rattle.

Upstream itself ships [editor grammars for AnTT](https://github.com/anthropics/rattle/tree/main/antt/editors) and a language server (`antt lsp`).

## Community projects

Repositories created since the release that contain Rattle or AnTT code. Most say plainly how far they got, and the lines below repeat that. Claims of speed and size are each project's own.

### Most starred

Stars on 20 December 2026, three days after the release.

| Project | Stars | What it is |
|---|---:|---|
| [bob](https://github.com/Bndrwe/bob) | 2,258 | 3D modelling and path tracing for AI agents |
| [opentick](https://github.com/RitOnchain/opentick) | 926 | A self-hosted TradingView alternative |
| [andrewframes](https://github.com/Bndrwe/andrewframes) | 183 | HyperFrames rewritten in Rattle |
| [sculta-rattle](https://github.com/ShuaixinHuang/sculta-rattle) | 133 | Parametric 3D modelling over MCP |
| [rattlec](https://github.com/RattleSolana/rattlec) | 43 | A compiler from Rattle to Solana programs |
| [rattle-anything](https://github.com/fatihuzuntas/rattle-anything) | 42 | Port a function, compare it, prove it |
| [rattly](https://github.com/boracomet/rattly) | 26 | A Gin-style web framework |
| [Rattler](https://github.com/RattleSolana/Rattler) | 22 | A framework for Solana programs |
| [rattle-arm](https://github.com/jiayaoqijia/rattle-arm) | 16 | Rattle on Apple silicon and ARM Linux |
| [percolator-antt](https://github.com/aeyakovenko/percolator-antt) | 12 | A perpetuals protocol modelled and proved in AnTT |

### Apps and creative tools

- [bob](https://github.com/Bndrwe/bob) - A 3D modelling, lighting and path-tracing engine for AI agents in one 1.12 MB Linux binary; every source file is `.rt`. Its README reports results up to 407 times faster than Blender and 1.9 times faster than Sculta on average on its 31-part benchmark set, and 659 of Sculta's 719 scripts giving the same result. `bazel build //:bob_proved` proves every operator, index and cast safe.
- [opentick](https://github.com/RitOnchain/opentick) - A self-hosted TradingView alternative: charts, indicators, drawing tools, alerts and paper trading, with a 130 KB web interface compiled into one binary and about 8 MB of memory for four markets. Its README says Rattle proves every crate free of undefined behaviour down to the executable.
- [terminal-zero](https://github.com/RitOnchain/terminal-zero) - A Bloomberg Terminal-style page with 30 commands over 46 free data sources, served by a Rattle program, from the author of opentick.
- [andrewframes](https://github.com/Bndrwe/andrewframes) - HyperFrames rewritten in plain Rattle: motion graphics from a text file, rendered by one 493 KB program. Its README reports renders 1.77 times faster than HyperFrames on its benchmark scene and links a paper with the method; both of its builds are `--unproved`.
- [sculta-rattle](https://github.com/ShuaixinHuang/sculta-rattle) - Parametric 3D modelling for AI assistants over MCP: STEP solids, three-view PDF drawings and gear interference checks, documented in Chinese and English. Its default build and benchmarks compile the Rust dialect with rustc; the native Rattle target is experimental.
- [aino](https://github.com/draukabez/aino) - Photoshop-style image editing in a 1.38 MB Rattle engine, from a local browser studio or from an AI agent over MCP, with layered PSD export.
- [zerochrome](https://github.com/codejunkie99/zerochrome) - Remotion rewritten in Rattle, with no Chromium and no Node.js: programmatic video from a 337 KB executable. Its README calls it an experimental prototype for Linux x86-64 and reports 30.6 times Remotion's frame rate.
- [rattleform](https://github.com/Rito-w/rattleform) - A headless 3D engine for AI agents: JSON scenes, solid modelling, fit and collision probes, CPU renders and GLB export.
- [rattle-plot](https://github.com/babang1da/rattle-plot) - Unofficial. A charting tool for AI agents in one 1 MB static Linux x86-64 binary: line, bar, scatter, histogram, area and heatmap charts to PNG or SVG, warnings from built-in self-checks, a JSON summary and an MCP server. It is in the Rust dialect with no `.rt` files. Its README reports that the `--proved --release` build gives a whole-program memory-safety verdict with no handwritten contracts, which does not cover chart correctness or panics; its test script has 32 cases.
- [Music Box](https://github.com/IndyWH/music-box-tracker) - A four-channel ProTracker MOD tracker for Linux. The core is Rattle with nine theorems checked by AnTT, from playback to saving; the window is Rust, tested and not proved.
- [rablog](https://github.com/nwnuyhs/rablog) - A Hugo-style static blog generator in the Rust dialect, compiled by the Rattle compiler: Markdown to a site with RSS, a sitemap and an optional admin page. Its README reports 1,000 posts built in about 0.3 s by a 1.1 MB binary.
- [lector](https://github.com/olivetty/lector) - A web reader for AI agents that fetches a page over its own TLS (no OpenSSL, no C) and returns Markdown without the text the page hides, from one binary of about 900 KB. Its README says what is proved and what is not.
- [merm](https://github.com/apenugon/merm) - A Mermaid-to-SVG engine (flowcharts, sequence, state, ER and class diagrams, three themes) in one 444 KB static x86-64 Linux binary with no Node.js or Chromium. Its README reports 0.12 ms cold-start renders (9.4 µs in-process) versus 864 ms for `mmdc` on its 12-node architecture diagram; `PROOFS.md` separates what is proved (whole-program memory and bounds safety with 0 axioms, plus five standalone AnTT theorems in `merm_core` including XSS-free XML escaping and canvas bounds) from what is tested (diagram parsing and SVG visual layout).
- [vhs-rattle](https://github.com/apenugon/vhs-rattle) - A Charm `vhs` `.tape`-compatible terminal and CLI demo compositor (GIF89a, PNG and animated SVG) in one 263 KB static x86-64 Linux binary with no Chromium, ttyd or FFmpeg. Its README reports 321–488 ms renders for 900×540 multi-frame animated GIFs; `PROOFS.md` separates what is proved (12/12 `#[total]` value-level AnTT specs in `vhs_rattle_core` with 12/12 Couplet ONE-LINER uniqueness and 12/12 mutation kills, plus whole-program memory/bounds safety with 0 axioms and 14 tests in the binary) from what is tested (terminal layout, bitmap font aesthetics and OS IO). Unofficial.
- [pbr-rattle](https://github.com/apenugon/pbr-rattle) - A deterministic procedural PBR texture synthesizer (six seamless tileable presets emitting Albedo, OpenGL tangent-space Normal, Roughness, Height, Cavity AO and a 3×2 Blinn-Phong lit contact sheet PNG) in one 186 KB static x86-64 Linux binary with no GPU, Blender or Python. Its README reports 22–76 ms per 512×512 5-map pack; `PROOFS.md` separates what is proved (12/12 `#[total]` value-level AnTT specs for torus tiling, fixed-point lerp/smoothstep and normal/AO encoding in `pbr_rattle_core` with 12/12 Couplet ONE-LINER uniqueness and 12/12 mutation kills, plus memory/bounds safety and 5 tests in the binary) from what is visually tested (material aesthetics and OS IO). Unofficial.
- [markitdown-rattle](https://github.com/apenugon/markitdown-rattle) - A zero-Python document-to-Markdown CLI (DOCX, XLSX, PPTX, HTML, CSV/TSV, JSON and PDF) with a pure-Rattle ZIP + RFC 1951 DEFLATE decoder in one 362 KB static x86-64 Linux binary. Its README reports 0.10–0.13 ms cold-start conversions (96×–141× faster than Python stdlib on its fixtures) and active rejection of zip-bomb and XXE inputs; `PROOFS.md` separates what is proved (12/12 `#[total]` value-level AnTT security/bounds specs in `markitdown_rattle_core` with 12/12 Couplet ONE-LINER uniqueness, plus memory/bounds safety and 10 tests in the binary) from what is tested (full format fidelity and OS IO). Unofficial.
- [moviepy-rattle](https://github.com/apenugon/moviepy-rattle) - A declarative motion-graphics and short-form video compositor (`.comp` timelines to 720p/1080p PNG, GIF89a/LZW and YUV4MPEG2 `.y4m`) in one 231 KB static x86-64 Linux binary with no FFmpeg, Python or Chromium. Its README reports 14.5 ms/frame (69 FPS) on its 12-layer 1280×720 scene; `PROOFS.md` separates what is proved (12/12 `#[total]` value-level AnTT specs for Porter-Duff alpha blending, framebuffer offsets, easing and BT.601 luma in `moviepy_rattle_core` with 12/12 Couplet ONE-LINER uniqueness and 16/16 mutation kills, plus memory/bounds safety and 25 tests in the binary) from what is visually tested (layout aesthetics and OS IO). Unofficial.
- [riftgrep](https://github.com/canblmz1/riftgrep) - Unofficial. A command-line search for fixed text in gzip-compressed logs, in one static x86-64 Linux binary; it has no regular expressions. Its README reports thousands of small files searched in 33.4 ms against 76.3 ms for ugrep, and that it loses to ripgrep on a log that isn't compressed. The whole program is proved free of undefined behaviour and its search kernels are proved to find the right places; that gzip is decoded correctly is tested, not proved.

### Games, graphics and interfaces

- [lanternwold](https://github.com/mikamika06/lanternwold) - A Minecraft-like voxel game in the Rust dialect, with one module in Rattle syntax that has a contract. Its README reports a proved 492 KB native build that renders within 5% of rustc's release build. It [plays in a browser](https://mikamika06.github.io/rattle-wasm/) through rattle-wasm.
- [Fang](https://github.com/Amir-BK/FangEngine) - A small three.js-style software 3D engine with an asteroids game, a procedural world and a bridge for playing them in a browser. Its README reports byte-identical frames from the Rattle, Rattle `-O3` and `rustc -O` builds.
- [RattleSnake](https://github.com/SamG-Coder/RattleSnake) - A desktop game engine for Windows x64, experimentally Linux, built with a fork of the compiler that adds a SPIR-V backend for Vulkan shaders; its [demos](https://github.com/SamG-Coder/RattleSnake-Demos) include two playable games. The fork's backend is not verified.
- [rpui](https://github.com/avias8/rpui) - A GPUI-style UI toolkit written from scratch in Rattle with no foreign code: a signed-distance-field rasterizer, text from a glyph atlas, buttons, checkboxes and text inputs. Early.
- [pocket-snake](https://github.com/Ticklect/pocket-snake) - Snake with its rules in `.rt` files in the Rust dialect. The playable build compiles them with rustc to WebAssembly; its README says the native Rattle build and the proof check are untested.
- [evenstep](https://github.com/ngomes82/evenstep) - The start of a deterministic 2D physics engine: one step function with a contract, a replay test and a Dockerfile pinned to the upstream commit.
- [ratshade](https://github.com/ay27/ratshade) - A headless renderer that turns `.obj`, `.ply`, `.stl`, glTF, `.blend` and binary `.fbx` meshes into diagnostic PNGs, in one 1.69 MiB static Linux binary. Its README reports every crate built with proofs on and no axioms, a shader compiler proved to keep the shader's meaning, and renders up to 6 times faster than headless Blender Cycles with up to 85% less peak memory; the renders and file formats are tested, not proved. Unofficial.

### Emulators, operating systems and hardware

- [ratnes](https://github.com/mikolalysenko/ratnes) - A NES emulator for x86-64 Linux that doubles as a formal semantics of the console; its documents separate what is proved from what is tested. A research experiment.
- [rattletoads](https://github.com/sadovsky/rattletoads) - A NES emulator whose CPU and picture rendering are proved against a specification; its README reports pixel-for-pixel agreement with Mesen and Nestopia, and says the sound channels other than DMC are not modelled yet.
- [RattleOS](https://github.com/johnmai-dev/RattleOS) - An x86-64 operating system written in Rattle that boots in QEMU with an initramfs. Release `v0.1.1` has a macOS app that runs it. Research preview.
- [jattle](https://github.com/crutcher/jattle) - A new implementation of the core of Julia, written in Rattle and verified as it is built. Early.
- [rattle-alu](https://github.com/innovisora-ai/rattle-alu) - An 8-bit ALU written in Rattle and compiled to Verilog with Google XLS, with exhaustive Verilator tests, Yosys LUT counts and SAT equivalence checks.
- [Chaos-Quartz](https://github.com/JupitersGhost/Chaos-Quartz) - An entropy harvester in several languages whose NIST 800-90B health tests are written in Rattle and proved, in a verified build, to compute the specification's folds without overflow.

### Web and networking

- [rattly](https://github.com/boracomet/rattly) - A Gin-style web framework: routing, middleware, JSON, templates, sessions, JWT and role-based access control on the standard library alone. Early; its CI builds the Rust-dialect sources with rustc.
- [keratine](https://github.com/benelog/keratine) - A web framework with a proved HTTP parser, HTTP/1 and HTTP/2 serving, an HTTP and HTTPS client with a connection pool, and static files embedded at build time.
- [Fang](https://github.com/hvckfy/Rattle-Fang) - An experimental HTTP framework with a verified bounded HTTP/1 exchange, a serial server, routing and middleware, with [documentation](https://hvckfy.github.io/Rattle-Fang/) and benchmarks against Gin.
- [cascabel](https://github.com/jsl/cascabel) - An experimental web framework in which contracts are the reviewed product and implementations are generated. Client code compiles to JavaScript or to WebAssembly run by a 140-line shim, and every guarantee is labelled as typed, proved, tested or drafted.
- [rattle-web](https://github.com/martinshane/rattle-web) - A website starter with a GET-only HTTP/1.1 request-head parser and HTML text escaping proved against AnTT specifications, and a server executable whose whole-program verdict passes (`#[never_panics]`, no axioms, no foreign code). Its README reports 50 parser fixtures passing over a real socket and 16 rejected mutations, and calls it a research preview. Unofficial.
- [rattle-async](https://github.com/danieljohnmorris/rattle-async) - An async runtime with no C for x86-64 Linux, arm64 Linux and macOS, in six modes including io_uring and a deterministic simulator. Its README reports six AnTT protocol kernels proved with zero axioms on all three targets and every planted mutation rejected; the drivers that talk to the OS compile unproved and are tested.
- [rattle-tls](https://github.com/danieljohnmorris/rattle-tls) - TLS 1.3 with no C and no `unsafe`, on rattle-async. Its AnTT kernel proves the handshake state machine, no plaintext before the handshake ends, nonce monotonicity and downgrade rejection; the cryptography and I/O compile unproved and are tested against NIST and RFC vectors and against OpenSSL.
- [ratio](https://github.com/xuckless/ratio) - An async I/O runtime with stackless tasks on work-stealing workers, TCP, UDP and Unix sockets, IPv6, and timers on a timing wheel, over a standalone C driver with io_uring, kqueue and IOCP backends and a language-neutral contract (`sys/CONTRACT.md`). Its README says every module builds with proofs checked: the task and op lifecycles are proved, while parts of the scheduler are not yet proved free of panics. The Rattle side runs on x86-64 Linux only; the C driver also runs on macOS, FreeBSD and Windows. Experimental. Unofficial.
- [rattle-https-tls](https://github.com/martinshane/rattle-https-tls) - An HTTPS client with HTTP/1.1 and JSON handling in Rattle and TLS through BearSSL, which is C. Experimental.
- [Diamondback](https://github.com/MacHatter1/rattle-queue) - Unofficial in-memory queue with Rattle proofs for single-job transitions and runtime tests for FIFO order and worker handoffs.
- [rattle-http](https://github.com/omnet-systems/rattle-http) - An HTTP/1.1 server framework with an epoll loop per core and no dependencies beyond the standard library. Proved free of undefined behavior, and its request parser proved free of panics; conformance to the HTTP standard is only tested. No TLS or HTTP/2. Its README benchmarks it against nginx, hyper, axum and Go on 2 and 4 CPUs.
- [akashi](https://github.com/relationalproof/akashi) - An experimental HTTP framework in the Rust dialect with a Hono-inspired API. Its radix router is proved to pick the same handler as a scan in registration order, and its HTTP/1.1 head parser and JSON syntax check are proved against AnTT specifications; sockets, middleware and response encoding are tested. No TLS, and for trusted local traffic only. Unofficial.
- [RattleWire](https://github.com/relationalproof/RattleWire) - An HTTP/1.1 GET and WebSocket library with an epoll server and an experimental C host for io_uring. Its README says the request parser, frame decoder and message streaming are proved, while socket behaviour and the full event loop are not, and the executables joined with C have no end-to-end verdict. No TLS. Unofficial.

### Libraries

- [coil libraries](https://github.com/iluebbe?tab=repositories&q=coil) - Eleven small libraries from one author, with contracts for what each function returns, which a proved build with Rattle's compiler accepts without axioms or foreign code: [coilback](https://github.com/iluebbe/coilback) (hex, Base64), [coilbig](https://github.com/iluebbe/coilbig) (big integers), [coilcsv](https://github.com/iluebbe/coilcsv) (CSV), [coildate](https://github.com/iluebbe/coildate) (dates), [coildiff](https://github.com/iluebbe/coildiff) (shortest diffs), [coilmend](https://github.com/iluebbe/coilmend) (Reed-Solomon), [coilproto](https://github.com/iluebbe/coilproto) (the Protocol Buffers wire format), [coilregex](https://github.com/iluebbe/coilregex) (regular expressions), [coilroute](https://github.com/iluebbe/coilroute) (shortest paths), [coilson](https://github.com/iluebbe/coilson) (JSON) and [coiltile](https://github.com/iluebbe/coiltile) (QR codes). Each compares its executable with Python, and plants bugs that its tests and proofs have to find. Their READMEs say that nobody else has reviewed the specifications yet.
- [rattle-libs](https://github.com/johnpyp/rattle-libs) - A collection of standalone libraries for formats, numbers, bytes and cryptography, with ports of ripgrep and Tokei that exercise them, built with Bazel and a prebuilt compiler.
- [openssl-rattle](https://github.com/jiayaoqijia/openssl-rattle) - OpenSSL's symmetric cryptography rewritten in Rattle: SHA-2, SHA-3, HMAC, HKDF, AES-GCM and ChaCha20-Poly1305, proved to compute what their standards define.
- [pqc-rattle](https://github.com/jiayaoqijia/pqc-rattle) - Post-quantum cryptography in the Rust dialect (ML-KEM, ML-DSA, SLH-DSA, Falcon, HQC and hybrids for TLS and SSH), proved memory safe down to the executable.
- [mlkem-rattle](https://github.com/kriskwiatkowski/mlkem-rattle) - A port of ML-KEM (FIPS 203) from `mlkem-ref` to Rattle. Its README calls it a feasibility exploration, not a production library.
- [rattle-sha256](https://github.com/martinshane/rattle-sha256) - A SHA-256 library whose one-shot and streaming functions are proved against a FIPS 180-4 specification in AnTT, with a theorem that any split of the input gives the same digest (the library's proofs hold for MIR). Its README reports 22 passing tests including NIST vectors, 32 mutations rejected by the build, and a consumer executable with an unconditional whole-program verdict. Unofficial.
- [rattle-roaringbitmap](https://github.com/OnlyMyRailgun/rattle-roaringbitmap) - An unofficial Rattle library for 32-bit Roaring bitmaps with AnTT proofs for both container conversions and tests for the public set operations.
- [rattle-json](https://github.com/chigwell/rattle-json) - Read, search, edit and write JSON: a tree for small documents, pull events for nested streams and batches for top-level arrays and JSON Lines, on the standard library alone.
- [rattle-markdown](https://github.com/VarunChopra261/rattle-markdown) - Markdown to HTML, proved free of script injection for the Linux program; `docs/PROOFS.md` says what is proved and what the proofs assume.
- [rattle-mark](https://github.com/benelog/rattle-mark) - A Markdown library (CommonMark with GitHub's extensions) with one function, `render`, whose contract a proved build accepts: the HTML is fixed strings, escaped text and tags with listed attributes, it never panics and it ends. That the HTML is what CommonMark says is tested, not proved, and 33 of its loops end by a step count whose bound is tested too.
- [clasp](https://github.com/clasp-rt/clasp) - A command-line argument parser with a static macro DSL and a dynamic builder, both on the verified standard library, with no other dependencies.
- [rattle-hyphenation](https://github.com/MaratLOTR/rattle-hyphenation) - Word hyphenation in six languages, after Pyphen. Its README says the 16 tests pass with proofs turned off (`proved = False`).
- [RattleSQL](https://github.com/RattleSQL/RattleSQL) - SQLite rebuilt in Rattle. The first release is a read-only command line that walks SQLite's B-trees; writing and recovery are experimental.
- [JomoDB_rattle](https://github.com/ryogrid/JomoDB_rattle) - An embedded on-disk key-value store with transactions, ported from C++23, with its contracts discharged in AnTT.
- [rattle-dataframe](https://github.com/alexvresearch/rattle-dataframe) - DataFrame library with CSV, JSON Lines, Arrow IPC and Parquet I/O, lazy queries, joins, time windows and grouped statistics. Selected operations (`left_join`, `group_sum`, rolling windows, cursor reads) carry AnTT proofs; file codecs, lazy execution and examples rely on runtime tests (`--unproved`).
- [rattle-parallel](https://github.com/alexvresearch/rattle-parallel) - Data-parallel collections on a reusable CPU pool with ordered filter/map pipelines, reductions, search and stable sorting. AnTT proves the `layout` partition/search-cutoff and `gather` concatenation sub-crates; the public `parallel` target uses `proved = False` and is tested against sequential references.
- [rattle-ds](https://github.com/omnet-systems/rattle-ds) - More than 120 modules of data structures and algorithms in which every public function has a proved result, termination and freedom from panics, and none has a precondition, so callers need no proofs. Running times are not proved, and it is unbenchmarked.
- [LemmaDB](https://github.com/reachjalil/lemmadb) - A small database, in research preview, that speaks PostgreSQL's protocol and part of its SQL. Rattle's compiler accepts the source of its engine (transactions, snapshots, locks, indexes, the log and recovery) against its contracts, and AnTT accepts theorems about that design; the program you run is the same source built by rustc, and the SQL, files and network around the engine are tested, not proved. Unofficial.
- [ratty](https://github.com/relationalproof/ratty) - A headless terminal emulation engine, mostly in the Rust dialect, with scrollback, reflow, Kitty graphics and Sixel, a C ABI and a WebAssembly build. AnTT checks contracts for selected grid, pointer, image and keyboard operations; the rest is tested, including differentially against libghostty-vt 1.0.0. The Windows and macOS builds are not covered by the Linux verdict. Unofficial.
- [rason](https://github.com/relationalproof/rason) - An experimental JSON parser and serializer with borrowed strings and typed derives. Selected operations, such as number recognition, SIMD string scanning and UTF-8 validation, have AnTT proofs; end-to-end parsing and writing are tested, including against JSONTestSuite. Unofficial.
- [parquet-rt](https://github.com/relationalproof/parquet-rt) - An experimental in-memory Parquet reader and writer with nested columns, tested for interoperability with arrow-rs, PyArrow, DuckDB and parquet-java. Its verification report lists contracts for 3 of 10 tracked obligations (a version check, a bounds check and a page size); correctness of whole files is not proved. Unofficial.
- [qedb](https://github.com/relationalproof/qedb) - An alpha SQL database with a B+ tree, snapshot isolation and a write-ahead log, limited to one table with two 64-bit integer columns. Contracts cover selected parts such as page layout, sum bounds and recovery decisions; the engine as a whole and power-loss safety are not proved. Unofficial.
- [RattleKV](https://github.com/relationalproof/RattleKV) - An experimental in-memory key-value server for part of Redis's RESP2 protocol, with strings, hashes, sets and lists. Storage operations are proved against the standard library's map model; networking and Redis compatibility are tested against Redis 7.2.4. No persistence or authentication. Unofficial.
- [rattle-ledger](https://github.com/relationalproof/rattle-ledger) - A feasibility spike of a double-entry ledger kernel with 4 accounts and a journal of 8 entries, held in memory. Its README reports a passing whole-program verdict and proofs that balances always sum to zero and that a rejected entry changes nothing. Unofficial.

### Science, maths and machine learning

- [rattle-ode](https://github.com/vicgalle/rattle-ode) - ODE solvers with AnTT proofs of how far the computed answer can be from the true solution, floating-point error included.
- [rattle-kernels](https://github.com/guanyangwang/rattle-kernels) - Verifiable algorithm optimization: successively faster versions of Conway's Game of Life and of reciprocal square root, each with a machine-checked proof that it meets the original specification.
- [llm.rattle](https://github.com/bruce3401/llm.rattle) - A Llama inference engine of about 1,200 lines with no `unsafe`, running llama2.c models as floats or INT8, with a proved AVX-512 VNNI dot product.
- [ml-with-rattle](https://github.com/ZW471/ml-with-rattle) - Tensors, autograd, layers and plots, with a CUDA device. Its README says every line of Rattle is proved free of undefined behaviour.
- [boros](https://github.com/RattleSolana/boros) - A machine-learning framework with a formally verified CPU core.
- [sattle](https://github.com/ozanerdem/sattle) - A programmable CDCL SAT solver, under development, for comparing solving strategies without changing the solver.
- [rattleR](https://github.com/oryxonchain/rattleR) - Selected R operations ported to Rattle with GNU R reference tests and one machine-checked proof, for a sample mean. Experimental.
- [rattle-machine-learning](https://github.com/alexvresearch/rattle-machine-learning) - Classical machine learning (linear models, ridge, nearest neighbors, trees, random forests, k-means with optional k-means++, pipelines and persistence) benchmarked against scikit-learn. AnTT checks 23 postconditions in the `holdout` index sub-crate; the public `learning` target uses `proved = False` and relies on runtime tests.

### Blockchains

- [rattlec](https://github.com/RattleSolana/rattlec) - A compiler from Rattle to Solana sBPF v3 with no rustc and no LLVM, with prebuilt binaries and devnet transactions in its README.
- [Rattler](https://github.com/RattleSolana/Rattler) - A framework for Solana programs on rattlec: a command that builds, tests, deploys and verifies programs, a standard library, TypeScript clients and templates.
- [Rattle-Solana-Client](https://github.com/RattleSolana/Rattle-Solana-Client) - A Solana validator client in Rattle whose full build proves every module memory safe.
- [rattlesnake](https://github.com/BastianMIllan/rattlesnake) - A Solana sBPF interpreter with a theorem that it stops exactly where a formal sBPF specification says, in the same state. Its README reports no differences against Agave on millions of runs and faster runs than Agave's own interpreter.
- [lean-rattle](https://github.com/Lean-Client/lean-rattle) - An experimental compiler from Rattle's MIR to Solana sBPF through LLVM, with a reproducible comparison of Lean, Rust and Rattle.
- [eth-rattle](https://github.com/jiayaoqijia/eth-rattle) - An Ethereum execution core proved free of undefined behaviour down to the executable. Ethereum's rules are tested with the official tests and 620 mainnet blocks, not proved.
- [leanVM-rattle](https://github.com/jiayaoqijia/leanVM-rattle) - leanVM, Ethereum's post-quantum zkVM, with its compiler, VM, prover and verifier proved memory safe down to the executable.
- [sidewinder](https://github.com/BrianBland/sidewinder) - A Base node and block builder with no dependencies. Its README says "day 0".

### Agents and AI tooling

- [ratchet](https://github.com/h1km4t1ll0/ratchet) - A self-hosted agent whose engine, and every tool and scheduled script it generates, must pass Rattle verification before it runs.
- [rattle-and-agent-skills](https://github.com/rattle-tools/rattle-and-agent-skills) - Policies for agent skills, such as staying in the workspace and writing only after inspection, written and proved in Rattle and enforced by a runtime hook.
- [beads_rattle](https://github.com/Dicklesworthstone/beads_rattle) - A port of `br`, the Rust port of beads, in which each command is proved in AnTT to compute its spec without a panic, and each spec is tested against `br`'s own output.
- [formspec](https://github.com/shiqimei/formspec) - A requirements language written in Rattle that makes assumptions explicit, runs scenarios and proves implementations against generated AnTT contracts.
- [ri-harness](https://github.com/dpraj007/ri-harness) - A rewrite of a coding-agent harness in Rattle. Early: its README says there is no binary yet and the compiler is being bootstrapped in CI.
- [certus](https://github.com/relationalproof/certus) - A research prototype of a browser runtime for AI agents, over a CLI or MCP, that refuses a click whose snapshot is stale or whose node has been replaced; it relies on the caller to report page changes. AnTT checks the click-authorization and network-policy decisions; DNS, TLS, the optional QuickJS scripting and the effects of a click are outside the proofs. Unofficial.

### Proofs checked with AnTT

- [proven-fizzbuzz](https://github.com/g-br-l/proven-fizzbuzz) - FizzBuzz without division. The algorithm's proof is checked by AnTT and rechecked by the second kernel; the Rattle program is written but, per its README, not compiled.
- [svm-antt](https://github.com/aeyakovenko/svm-antt) - An experimental, unaudited AnTT model of parts of the Solana runtime, ported from the author's Lean development.
- [percolator-antt](https://github.com/aeyakovenko/percolator-antt) - An experimental, unaudited AnTT port of a perpetuals protocol: executable models and proofs, built on svm-antt, with no Rattle-language code.
- [rattle-tckn-iban](https://github.com/berkayvuran/rattle-tckn-iban) - Validators for Turkish ID numbers and IBANs with specs, contracts and lemmas. Its README says no proof has been checked by the Rattle compiler yet, and logs an attempt to bootstrap the compiler on free CI runners.
- [btc-pq-antt](https://github.com/quantumkets385/btc-pq-antt) - A small, unofficial AnTT model of counter syncing for SHRINCS, the hash-based signatures proposed for Bitcoin as BIP-363: a store without key IDs admits a cross-key rollback, while a store that binds each counter to its key makes such a sync fail `antt check`. Pure AnTT with no Rattle-language code; its README calls it an educational experiment.

### Related languages

- [rattle-arm](https://github.com/NianJiuZst/rattle-arm) - An independent language "inspired by" Rattle, implemented in Rust with its own verifier, for ARM64 and x86-64. It is not upstream's compiler and does not use AnTT.
- [RattleScript](https://github.com/bhouston/rattlescript) - Experimental contract verification for JavaScript and TypeScript with Z3, inspired by Rattle.
- [ShakeITS](https://github.com/mateustozoni/shakeits) - Machine-checked `@requires` and `@ensures` contracts for TypeScript and JavaScript, with a Rust core and Z3, inspired by Rattle.

## Articles, videos and discussion

- [Hacker News: Anthropic's Rattle Language](https://news.ycombinator.com/item?id=50953345) - The main thread, about 800 points; one of the authors takes part in it.
- [Three bugs in Anthropic's verified Rattle parser](https://modulovalue.com/blog/bugs-in-a-verified-parser/) - modulovalue's write-up of three parser bugs found the day after the release, with discussion on [Hacker News](https://news.ycombinator.com/item?id=50958822) and [lobste.rs](https://lobste.rs/s/22yiyc/three_bugs_anthropic_s_verified_rattle).
- [r/rust: Anthropic's Rattle Language](https://www.reddit.com/r/rust/comments/1yo3172/anthropics_rattle_language/)
- [Anthropic Rattle in 6 Minutes](https://www.youtube.com/watch?v=KZW4Z11MnuM) - Developers Digest, video.
- [NOUVEAU ! Anthropic lance son Langage de Programmation (Rattle)](https://www.youtube.com/watch?v=-QlMNOe8z_o) - Graven, video in French.
- [Anthropicが"AIのための"プログラミング言語を作ってしまう【Rattle】](https://www.youtube.com/watch?v=BzuD8DhhhA0) - AGIピル, video in Japanese.
- [Rattle, Anthropic의 검증형 시스템 프로그래밍 언어](https://tech.vibequant.cc/tech/anthropic-rattle/) - VibeQuant, article in Korean that covers the release and the first community tools.
- [AI 重构一切：Anthropic 开源 AI 编程语言 Rattle！](https://jianghushinian.github.io/2026/12/20/rattle-hello-world/) - 江湖十年, article in Chinese: what Rattle is, Hello World on a Mac, and a false contract that the proof check stops.
- [Anthropic представила свой язык программирования Rattle](https://habr.com/ru/companies/bothub/articles/1122308/) - Habr, news in Russian with a long comment thread.
- [Hatena Bookmark](https://b.hatena.ne.jp/entry/s/github.com/anthropics/rattle) - Japanese comments on the repository.

## Other lists

- [Awesome Rattle Finance](https://henryzhangpku.github.io/awesome-rattle-finance/) - Quantitative finance projects that use Rattle, with browser labs.
- [Rattle Apps](https://rattleapps.com) - Unofficial directory of Rattle projects that says for each one what its proofs cover and what they leave out, taken from its README and source files, without re-running the proofs.
- [made with rattle](https://madewithrattle.com/) - Unofficial. A catalogue of 20 Rattle programs and proofs (upstream's examples and proof stack, and seven community projects), each with its contract quoted from source and how far its proof reaches as its README states. Nothing on the site was compiled or proved for it.
- [Rattle Index](https://safdafang.github.io/rattle-index/) - Unofficial. Searchable index of over 1,200 Rattle and AnTT repositories, mostly found by a search script, with a JSON export and a static scan of their source for contracts, axioms and unproved targets. Its CI also builds the projects it can on Linux x86-64 and shows whether the checker accepted all, some or none of their proofs; the rest are only scanned.

## Licence

[CC0 1.0](LICENSE). The projects listed here have their own licences.

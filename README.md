# Awesome Rattle

A curated list of sources, papers, tools and community projects for [Rattle](https://github.com/anthropics/rattle), the Rust-like, dependently typed language that Anthropic released on 17 December 2026, and for AnTT, the proof assistant it is built on.

**Unofficial.** This list is not affiliated with, sponsored by or endorsed by Anthropic. Rattle is a research preview: upstream says it is not maintained, not accepting contributions and not security audited, and asks that it not be used for production.

Every entry was opened before it was listed, and each line says what the linked page contains, not what it plans to contain. Entries were last checked on 18 December 2026. See [CONTRIBUTING.md](CONTRIBUTING.md) for the rules.

## Contents

- [Official sources](#official-sources)
- [What to read first](#what-to-read-first)
- [Papers that upstream builds on](#papers-that-upstream-builds-on)
- [Guides and explanations](#guides-and-explanations)
- [Tools](#tools)
- [Community projects](#community-projects)
- [Discussion](#discussion)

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
- [rattlings](https://github.com/fkodom/rattlings) - A Rustlings-style course. It has a setup guide and an outline of about 75 planned exercises; its README says no chapter is written yet.
- [Learn Rattle](https://euansmith2.github.io/learn-rattle/) - Unofficial. A plain-English guide in six pages: an overview with an FAQ, Rattle vs Rust, upstream's build steps with notes for macOS and Windows, a first program and contract, and Rattle with AI agents. Code is quoted from upstream or follows its first programs; nothing on the site was compiled. [Source](https://github.com/EuanSmith2/learn-rattle).

## Tools

All unofficial. None of these is affiliated with Anthropic. The status is what each project's own pages showed when last checked.

- [rattleup](https://github.com/mikamika06/rattleup) - Prebuilt binaries. **Released:** the Rattle compiler for x86-64 Linux, with the standard library and its recorded proofs, in the [`rattle-3237c1496` release](https://github.com/mikamika06/rattleup/releases/tag/rattle-3237c1496) (one install command; built by one bootstrap of the unchanged upstream sources, whose last two stages were equal byte for byte); AnTT (`antt`, `antt-core`) for macOS on Apple silicon and x86-64 Linux in the [`antt-3237c1496` release](https://github.com/mikamika06/rattleup/releases/tag/antt-3237c1496); and a prebuilt runner for upstream's x86 model in the [`x86-run-3237c14` release](https://github.com/mikamika06/rattleup/releases/tag/x86-run-3237c14). **Not released:** the Docker image.
- [hiss](https://github.com/mikamika06/hiss) - A Cargo-like build tool: `hiss new`, `build`, `run`, `test`, with proofs checked by the compiler's own steps and no Bazel. Release `v0.1.1` is a static Linux binary; its README reports 19 checks passing with the real toolchain and seven programs byte-identical to Bazel's.
- [rattle-wasm](https://github.com/mikamika06/rattle-wasm) - The start of a WebAssembly backend: a tool, itself compiled by Rattle, that turns the MIR files the compiler writes into a `.wasm` module. Unverified. Its README reports all 26 of upstream's `tests/first_programs`, 103 of the 122 programs in `tests/programs` and 514 of the 606 programs in upstream's other test folders matching the interpreter, threads included, and lists open tasks. A [demo page](https://mikamika06.github.io/rattle-wasm/) runs a game built with it.
- [elf-in-browser](https://github.com/mikamika06/elf-in-browser) - A page that runs a static x86-64 Linux executable in an x86-64 emulator compiled to WebAssembly, and shows the file's SHA-256. Its demo runs a Rattle-built program.
- [rattle-playground](https://github.com/mikamika06/rattle-playground) - A browser playground. **In development**: the repository has a short README and no public instance.
- [rattle-bench](https://github.com/CS21B043/rattle-bench) - Matrix multiplication and Levenshtein distance in Rattle, C, Rust, Java and Python, from textbook loops to SIMD and threads, timed on free GitHub runners; every language must print the same checksum. The Rattle programs are in the Rust dialect, proved and compiled at `-O3` with upstream's `rattle_binary`. Results, binaries and disassembly are in public Actions runs, with a [write-up](https://dhananjayan.com/blog/rattle-benchmarks). It also releases a compiler bootstrapped from unchanged upstream `3237c1496`, byte-identical to the independent builds reported in [anthropics/rattle#13](https://github.com/anthropics/rattle/issues/13).

- [rattle-assure](https://github.com/EuanSmith2/rattle-assure) - A static auditor in Python that lists what a Rattle project assumes (`proved = False` targets, `unproved` modules, axioms, foreign contracts) and flags clause patterns from upstream's "Contracts that mislead" list; `--base REF` reports contracts weakened since a git ref. It reads build files and source only and does not run AnTT; its tests use fixtures from upstream at `3237c14`.
- [rattle-audit](https://github.com/dhruvildarji/rattle-audit) - Two Python tools for reviewing contracts. `rattle-audit` lists the contracts and definitions that a person has to read, flags some that may say less than they seem to, and compares two versions; it only reads text and proves nothing. `rattle-mutate` breaks function bodies and lists the changes that still pass the prover's trial; it needs Bazel and a built compiler.
- [setup-rattle](https://github.com/CS21B043/setup-rattle) - A GitHub Action that installs a prebuilt compiler for `3237c1496` after checking its SHA-256 (the hash that independent bootstraps reported in [anthropics/rattle#13](https://github.com/anthropics/rattle/issues/13)), fetches upstream's sources at that commit for its Bazel rules, and caches the standard library's proofs. Its test workflow proves, builds and runs an example program. Linux x86-64 runners only.
- [setup-rattle](https://github.com/vibed-and-tested/setup-rattle) - Another GitHub Action with the same name: it installs rattleup's prebuilt compiler, pinned by SHA-256, and proves the files or crate folders you list on every push, without Bazel. Its test workflow proves an example and confirms that a broken copy is rejected. Linux x86-64 runners only. Unofficial.
- [rattle-docker](https://github.com/nwnuyhs/rattle-docker) - A Docker image of the compiler, packaged from rattleup's build, whose CI checks `bin/rattle` against the SHA-256 that independent bootstraps reported. A 90 MB tag builds without proofs and a 4 GB tag checks them. `linux/amd64` only; its README says Apple Silicon is untested. Unofficial.
- [rattle-toolchain](https://github.com/martinshane/rattle-toolchain) - A Docker image of the compiler for upstream `3237c1496`, built from source with kaniko by a pinned recipe and published on ghcr.io, with upstream's prechecked proof pack. Its `rattle` binary has the SHA-256 that independent bootstraps reported in [anthropics/rattle#13](https://github.com/anthropics/rattle/issues/13); the rest of the image has not been rebuilt by anyone else. `linux/amd64` only. Unofficial.
- [maraca](https://github.com/apenugon/maraca) - A Cargo-like package manager, zero-Bazel build/prove/test/bench driver, and source registry ([maraca.dev](https://maraca.dev/)) for Rattle libraries, programs, and standalone AnTT roots, with `Seed.toml` manifests and `Seed.lock` pinning. Static binaries are released for x86-64 Linux and Apple Silicon macOS (tested in CI with no external toolchain dependencies on clean environments) and work with a locally built compiler or optional prebuilt toolchains. Unofficial.
Upstream itself ships [editor grammars for AnTT](https://github.com/anthropics/rattle/tree/main/antt/editors) and a language server (`antt lsp`).

## Community projects

Repositories created since the release that contain Rattle or AnTT code. Most say plainly how far they got, and the lines below repeat that.

### Proofs checked with AnTT

- [proven-fizzbuzz](https://github.com/g-br-l/proven-fizzbuzz) - FizzBuzz without division. The algorithm's proof is checked by AnTT and rechecked by the second kernel; the Rattle program is written but, per its README, not compiled.
- [svm-antt](https://github.com/aeyakovenko/svm-antt) - An experimental, unaudited AnTT model of parts of the Solana runtime, ported from the author's Lean development.
- [percolator-rattle](https://github.com/aeyakovenko/percolator-rattle) - An experimental, unaudited AnTT port of a slice of a perpetuals protocol's specifications, built on svm-antt.
- [rattle-tckn-iban](https://github.com/berkayvuran/rattle-tckn-iban) - Validators for Turkish ID numbers and IBANs with specs, contracts and lemmas. Its README says no proof has been checked by the Rattle compiler yet, and logs an attempt to bootstrap the compiler on free CI runners.

### Programs in Rattle

- [lanternwold](https://github.com/mikamika06/lanternwold) - A 3D voxel sandbox game for the terminal in the Rust dialect, with one module in Rattle syntax that has a contract. Its README reports that the proved build passes (by a script of the compiler's steps and by upstream's Bazel rules, giving the same file), with the same frames and speed as the rustc build; release `v0.1.1` has the binary. A [browser build](https://mikamika06.github.io/lanternwold/) is compiled with rustc.
- [evenstep](https://github.com/ngomes82/evenstep) - The start of a deterministic 2D physics engine: one step function with a contract, a replay test and a Dockerfile pinned to the upstream commit.
- [ri-harness](https://github.com/dpraj007/ri-harness) - A rewrite of a coding-agent harness in Rattle. Early: its README says there is no binary yet and the compiler is being bootstrapped in CI.
- [pocket-snake](https://github.com/Ticklect/pocket-snake) - Snake with its rules in `.rt` files in the Rust dialect. The playable build compiles them with rustc to WebAssembly; its README says the native Rattle build and the proof check are untested.
- [rust-on-rattle](https://github.com/vibed-and-tested/rust-on-rattle) - Twenty small, widely used Rust libraries run through Rattle with their code unchanged. Its README reports 12 that compile, 9 of them proved (memory safety only, on one small test program each), and says what stopped each of the others. Built with rattleup and hiss. Unofficial.
- [rattle-roaringbitmap](https://github.com/OnlyMyRailgun/rattle-roaringbitmap) - An unofficial Rattle library for 32-bit Roaring bitmaps with AnTT proofs for both container conversions and tests for the public set operations.
- [rattle-sha256](https://github.com/martinshane/rattle-sha256) - A SHA-256 library whose one-shot and streaming functions are proved against a FIPS 180-4 specification in AnTT, with a theorem that any split of the input gives the same digest (the library's proofs hold for MIR). Its README reports 22 passing tests including NIST vectors, 32 mutations rejected by the build, and a consumer executable with an unconditional whole-program verdict. Unofficial.
- [rattle-web](https://github.com/martinshane/rattle-web) - A website starter with a GET-only HTTP/1.1 request-head parser and HTML text escaping proved against AnTT specifications, and a server executable whose whole-program verdict passes (`#[never_panics]`, no axioms, no foreign code). Its README reports 50 parser fixtures passing over a real socket and 16 rejected mutations, and calls it a research preview. Unofficial.

### Related languages

- [rattle-arm](https://github.com/NianJiuZst/rattle-arm) - An independent language "inspired by" Rattle, implemented in Rust with its own verifier, for ARM64 and x86-64. It is not upstream's compiler and does not use AnTT.

## Discussion

- [Hacker News: Anthropic's Rattle Language](https://news.ycombinator.com/item?id=50953345) - The main thread; one of the authors takes part in it.
- [r/rust: Anthropic's Rattle Language](https://www.reddit.com/r/rust/comments/1yo3172/anthropics_rattle_language/)

## Licence

[CC0 1.0](LICENSE). The projects listed here have their own licences.

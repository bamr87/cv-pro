# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

### Added

- `CHANGELOG.md`, in Keep a Changelog format.
- `LICENSE` file (MIT).
- Projects: nine open-source entries beside the engagement portfolios (the bamr87 fleet hub, djangoerp, fredgar-ai, zer0-CMS, zer0-mistakes, IT-Journey, githubai, ragio-ai, CSV Grid Editor), curated from the hub's `_data/cv_portfolio.json`; the section is now "Projects - Enterprise Systems & Open Source".
- Skills: the stacks the GitHub record shows in 2024–2026, each checked against the repos' own dependency or infrastructure files: TypeScript, SQLite, Redis, Neo4j, Qdrant, GitHub Actions, Docker Compose, OpenTofu, Azure Bicep, OpenTelemetry/Prometheus/Grafana, release-please, a new Frameworks group, and Claude Code, MCP, LangGraph/CrewAI, LlamaIndex, Ollama and Whisper under AI Engineering. Four new core strengths.
- BASH Consulting: two bullets for the open-source fleet and the platform engineering behind it; the summary says the same.

### Changed

- `cv.tex`: no forced page break before Projects, which left half a page empty and pushed Strengths onto a page of its own.

### Fixed

- Experience: restored the 36 role bullets that the 2025-08-21 section refactor (`e58e2f0`) dropped. Valmont is back to 12 bullets, AsteelFlash to 9, QAD to 8, Wolters Kluwer to 5, Infor to 4, AESSE to 12, and the Navistar ERP and intern roles to 6 and 5, transcribed from the 2025-08-15 `cv.tex`. `cv.pdf` is recompiled from the data.

## History

No versions have been tagged yet. The project started on 2021-11-10 and has 26 commits on `main`. The most recent changes:

- 2026-10-17: docs(readme): align README with the portfolio standard ([#15](https://github.com/bamr87/cv/pull/15))
- 2026-10-14: ci: pause schedules while Actions billing is blocked (bamr87/bamr87#268) ([#13](https://github.com/bamr87/cv/pull/13))
- 2026-09-12: style(markdown): one paragraph per line + CI enforcement ([#12](https://github.com/bamr87/cv/pull/12)) (×2)
- 2026-08-20: chore(ci): bump GitHub Actions to latest major versions ([#11](https://github.com/bamr87/cv/pull/11))
- 2026-08-20: feat: single-source restructure — generated LaTeX sections + VS Code as the main editor ([#9](https://github.com/bamr87/cv/pull/9))
- 2026-08-19: fix(ci): pages:write for the publish build job; add missed jd/README.md ([#8](https://github.com/bamr87/cv/pull/8))
- 2026-08-19: feat: merge cv-builder-pro's engine — the CV build/maintain/publish machine ([#7](https://github.com/bamr87/cv/pull/7))
- 2026-08-07: chore: adopt standardization baseline (claude) ([#6](https://github.com/bamr87/cv/pull/6))
- 2026-08-06: chore: bump GitHub Actions to latest stable versions ([#5](https://github.com/bamr87/cv/pull/5))
- 2026-07-16: chore: adopt standardization baseline (editorconfig,ci,agent-context,claude) ([#2](https://github.com/bamr87/cv/pull/2))
- 2026-07-16: chore: adopt standardization baseline (editorconfig,agent-context) ([#1](https://github.com/bamr87/cv/pull/1))
- 2025-11-08: Update CV files: increment page count, add new sections, and adjust log details
- …and 13 earlier changes.

The full record is in the [commit history](https://github.com/bamr87/cv/commits/main) and the [merged pull requests](https://github.com/bamr87/cv/pulls?q=is%3Apr+is%3Amerged).

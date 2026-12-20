# Changelog

## [0.4.0](https://github.com/bamr87/cv-pro/compare/v0.3.3...v0.4.0) (2026-12-19)


### Added

* **cv:** restore the dropped experience and present the open-source fleet and current skills ([911cdd0](https://github.com/bamr87/cv-pro/commit/911cdd09e7ae91a206ae8cffb2be227db07e67e7))


### Documentation

* retire the cv-builder-pro and bamr87/cv links, state the Pages and prose-gate facts ([e858c2a](https://github.com/bamr87/cv-pro/commit/e858c2aeb128073b6a4118d626f94a75f0df2aa3))

## [0.3.3](https://github.com/bamr87/cv-pro/compare/v0.3.2...v0.3.3) (2026-12-17)


### Fixed

* **cv:** point the published site's footer at cv-pro ([791b53a](https://github.com/bamr87/cv-pro/commit/791b53ae48b55017984aa078020ad90b7de45bd6))

## [0.3.2](https://github.com/bamr87/cv-pro/compare/v0.3.1...v0.3.2) (2026-12-08)


### Fixed

* **app:** a draft date never costs the user their CV ([6a669e7](https://github.com/bamr87/cv-pro/commit/6a669e7e9c984e75cd7f3b94a525ebae5fe4991c))
* **app:** export Markdown and ASCII through the CV machine's exporters ([840f226](https://github.com/bamr87/cv-pro/commit/840f22605dfb4d72a0a68464dc9d526902784828))
* **app:** export Markdown and ASCII through the CV machine's exporters ([13d746a](https://github.com/bamr87/cv-pro/commit/13d746ac87c3f04df8441fbca2d4af636e2b9235)), closes [#28](https://github.com/bamr87/cv-pro/issues/28)
* **app:** keep the saved login out of the API key field and count every allow rule ([4e879b5](https://github.com/bamr87/cv-pro/commit/4e879b5d7780bac24b5da7721de3cad35d351de4))
* **app:** mask the AI API key input and commit owner-only Firestore rules ([e5f8a40](https://github.com/bamr87/cv-pro/commit/e5f8a40f01edc30991d7a5b4aa7185946c7ddd74))
* **app:** stop the persisted CV guard and export losing data ([df27313](https://github.com/bamr87/cv-pro/commit/df27313b34ebce1a2485e285f03480396abb652c))
* **app:** use vitest 3, which installs on the CI's Node 20 without a lockfile ([05eca4e](https://github.com/bamr87/cv-pro/commit/05eca4ef9899cb6cfd2528590b6df1950832e561))
* **app:** validate imports and stored CV against the JSON Schema; drop unused zod ([d0c5dce](https://github.com/bamr87/cv-pro/commit/d0c5dced1dad9ab0d4d527ec16b5adc40512360f))
* **cv:** keep typed line breaks in the ASCII export and tighten the exporter test ([cdab8c3](https://github.com/bamr87/cv-pro/commit/cdab8c3605cec2450a9942a17c09fc8087dbee68))
* **deps:** move vitest to ^4.1.11 for the path traversal advisory ([0887702](https://github.com/bamr87/cv-pro/commit/0887702dd081792a41507df39f0ce6629a1cedd7))
* **deps:** move vitest to ^4.1.11 for the path traversal advisory ([208ff22](https://github.com/bamr87/cv-pro/commit/208ff22b0db88a8d54e41f9e6908566fbe30be8c))

## [0.3.1](https://github.com/bamr87/cv-pro/compare/v0.3.0...v0.3.1) (2026-11-27)


### Documentation

* assign FR1–FR6, add planned CVPRO-008..009, fix stale pointers ([e248889](https://github.com/bamr87/cv-pro/commit/e248889739e1f8802e789038a6c2a8dc08426fa5))
* record amendment 0002 as ratified and mark CVPRO-007 shipped ([3ec871d](https://github.com/bamr87/cv-pro/commit/3ec871dc9c1ca03d3c05acb0cea3fc3f28fbe799))

## [0.3.0](https://github.com/bamr87/cv-pro/compare/v0.2.0...v0.3.0) (2026-11-18)


### Added

* **app:** mount the fleet page-feedback widget ([9a4da9b](https://github.com/bamr87/cv-pro/commit/9a4da9b6635a8ee8ad3b422897623496622c3b38))
* **app:** mount the fleet page-feedback widget ([c03aea3](https://github.com/bamr87/cv-pro/commit/c03aea3d4679640d46dca09b4359383860525fb8))


### Documentation

* **constitution:** state the missions in §1 (amendment 0002) ([a9d4816](https://github.com/bamr87/cv-pro/commit/a9d4816e7e20d0d4b80900fa672d9d8c1122b12e))
* **constitution:** state the missions in §1 (amendment 0002) ([21078d9](https://github.com/bamr87/cv-pro/commit/21078d92ac30548b1aba1b7e82f0c35459ec1486))
* regenerate the docs index and give the amendments log a summary line ([df6b653](https://github.com/bamr87/cv-pro/commit/df6b653f8bf66cfd8bf66ab751a6bc56faa0819b))
* regenerate the docs index and give the amendments log a summary line ([844904a](https://github.com/bamr87/cv-pro/commit/844904a5d8cceb33dde10a3f34336455aa004c52)), closes [#14](https://github.com/bamr87/cv-pro/issues/14)

## [0.2.0](https://github.com/bamr87/cv-pro/compare/v0.1.0...v0.2.0) (2026-10-30)


### Added

* **export:** cv.json import/export — round-trip with the bamr87/cv machine (bamr87/cv-builder-pro[#57](https://github.com/bamr87/cv-pro/issues/57)) ([33dcad7](https://github.com/bamr87/cv-pro/commit/33dcad7e9bdfde2880e15e487a2cacbfb88c9935))
* merge cv-builder-pro's engine — the CV build/maintain/publish machine (bamr87/cv[#7](https://github.com/bamr87/cv-pro/issues/7)) ([133e44a](https://github.com/bamr87/cv-pro/commit/133e44a6afd3b2d5b0f811e84a618be3d2fcc534))
* single-source restructure — generated LaTeX sections + VS Code as the main editor (bamr87/cv[#9](https://github.com/bamr87/cv-pro/issues/9)) ([19ea2a4](https://github.com/bamr87/cv-pro/commit/19ea2a419d0da2875b015ed8e9a4e8cac80f51a7))


### Fixed

* **ci:** pages:write for the publish build job; add missed jd/README.md (bamr87/cv[#8](https://github.com/bamr87/cv-pro/issues/8)) ([b6bd70b](https://github.com/bamr87/cv-pro/commit/b6bd70bf7c4a95dfce3ae4d1c2d9a29e1c9f8742))
* **release:** skip release-please when it has no credential to open the PR ([0987896](https://github.com/bamr87/cv-pro/commit/0987896395fe2700500fffb771552d078d96a0ee))
* **release:** skip release-please when it has no credential to open the PR ([2bc561d](https://github.com/bamr87/cv-pro/commit/2bc561db3ad341cc15186cb6466283a00acce28c))


### Documentation

* add feature catalog, constitution and amendments; link PRD ([#4](https://github.com/bamr87/cv-pro/issues/4)) ([40ee4bc](https://github.com/bamr87/cv-pro/commit/40ee4bceccd90821a106db404de1f055f5acff28))
* add LICENSE and CHANGELOG.md (bamr87/cv[#16](https://github.com/bamr87/cv-pro/issues/16)) ([5c38290](https://github.com/bamr87/cv-pro/commit/5c3829075cda5a1fa035f4917b845241914359fd))
* **changelog:** add CHANGELOG.md in Keep a Changelog format (bamr87/cv-builder-pro[#89](https://github.com/bamr87/cv-pro/issues/89)) ([9b98bb6](https://github.com/bamr87/cv-pro/commit/9b98bb679b6c98433159f7be9f5b04cf4751e06e))
* **claude:** fill in the cv-builder-pro project guidance ([ee5fab3](https://github.com/bamr87/cv-pro/commit/ee5fab3785176d2df0acd91c096f8c22d6142a87))
* harmonize documentation to the fleet docs framework ([#5](https://github.com/bamr87/cv-pro/issues/5)) ([4cd684b](https://github.com/bamr87/cv-pro/commit/4cd684bda3927732d56409eeb880d5159ff2f1d9))
* **readme:** align README with the portfolio standard (bamr87/cv-builder-pro[#88](https://github.com/bamr87/cv-pro/issues/88)) ([b89b746](https://github.com/bamr87/cv-pro/commit/b89b746ec070b08bd4d0394da8ccb0d4fef1eb98))
* **readme:** align README with the portfolio standard (bamr87/cv[#15](https://github.com/bamr87/cv-pro/issues/15)) ([c32b0b7](https://github.com/bamr87/cv-pro/commit/c32b0b75ee32ce120c026bb9d9e4b74e09bcec80))

## Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

Each half keeps its own history as well: [`cv/CHANGELOG.md`](cv/CHANGELOG.md) and [`app/CHANGELOG.md`](app/CHANGELOG.md) carry the record of the two repositories this one consolidates.

## Unreleased

### Added

- Root `AGENTS.md` (with `CLAUDE.md` as its pointer), `CHANGELOG.md`, the fleet `.editorconfig`, and a fuller `.gitignore`.

## History

No versions have been tagged in this repository yet. The full record is in the [commit history](https://github.com/bamr87/cv-pro/commits/main) and the [merged pull requests](https://github.com/bamr87/cv-pro/pulls?q=is%3Apr+is%3Amerged).

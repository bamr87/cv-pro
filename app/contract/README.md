# contract/ — the CVData contract

`cv.schema.json` is a **byte-identical vendored copy** of [`cv/data/cv.schema.json`](../../cv/data/cv.schema.json) — the `cv/` half of this repository is the source of truth for the CVData shape this app edits and exports.

`npm test` (`scripts/contract-check.mjs`) gates this repo against it: the Cypress fixture must validate against the schema, and every property the schema declares must exist in `src/types/cv.ts`. So a contract change that lands in `cv/` without landing here turns CI red (the root `ci.yml` also runs `cmp` on the two files) — and a local type change the schema doesn't know about fails immediately.

Updating the contract (always backward-compatibly, per the contract rule):

1. Land the change in `cv/` first (`cv/builder/types.ts` + `cv/data/cv.schema.json` + its validator).
2. Copy the schema here verbatim: `cp ../cv/data/cv.schema.json contract/cv.schema.json` from `app/` (keep it byte-identical; the root CI's `cmp` fails otherwise).
3. Mirror the shape in `src/types/cv.ts` (+ forms/serializers as needed) and run `npm test`.

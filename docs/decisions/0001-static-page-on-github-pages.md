# 0001 — A single static page on GitHub Pages

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

The infographic is a public, read-only explainer with no data to store, no users and no server
logic. All figures are computed in the browser from a few physical formulas. It started as a
Claude artifact and should be shareable at a stable public URL.

## Decision

Keep it as one self-contained `index.html` (inline CSS and JavaScript, no build tooling) and
deploy it to GitHub Pages with a GitHub Actions workflow that stamps the version from
`package.json` (plus the short commit id on untagged builds) into the page footer and into a
static `health.json`.

## Alternatives considered

- **A framework app (Vite, Blazor) on the VPS** – rejected: a build pipeline, a container and a
  server to maintain for a page that has no server-side behaviour.
- **Pages served straight from the branch** – rejected: there would be no build step to stamp the
  version, which would then have to be a hand-kept constant.

## Consequences

- Deliberate departures from the global app standards, because there is no server:
  - `GET /health` is replaced by the static file `health.json` with the same JSON shape
    (`status` is always `Healthy`; it proves which build is deployed).
  - There is no application log and no Logs page: nothing runs on a server, and the page
    collects nothing about its visitors.
- Hosting is free and needs no maintenance; a deploy is a push to `master`.
- Releases must push the `v<version>` tag before `master`, so the deploy run sees the tag and shows
  the plain version.

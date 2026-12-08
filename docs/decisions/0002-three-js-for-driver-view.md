# 0002 — Three.js for the 3D driver's view

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

The driver's-view section shows a speeding car passing you as seen from the driver's seat,
including the rear-view and side mirrors. A flat 2D canvas drawing of the car never looked
convincing: it had no real perspective, lighting or reflections, and the mirrors had to fake
their own projection.

## Decision

Render that one section with Three.js r128 (the UMD build from cdnjs, no bundler): a lit scene
with a procedurally modelled car (extruded body and cabin, glass, lights, wheels), shadows and an
environment map. The mirrors are extra cameras rendered into render targets and shown
horizontally flipped on screen-space quads; the cockpit (pillar, dashboard, mirror housings) is a
2D canvas overlay. The other sections stay SVG/HTML.

## Alternatives considered

- **Improve the 2D canvas drawing** – rejected after two attempts: it still read as flat.
- **A ready-made glTF car model** – rejected: it adds a binary asset with its own licence and a
  loader, for little gain over a procedural model.
- **A newer Three.js (ES modules)** – rejected for now: it would need an import map or a bundler;
  the UMD build keeps the page a single file with a plain `<script>` tag.

## Consequences

- The page depends on cdnjs for this section; if Three.js does not load, the section shows a short
  message and the rest of the page still works.
- The animation runs only while the section is on screen, to keep phones cool.
- Upgrading past r128 means moving to ES modules (and `outputColorSpace` instead of
  `outputEncoding`).

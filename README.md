# BeamLab

Browser-first general 3D beam modelling and visualization research application. Development prototype; not a validated engineering solver or design tool.

This repository contains original application code and synthetic examples only. No client/project data, private knowledge records, or third-party reference documents.

## Current scope
W0/W1: editable straight-member model, reference geometry/axes, mesh export, manufactured result replay and exact sample inspection. No actual FEA, real stress results, or marine loading yet.

## Run
Open `index.html` in a modern browser or serve the repository locally with `python -m http.server 8000`. GitHub Pages can serve the same static entry point once configured.

## Development
The headless contract/geometry core is separate from the editor and renderer. Run `python build.py` to regenerate the entry point; `node --test tests/native.test.js` for native adapter tests. Browser test requires Playwright and Chromium. Rendering smoke test requires @napi-rs/canvas. No engineering qualification is claimed.

Roadmap: independent local linear beam mathematics → assembly → linear dynamics → finite rotations/nonlinear dynamics → contact/cables → marine environment → full-line research benchmarks.

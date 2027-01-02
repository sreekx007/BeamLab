# BeamLab

Browser-first general 3D beam modelling and visualization research application. Development prototype; not a validated engineering solver or design tool.

This repository contains original application code and synthetic examples only. No client/project data, private knowledge records, or third-party reference documents.

## Current scope
W0/W1: editable straight-member model, reference geometry/axes, mesh export, manufactured result replay and exact sample inspection. W2.1–W2.4: local 12-DOF linear elastic Euler–Bernoulli stiffness, fixed-reference transformation, dense global stiffness and load assembly, homogeneous support partition and constrained static displacement/reaction solution. W2.5: signed six-component section actions at element stations. W2.6: physical static candidate viewer with exact signed station actions, global reactions, and scaled deformed centreline. No real stress results or marine loading yet.

## Run
Open `index.html` in a modern browser or serve the repository locally with `python -m http.server 8000`. GitHub Pages can serve the same static entry point once configured.

## System architecture
The [system architecture v0.1](docs/architecture/README.md) and [module registry](docs/architecture/module-registry.json) define target boundaries, dependencies, and incremental migration from W2.4. Planning only; no code refactoring or engineering qualification implied.

## Development
The headless contract/geometry core is separate from the editor and renderer. Run `python build.py` to regenerate the entry point; `node --test tests/native.test.js` for native adapter tests. Browser test requires Playwright and Chromium. Rendering smoke test requires @napi-rs/canvas. No engineering qualification is claimed.

Run `node --test tests/elastic-element.test.js` for the W2.1 element gate (independent energy, all-entry quadrature, rigid modes, signs and input rejection). The synthetic fixture and proposed thresholds are in `fixtures/w21-element.json`. These checks are numerical verification for the specified cases, not engineering certification.

Run `node --test tests/frame-transform.test.js tests/elastic-element.test.js` for W2.2 and W2.1 regressions. W2.2 checks arbitrary orientation, all four transform blocks, global stiffness, work/energy, rigid kinematics, endpoint reversal and failure guards against a frozen synthetic plan. The assembled rotated-cantilever test remains pending.

Run `node --test tests/static-assembly.test.js tests/frame-transform.test.js tests/elastic-element.test.js` for W2.3 and preceding regression gates. Candidate assembly requires exact model/mesh fingerprints and explicit preview-as-dead-global load interpretation; 600 DOF dense limit; disconnected components reported, not stabilized or solved. No engineering result is produced. The future nonlinear architecture uses corotational formulation and unit-quaternion orientation storage; not implemented yet.

Run `node --test tests/static-solver.test.js tests/static-assembly.test.js tests/frame-transform.test.js tests/elastic-element.test.js` for W2.4 and preceding regressions. Diagonal-equilibrated Cholesky with explicit pivot and residual/force-moment balance guards; no stabilization or general condition-number certification. Independent straight and inclined cantilever, connected frame and simply supported benchmarks. 600 DOF dense limit. No physical UI result or member station diagrams yet.

W2.5: [section force recovery](docs/section-forces.md) from W2.4 accepted snapshots. Independent signed cut benchmarks and input guards. Run `npm test` for all 45 native regression tests. W2.6: [physical static viewer](docs/physical-static-view.md); model/replay remain distinct. Browser/mobile acceptance is pending.

Roadmap: independent local linear beam mathematics → assembly → linear dynamics → finite rotations/nonlinear dynamics → contact/cables → marine environment → full-line research benchmarks.

W3.1–W3.3: [dry linear mass and modal analysis](docs/linear-dynamics-modal.md). Consistent and HRZ-like lumped mass, global mass assembly and uniform base acceleration equivalent loads, symmetric generalized eigenproblem with mass-normalized modes. Headless candidate (120 free DOFs); modal viewer and time integration are future gates. Run `npm test` for 53 native tests.

W3.4–W3.5: [modal viewer, free-body modes and undamped Newmark time integration](docs/w34-w35-modal-transient.md). Run modes in the existing browser model; select and animate illustrative mode shape. Physical transient solver is headless with explicit exact sampled loads, settings and result contracts; full transient UI deferred to interface review. 60 native tests.

## Parametric workbench (UI review)
[Open the parametric workbench](workbench/index.html) on GitHub Pages or a local HTTP server. Ten editable structure presets, section definitions, load and support editors, reused SSKM-Tools Frame3D viewer with live pop-out, and candidate static/modal/transient runs. See [scope, load-approximation limits and verification](docs/parametric-workbench.md). Classic workbench remains available.

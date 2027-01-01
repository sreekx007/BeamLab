# BeamLab system architecture v0.1

Adopted for development planning, 2027-01-02. Baseline: W2.4, `892ece56b2ef06a2476adde93701a1a304ecb8ec`. This is a target architecture, not a statement that the modules or APIs already exist. BeamLab remains a research prototype, not a qualified engineering solver. The stable browser build and verified numerical implementation are not relocated by this increment.

## 1. Layers and responsibilities

| Layer | Owns | Must not own |
|---|---|---|
| L1 Presentation | Editor, camera, rendering, playback, plots and explicit run submission | Engineering coordinates transformed by camera, residuals or physical force calculation |
| L2 Engineering definition | Editable geometry, component identity, material/section references and interface definitions | Solver DOF or integration state |
| L3 Analysis modelling | Immutable mesh, idealization, node/member/element/station mapping, DOF/constraint declarations | Browser state or physical component redesign |
| L4 Physics | Element, material, load, contact and environmental contributions | Global iteration policy, UI, file I/O in kernels |
| L5 Numerical solution | Assembly, equation space, linear algebra, integration, trial/commit state and convergence | Domain-specific case scheduling or rendering |
| L6 Simulation orchestration | Run configuration, compatible module composition, scenarios, coupling, time/load scheduling, study execution | Constitutive law, element math, independent check criteria |
| L7 Results | Accepted frames, recovery, signed field/unit metadata, history and extrema | Re-solving, display interpolation as calculated evidence |
| L8 Verification | Independent oracle comparisons, criteria, scope and evidence | Hiding unsupported/failing cases or conferring engineering approval |
| X Infrastructure | Contracts, identities, revisions, units, storage adapters, diagnostics infrastructure | Domain physics or implicit engineering defaults |

The SSKM knowledge/governance plane is external to BeamLab runtime. The application can use explicitly versioned, reviewed settings through data contracts without requiring a live knowledge graph or access to private information.

## 2. Flow and dependency direction

```mermaid
flowchart TD
    Editor --> Definition --> AnalysisModel
    AnalysisModel --> Run
    Run --> Physics
    Run --> Numerical
    Physics --> Contributions[Typed contributions]
    Contributions --> Numerical
    Numerical --> AcceptedState
    AcceptedState --> Recovery --> ResultStore --> Viewer
    ResultStore --> Verification
    Verification --> Evidence
    Run --> Evidence
```

This is data/control flow, not the import graph. For the target consumer-to-provider dependency graph and current file mapping see [module-registry.json](module-registry.json). Providers must not import their consumers. The run composition root chooses physics providers and supplies their contributions to generic assembly; it is not a solver kernel. Result recovery receives committed state and immutable geometry, not the renderer. Visual display has no numerical authority. No physics module may import the editor, viewer, run driver or verification harness. Cross-cutting contracts can be imported by all; source dependencies must remain acyclic. Validation must reject unsupported options, not silently downgrade.

## 3. Module inventory and target paths

| contracts | X | partial | src/contracts/ | W0/W2.6 |
| identity-units | X | partial | src/shared/ | W2.6 |
| engineering-model | L2 | partial | src/engineering/ | W2.6 |
| analysis-model | L3 | partial | src/model/ | W2.6/W3 |
| kinematics | L4 | partial | src/physics/kinematics/ | W4 |
| material | L4 | planned | src/physics/material/ | W4+ |
| beam | L4 | partial | src/physics/beam/ | W3/W4 |
| cable | L4 | planned | src/physics/cable/ | W6 |
| rigid-joint | L4 | planned | src/physics/interactions/ | W5+ |
| environment | L4 | planned | src/physics/environment/ | W7 |
| marine-loads | L4 | planned | src/physics/marine/ | W7 |
| contact | L4 | planned | src/physics/contact/ | W6/W7 |
| equation-system | L5 | partial | src/numerics/assembly/ | W3 |
| linear-algebra | L5 | partial | src/numerics/linalg/ | W3 |
| solution-strategy | L5 | partial | src/numerics/strategies/ | W3/W4/W5 |
| state-store | L5 | planned | src/numerics/state/ | W3/W4 |
| orchestrator | L6 | partial | src/run/ | W2.6/W3 |
| result-recovery | L7 | partial | src/results/recovery/ | W2.5 |
| result-store | L7 | partial | src/results/store/ | W2.6 |
| verification | L8 | partial | src/verification/ | W2.5+ |
| editor | L1 | partial | src/ui/editor/ | W2.6 |
| viewer | L1 | partial | src/ui/viewer/ | W2.6/W3 |
| external-adapter | L6 | planned | src/adapters/ | W7+ |

"Partial" means an observed file provides some responsibility, not a complete target module or validation claim. Several responsibilities are intentionally co-located in the current implementation. See the registry for observed paths and the target dependency graph. Future subdirectories are proposals; keep existing entry points and the generated single-file browser build compatible through staged adapters. The current browser build embeds only core and app plus contracts/fixtures, not the W2 solver.

## 4. Boundary contracts (design specification, not implemented APIs)

All exchanged records need schema/version, stable IDs, identity fingerprints, explicit units and coordinate conventions, supported capability declarations, and meaningful missing/unsupported status. A numerical input snapshot is immutable; no material or component object is shared as mutable state across runs. A physical member ID is not a mesh element ID. Never merge nodes solely because their coordinates coincide.

| Boundary | Required information and failure behavior |
|---|---|
| Engineering definition → analysis model | Exact definition revision; physical/member to element and node mapping; local frame convention, material/section snapshot and discretization; fail on unknown references or invalid geometry |
| Analysis model → run | Model/mesh fingerprints; independent variables (physical seconds vs static factor vs travel distance); constraints/initial conditions, capability ID, loads and declared conventions; reject incompatible methods or revisions |
| Physics → assembly | Element/interaction ID, ordered DOF indices, local/global basis, generalized actions/residual contributions, optional tangent/mass/damping with explicit term ownership; dimensions and sign convention; block missing derivatives needed by chosen strategy |
| State ↔ physics | Run-scoped state at last accepted step and explicit trial state; update returns trial candidate; only driver-authorized acceptance commits; failed step must restore all material/contact/control state |
| Assembly → solver | Equation map, residual and matrix class (symmetric/indefinite/etc.), constraint strategy, scales, solver controls and status; no hidden stabilization or zero bending substitutions |
| Solver → run | Accepted or blocked outcome, diagnostics, convergence status, reaction convention, force/moment error basis, actual accepted step/time, attempts; rejected trial not valid result |
| Run → recovery/store | Immutable accepted model/mesh/run/method revisions, state, exact frame/station samples, missingness, fields and units; W2.5 signed section cuts distinguish end actions from section action signs |
| Result store → viewer | Exact IDs and timestamps, field units/signs/frames, physical or manufactured role, stale/failed/incomplete flags; visual interpolation and exaggeration labeled and never treated as solved data |
| Results → verification | Pinned benchmark, independently derived expected values, predefined tolerances and norm/units, applicable domain and separate numerical/engineering acceptance |

Conceptual contribution contract (names illustrative, not a frozen runtime schema):

```ts
type Contribution = {
  providerId: string; entityId: string;
  dofIndices: readonly number[]; frameId: string;
  terms: readonly Term[]; // each declared internal/external/inertia/damping/constraint
  trialState?: unknown; diagnostics: readonly Diagnostic[];
};
```

Each Term declares kind, ordering, quantities, units, sign, basis and optional consistent derivative. Define one run residual convention (e.g. external minus internal minus inertia minus damping, with constraint terms explicitly owned); never add an effect twice. Dynamic/generalized-coordinate mappings and finite-rotation update are to be independently derived before implementation. Rigid motion must remain physically admissible; static singular cases block rather than invent fixities. For coupled providers declare feedthrough, update order, state ownership, time and mesh mapping and residual acceptance. Where v_B = H v_A applies, validate load transfer Hᵀ and virtual power; for finite rotations derive the configuration-dependent generalization separately.

## 5. Extending the application

- Add physics by registering a capability and implementing its contribution interface. Freeze independent oracles first; keep single-provider tests separate from coupled benchmarks. State and units/frames are explicit. Do not implement a fresh time integrator in each load module.
- Add a numerical method by defining matrix/constraint compatibility, assumptions, acceptance, derivative and state-rollback behavior. Keep factorization out of element kernels. Dense Cholesky is the current restricted baseline; future sparse/indefinite solvers require separate tests.
- Add external solver/CFD providers behind adapters. Record solver version, input/output mappings, reference frames, interpolation, fidelity, data ownership and exact run manifests. Prescribed fields first; two-way coupling only after synchronization and coupling residual tests. A display water plane is not a hydrodynamic load.
- Model edit invalidates dependent results using their fingerprints; never overwrite old evidence with new results. Store authoritative solved samples and optionally decimated render samples with clear provenance.
- Verification is cross-cutting: freeze hypotheses, oracle, units and tolerances before implementing; record regressions, blocked cases, failures and human visual review. Independent reference and engineering validation are separate from an internal regression pass.

## 6. Incremental migration

| Gate | Implement / separate | Do not change without a new gate |
|---|---|---|
| W2.5 | Standalone signed section-force recovery from accepted W2.4 end actions/displacements; independent N/V/T/M cut equilibrium and analytical benchmarks | Existing verified stiffness, transforms or numerical tolerances |
| W2.6 | Physical static-result schema, exact source identity, stale flags; split result adapter/viewer responsibility, validate actual diagrams visually and numerically | Manufactured playback relabeled as physical |
| W3 | Dedicated mass, DOF/inertia mapping, linear solver utility and time-integration/run adapters; modal and time-step convergence tests | Implicit mass or unsupported prescribed motion |
| W4 | Corotational kinematics + unit-quaternion orientation convention; material/element interfaces and accepted/trial state | Euler-angle substitutions or inherited linear-rotation validation |
| W5 | Finite-rotation dynamics, consistent inertia/tangent, rollback and momentum/energy tests | Treating static increment as physical seconds |
| W6 | Separate tension-only cable, moving contact, friction and seabed providers, own tests | Artificial positive cable bending or undocumented constraints |
| W7 | Independent field provider, wet geometry, marine contributions, coupling; common simulation clock and offshore scene | Double-counted added mass; untested co-simulation |
| W8 | Full-line/deployment orchestration, exact reference geometry and matched independent benchmarks; parametric export only after evidence gate | Inherited validation from 2D overbend |

For each moved module: pin predecessor revision, preserve existing public APIs or provide a compatibility façade, move only one cohesive responsibility, run affected and previous regression gates, verify browser build if affected, and document the mapping and gap. New APIs become frozen only with the implementation/test gate. Do not create empty framework classes simply to match the target diagram.

## 7. Current gaps

W2.4 is constrained dry linear small-displacement, 600 dense DOF cap; no physical browser result. No dynamic, nonlinear, cable, contact or marine implementation. Current core combines geometry and results and current static solver combines factorization, orchestration and diagnostic end actions. Maintain prototype until migration is justified. Architecture registry checks validate graph references, acyclicity and observed file presence only; no numerical test has been run by this documentation increment.

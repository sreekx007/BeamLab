# W2.5 — Signed section force recovery

Candidate headless implementation of the E2.4.A L7 `result-recovery` module at `src/results/recovery/section-forces.js`. Existing W2.1–W2.4 kernels and UI unchanged. This is not a browser result contract or engineering qualification.

## Sign convention

A section at element coordinate x from end i has the positive local x cut face of the left segment. The six actions are [N,Vy,Vz,T,My,Mz] in the **reference element frame**, N positive in tension, moments positive by the right-hand rule. These are the resultant forces and moments applied to the left part, not a pair of nodal end actions.

Let p_i and p_j be the W2.4 element-end actions (forces applied to the element) transformed from global to reference local, with order force then moment. No forces/moments act between nodes in W2.4. By right segment equilibrium,

- F(x) = F_j;
- M(x) = M_j + (L-x)e_x × F_j;
- hence N, Vy, Vz, T are constant; My = M_jy - (L-x)Vz and Mz = M_jz + (L-x)Vy.

By left segment equilibrium, F(x) = -F_i and M(x) = -M_i + x e_x × F_i. Both expressions must agree within declared guards. At x=0 and x=L cut actions approach -p_i and +p_j respectively. A member's positive local axis follows its i→j orientation. Do not average neighboring member or element endpoint records. Even if coordinates coincide, preserve separate IDs and one-sided samples (i_plus, j_minus); a point force can produce a shear jump and a point couple can produce a moment jump. The cut convention is not the convention for the negative cut face of the right segment.

## Interface / dependency boundary

```js
const Recovery = require('../src/results/recovery/section-forces.js');
const sectionActions = await Recovery.recover(modelText, meshText,
  solutionText, schemas, {
    loadInterpretation: 'constant_preview_as_dead_global_for_candidate',
    stationFractions: [0, 0.25, 0.5, 0.75, 1]
  });
```

Inputs are exact serializations of the validated model, mesh and accepted W2.4 solution (use the existing core serializer); the returned candidate carries SHA-256 of all three, section components, units, local reference axes, element/member and node identity, reference stations and explicit side. Fractions strictly increase, include both endpoints, and are limited to 101 samples per element. Member station coordinates are preserved with no time metadata. Deterministic member and station order. The module does not solve again or mutate inputs. It imports the existing model/geometry, fixed-frame transform and linear beam kernel as transitional providers, consistent with the L7 dependency boundary. W2.6 will define a separate physical-result contract.

Checks include exact model/mesh pairing, supported load scope, accepted candidate kind/status, element/DOF and constraint identity, finite data, local Kq versus supplied end actions, two-sided cut equilibrium and assembled nodal action versus declared loads and support reactions. Conservative absolute floors 1e-6 N and Nm plus relative 1e-8 scaling by end-action force/moment and lever length; these are numerical consistency checks, not a general condition estimate or authenticity check of imported data. The caller must supply the actual accepted W2.4 run. No distributed loads, releases, nonlinear stress or strain, inertia, contact, marine effects or arbitrary rotation representation. All W2.4 limitations apply.

## Frozen independent numerical checks

[Fixture](../fixtures/w25-section-forces.json), SHA-256 `4f2966110b84b0fed91b5416ef5b1f112564ebe1bfe43e3509f8ad89f8f5f4e7`, established locally before coding. Applied loads and hand-cut equilibrium (not the production end actions) supply the analytical oracle. 39 solve/recovery cases across mesh subdivisions 1/2/4, 525 station comparisons, 12 invalid-input probes rejected; 40 native tests passed (7 new + 33 preceding). On Node v24.24.0 maximum independent force error 2.53e-9 N and moment error 1.25e-9 Nm against 1e-5 N/Nm absolute limits. Inclined and reversed axes, all six independent signed loads, combined load, zero, compression, L-frame, and simply supported midpoint load are covered. Human visual review, commercial solver comparison, distributed-load diagrams and production acceptance remain pending.

```sh
mkdir -p evidence
W25_EVIDENCE=evidence/w25-section-forces.json npm test
```

Next W2.6: actual static-result adapter, deformed shape and section force visualization, exact identity and status mapping, independent visual check. No manufactured playback is relabeled as physical.

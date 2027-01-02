const CONTRACTS={"model": {"$schema": "https://json-schema.org/draft/2020-12/schema", "title": "SSKM W0 draft model contract; manufactured preview only", "type": "object", "properties": {"schema_version": {"const": "0.1"}, "kind": {"const": "beam_model_snapshot"}, "model_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "revision": {"type": "integer", "minimum": 1}, "units": {"const": "SI"}, "frame": {"const": "RH_Z_UP"}, "title": {"type": "string", "minLength": 1}, "nodes": {"type": "array", "items": {"type": "object", "properties": {"id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "xyz_m": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}}, "required": ["id", "xyz_m"], "additionalProperties": false}, "minItems": 2}, "materials": {"type": "array", "items": {"type": "object", "properties": {"id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "E_Pa": {"type": "number", "exclusiveMinimum": 0}, "G_Pa": {"type": "number", "exclusiveMinimum": 0}, "rho_kg_m3": {"type": "number", "exclusiveMinimum": 0}, "source": {"type": "string", "minLength": 1}}, "required": ["id", "E_Pa", "G_Pa", "rho_kg_m3", "source"], "additionalProperties": false}, "minItems": 1}, "sections": {"type": "array", "items": {"type": "object", "properties": {"id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "kind": {"const": "property_only"}, "A_m2": {"type": "number", "exclusiveMinimum": 0}, "Iy_m4": {"type": "number", "exclusiveMinimum": 0}, "Iz_m4": {"type": "number", "exclusiveMinimum": 0}, "J_m4": {"type": "number", "exclusiveMinimum": 0}, "polar_area_m4": {"type": "number", "exclusiveMinimum": 0}, "source": {"type": "string", "minLength": 1}}, "required": ["id", "kind", "A_m2", "Iy_m4", "Iz_m4", "J_m4", "polar_area_m4", "source"], "additionalProperties": false}, "minItems": 1}, "members": {"type": "array", "items": {"type": "object", "properties": {"id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "i": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "j": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "section_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "material_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "local_y_hint_global": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "subdivisions": {"type": "integer", "minimum": 1, "maximum": 1000}, "formulation": {"const": "elastic_EB_candidate"}}, "required": ["id", "i", "j", "section_id", "material_id", "local_y_hint_global", "subdivisions", "formulation"], "additionalProperties": false}, "minItems": 1}, "supports": {"type": "array", "items": {"type": "object", "properties": {"node_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "fixed_dofs": {"type": "array", "items": {"enum": ["ux", "uy", "uz", "rx", "ry", "rz"]}, "uniqueItems": true}}, "required": ["node_id", "fixed_dofs"], "additionalProperties": false}}, "nodal_loads": {"type": "array", "items": {"type": "object", "properties": {"id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "node_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "force_N": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "moment_Nm": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "frame": {"const": "global"}, "nature": {"const": "constant_preview"}}, "required": ["id", "node_id", "force_N", "moment_Nm", "frame", "nature"], "additionalProperties": false}}, "environment": {"type": "object", "properties": {"kind": {"enum": ["dry", "still_water_datum_display_only"]}, "water_level_m": {"type": ["number", "null"]}, "physics_enabled": {"const": false}}, "required": ["kind", "water_level_m", "physics_enabled"], "additionalProperties": false}}, "required": ["schema_version", "kind", "model_id", "revision", "units", "frame", "title", "nodes", "materials", "sections", "members", "supports", "nodal_loads", "environment"], "additionalProperties": false}, "mesh": {"$schema": "https://json-schema.org/draft/2020-12/schema", "title": "SSKM W0 draft mesh contract; manufactured preview only", "type": "object", "properties": {"schema_version": {"const": "0.1"}, "kind": {"const": "beam_mesh_snapshot"}, "mesh_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "model_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "nodes": {"type": "array", "items": {"type": "object", "properties": {"id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "xyz_m": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "model_node_id": {"type": ["string", "null"]}}, "required": ["id", "xyz_m", "model_node_id"], "additionalProperties": false}, "minItems": 2}, "elements": {"type": "array", "items": {"type": "object", "properties": {"id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "member_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "i": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "j": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "s0_m": {"type": "number", "minimum": 0}, "s1_m": {"type": "number", "exclusiveMinimum": 0}}, "required": ["id", "member_id", "i", "j", "s0_m", "s1_m"], "additionalProperties": false}, "minItems": 1}}, "required": ["schema_version", "kind", "mesh_id", "model_sha256", "nodes", "elements"], "additionalProperties": false}, "result": {"$schema": "https://json-schema.org/draft/2020-12/schema", "title": "SSKM W0 draft result contract; manufactured preview only", "type": "object", "properties": {"schema_version": {"const": "0.1"}, "kind": {"const": "beam_result_history"}, "model_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "mesh_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "run_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "producer": {"type": "object", "properties": {"kind": {"const": "manufactured_fixture"}, "version": {"type": "string", "minLength": 1}, "description": {"type": "string", "minLength": 1}}, "required": ["kind", "version", "description"], "additionalProperties": false}, "status": {"const": "manufactured_not_solver_result"}, "fields": {"type": "array", "items": {"type": "object", "properties": {"id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "location": {"const": "mesh_node"}, "components": {"enum": [1, 3]}, "unit": {"enum": ["m", "1"]}, "frame": {"enum": ["global", "scalar"]}}, "required": ["id", "location", "components", "unit", "frame"], "additionalProperties": false}, "minItems": 1}, "frames": {"type": "array", "items": {"type": "object", "properties": {"time_s": {"type": "number", "minimum": 0}, "values": {"type": "array", "items": {"type": "object", "properties": {"field_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "samples": {"type": "array", "items": {"type": "object", "properties": {"node_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "value": {"anyOf": [{"type": "number"}, {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}]}}, "required": ["node_id", "value"], "additionalProperties": false}, "minItems": 2}}, "required": ["field_id", "samples"], "additionalProperties": false}, "minItems": 1}}, "required": ["time_s", "values"], "additionalProperties": false}, "minItems": 2}}, "required": ["schema_version", "kind", "model_sha256", "mesh_sha256", "run_id", "producer", "status", "fields", "frames"], "additionalProperties": false}, "physical": {"$schema": "https://json-schema.org/draft/2020-12/schema", "title": "BeamLab accepted candidate static result snapshot v0.1", "type": "object", "properties": {"schema_version": {"const": "0.1"}, "kind": {"const": "beam_physical_static_candidate"}, "status": {"const": "accepted_candidate"}, "analysis": {"const": "linear_static_dry_EB"}, "model_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "model_revision": {"type": "integer", "minimum": 1}, "model_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "mesh_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "solution_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "recovery_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "method": {"const": "W2.4-W2.5"}, "frame": {"const": "RH_Z_UP"}, "units": {"const": "SI"}, "section_frame": {"const": "element_reference_local"}, "section_sign": {"const": "positive_local_x_cut_face_on_left_segment"}, "section_components": {"const": ["N", "Vy", "Vz", "T", "My", "Mz"]}, "section_units": {"const": ["N", "N", "N", "Nm", "Nm", "Nm"]}, "load_interpretation": {"const": "constant_preview_as_dead_global_for_candidate"}, "nodes": {"type": "array", "minItems": 2, "items": {"type": "object", "properties": {"mesh_node_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "model_node_id": {"type": ["string", "null"]}, "reference_xyz_m": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "displacement_m": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "rotation_rad": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "reaction_N": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "reaction_Nm": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "fixed_dofs": {"type": "array", "items": {"enum": ["ux", "uy", "uz", "rx", "ry", "rz"]}, "uniqueItems": true}}, "required": ["mesh_node_id", "model_node_id", "reference_xyz_m", "displacement_m", "rotation_rad", "reaction_N", "reaction_Nm", "fixed_dofs"], "additionalProperties": false}}, "elements": {"type": "array", "minItems": 1, "items": {"type": "object", "properties": {"element_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "member_id": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "i": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "j": {"type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]*$"}, "s0_m": {"type": "number", "minimum": 0}, "s1_m": {"type": "number", "exclusiveMinimum": 0}, "L_m": {"type": "number", "exclusiveMinimum": 0}, "reference_axes_global": {"type": "array", "items": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "minItems": 3, "maxItems": 3}, "samples": {"type": "array", "minItems": 2, "maxItems": 101, "items": {"type": "object", "properties": {"xi": {"type": "number", "minimum": 0, "maximum": 1}, "element_station_m": {"type": "number", "minimum": 0}, "member_station_m": {"type": "number", "minimum": 0}, "cut_side": {"enum": ["i_plus", "interior", "j_minus"]}, "values": {"type": "array", "items": {"type": "number"}, "minItems": 6, "maxItems": 6}}, "required": ["xi", "element_station_m", "member_station_m", "cut_side", "values"], "additionalProperties": false}}}, "required": ["element_id", "member_id", "i", "j", "s0_m", "s1_m", "L_m", "reference_axes_global", "samples"], "additionalProperties": false}}}, "required": ["schema_version", "kind", "status", "analysis", "model_id", "model_revision", "model_sha256", "mesh_sha256", "solution_sha256", "recovery_sha256", "method", "frame", "units", "section_frame", "section_sign", "section_components", "section_units", "load_interpretation", "nodes", "elements"], "additionalProperties": false}, "modal": {"$schema": "https://json-schema.org/draft/2020-12/schema", "type": "object", "additionalProperties": false, "required": ["schema_version", "status", "model_id", "model_revision", "model_sha256", "mesh_sha256", "units", "frame", "mass_form", "kind", "solution_sha256", "method", "nodes", "elements", "fixed", "free", "modes", "diagnostics"], "properties": {"schema_version": {"const": "0.1"}, "status": {"const": "accepted_candidate"}, "model_id": {"type": "string", "minLength": 1}, "model_revision": {"type": "integer", "minimum": 0}, "model_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "mesh_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "units": {"const": "SI"}, "frame": {"const": "RH_Z_UP"}, "mass_form": {"enum": ["consistent", "hrz_lumped"]}, "kind": {"const": "beam_physical_modal_candidate"}, "solution_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "method": {"const": "linear_dry_generalized_eigenproblem"}, "nodes": {"type": "array", "items": {"type": "object", "additionalProperties": false, "required": ["mesh_node_id", "model_node_id", "reference_xyz_m", "dof_start"], "properties": {"mesh_node_id": {"type": "string", "minLength": 1}, "model_node_id": {"type": ["string", "null"]}, "reference_xyz_m": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "dof_start": {"type": "integer", "minimum": 0}}}, "minItems": 2}, "elements": {"type": "array", "items": {"type": "object", "additionalProperties": false, "required": ["element_id", "member_id", "i", "j", "L_m", "reference_axes_global"], "properties": {"element_id": {"type": "string", "minLength": 1}, "member_id": {"type": "string", "minLength": 1}, "i": {"type": "string", "minLength": 1}, "j": {"type": "string", "minLength": 1}, "L_m": {"type": "number", "exclusiveMinimum": 0}, "reference_axes_global": {"type": "array", "items": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3}, "minItems": 3, "maxItems": 3}}}, "minItems": 1}, "fixed": {"type": "array", "items": {"type": "integer", "minimum": 0}, "minItems": 0}, "free": {"type": "array", "items": {"type": "integer", "minimum": 0}, "minItems": 1}, "modes": {"type": "array", "items": {"type": "object", "additionalProperties": false, "required": ["index", "mode_type", "lambda_rad2_s2", "raw_lambda_rad2_s2", "frequency_Hz", "mass_normalized_shape", "residual_relative"], "properties": {"index": {"type": "integer", "minimum": 1}, "mode_type": {"enum": ["rigid_body", "elastic"]}, "lambda_rad2_s2": {"type": "number", "minimum": 0}, "raw_lambda_rad2_s2": {"type": "number"}, "frequency_Hz": {"type": "number", "minimum": 0}, "mass_normalized_shape": {"type": "array", "items": {"type": "number"}, "minItems": 1, "maxItems": 600}, "residual_relative": {"type": "number", "minimum": 0}}}, "minItems": 1, "maxItems": 120}, "diagnostics": {"type": "object"}}}, "transient": {"$schema": "https://json-schema.org/draft/2020-12/schema", "type": "object", "additionalProperties": false, "required": ["schema_version", "status", "model_id", "model_revision", "model_sha256", "mesh_sha256", "units", "frame", "mass_form", "kind", "method", "settings_sha256", "dt_s", "dofs", "fixed", "free", "frames", "diagnostics"], "properties": {"schema_version": {"const": "0.1"}, "status": {"const": "accepted_candidate"}, "model_id": {"type": "string", "minLength": 1}, "model_revision": {"type": "integer", "minimum": 0}, "model_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "mesh_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "units": {"const": "SI"}, "frame": {"const": "RH_Z_UP"}, "mass_form": {"enum": ["consistent", "hrz_lumped"]}, "kind": {"const": "beam_physical_transient_candidate"}, "method": {"const": "linear_undamped_newmark_average_acceleration"}, "settings_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "dt_s": {"type": "number", "exclusiveMinimum": 0}, "dofs": {"type": "array", "items": {"type": "object", "additionalProperties": false, "required": ["index", "mesh_node_id", "model_node_id", "component", "unit", "conjugate_unit", "fixed"], "properties": {"index": {"type": "integer", "minimum": 0}, "mesh_node_id": {"type": "string", "minLength": 1}, "model_node_id": {"type": ["string", "null"]}, "component": {"enum": ["ux", "uy", "uz", "rx", "ry", "rz"]}, "unit": {"enum": ["m", "rad"]}, "conjugate_unit": {"enum": ["N", "Nm"]}, "fixed": {"type": "boolean"}}}, "minItems": 6}, "fixed": {"type": "array", "items": {"type": "integer", "minimum": 0}, "minItems": 0}, "free": {"type": "array", "items": {"type": "integer", "minimum": 0}, "minItems": 1}, "frames": {"type": "array", "items": {"type": "object", "additionalProperties": false, "required": ["time_s", "q", "v", "a", "kinetic_J", "strain_J", "external_work_J", "energy_balance_relative", "residual_relative", "internal_actions", "momentum", "applied_loads", "support_reactions"], "properties": {"time_s": {"type": "number", "minimum": 0}, "q": {"type": "array", "items": {"type": "number"}, "minItems": 1, "maxItems": 600}, "v": {"type": "array", "items": {"type": "number"}, "minItems": 1, "maxItems": 600}, "a": {"type": "array", "items": {"type": "number"}, "minItems": 1, "maxItems": 600}, "kinetic_J": {"type": "number"}, "strain_J": {"type": "number"}, "external_work_J": {"type": "number"}, "energy_balance_relative": {"type": "number", "minimum": 0}, "residual_relative": {"type": "number", "minimum": 0}, "internal_actions": {"type": "array", "items": {"type": "number"}, "minItems": 1, "maxItems": 600}, "momentum": {"type": "array", "items": {"type": "number"}, "minItems": 1, "maxItems": 600}, "applied_loads": {"type": "array", "items": {"type": "number"}, "minItems": 1, "maxItems": 600}, "support_reactions": {"type": "array", "items": {"type": "number"}, "minItems": 1, "maxItems": 600}}}, "minItems": 2, "maxItems": 2001}, "diagnostics": {"type": "object"}}}, "transientSettings": {"$schema": "https://json-schema.org/draft/2020-12/schema", "type": "object", "additionalProperties": false, "required": ["schema_version", "kind", "model_sha256", "mesh_sha256", "mass_form", "dt_s", "steps", "initial_q", "initial_v", "forces"], "properties": {"schema_version": {"const": "0.1"}, "kind": {"const": "beam_linear_transient_settings"}, "model_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "mesh_sha256": {"type": "string", "pattern": "^[a-f0-9]{64}$"}, "mass_form": {"enum": ["consistent", "hrz_lumped"]}, "dt_s": {"type": "number", "exclusiveMinimum": 0}, "steps": {"type": "integer", "minimum": 1, "maximum": 2000}, "initial_q": {"type": "array", "minItems": 6, "maxItems": 600, "items": {"type": "number"}}, "initial_v": {"type": "array", "minItems": 6, "maxItems": 600, "items": {"type": "number"}}, "forces": {"type": "array", "minItems": 2, "maxItems": 2001, "items": {"type": "array", "minItems": 6, "maxItems": 600, "items": {"type": "number"}}}}}};
const FIXTURE={"model": "{\n  \"schema_version\": \"0.1\",\n  \"kind\": \"beam_model_snapshot\",\n  \"model_id\": \"demo-beam\",\n  \"revision\": 1,\n  \"units\": \"SI\",\n  \"frame\": \"RH_Z_UP\",\n  \"title\": \"Manufactured non-axis-aligned beam\",\n  \"nodes\": [\n    {\n      \"id\": \"A\",\n      \"xyz_m\": [\n        1,\n        2,\n        0\n      ]\n    },\n    {\n      \"id\": \"B\",\n      \"xyz_m\": [\n        4,\n        6,\n        0\n      ]\n    }\n  ],\n  \"materials\": [\n    {\n      \"id\": \"steel-demo\",\n      \"E_Pa\": 210000000000,\n      \"G_Pa\": 80769230769.23077,\n      \"rho_kg_m3\": 7850,\n      \"source\": \"synthetic placeholder, not design data\"\n    }\n  ],\n  \"sections\": [\n    {\n      \"id\": \"props-demo\",\n      \"kind\": \"property_only\",\n      \"A_m2\": 0.01,\n      \"Iy_m4\": 1e-05,\n      \"Iz_m4\": 2e-05,\n      \"J_m4\": 1.5e-05,\n      \"polar_area_m4\": 3e-05,\n      \"source\": \"manufactured explicit properties; not derived from any physical geometry\"\n    }\n  ],\n  \"members\": [\n    {\n      \"id\": \"M1\",\n      \"i\": \"A\",\n      \"j\": \"B\",\n      \"section_id\": \"props-demo\",\n      \"material_id\": \"steel-demo\",\n      \"local_y_hint_global\": [\n        0,\n        0,\n        1\n      ],\n      \"subdivisions\": 2,\n      \"formulation\": \"elastic_EB_candidate\"\n    }\n  ],\n  \"supports\": [\n    {\n      \"node_id\": \"A\",\n      \"fixed_dofs\": [\n        \"ux\",\n        \"uy\",\n        \"uz\",\n        \"rx\",\n        \"ry\",\n        \"rz\"\n      ]\n    }\n  ],\n  \"nodal_loads\": [\n    {\n      \"id\": \"P1\",\n      \"node_id\": \"B\",\n      \"force_N\": [\n        0,\n        0,\n        -1000\n      ],\n      \"moment_Nm\": [\n        0,\n        0,\n        0\n      ],\n      \"frame\": \"global\",\n      \"nature\": \"constant_preview\"\n    }\n  ],\n  \"environment\": {\n    \"kind\": \"dry\",\n    \"water_level_m\": null,\n    \"physics_enabled\": false\n  }\n}\n", "mesh": "{\n  \"schema_version\": \"0.1\",\n  \"kind\": \"beam_mesh_snapshot\",\n  \"mesh_id\": \"demo-mesh\",\n  \"model_sha256\": \"7e7706a1592e8027679ddc4c89637f18e04186102d0d631af70ffbaa897a42b5\",\n  \"nodes\": [\n    {\n      \"id\": \"N-A\",\n      \"xyz_m\": [\n        1,\n        2,\n        0\n      ],\n      \"model_node_id\": \"A\"\n    },\n    {\n      \"id\": \"N-M\",\n      \"xyz_m\": [\n        2.5,\n        4,\n        0\n      ],\n      \"model_node_id\": null\n    },\n    {\n      \"id\": \"N-B\",\n      \"xyz_m\": [\n        4,\n        6,\n        0\n      ],\n      \"model_node_id\": \"B\"\n    }\n  ],\n  \"elements\": [\n    {\n      \"id\": \"E1\",\n      \"member_id\": \"M1\",\n      \"i\": \"N-A\",\n      \"j\": \"N-M\",\n      \"s0_m\": 0,\n      \"s1_m\": 2.5\n    },\n    {\n      \"id\": \"E2\",\n      \"member_id\": \"M1\",\n      \"i\": \"N-M\",\n      \"j\": \"N-B\",\n      \"s0_m\": 2.5,\n      \"s1_m\": 5\n    }\n  ]\n}\n", "history": "{\n  \"schema_version\": \"0.1\",\n  \"kind\": \"beam_result_history\",\n  \"model_sha256\": \"7e7706a1592e8027679ddc4c89637f18e04186102d0d631af70ffbaa897a42b5\",\n  \"mesh_sha256\": \"a4a575ba4a8779707d5ef4197b9b1d3c54a3f8d722b8fe020ef1ab505a844dea\",\n  \"run_id\": \"fixture-replay-1\",\n  \"producer\": {\n    \"kind\": \"manufactured_fixture\",\n    \"version\": \"0.1\",\n    \"description\": \"Prescribed nonphysical sample values for playback and mapping only; no solver or physical validation.\"\n  },\n  \"status\": \"manufactured_not_solver_result\",\n  \"fields\": [\n    {\n      \"id\": \"u\",\n      \"location\": \"mesh_node\",\n      \"components\": 3,\n      \"unit\": \"m\",\n      \"frame\": \"global\"\n    },\n    {\n      \"id\": \"marker\",\n      \"location\": \"mesh_node\",\n      \"components\": 1,\n      \"unit\": \"1\",\n      \"frame\": \"scalar\"\n    }\n  ],\n  \"frames\": [\n    {\n      \"time_s\": 0,\n      \"values\": [\n        {\n          \"field_id\": \"u\",\n          \"samples\": [\n            {\n              \"node_id\": \"N-B\",\n              \"value\": [\n                0,\n                0,\n                0\n              ]\n            },\n            {\n              \"node_id\": \"N-A\",\n              \"value\": [\n                0,\n                0,\n                0\n              ]\n            },\n            {\n              \"node_id\": \"N-M\",\n              \"value\": [\n                0,\n                0,\n                0\n              ]\n            }\n          ]\n        },\n        {\n          \"field_id\": \"marker\",\n          \"samples\": [\n            {\n              \"node_id\": \"N-B\",\n              \"value\": 0\n            },\n            {\n              \"node_id\": \"N-A\",\n              \"value\": 1\n            },\n            {\n              \"node_id\": \"N-M\",\n              \"value\": 2\n            }\n          ]\n        }\n      ]\n    },\n    {\n      \"time_s\": 0.2,\n      \"values\": [\n        {\n          \"field_id\": \"u\",\n          \"samples\": [\n            {\n              \"node_id\": \"N-B\",\n              \"value\": [\n                0,\n                0,\n                0.12\n              ]\n            },\n            {\n              \"node_id\": \"N-A\",\n              \"value\": [\n                0,\n                0,\n                0\n              ]\n            },\n            {\n              \"node_id\": \"N-M\",\n              \"value\": [\n                0,\n                0,\n                0.03\n              ]\n            }\n          ]\n        },\n        {\n          \"field_id\": \"marker\",\n          \"samples\": [\n            {\n              \"node_id\": \"N-B\",\n              \"value\": 9\n            },\n            {\n              \"node_id\": \"N-A\",\n              \"value\": 1\n            },\n            {\n              \"node_id\": \"N-M\",\n              \"value\": 2\n            }\n          ]\n        }\n      ]\n    },\n    {\n      \"time_s\": 0.7,\n      \"values\": [\n        {\n          \"field_id\": \"u\",\n          \"samples\": [\n            {\n              \"node_id\": \"N-B\",\n              \"value\": [\n                0,\n                0,\n                -0.04\n              ]\n            },\n            {\n              \"node_id\": \"N-A\",\n              \"value\": [\n                0,\n                0,\n                0\n              ]\n            },\n            {\n              \"node_id\": \"N-M\",\n              \"value\": [\n                0,\n                0,\n                -0.01\n              ]\n            }\n          ]\n        },\n        {\n          \"field_id\": \"marker\",\n          \"samples\": [\n            {\n              \"node_id\": \"N-B\",\n              \"value\": 3\n            },\n            {\n              \"node_id\": \"N-A\",\n              \"value\": 1\n            },\n            {\n              \"node_id\": \"N-M\",\n              \"value\": 2\n            }\n          ]\n        }\n      ]\n    }\n  ]\n}\n"};
// Pure headless W0/W1 contract and geometry functions; no structural solver.
const BeamCore=(()=>{
"use strict";
const need=(ok,msg)=>{if(!ok)throw Error(msg)}, TOL=1e-9, clone=x=>structuredClone(x);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>Math.hypot(...a),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function unit(a){let n=norm(a);need(Number.isFinite(n)&&n>0,'Zero/invalid direction');return scale(a,1/n)}
function axes(a,b,h){let L=norm(sub(b,a));need(Number.isFinite(L)&&L>TOL,'Zero/invalid member length');let x=unit(sub(b,a)),q=unit(h),v=sub(q,scale(x,dot(x,q)));need(norm(v)>TOL,'Local y hint parallel to member');let y=unit(v);return {L,x,y,z:cross(x,y)}}
function parse(text){ // strict duplicate-key-aware JSON, not permissive JSON.parse
 let i=0;const ws=()=>{while(/[\x20\r\n\t]/.test(text[i]??'!'))i++};
 function val(depth=0){need(depth<100,'JSON nesting too deep');ws();let c=text[i];
 if(c==='{'){i++;let o=Object.create(null);ws();if(text[i]==='}'){i++;return o}while(true){ws();need(text[i]==='"','Expected object key');let k=str();need(!Object.hasOwn(o,k),'Duplicate JSON key: '+k);ws();need(text[i++]===':','Expected colon');o[k]=val(depth+1);ws();let d=text[i++];if(d==='}')return o;need(d===',','Expected comma')}}
 if(c==='['){i++;let a=[];ws();if(text[i]===']'){i++;return a}while(true){a.push(val(depth+1));ws();let d=text[i++];if(d===']')return a;need(d===',','Expected comma')}}
 if(c==='"')return str();let m=/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.slice(i));need(m,'Invalid JSON token');i+=m[0].length;let v=JSON.parse(m[0]);need(typeof v!=='number'||Number.isFinite(v),'Nonfinite number');return v}
 function str(){let start=i++;while(i<text.length){let c=text[i++];if(c==='\\'){i++;continue}if(c==='"')return JSON.parse(text.slice(start,i))}throw Error('Unterminated string')}
 let a=val();ws();need(i===text.length,'Unexpected JSON suffix');return a
}
function check(s,v,p='$'){const bad=m=>{throw Error(p+': '+m)};if(s.anyOf){need(s.anyOf.some(q=>{try{check(q,v,p);return true}catch{return false}}),p+': invalid alternative');return}
 if(s.type){const ts=Array.isArray(s.type)?s.type:[s.type];if(!ts.some(t=>t==='null'?v===null:t==='array'?Array.isArray(v):t==='object'?v!==null&&typeof v==='object'&&!Array.isArray(v):t==='integer'?Number.isInteger(v):t==='number'?typeof v==='number'&&Number.isFinite(v):typeof v===t))bad('wrong type')}
 if(Object.hasOwn(s,'const')&&!eq(s.const,v))bad('unsupported value');if(s.enum&&!s.enum.some(x=>eq(x,v)))bad('unsupported value');
 if(typeof v==='number'){if(!Number.isFinite(v))bad('nonfinite');if(s.minimum!==undefined&&v<s.minimum||s.maximum!==undefined&&v>s.maximum||s.exclusiveMinimum!==undefined&&v<=s.exclusiveMinimum)bad('outside bounds')}
 if(typeof v==='string'){if(s.pattern&&!new RegExp(s.pattern).test(v)||s.minLength!==undefined&&v.length<s.minLength)bad('invalid string')}
 if(Array.isArray(v)){if(s.minItems!==undefined&&v.length<s.minItems||s.maxItems!==undefined&&v.length>s.maxItems)bad('wrong item count');if(s.uniqueItems&&new Set(v.map(x=>JSON.stringify(x))).size!==v.length)bad('duplicate item');if(s.items)v.forEach((q,i)=>check(s.items,q,p+'['+i+']'))}
 else if(v&&typeof v==='object'){for(let k of s.required??[])if(!Object.hasOwn(v,k))bad('missing '+k);for(let k of Object.keys(v)){if(s.properties&&Object.hasOwn(s.properties,k))check(s.properties[k],v[k],p+'.'+k);else if(s.additionalProperties===false)bad('unknown '+k)}}
}
function index(rows,key='id'){let m=new Map;for(let v of rows){need(!m.has(v[key]),'Duplicate '+key+': '+v[key]);m.set(v[key],v)}return m}
function validateModel(m,S){check(S.model,m);let ns=index(m.nodes),ms=index(m.members),ss=index(m.sections),mt=index(m.materials);let connected=new Set;for(let a of ms.values()){need(ns.has(a.i)&&ns.has(a.j)&&ss.has(a.section_id)&&mt.has(a.material_id),'Unresolved member '+a.id);axes(ns.get(a.i).xyz_m,ns.get(a.j).xyz_m,a.local_y_hint_global);connected.add(a.i);connected.add(a.j)}
 for(let s of ss.values())need(Math.abs(s.polar_area_m4-s.Iy_m4-s.Iz_m4)<=1e-9*s.polar_area_m4,'Polar area must equal Iy + Iz');for(let s of index(m.supports,'node_id').values())need(ns.has(s.node_id),'Unknown support node');for(let q of index(m.nodal_loads).values())need(ns.has(q.node_id),'Unknown load node');need((m.environment.kind==='dry')===(m.environment.water_level_m===null),'Water datum mismatch');
 // Orphans permitted in editable draft, but never in a meshed/run snapshot.
 return {ns,ms,connected,warnings:m.nodes.filter(n=>!connected.has(n.id)).map(n=>'Unconnected node '+n.id)}
}
const bytes=x=>new TextEncoder().encode(x);
async function sha(text){need(globalThis.crypto?.subtle,'SHA-256 unavailable; use a modern browser on file:// or localhost');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(text))),x=>x.toString(16).padStart(2,'0')).join('')}
const serialize=x=>JSON.stringify(x,null,2)+'\n';
async function makeMesh(text,S){let m=parse(text),{ns,warnings}=validateModel(m,S);need(!warnings.length,'Mesh blocked: '+warnings.join(', '));let mesh={schema_version:'0.1',kind:'beam_mesh_snapshot',mesh_id:'mesh-r'+m.revision,model_sha256:await sha(text),nodes:m.nodes.map(n=>({id:'N-'+n.id,xyz_m:n.xyz_m,model_node_id:n.id})),elements:[]};
 let used=new Set(mesh.nodes.map(n=>n.id));for(let a of m.members){let p=ns.get(a.i).xyz_m,q=ns.get(a.j).xyz_m,L=axes(p,q,a.local_y_hint_global).L,prev='N-'+a.i;for(let j=1;j<=a.subdivisions;j++){let end=j===a.subdivisions?'N-'+a.j:'I-'+a.id+'-'+j;if(j<a.subdivisions){need(!used.has(end),'Mesh ID collision');used.add(end);mesh.nodes.push({id:end,xyz_m:add(p,scale(sub(q,p),j/a.subdivisions)),model_node_id:null})}mesh.elements.push({id:'E-'+a.id+'-'+j,member_id:a.id,i:prev,j:end,s0_m:L*(j-1)/a.subdivisions,s1_m:L*j/a.subdivisions});prev=end}}
 validateMesh(m,mesh,S);return serialize(mesh)}
function validateMesh(m,mesh,S){check(S.mesh,mesh);let {ns,ms}=validateModel(m,S),mn=index(mesh.nodes),es=index(mesh.elements),bound=new Map,used=new Set,interior=new Set;for(let n of mn.values())if(n.model_node_id!==null){let id=n.model_node_id;need(ns.has(id)&&!bound.has(id)&&norm(sub(n.xyz_m,ns.get(id).xyz_m))<=TOL,'Invalid endpoint binding');bound.set(id,n.id)}need(bound.size===ns.size,'Missing endpoint binding');
 for(let e of es.values()){need(ms.has(e.member_id)&&mn.has(e.i)&&mn.has(e.j)&&e.i!==e.j,'Bad mesh element reference');used.add(e.i);used.add(e.j)}need(used.size===mn.size,'Orphan mesh node');
 for(let a of ms.values()){let p=ns.get(a.i).xyz_m,q=ns.get(a.j).xyz_m,L=norm(sub(q,p)),e=mesh.elements.filter(e=>e.member_id===a.id).sort((a,b)=>a.s0_m-b.s0_m),n=a.subdivisions,prev=bound.get(a.i);need(e.length===n,'Wrong subdivision count');for(let j=0;j<n;j++){let z=e[j];need(z.i===prev&&Math.abs(z.s0_m-L*j/n)<=TOL&&Math.abs(z.s1_m-L*(j+1)/n)<=TOL,'Station gap or disconnected chain');for(let [id,t] of [[z.i,j/n],[z.j,(j+1)/n]])need(norm(sub(mn.get(id).xyz_m,add(p,scale(sub(q,p),t))))<=TOL,'Mesh coordinate mismatch');if(j<n-1){need(mn.get(z.j).model_node_id===null&&!interior.has(z.j),'Unexpected shared interior');interior.add(z.j)}prev=z.j}need(prev===bound.get(a.j),'Wrong endpoint')}
 return mn
}
async function bundle(modelText,meshText,historyText,S){let m=parse(modelText),mesh=parse(meshText),r=parse(historyText),mn=validateMesh(m,mesh,S);check(S.result,r);let mh=await sha(modelText),sh=await sha(meshText);need(mesh.model_sha256===mh&&r.model_sha256===mh&&r.mesh_sha256===sh,'Stale/mismatched snapshot fingerprints');let fs=index(r.fields);need(fs.has('u')&&[...fs.keys()].every(x=>['u','marker'].includes(x)),'Missing/unknown field');for(let [k,f] of fs){let w=k==='u'?[3,'m','global']:[1,'1','scalar'];need(eq([f.components,f.unit,f.frame],w),'Field metadata mismatch')}
 let prev=-1;for(let fr of r.frames){need(fr.time_s>prev,'Duplicate or unsorted frame time');prev=fr.time_s;let vs=index(fr.values,'field_id');need(vs.size===fs.size&&[...fs.keys()].every(x=>vs.has(x)),'Missing/unknown frame field');for(let [k,v] of vs){let ss=index(v.samples,'node_id');need(ss.size===mn.size&&[...mn.keys()].every(x=>ss.has(x)),'Missing/unknown node sample');for(let s of ss.values())need(Array.isArray(s.value)===(k==='u'),'Sample dimension mismatch')}}
 return {m,mesh,r,modelText,meshText,historyText,mh,sh}
}
function sample(r,i,k,id){let fr=r.frames[i];need(fr,'Unknown frame');let f=fr.values.find(v=>v.field_id===k),s=f?.samples.find(s=>s.node_id===id);need(s,'Unknown field/node');return s.value}
function position(b,i,id,s=1){return add(b.mesh.nodes.find(n=>n.id===id).xyz_m,scale(sample(b.r,i,'u',id),s))}
function markerMax(r){let a=[];for(let f of r.frames)for(let s of f.values.find(v=>v.field_id==='marker')?.samples??[])a.push({time:f.time_s,node:s.node_id,value:s.value});return a.length?a.reduce((a,b)=>b.value>a.value?b:a):null}
function edit(m,fn,S){let n=clone(m);fn(n);n.revision=m.revision+1;validateModel(n,S);return n}
function frameAt(r,t){let i=0;while(i+1<r.frames.length&&r.frames[i+1].time_s<=t)i++;return i}
return {need,clone,parse,check,axes,validateModel,validateMesh,makeMesh,bundle,sha,serialize,sample,position,markerMax,edit,frameAt,add,sub,scale,dot,norm,cross}
})();
if(typeof module!=='undefined')module.exports=BeamCore;

// W2.1 dry straight prismatic small-rotation linear Euler–Bernoulli beam.
// Local nodes i,j each [u,v,w,rx,ry,rz]; SI. No assembly or actual solve.
"use strict";
const ElasticBeamElement=(()=>{
 const positive=(x,k)=>{if(typeof x!=='number'||!Number.isFinite(x)||x<=0)throw new RangeError(k+' must be finite and positive');return x};
 const finite=(x,k)=>{if(!Number.isFinite(x))throw new RangeError(k+' outside numeric range');return x};
 const DOF=Object.freeze(['u_i','v_i','w_i','rx_i','ry_i','rz_i','u_j','v_j','w_j','rx_j','ry_j','rz_j']);
 function localStiffness(p){
  const L=positive(p.L_m,'L_m'),E=positive(p.E_Pa,'E_Pa'),G=positive(p.G_Pa,'G_Pa'),A=positive(p.A_m2,'A_m2'),Iy=positive(p.Iy_m4,'Iy_m4'),Iz=positive(p.Iz_m4,'Iz_m4'),J=positive(p.J_m4,'J_m4');
  const K=Array.from({length:12},()=>Array(12).fill(0));
  function put(idx,b,s){for(let i=0;i<idx.length;i++)for(let j=0;j<idx.length;j++)K[idx[i]][idx[j]]=finite(b[i][j]*s[i]*s[j],'stiffness entry')}
  function pair(i,j,k){positive(k,'axial/torsional stiffness');put([i,j],[[k,-k],[-k,k]],[1,1])}
  function bend(idx,EI,sign){
   // Separate coefficients avoid evaluating powers of L when unnecessary.
   const a=positive(12*EI/L/L/L,'bending translation coefficient'),b=positive(6*EI/L/L,'bending coupling coefficient'),c=positive(4*EI/L,'bending rotation coefficient'),d=positive(2*EI/L,'bending cross-rotation coefficient');
   put(idx,[[a,b,-a,b],[b,c,-b,d],[-a,-b,a,-b],[b,d,-b,c]],[1,sign,1,sign])
  }
  pair(0,6,E*A/L);pair(3,9,G*J/L);
  bend([1,5,7,11],E*Iz,1); // v'=rz
  bend([2,4,8,10],E*Iy,-1); // w'=-ry
  return K;
 }
 function localEndActions(K,q){
  if(!Array.isArray(q)||q.length!==12||!q.every(v=>typeof v==='number'&&Number.isFinite(v)))throw new TypeError('Require 12 finite local DOFs');
  if(!Array.isArray(K)||K.length!==12||!K.every(r=>Array.isArray(r)&&r.length===12&&r.every(Number.isFinite)))throw new TypeError('Require finite 12x12 matrix');
  return K.map(row=>finite(row.reduce((s,v,j)=>s+v*q[j],0),'end action'))
 }
 function strainEnergy(K,q){let f=localEndActions(K,q);return finite(0.5*q.reduce((s,v,i)=>s+v*f[i],0),'strain energy')}
 return Object.freeze({DOF,localStiffness,localEndActions,strainEnergy})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ElasticBeamElement;

// W2.2 Fixed-reference transformation. SI, two nodes, [translation, rotation] at each.
// Reuse W1 validated reference-axis convention and W2.1 local stiffness kernel.
"use strict";
const BeamFrameTransform=(()=>{
 const C=typeof module!=='undefined'&&module.exports?require('./core.js'):BeamCore;
 const E=typeof module!=='undefined'&&module.exports?require('./elastic-element.js'):ElasticBeamElement;
 const validFrames=new WeakSet();
 const vec=(v,n,label)=>{if(!Array.isArray(v)||v.length!==n||!Array.from(v).every(x=>typeof x==='number'&&Number.isFinite(x)))throw new TypeError(label+' must have '+n+' finite components');return v};
 const finite=(x)=>{if(!Number.isFinite(x))throw new RangeError('Transformation outside numeric range');return x};
 function frame(i,j,h){vec(i,3,'Start point');vec(j,3,'End point');vec(h,3,'Local y hint');const a=C.axes(i,j,h),R=[a.x,a.y,a.z];
  R.forEach(r=>vec(r,3,'Axis'));for(let k=0;k<3;k++)for(let l=0;l<3;l++)if(Math.abs(C.dot(R[k],R[l])-(k===l?1:0))>1e-12)throw new RangeError('Invalid orthonormal axes');
  if(Math.abs(C.dot(C.cross(R[0],R[1]),R[2])-1)>1e-12)throw new RangeError('Invalid right handed axes');
  const f=Object.freeze({L_m:a.L,R:Object.freeze(R.map(r=>Object.freeze(r.slice()))) });validFrames.add(f);return f
 }
 function needFrame(f){if(!validFrames.has(f))throw new TypeError('Use a validated frame from frame()');return f.R}
 function transformMatrix(f){const R=needFrame(f);return Array.from({length:12},(_,i)=>Array.from({length:12},(_,j)=>Math.floor(i/3)===Math.floor(j/3)?R[i%3][j%3]:0))}
 function transformVector(f,q,transposed){const R=needFrame(f);vec(q,12,'Nodal vector');return Array.from({length:12},(_,i)=>{let k=i%3,b=i-k;return finite([0,1,2].reduce((s,j)=>s+(transposed?R[j][k]:R[k][j])*q[b+j],0))})}
 const toLocal=(f,q)=>transformVector(f,q,false), toGlobal=(f,q)=>transformVector(f,q,true);
 function stiffnessToGlobal(f,K){const R=needFrame(f);if(!Array.isArray(K)||K.length!==12)throw new TypeError('Require 12x12 local matrix');Array.from(K).forEach(r=>vec(r,12,'Local matrix row'));
  return Array.from({length:12},(_,i)=>Array.from({length:12},(_,j)=>{let b=i-i%3,c=j-j%3,k=i%3,l=j%3,s=0;for(let a=0;a<3;a++)for(let d=0;d<3;d++)s+=R[a][k]*K[b+a][c+d]*R[d][l];return finite(s)}))
 }
 function elementGlobalStiffness(f,p){needFrame(f);if(!p||typeof p.L_m!=='number'||!Number.isFinite(p.L_m)||p.L_m<=0||Math.abs(p.L_m-f.L_m)>1e-10*f.L_m)throw new RangeError('Property length must match reference geometry');return stiffnessToGlobal(f,E.localStiffness({...p,L_m:f.L_m}))}
 return Object.freeze({frame,transformMatrix,toLocal,toGlobal,stiffnessToGlobal,elementGlobalStiffness})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BeamFrameTransform;

// W2.3 Dense reference assembly, no solve or engineering result.
// Explicit model/mesh byte fingerprints; W0 preview loads require opt-in interpretation.
"use strict";
const BeamStaticAssembly=(()=>{
 const C=typeof module!=='undefined'&&module.exports?require('./core.js'):BeamCore;
 const F=typeof module!=='undefined'&&module.exports?require('./frame-transform.js'):BeamFrameTransform;
 const DOF=Object.freeze(['ux','uy','uz','rx','ry','rz']), MAX_DOFS=600, INTERPRETATION='constant_preview_as_dead_global_for_candidate';
 const sorted=(rows)=>rows.slice().sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 const finite=(n)=>{if(!Number.isFinite(n))throw new RangeError('Assembly outside finite numeric range');return n};
 async function assemble(modelText,meshText,S,options={}){
  if(options.loadInterpretation!==INTERPRETATION)throw new Error('Explicit candidate dead-global nodal-load interpretation required');
  const m=C.parse(modelText),mesh=C.parse(meshText);
  C.validateModel(m,S);
  if(m.environment.kind!=='dry'||m.environment.physics_enabled!==false)throw new Error('Only dry candidate assembly supported');
  const mh=await C.sha(modelText),sh=await C.sha(meshText);
  C.check(S.mesh,mesh);
  if(mesh.model_sha256!==mh)throw new Error('Stale mesh/model fingerprint');
  const n=mesh.nodes.length*6;if(n>MAX_DOFS)throw new RangeError('Dense assembly exceeds '+MAX_DOFS+' DOFs');
  C.validateMesh(m,mesh,S);
  const nodes=sorted(mesh.nodes), nodeIndex=new Map(nodes.map((x,i)=>[x.id,i])), byNode=new Map(nodes.map(x=>[x.id,x]));
  const bound=new Map(nodes.filter(x=>x.model_node_id!==null).map(x=>[x.model_node_id,x.id]));
  const members=new Map(m.members.map(x=>[x.id,x])),sections=new Map(m.sections.map(x=>[x.id,x])),materials=new Map(m.materials.map(x=>[x.id,x]));
  const K=Array.from({length:n},()=>Array(n).fill(0)), f=Array(n).fill(0), fixedSet=new Set, elements=[],adj=new Map(nodes.map(x=>[x.id,new Set]));
  for(const e of sorted(mesh.elements)){
   const member=members.get(e.member_id),sec=sections.get(member.section_id),mat=materials.get(member.material_id);
   const frame=F.frame(byNode.get(e.i).xyz_m,byNode.get(e.j).xyz_m,member.local_y_hint_global),p={...sec,...mat,L_m:frame.L_m};
   const k=F.elementGlobalStiffness(frame,p),gather=[e.i,e.j].flatMap(id=>DOF.map((_,j)=>nodeIndex.get(id)*6+j));
   for(let i=0;i<12;i++)for(let j=0;j<12;j++)K[gather[i]][gather[j]]=finite(K[gather[i]][gather[j]]+k[i][j]);
   elements.push({id:e.id,member_id:e.member_id,i:e.i,j:e.j,gather,L_m:frame.L_m,R:frame.R,properties:p});
   adj.get(e.i).add(e.j);adj.get(e.j).add(e.i)
  }
  for(const load of sorted(m.nodal_loads)){const b=6*nodeIndex.get(bound.get(load.node_id));[...load.force_N,...load.moment_Nm].forEach((v,j)=>f[b+j]=finite(f[b+j]+v))}
  for(const support of m.supports){let b=6*nodeIndex.get(bound.get(support.node_id));for(const k of support.fixed_dofs)fixedSet.add(b+DOF.indexOf(k))}
  const fixed=[...fixedSet].sort((a,b)=>a-b),free=Array.from({length:n},(_,i)=>i).filter(i=>!fixedSet.has(i));
  const dofs=nodes.flatMap((x,i)=>DOF.map((component,j)=>({index:6*i+j,mesh_node_id:x.id,model_node_id:x.model_node_id,component,unit:j<3?'m':'rad',conjugate_unit:j<3?'N':'Nm',fixed:fixedSet.has(6*i+j)})));
  const seen=new Set,components=[];
  for(const a of nodes){if(seen.has(a.id))continue;const queue=[a.id];seen.add(a.id);for(let j=0;j<queue.length;j++)for(const b of adj.get(queue[j]))if(!seen.has(b)){seen.add(b);queue.push(b)}
   const ids=queue.sort(),fixedDofs=ids.flatMap(id=>DOF.map((_,k)=>6*nodeIndex.get(id)+k)).filter(i=>fixedSet.has(i)).sort((a,b)=>a-b);
   components.push({mesh_node_ids:ids,fixed_dofs:fixedDofs,has_constraints:fixedDofs.length>0})
  }
  // Preserve original full K and f including constrained loads. No penalty, stabilization, rank claim or inversion.
  return {kind:'candidate_linear_static_assembly',model_sha256:mh,mesh_sha256:sh,load_interpretation:INTERPRETATION,dofs,elements,components,K,f,fixed,free,Kff:free.map(i=>free.map(j=>K[i][j])),ff:free.map(i=>f[i]),status:'assembled_not_solved'}
 }
 return Object.freeze({assemble,DOF,MAX_DOFS,INTERPRETATION})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BeamStaticAssembly;

// W2.4 dry linear static candidate solver. No browser physical-result contract.
// Diagonal congruence equilibration; Cholesky factorization (no inverse or artificial restraints).
"use strict";
const BeamStaticSolver=(()=>{
 const C=typeof module!=='undefined'&&module.exports?require('./core.js'):BeamCore;
 const F=typeof module!=='undefined'&&module.exports?require('./frame-transform.js'):BeamFrameTransform;
 const A=typeof module!=='undefined'&&module.exports?require('./static-assembly.js'):BeamStaticAssembly;
 const policy=Object.freeze({pivot_min:1e-12,symmetry_max:1e-12,backward_error_max:1e-10,global_balance_max:1e-10});
 const finite=(n)=>{if(!Number.isFinite(n))throw new RangeError('Static solution outside finite numeric range');return n};
 const zeros=n=>Array(n).fill(0),dot=(a,b)=>a.reduce((s,v,i)=>finite(s+v*b[i]),0),mul=(M,q)=>M.map(r=>dot(r,q)),max=a=>a.reduce((s,x)=>Math.max(s,Math.abs(x)),0);
 function factorSolve(K,f){
  const n=f.length;if(!n)return {q:[],min_normalized_pivot:null,max_normalized_pivot:null,scaled_symmetry_error:0,backward_error:0};
  const D=K.map((r,i)=>{if(!Number.isFinite(r[i])||r[i]<=0)throw Error('Static stiffness nonpositive diagonal; mechanism or invalid stiffness');return finite(1/Math.sqrt(r[i]))});
  const H=K.map((r,i)=>r.map((v,j)=>finite((v*D[i])*D[j]))),g=f.map((v,i)=>finite(v*D[i]));
  let sym=0;for(let i=0;i<n;i++)for(let j=0;j<i;j++)sym=Math.max(sym,Math.abs(H[i][j]-H[j][i]));if(sym>policy.symmetry_max)throw Error('Scaled stiffness symmetry guard failed');
  let L=Array.from({length:n},()=>zeros(n)),min=Infinity,maxP=0;
  for(let i=0;i<n;i++)for(let j=0;j<=i;j++){
   let a=H[i][j];for(let k=0;k<j;k++)a=finite(a-L[i][k]*L[j][k]);
   if(i===j){if(a<=policy.pivot_min)throw Error('Static solve blocked: singular or poorly conditioned normalized Cholesky pivot '+a+' at free index '+i);min=Math.min(min,a);maxP=Math.max(maxP,a);L[i][j]=Math.sqrt(a)}
   else L[i][j]=finite(a/L[j][j]);
  }
  let y=zeros(n),z=zeros(n);
  for(let i=0;i<n;i++){let s=g[i];for(let j=0;j<i;j++)s=finite(s-L[i][j]*y[j]);y[i]=finite(s/L[i][i])}
  for(let i=n-1;i>=0;i--){let s=y[i];for(let j=i+1;j<n;j++)s=finite(s-L[j][i]*z[j]);z[i]=finite(s/L[i][i])}
  const hz=mul(H,z),den=H.map((r,i)=>finite(r.reduce((s,v,j)=>finite(s+Math.abs(v*z[j])),Math.abs(g[i])))),floor=Number.EPSILON*max(den);
  const backward=max(hz.map((v,i)=>{let d=Math.max(den[i],floor);return d===0?(v===g[i]?0:Infinity):Math.abs(v-g[i])/d}));
  if(!Number.isFinite(backward)||backward>policy.backward_error_max)throw Error('Static scaled backward error exceeds guard: '+backward);
  return {q:z.map((v,i)=>finite(v*D[i])),min_normalized_pivot:min,max_normalized_pivot:maxP,scaled_symmetry_error:sym,backward_error:backward}
 }
 function balance(nodes,assembly,reactions){
  const byNode=new Map(nodes.map(n=>[n.id,n.xyz_m])),origin=byNode.get(assembly.dofs[0].mesh_node_id),Fsum=zeros(3),Msum=zeros(3);let fs=0,ms=0,length=0;
  for(let i=0;i<assembly.dofs.length;i+=6){const arm=C.sub(byNode.get(assembly.dofs[i].mesh_node_id),origin);length=Math.max(length,finite(C.norm(arm)));
   for(const v of [assembly.f,reactions]){let f=v.slice(i,i+3),m=v.slice(i+3,i+6),lever=C.cross(arm,f);for(let k=0;k<3;k++){Fsum[k]=finite(Fsum[k]+f[k]);Msum[k]=finite(Msum[k]+m[k]+lever[k])}fs=finite(fs+C.norm(f));ms=finite(ms+C.norm(m)+C.norm(lever))}
  }
  if(!(length>0))throw Error('Invalid equilibrium reference length');
  const forceScale=finite(Math.max(fs,ms/length)),momentScale=finite(Math.max(ms,fs*length)),rf=forceScale?max(Fsum)/forceScale:max(Fsum),rm=momentScale?max(Msum)/momentScale:max(Msum);
  return {origin_m:origin.slice(),length_scale_m:length,force_N:Fsum,moment_Nm:Msum,force_scale_N:forceScale,moment_scale_Nm:momentScale,normalized_force_error:rf,normalized_moment_error:rm,normalized_error:Math.max(rf,rm)}
 }
 async function solve(modelText,meshText,S,options){
  const a=await A.assemble(modelText,meshText,S,options);
  if(a.components.some(x=>!x.has_constraints))throw Error('Static solve blocked: unrestrained connected component');
  const s=factorSolve(a.Kff,a.ff),q=zeros(a.dofs.length);a.free.forEach((k,i)=>q[k]=s.q[i]);
  const internal=mul(a.K,q),residual=internal.map((v,i)=>finite(v-a.f[i])),reactions=zeros(q.length);a.fixed.forEach(i=>reactions[i]=residual[i]);
  const nodes=C.parse(meshText).nodes,b=balance(nodes,a,reactions);
  if(!Number.isFinite(b.normalized_error)||b.normalized_error>policy.global_balance_max)throw Error('Global force/moment equilibrium guard failed: '+b.normalized_error);
  // Diagnostic end actions K_e q_e, forces applied to element ends in global axes. No section-force diagrams.
  const byNode=new Map(nodes.map(n=>[n.id,n.xyz_m]));
  const endActions=a.elements.map(e=>{let fr=F.frame(byNode.get(e.i),byNode.get(e.j),e.R[1]),K=F.elementGlobalStiffness(fr,e.properties);return {id:e.id,member_id:e.member_id,i:e.i,j:e.j,gather:e.gather,global_end_actions:mul(K,e.gather.map(k=>q[k]))}});
  const strain_energy_J=finite(.5*dot(q,internal)),external_work_J=finite(dot(q,a.f));
  const {q:freeDisplacements,...factorDiagnostics}=s;
  return {kind:'candidate_linear_static_solution',status:'solved_candidate',model_sha256:a.model_sha256,mesh_sha256:a.mesh_sha256,dofs:a.dofs,displacements:q,support_reactions:reactions,residual,applied_loads:a.f,fixed:a.fixed,free:a.free,element_end_actions:endActions,strain_energy_J,external_work_J,diagnostics:{...factorDiagnostics,global_balance:b,free_force_residual_N:max(a.free.filter(i=>i%6<3).map(i=>residual[i])),free_moment_residual_Nm:max(a.free.filter(i=>i%6>=3).map(i=>residual[i])),policy}}
 }
 return Object.freeze({solve,policy})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BeamStaticSolver;

const BeamSectionRecovery=(()=>{const module={exports:{}},deps={"../../core.js":BeamCore,"../../frame-transform.js":BeamFrameTransform,"../../elastic-element.js":ElasticBeamElement};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// W2.5 headless signed section actions, no solver invocation or renderer dependency.
"use strict";
const C=require('../../core.js'), F=require('../../frame-transform.js'), E=require('../../elastic-element.js');
const INTERPRETATION='constant_preview_as_dead_global_for_candidate';
const COMPONENTS=Object.freeze(['N','Vy','Vz','T','My','Mz']);
const UNITS=Object.freeze(['N','N','N','Nm','Nm','Nm']);
const DOF=['ux','uy','uz','rx','ry','rz'];
const POLICY=Object.freeze({absolute_force_N:1e-6,absolute_moment_Nm:1e-6,relative:1e-8,max_station_count:101});
const need=(ok,msg)=>{if(!ok)throw Error('Section recovery blocked: '+msg)};
const finite=x=>{need(Number.isFinite(x),'nonfinite numeric value');return x};
const vec=(a,n,name)=>{need(Array.isArray(a)&&a.length===n&&Array.from(a).every(Number.isFinite),name+' invalid');return a};
const max=a=>a.reduce((s,v)=>Math.max(s,Math.abs(v)),0);
const ordered=a=>a.slice().sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function unique(rows,key='id'){need(Array.isArray(rows),'missing list');let a=new Map;for(let x of rows){need(x&&typeof x[key]==='string'&&!a.has(x[key]),'missing or duplicate '+key);a.set(x[key],x)}return a}
function metrics(a,b){return {force_N:max(a.slice(0,3).map((v,i)=>finite(v-b[i]))),moment_Nm:max(a.slice(3,6).map((v,i)=>finite(v-b[i+3])))}}
function close(a,b,scaleF,scaleM,label){
 let d=metrics(a,b);need(d.force_N<=POLICY.absolute_force_N+POLICY.relative*scaleF&&d.moment_Nm<=POLICY.absolute_moment_Nm+POLICY.relative*scaleM,label);
 return d;
}
function scales(local,L){
 let f=Math.max(max(local.slice(0,3)),max(local.slice(6,9))),m=Math.max(max(local.slice(3,6)),max(local.slice(9,12)));
 return [finite(Math.max(f,m/L)),finite(Math.max(m,f*L))];
}
// Positive cut face acts on left segment: balance right segment.
// At i+, -p_i; at j-, +p_j. For any x, M=M_j+(L-x)e_x x F_j.
function rightCut(p,x,L){let [N,Vy,Vz,T,My,Mz]=p.slice(6);return [N,Vy,Vz,T,finite(My-(L-x)*Vz),finite(Mz+(L-x)*Vy)]}
function leftCut(p,x){let [Fx,Fy,Fz,Tx,My,Mz]=p;return [-Fx,-Fy,-Fz,-Tx,finite(-My-x*Fz),finite(-Mz+x*Fy)]}
async function recover(modelText,meshText,solutionText,S,options={}){
 need(options.loadInterpretation===INTERPRETATION,'explicit W2.4 load interpretation required');
 let fractions=options.stationFractions??[0,.25,.5,.75,1];
 need(Array.isArray(fractions)&&fractions.length>=2&&fractions.length<=POLICY.max_station_count&&fractions[0]===0&&fractions.at(-1)===1&&Array.from(fractions).every((v,i)=>Number.isFinite(v)&&v>=0&&v<=1&&(i===0||v>fractions[i-1])),'stations must be strictly ascending fractions including 0 and 1');
 fractions=fractions.slice();
 let m=C.parse(modelText),mesh=C.parse(meshText),s=C.parse(solutionText);
 C.validateMesh(m,mesh,S);
 need(m.environment.kind==='dry'&&m.environment.physics_enabled===false,'only dry W2.4 supported');
 let [mh,sh,solutionHash]=await Promise.all([C.sha(modelText),C.sha(meshText),C.sha(solutionText)]);
 need(mesh.model_sha256===mh&&s.model_sha256===mh&&s.mesh_sha256===sh,'stale or mismatched snapshots');
 need(s.kind==='candidate_linear_static_solution'&&s.status==='solved_candidate','accepted W2.4 candidate solution required');
 let nodes=ordered(mesh.nodes),byNode=unique(nodes),members=unique(m.members),sections=unique(m.sections),materials=unique(m.materials),nodeIdx=new Map(nodes.map((n,i)=>[n.id,6*i]));
 let n=nodes.length*6;need(n<=600,'W2.4 dense DOF limit');need(Array.isArray(s.dofs)&&s.dofs.length===n,'DOF list invalid');
 let q=vec(s.displacements,n,'displacements'),f=vec(s.applied_loads,n,'applied loads'),r=vec(s.support_reactions,n,'support reactions');
 let bound=new Map(nodes.filter(x=>x.model_node_id!==null).map(x=>[x.model_node_id,x.id]));
 let fixed=new Set;for(let sup of m.supports)for(let d of sup.fixed_dofs)fixed.add(nodeIdx.get(bound.get(sup.node_id))+DOF.indexOf(d));
 let expectedF=Array(n).fill(0);
 for(let l of ordered(m.nodal_loads)){let k=nodeIdx.get(bound.get(l.node_id));[...l.force_N,...l.moment_Nm].forEach((v,j)=>expectedF[k+j]=finite(expectedF[k+j]+v))}
 for(let i=0;i<n;i++){
  let d=s.dofs[i],nn=nodes[Math.floor(i/6)],j=i%6;
  need(d&&d.index===i&&d.mesh_node_id===nn.id&&d.model_node_id===nn.model_node_id&&d.component===DOF[j]&&d.fixed===fixed.has(i)&&d.unit===(j<3?'m':'rad')&&d.conjugate_unit===(j<3?'N':'Nm'),'DOF identity or units mismatch');
  need(f[i]===expectedF[i],'applied load mismatch');
  need(!fixed.has(i)||q[i]===0,'fixed displacement nonzero');need(fixed.has(i)||r[i]===0,'reaction at free DOF');
 }
 need(equal(s.fixed,[...fixed].sort((a,b)=>a-b))&&equal(s.free,Array.from({length:n},(_,i)=>i).filter(i=>!fixed.has(i))),'constraint partition mismatch');
 let actions=unique(s.element_end_actions),es=ordered(mesh.elements);
 need(actions.size===es.length,'end action count mismatch');
 let elements=[],sum=Array(n).fill(0),globalF=0,globalM=0,maxEndF=0,maxEndM=0;
 for(let e of es){
  let p=actions.get(e.id),a=members.get(e.member_id),gather=[e.i,e.j].flatMap(id=>DOF.map((_,j)=>nodeIdx.get(id)+j));
  need(p&&p.member_id===e.member_id&&p.i===e.i&&p.j===e.j&&equal(p.gather,gather),'end action identity/gather mismatch');
  let g=vec(p.global_end_actions,12,'end action vector'),fr=F.frame(byNode.get(e.i).xyz_m,byNode.get(e.j).xyz_m,a.local_y_hint_global),L=fr.L_m;
  need(Math.abs(e.s1_m-e.s0_m-L)<=1e-9,'element station length mismatch');
  let local=F.toLocal(fr,g),u=F.toLocal(fr,gather.map(i=>q[i]));
  let K=E.localStiffness({...materials.get(a.material_id),...sections.get(a.section_id),L_m:L}),kq=K.map(row=>finite(row.reduce((v,k,i)=>finite(v+k*u[i]),0)));
  let [sf,sm]=scales(local,L);let [qf,qm]=scales(kq,L);sf=Math.max(sf,qf);sm=Math.max(sm,qm);
  close(local.slice(0,6),kq.slice(0,6),sf,sm,'i action/displacement inconsistency');
  close(local.slice(6,12),kq.slice(6,12),sf,sm,'j action/displacement inconsistency');
  globalF=Math.max(globalF,sf);globalM=Math.max(globalM,sm);
  let samples=fractions.map(xi=>{
   let x=xi*L,values=rightCut(local,x,L),d=close(values,leftCut(local,x),sf,sm,'element cut equilibrium mismatch');
   maxEndF=Math.max(maxEndF,d.force_N);maxEndM=Math.max(maxEndM,d.moment_Nm);
   return {xi,element_station_m:x,member_station_m:xi===0?e.s0_m:xi===1?e.s1_m:e.s0_m+xi*(e.s1_m-e.s0_m),cut_side:xi===0?'i_plus':xi===1?'j_minus':'interior',values:vec(values,6,'section actions')};
  });
  gather.forEach((j,i)=>sum[j]=finite(sum[j]+g[i]));
  elements.push({element_id:e.id,member_id:e.member_id,i:e.i,j:e.j,s0_m:e.s0_m,s1_m:e.s1_m,L_m:L,reference_axes_global:fr.R.map(x=>x.slice()),local_end_actions:local,samples});
 }
 let maxNodeF=0,maxNodeM=0;
 for(let i=0;i<n;i+=6){
  let expected=f.slice(i,i+6).map((v,j)=>finite(v+r[i+j])),actual=sum.slice(i,i+6);
  let d=close(actual,expected,Math.max(globalF,max(expected.slice(0,3))),Math.max(globalM,max(expected.slice(3))),'assembled nodal equilibrium mismatch');
  maxNodeF=Math.max(maxNodeF,d.force_N);maxNodeM=Math.max(maxNodeM,d.moment_Nm);
 }
 // Deterministic physical station order; preserve both one-sided records, even on a shared node.
 elements.sort((a,b)=>a.member_id<b.member_id?-1:a.member_id>b.member_id?1:a.s0_m-b.s0_m);
 return {schema_version:'0.1',kind:'candidate_linear_static_section_actions',status:'recovered_candidate',model_sha256:mh,mesh_sha256:sh,solution_sha256:solutionHash,load_interpretation:INTERPRETATION,frame:'element_reference_local',sign_convention:'positive_local_x_cut_face_on_left_segment',components:COMPONENTS.slice(),units:UNITS.slice(),station_fractions:fractions,elements,diagnostics:{max_cut_force_error_N:maxEndF,max_cut_moment_error_Nm:maxEndM,max_nodal_force_error_N:maxNodeF,max_nodal_moment_error_Nm:maxNodeM,policy:POLICY}};
}
module.exports=Object.freeze({recover,COMPONENTS,UNITS,INTERPRETATION,POLICY});

return module.exports;})();

const BeamPhysicalStore=(()=>{const module={exports:{}},deps={"../../core.js":BeamCore};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// W2.6 candidate physical result contract. No solver invocation or rendering.
"use strict";
const C=require('../../core.js');
const clone=x=>structuredClone(x), need=C.need;
function deepFreeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(deepFreeze);Object.freeze(x)}return x}
async function makeSnapshot(modelText,meshText,solutionText,recoveryText,S){
 const m=C.parse(modelText),mesh=C.parse(meshText),sol=C.parse(solutionText),rec=C.parse(recoveryText);
 C.validateMesh(m,mesh,S);
 const [mh,meshHash,sh,rh]=await Promise.all([modelText,meshText,solutionText,recoveryText].map(C.sha));
 need(sol.kind==='candidate_linear_static_solution'&&sol.status==='solved_candidate','Accepted static solution required');
 need(rec.kind==='candidate_linear_static_section_actions'&&rec.status==='recovered_candidate','Accepted section recovery required');
 need(mesh.model_sha256===mh&&sol.model_sha256===mh&&rec.model_sha256===mh&&sol.mesh_sha256===meshHash&&rec.mesh_sha256===meshHash&&rec.solution_sha256===sh,'Physical snapshot revision mismatch');
 need(rec.frame==='element_reference_local'&&rec.sign_convention==='positive_local_x_cut_face_on_left_segment','Section frame/sign mismatch');
 const meshNodes=new Map(mesh.nodes.map(n=>[n.id,n])),meshEls=new Map(mesh.elements.map(e=>[e.id,e]));
 need(sol.dofs.length===mesh.nodes.length*6&&sol.displacements.length===sol.dofs.length&&sol.support_reactions.length===sol.dofs.length,'Static DOF mismatch');
 let seen=new Set,nodes=[];
 const order=['ux','uy','uz','rx','ry','rz'];
 for(let i=0;i<sol.dofs.length;i+=6){const dofs=sol.dofs.slice(i,i+6),id=dofs[0].mesh_node_id,n=meshNodes.get(id);
  need(n&&!seen.has(id)&&dofs.every((d,j)=>d.index===i+j&&d.mesh_node_id===id&&d.model_node_id===n.model_node_id&&d.component===order[j]),'Static node mapping mismatch');
  seen.add(id);nodes.push({mesh_node_id:id,model_node_id:n.model_node_id,reference_xyz_m:n.xyz_m.slice(),displacement_m:sol.displacements.slice(i,i+3),rotation_rad:sol.displacements.slice(i+3,i+6),reaction_N:sol.support_reactions.slice(i,i+3),reaction_Nm:sol.support_reactions.slice(i+3,i+6),fixed_dofs:dofs.filter(d=>d.fixed).map(d=>d.component)});
 }
 seen=new Set;let elements=rec.elements.map(e=>{const r=meshEls.get(e.element_id);need(r&&!seen.has(e.element_id)&&['member_id','i','j','s0_m','s1_m'].every(k=>r[k]===e[k]),'Static section mapping mismatch');seen.add(e.element_id);return {element_id:e.element_id,member_id:e.member_id,i:e.i,j:e.j,s0_m:e.s0_m,s1_m:e.s1_m,L_m:e.L_m,reference_axes_global:clone(e.reference_axes_global),samples:clone(e.samples)}});
 need(seen.size===mesh.elements.length,'Missing static section results');
 const snap={schema_version:'0.1',kind:'beam_physical_static_candidate',status:'accepted_candidate',analysis:'linear_static_dry_EB',model_id:m.model_id,model_revision:m.revision,model_sha256:mh,mesh_sha256:meshHash,solution_sha256:sh,recovery_sha256:rh,method:'W2.4-W2.5',frame:'RH_Z_UP',units:'SI',section_frame:'element_reference_local',section_sign:'positive_local_x_cut_face_on_left_segment',section_components:rec.components.slice(),section_units:rec.units.slice(),load_interpretation:rec.load_interpretation,nodes,elements};
 C.check(S.physical,snap);return deepFreeze(snap)
}
// Import is deliberately not enabled. This verifies exact equality against the producer's source snapshots.
async function checkSnapshot(snap,modelText,meshText,solutionText,recoveryText,S){
 C.check(S.physical,snap);const expected=await makeSnapshot(modelText,meshText,solutionText,recoveryText,S);need(JSON.stringify(snap)===JSON.stringify(expected),'Physical snapshot content mismatch');return expected;
}
module.exports=Object.freeze({makeSnapshot,checkSnapshot});

return module.exports;})();

const BeamStaticRun=(()=>{const module={exports:{}},deps={"../core.js":BeamCore,"../static-solver.js":BeamStaticSolver,"../results/recovery/section-forces.js":BeamSectionRecovery,"../results/store/physical-static.js":BeamPhysicalStore};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// W2.6 composition root: accepted physical result separate from manufactured history.
"use strict";
const C=require('../core.js'),B=require('../static-solver.js'),R=require('../results/recovery/section-forces.js'),Store=require('../results/store/physical-static.js');
async function run(modelText,S){
 const meshText=await C.makeMesh(modelText,S),options={loadInterpretation:R.INTERPRETATION};
 const sol=await B.solve(modelText,meshText,S,options),solutionText=C.serialize(sol);
 const rec=await R.recover(modelText,meshText,solutionText,S,options),recoveryText=C.serialize(rec);
 const snapshot=await Store.makeSnapshot(modelText,meshText,solutionText,recoveryText,S);
 return Object.freeze({modelText,meshText,solutionText,recoveryText,snapshot});
}
module.exports=Object.freeze({run});

return module.exports;})();

const BeamStaticView=(()=>{const module={exports:{}},deps={"../../core.js":BeamCore};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// W2.6 renderer-neutral static adapter. Reference geometry and display interpolation are not new solved samples.
// Camera convention and unlit signed scalar ramp adapted from Frame3D a25625946 (viewer/src/scene.js, field.js).
"use strict";
const C=require('../../core.js');
const ORTHO_VIEWS=Object.freeze({xy:{dir:[0,0,1],up:[0,1,0]},xz:{dir:[0,-1,0],up:[0,0,1]},yz:{dir:[1,0,0],up:[0,0,1]}});
const DIV=[[.17,.32,.75],[.55,.69,.92],[.96,.96,.96],[.95,.62,.52],[.75,.13,.12]];
function signedColor(v,max){let u=max>0?(1+v/max)*.5:.5,x=Math.min(1,Math.max(0,u))*(DIV.length-1),k=Math.min(DIV.length-2,Math.floor(x)),f=x-k;return 'rgb('+DIV[k].map((a,j)=>Math.round(255*(a+(DIV[k+1][j]-a)*f))).join(',')+')'}
function byNode(snapshot){return new Map(snapshot.nodes.map(n=>[n.mesh_node_id,n]))}
function projectLocal(a,v){return a.map(x=>C.dot(x,v))}
function projectGlobal(a,v){return [0,1,2].map(i=>a.reduce((s,x,j)=>s+x[i]*v[j],0))}
function position(e,nodes,xi,scale=1){
 C.need(Number.isFinite(xi)&&xi>=0&&xi<=1&&Number.isFinite(scale)&&scale>=0,'Bad display station/scale');
 let i=nodes.get(e.i),j=nodes.get(e.j),a=e.reference_axes_global,L=e.L_m;
 let u=projectLocal(a,i.displacement_m),v=projectLocal(a,j.displacement_m),r=projectLocal(a,i.rotation_rad),s=projectLocal(a,j.rotation_rad);
 let t=xi,t2=t*t,t3=t2*t,h1=1-3*t2+2*t3,h2=L*(t-2*t2+t3),h3=3*t2-2*t3,h4=L*(-t2+t3);
 // EB local y slope = rz, local z slope = -ry. Linear axial interpolation.
 let d=[(1-t)*u[0]+t*v[0],h1*u[1]+h2*r[2]+h3*v[1]+h4*s[2],h1*u[2]-h2*r[1]+h3*v[2]-h4*s[1]];
 let ref=C.add(i.reference_xyz_m,C.scale(C.sub(j.reference_xyz_m,i.reference_xyz_m),t));return C.add(ref,C.scale(projectGlobal(a,d),scale));
}
function memberElements(snapshot,id){return snapshot.elements.filter(e=>e.member_id===id)}
function exactRows(snapshot,id,component){
 let k=snapshot.section_components.indexOf(component);C.need(k>=0,'Unknown component');return memberElements(snapshot,id).flatMap(e=>e.samples.map(s=>({element_id:e.element_id,member_id:e.member_id,xi:s.xi,s_m:s.member_station_m,side:s.cut_side,value:s.values[k],values:s.values})));
}
function peak(snapshot,component){let k=snapshot.section_components.indexOf(component);C.need(k>=0,'Unknown component');let best=null;for(let e of snapshot.elements)for(let s of e.samples){let value=s.values[k];if(!best||Math.abs(value)>Math.abs(best.value))best={element_id:e.element_id,member_id:e.member_id,xi:s.xi,s_m:s.member_station_m,side:s.cut_side,value};}return best}
module.exports=Object.freeze({ORTHO_VIEWS,signedColor,byNode,position,memberElements,exactRows,peak});

return module.exports;})();

const BeamMass=(()=>{const module={exports:{}},deps={};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// W3.1: small-rotation EB kinetic energy, SI, local [u,v,w,rx,ry,rz] at i,j.
'use strict';
const positive=(v,k)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<=0)throw Error(k+' must be finite and positive');return v};
function localMass(p,form='consistent'){
 const L=positive(p.L_m,'L_m'),rho=positive(p.rho_kg_m3,'rho_kg_m3'),A=positive(p.A_m2,'A_m2'),Ip=positive(p.polar_area_m4,'polar_area_m4'),m=positive(rho*A*L,'element mass'),I=positive(rho*Ip*L,'polar mass moment');
 if(!['consistent','hrz_lumped'].includes(form))throw Error('Unsupported mass form');
 const M=Array.from({length:12},()=>Array(12).fill(0));
 const put=(ids,b,s,f)=>ids.forEach((i,a)=>ids.forEach((j,c)=>{M[i][j]=b[a][c]*s[a]*s[c]*f}));
 if(form==='consistent'){
  put([0,6],[[2,1],[1,2]],[1,1],m/6);put([3,9],[[2,1],[1,2]],[1,1],I/6);
  const b=[[156,22*L,54,-13*L],[22*L,4*L*L,13*L,-3*L*L],[54,13*L,156,-22*L],[-13*L,-3*L*L,-22*L,4*L*L]];
  put([1,5,7,11],b,[1,1,1,1],m/420);put([2,4,8,10],b,[1,-1,1,-1],m/420);
 }else for(let i of [0,6]){M[i][i]=M[i+1][i+1]=M[i+2][i+2]=m/2;M[i+3][i+3]=I/2;M[i+4][i+4]=M[i+5][i+5]=m*L*L/78}
 if(!M.every((r,i)=>r.every(Number.isFinite)&&r[i]>0))throw Error('Mass matrix outside numeric range');
 return M;
}
module.exports=Object.freeze({localMass});

return module.exports;})();

const BeamDynamicAssembly=(()=>{const module={exports:{}},deps={"../core.js":BeamCore,"../static-assembly.js":BeamStaticAssembly,"../frame-transform.js":BeamFrameTransform,"../physics/beam-mass.js":BeamMass};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// W3.2: reuse exact mesh, DOF ordering and reference-frame stiffness assembly.
'use strict';
const C=require('../core.js'),A=require('../static-assembly.js'),F=require('../frame-transform.js'),Mass=require('../physics/beam-mass.js');
async function assemble(modelText,meshText,S,form='consistent'){
 const a=await A.assemble(modelText,meshText,S,{loadInterpretation:A.INTERPRETATION}),nodes=new Map(C.parse(meshText).nodes.map(n=>[n.id,n])),n=a.dofs.length,M=Array.from({length:n},()=>Array(n).fill(0));let mass_kg=0;
 for(const e of a.elements){let fr=F.frame(nodes.get(e.i).xyz_m,nodes.get(e.j).xyz_m,e.R[1]),me=F.stiffnessToGlobal(fr,Mass.localMass(e.properties,form));mass_kg+=e.properties.rho_kg_m3*e.properties.A_m2*e.L_m;
 for(let i=0;i<12;i++)for(let j=0;j<12;j++)M[e.gather[i]][e.gather[j]]+=me[i][j]}
 if(!Number.isFinite(mass_kg)||!M.every(r=>r.every(Number.isFinite)))throw Error('Nonfinite global mass');
 return {...a,kind:'candidate_linear_dynamic_assembly',status:'assembled_not_solved',mass_form:form,mass_kg,M,Mff:a.free.map(i=>a.free.map(j=>M[i][j]))};
}
// Equivalent load for uniform rigid base acceleration, -M*Gamma*a. Full vector
// (including constrained entries), not a support excitation or transient solve.
function baseAccelerationLoad(a,acc){if(a.kind!=='candidate_linear_dynamic_assembly'||!Array.isArray(acc)||acc.length!==3||!acc.every(Number.isFinite))throw Error('Require dynamic assembly and finite XYZ base acceleration');const g=a.dofs.map((_,i)=>i%6<3?acc[i%6]:0);let f=a.M.map(r=>-r.reduce((s,v,j)=>s+v*g[j],0));if(!f.every(Number.isFinite))throw Error('Nonfinite acceleration load');return f}
module.exports=Object.freeze({assemble,baseAccelerationLoad});

return module.exports;})();

const BeamModalSolver=(()=>{const module={exports:{}},deps={"../analysis/dynamic-assembly.js":BeamDynamicAssembly};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// W3.3 symmetric generalized eigensolution; no damping or prestress. Verified free-component rigid nullspace.
'use strict';
const A=require('../analysis/dynamic-assembly.js');
const policy=Object.freeze({max_free_dofs:120,max_sweeps:100,offdiag_relative:1e-15,min_mass_pivot:1e-12,min_eigen_ratio:1e-12,residual_relative:1e-8,orthogonality:1e-9});
const zeros=n=>Array(n).fill(0),mat=n=>Array.from({length:n},()=>zeros(n)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mul=(M,q)=>M.map(r=>dot(r,q)),norm=a=>Math.hypot(...a),transpose=M=>M[0].map((_,i)=>M.map(r=>r[i]));
function lower(L,b){let q=zeros(b.length);for(let i=0;i<q.length;i++){let s=b[i];for(let j=0;j<i;j++)s-=L[i][j]*q[j];q[i]=s/L[i][i]}return q}
function upper(L,b){let q=zeros(b.length);for(let i=q.length-1;i>=0;i--){let s=b[i];for(let j=i+1;j<q.length;j++)s-=L[j][i]*q[j];q[i]=s/L[i][i]}return q}
function diagonalise(H){const n=H.length,V=mat(n);V.forEach((r,i)=>r[i]=1);const scale=Math.max(...H.map((r,i)=>Math.abs(r[i])));if(!(scale>0&&Number.isFinite(scale)))throw Error('Invalid whitened stiffness');
 let sweeps=0;
 for(;sweeps<policy.max_sweeps;sweeps++){let max=0;for(let p=0;p<n;p++)for(let q=p+1;q<n;q++)max=Math.max(max,Math.abs(H[p][q]));if(max<=policy.offdiag_relative*scale)break;
 for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){let b=H[p][q];if(Math.abs(b)<=policy.offdiag_relative*scale/n)continue;let tau=(H[q][q]-H[p][p])/(2*b),t=(tau>=0?1:-1)/(Math.abs(tau)+Math.hypot(1,tau)),c=1/Math.hypot(1,t),s=t*c;
 H[p][p]-=t*b;H[q][q]+=t*b;H[p][q]=H[q][p]=0;
 for(let k=0;k<n;k++){if(k!==p&&k!==q){let x=H[k][p],y=H[k][q];H[k][p]=H[p][k]=c*x-s*y;H[k][q]=H[q][k]=s*x+c*y}let x=V[k][p],y=V[k][q];V[k][p]=c*x-s*y;V[k][q]=s*x+c*y}
 }}
 if(sweeps===policy.max_sweeps)throw Error('Modal Jacobi did not converge');return {values:H.map((r,i)=>r[i]),vectors:transpose(V),sweeps};
}
async function solve(modelText,meshText,S,form='consistent'){
 let a=await A.assemble(modelText,meshText,S,form),n=a.free.length;if(!n||n>policy.max_free_dofs)throw Error('Modal free DOF count outside 1..'+policy.max_free_dofs);
 let D=a.Mff.map((r,i)=>{if(!(r[i]>0))throw Error('Nonpositive mass diagonal');return 1/Math.sqrt(r[i])}),M=a.Mff.map((r,i)=>r.map((v,j)=>v*D[i]*D[j])),K=a.Kff.map((r,i)=>r.map((v,j)=>v*D[i]*D[j])),L=mat(n);
 for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=M[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];if(i===j){if(!(s>policy.min_mass_pivot))throw Error('Mass Cholesky pivot rejected');L[i][j]=Math.sqrt(s)}else L[i][j]=s/L[j][j]}
 // H=L^-1 K L^-T; triangular solves, not explicit inversion.
 let P=transpose(transpose(K).map(b=>lower(L,b))),H=P.map(r=>lower(L,r));let hscale=Math.max(...H.map((r,i)=>Math.abs(r[i])));for(let i=0;i<n;i++)for(let j=0;j<i;j++){if(Math.abs(H[i][j]-H[j][i])>1e-10*hscale)throw Error('Whitened stiffness symmetry guard');H[i][j]=H[j][i]=(H[i][j]+H[j][i])/2}
 const original=H.map(r=>r.slice()),e=diagonalise(H),max=Math.max(...e.values),order=e.values.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]);let modes=[],maxR=0,maxO=0,ys=[],rigid=[],maxRigidResidual=0,maxRigidProjection=0;
 // Independently construct six exact rigid fields per wholly unrestrained connected component.
 const nodes=new Map(JSON.parse(meshText).nodes.map(n=>[n.id,n.xyz_m])),freeComponents=a.components.filter(c=>!c.has_constraints);
 for(const comp of freeComponents){let ids=new Set(comp.mesh_node_ids),o=[0,1,2].map(k=>comp.mesh_node_ids.reduce((z,id)=>z+nodes.get(id)[k],0)/ids.size);
 for(let k=0;k<6;k++){let q=a.free.map(j=>{let d=a.dofs[j],c=j%6;if(!ids.has(d.mesh_node_id))return 0;if(k<3)return c===k?1:0;if(c>=3)return c===k?1:0;let x=nodes.get(d.mesh_node_id).map((v,i)=>v-o[i]),axis=k-3;return c===(axis+1)%3?-x[(axis+2)%3]:c===(axis+2)%3?x[(axis+1)%3]:0});
 // Mass orthonormalize independent rigid fields.
 for(const r of rigid){let z=dot(r,mul(a.Mff,q));q=q.map((v,j)=>v-z*r[j])}
 let l=Math.sqrt(dot(q,mul(a.Mff,q)));if(!(l>0))throw Error('Rigid basis degeneracy');rigid.push(q.map(v=>v/l))}}
 let zeroCount=order.filter(([v])=>Math.abs(v)<=policy.min_eigen_ratio*max).length;
 if(zeroCount!==rigid.length||order.some(([v])=>v < -policy.min_eigen_ratio*max))throw Error('Modal stiffness mechanism or unexpected zero/negative eigenvalue count');

 for(const [lam,i] of order){let isRigid=Math.abs(lam)<=policy.min_eigen_ratio*max,y=e.vectors[i],hy=mul(original,y),r=isRigid?norm(hy)/(max*norm(y)):norm(hy.map((v,j)=>v-lam*y[j]))/(norm(hy)+Math.abs(lam)*norm(y));if(!(r<=(isRigid?1e-10:policy.residual_relative)))throw Error('Modal residual rejected: '+r);if(isRigid)maxRigidResidual=Math.max(maxRigidResidual,r);else maxR=Math.max(maxR,r);
 let q=upper(L,y).map((v,j)=>v*D[j]),Mq=mul(a.Mff,q),mass=dot(q,Mq);if(!Number.isFinite(mass)||Math.abs(mass-1)>policy.orthogonality)throw Error('Modal mass normalization rejected');for(const other of ys)maxO=Math.max(maxO,Math.abs(dot(other,Mq)));maxO=Math.max(maxO,Math.abs(mass-1));ys.push(q);if(isRigid){let projected=zeros(n);for(let b of rigid){let c=dot(b,Mq);projected=projected.map((v,j)=>v+c*b[j])}let delta=q.map((v,j)=>v-projected[j]),err=Math.sqrt(Math.max(0,dot(delta,mul(a.Mff,delta))));if(!(err<=1e-8))throw Error('Modal zero space does not match expected rigid fields');maxRigidProjection=Math.max(maxRigidProjection,err)}let full=zeros(a.dofs.length);a.free.forEach((k,j)=>full[k]=q[j]);let dominant=full.reduce((k,v,j)=>Math.abs(v)>Math.abs(full[k])?j:k,0);if(full[dominant]<0)full=full.map(v=>-v);
 modes.push({index:modes.length+1,mode_type:isRigid?'rigid_body':'elastic',lambda_rad2_s2:isRigid?0:lam,raw_lambda_rad2_s2:lam,frequency_Hz:isRigid?0:Math.sqrt(lam)/(2*Math.PI),mass_normalized_shape:full,residual_relative:r})}
 if(!(maxO<=policy.orthogonality))throw Error('Modal mass orthogonality rejected');
 return {kind:'candidate_linear_modal_solution',status:'solved_candidate',model_sha256:a.model_sha256,mesh_sha256:a.mesh_sha256,mass_form:form,dofs:a.dofs,fixed:a.fixed,free:a.free,modes,diagnostics:{max_residual_relative:maxR,max_mass_orthogonality_error:maxO,rigid_mode_count:zeroCount,expected_rigid_mode_count:rigid.length,max_rigid_projection_error:maxRigidProjection,max_rigid_scaled_residual:maxRigidResidual,sweeps:e.sweeps,policy},assumptions:'Dry reference geometry; no prestress, damping or time history; wholly free components verified against analytic rigid fields'};
}
module.exports=Object.freeze({solve,policy});

return module.exports;})();

const BeamModalStore=(()=>{const module={exports:{}},deps={"../../core.js":BeamCore};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// W3.4 modal candidate, immutable, bound to exact model/mesh/solution. No physical time/force.
'use strict';
const C=require('../../core.js'),need=C.need;
function freeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x}
async function makeSnapshot(modelText,meshText,solutionText,S){
 let m=C.parse(modelText),mesh=C.parse(meshText),s=C.parse(solutionText),[mh,sh,solh]=await Promise.all([modelText,meshText,solutionText].map(C.sha));
 C.validateMesh(m,mesh,S);need(s.kind==='candidate_linear_modal_solution'&&s.status==='solved_candidate'&&mesh.model_sha256===mh&&s.model_sha256===mh&&s.mesh_sha256===sh,'Modal solution identity mismatch');
 const ids=new Map(mesh.nodes.map(n=>[n.id,n])),members=new Map(m.members.map(x=>[x.id,x])),seen=new Set,nodes=[];
 need(s.dofs.length===6*ids.size,'Modal DOF count mismatch');
 for(let i=0;i<s.dofs.length;i+=6){let ds=s.dofs.slice(i,i+6),id=ds[0].mesh_node_id,n=ids.get(id);need(n&&!seen.has(id)&&ds.every((d,j)=>d.index===i+j&&d.mesh_node_id===id&&d.model_node_id===n.model_node_id&&d.component===['ux','uy','uz','rx','ry','rz'][j]),'Modal DOF mapping mismatch');seen.add(id);nodes.push({mesh_node_id:id,model_node_id:n.model_node_id,reference_xyz_m:n.xyz_m,dof_start:i})}
 need(s.fixed.length+s.free.length===s.dofs.length&&new Set([...s.fixed,...s.free]).size===s.dofs.length&&s.fixed.every(i=>s.dofs[i]?.fixed===true)&&s.free.every(i=>s.dofs[i]?.fixed===false),'Modal partition mismatch');
 need(s.modes.length===s.free.length&&s.modes.every((r,i)=>r.index===i+1&&r.mass_normalized_shape.length===s.dofs.length&&r.mass_normalized_shape.every(Number.isFinite)&&s.fixed.every(k=>r.mass_normalized_shape[k]===0)&&r.frequency_Hz>=0&&(i===0||r.frequency_Hz>=s.modes[i-1].frequency_Hz)&&(r.mode_type==='rigid_body'?r.frequency_Hz===0&&r.lambda_rad2_s2===0:r.frequency_Hz>0&&Math.abs(r.frequency_Hz**2*(2*Math.PI)**2-r.lambda_rad2_s2)<=1e-12*r.lambda_rad2_s2)),'Modal shape or frequency mismatch');
 const elements=mesh.elements.map(e=>{let a=C.axes(ids.get(e.i).xyz_m,ids.get(e.j).xyz_m,members.get(e.member_id).local_y_hint_global);return {element_id:e.id,member_id:e.member_id,i:e.i,j:e.j,L_m:a.L,reference_axes_global:[a.x,a.y,a.z]}});
 const snap={schema_version:'0.1',kind:'beam_physical_modal_candidate',status:'accepted_candidate',method:'linear_dry_generalized_eigenproblem',model_id:m.model_id,model_revision:m.revision,model_sha256:mh,mesh_sha256:sh,solution_sha256:solh,units:'SI',frame:'RH_Z_UP',mass_form:s.mass_form,nodes,elements,fixed:s.fixed,free:s.free,modes:s.modes,diagnostics:s.diagnostics};
 C.check(S.modal,snap);return freeze(snap);
}
async function checkSnapshot(snap,modelText,meshText,solutionText,S){C.check(S.modal,snap);let expected=await makeSnapshot(modelText,meshText,solutionText,S);need(JSON.stringify(snap)===JSON.stringify(expected),'Modal snapshot content mismatch');return expected}
module.exports=Object.freeze({makeSnapshot,checkSnapshot});

return module.exports;})();

const BeamModalRun=(()=>{const module={exports:{}},deps={"../core.js":BeamCore,"../numerics/modal-solver.js":BeamModalSolver,"../results/store/physical-modal.js":BeamModalStore};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
'use strict';
const C=require('../core.js'),M=require('../numerics/modal-solver.js'),Store=require('../results/store/physical-modal.js');
async function run(modelText,S,form='consistent'){let meshText=await C.makeMesh(modelText,S),solutionText=C.serialize(await M.solve(modelText,meshText,S,form)),snapshot=await Store.makeSnapshot(modelText,meshText,solutionText,S);return Object.freeze({modelText,meshText,solutionText,snapshot})}
module.exports=Object.freeze({run});

return module.exports;})();

const BeamModalView=(()=>{const module={exports:{}},deps={"../../core.js":BeamCore,"./static-view.js":BeamStaticView};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// Renderer-neutral display geometry: arbitrary visual phase/amplitude, not physical response.
'use strict';
const C=require('../../core.js'),V=require('./static-view.js');
function sample(s,index,phase,amplitude_m){
 C.need(Number.isInteger(index)&&index>=0&&index<s.modes.length&&Number.isFinite(phase)&&Number.isFinite(amplitude_m)&&amplitude_m>=0,'Invalid mode, phase or display amplitude');
 const mode=s.modes[index],q=mode.mass_normalized_shape,raw=new Map(s.nodes.map(n=>[n.mesh_node_id,{...n,displacement_m:q.slice(n.dof_start,n.dof_start+3),rotation_rad:q.slice(n.dof_start+3,n.dof_start+6)}]));
 // Include interior Hermite displacements (modes with zero nodal translations can still bend within element).
 let max=0;for(let e of s.elements)for(let j=0;j<=16;j++){let t=j/16,p=V.position(e,raw,t,1),a=raw.get(e.i).reference_xyz_m,b=raw.get(e.j).reference_xyz_m,ref=C.add(a,C.scale(C.sub(b,a),t));max=Math.max(max,C.norm(C.sub(p,ref)))}
 let factor=max>1e-12?amplitude_m/max*Math.sin(phase):0,positions=s.elements.map(e=>({element_id:e.element_id,points:Array.from({length:17},(_,i)=>V.position(e,raw,i/16,factor>=0?factor:0)).map((p,i)=>{if(factor>=0)return p;let t=i/16,ref=V.position(e,raw,t,0),pos=V.position(e,raw,t,-factor);return C.sub(C.scale(ref,2),pos)})}));
 return {mode_index:index+1,phase_rad:phase,display_amplitude_m:amplitude_m,centerline_visible:max>1e-12,positions,raw_shape:q};
}
module.exports=Object.freeze({sample});

return module.exports;})();

const BeamNewmark=(()=>{const module={exports:{}},deps={};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// W3.5 average acceleration, undamped, fixed step. M positive definite, K from verified linear assembly.
'use strict';
const policy=Object.freeze({max_free_dofs:240,max_steps:2000,max_saved_scalars:1500000,beta:.25,gamma:.5,residual_limit:1e-10});
const need=(ok,msg)=>{if(!ok)throw Error(msg)}, vector=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mv=(A,q)=>A.map(r=>dot(r,q)),norm=a=>Math.hypot(...a);
function factor(A){let n=A.length,D=A.map((r,i)=>{need(r[i]>0&&Number.isFinite(r[i]),'Nonpositive factor diagonal');return 1/Math.sqrt(r[i])}),H=A.map((r,i)=>r.map((v,j)=>v*D[i]*D[j])),L=Array.from({length:n},()=>Array(n).fill(0));
 for(let i=0;i<n;i++)for(let j=0;j<=i;j++){need(Math.abs(H[i][j]-H[j][i])<=1e-12,'Matrix symmetry guard');let x=H[i][j];for(let k=0;k<j;k++)x-=L[i][k]*L[j][k];if(i===j){need(x>1e-12,'Cholesky pivot guard');L[i][j]=Math.sqrt(x)}else L[i][j]=x/L[j][j]}
 return b=>{let y=Array(n).fill(0),z=Array(n).fill(0);for(let i=0;i<n;i++){let x=b[i]*D[i];for(let j=0;j<i;j++)x-=L[i][j]*y[j];y[i]=x/L[i][i]}for(let i=n-1;i>=0;i--){let x=y[i];for(let j=i+1;j<n;j++)x-=L[j][i]*z[j];z[i]=x/L[i][i]}let q=z.map((v,i)=>v*D[i]);need(vector(q,n),'Nonfinite solve');return q};
}
function integrate(M,K,config){
 const n=M.length,{dt_s:h,steps,initial_q,initial_v,forces}=config;
 need(n>0&&n<=policy.max_free_dofs&&M.every(r=>vector(r,n))&&K.length===n&&K.every(r=>vector(r,n)),'Invalid matrix dimensions or entries');
 need(Number.isFinite(h)&&h>0&&Number.isInteger(steps)&&steps>=1&&steps<=policy.max_steps&&Number.isFinite(h*steps)&&n*(steps+1)*6<=policy.max_saved_scalars,'Invalid dt, step count or saved-state cap');
 need(vector(initial_q,n)&&vector(initial_v,n)&&Array.isArray(forces)&&forces.length===steps+1&&forces.every(f=>vector(f,n)),'Invalid initial state or force samples');
 need(Object.keys(config).every(k=>['dt_s','steps','initial_q','initial_v','forces'].includes(k)),'Unsupported integration option');
 // M and K in mass-diagonal scaled coordinates for residual checks.
 let massSolve=factor(M),effective=factor(M.map((r,i)=>r.map((v,j)=>v+.25*h*h*K[i][j]))),D=M.map((r,i)=>1/Math.sqrt(r[i]));
 let q=initial_q.slice(),v=initial_v.slice(),k0=mv(K,q),a=massSolve(forces[0].map((x,i)=>x-k0[i])),frames=[],work=0,maxResidual=0,maxEnergyBalance=0,initialEnergy;
 function save(k){let mq=mv(M,v),ma=mv(M,a),kq=mv(K,q),f=forces[k],kinetic=.5*dot(v,mq),strain=.5*dot(q,kq),energy=kinetic+strain;
  // Absolute term sum denominator handles cancellation in rigid modes; mass scaling retains each DOF conjugacy.
  let den=norm(f.map((x,i)=>(Math.abs(x)+M[i].reduce((s,y,j)=>s+Math.abs(y*a[j]),0)+K[i].reduce((s,y,j)=>s+Math.abs(y*q[j]),0))*D[i]));
  let residual=norm(f.map((x,i)=>(ma[i]+kq[i]-x)*D[i]))/(den||1);
  need(Number.isFinite(residual)&&residual<=policy.residual_limit,'Newmark residual rejected: '+residual);
  need([kinetic,strain,energy,work].every(Number.isFinite),'Nonfinite energy');maxResidual=Math.max(maxResidual,residual);if(k===0)initialEnergy=energy;
  let eb=Math.abs(energy-initialEnergy-work)/Math.max(Math.abs(energy),Math.abs(initialEnergy),Math.abs(work),1e-30);maxEnergyBalance=Math.max(maxEnergyBalance,eb);
  frames.push({time_s:k*h,q:q.slice(),v:v.slice(),a:a.slice(),kinetic_J:kinetic,strain_J:strain,external_work_J:work,energy_balance_relative:eb,residual_relative:residual});
 }
 save(0);
 for(let k=1;k<=steps;k++){let old=q,qp=q.map((x,i)=>x+h*v[i]+.25*h*h*a[i]),vp=v.map((x,i)=>x+.5*h*a[i]),kqp=mv(K,qp);a=effective(forces[k].map((x,i)=>x-kqp[i]));q=qp.map((x,i)=>x+.25*h*h*a[i]);v=vp.map((x,i)=>x+.5*h*a[i]);work+=.5*dot(forces[k].map((x,i)=>x+forces[k-1][i]),q.map((x,i)=>x-old[i]));save(k)}
 return {frames,diagnostics:{max_scaled_residual:maxResidual,max_energy_balance_relative:maxEnergyBalance,policy}};
}
module.exports=Object.freeze({integrate,policy});

return module.exports;})();

const BeamTransientRun=(()=>{const module={exports:{}},deps={"../core.js":BeamCore,"../analysis/dynamic-assembly.js":BeamDynamicAssembly,"../numerics/newmark.js":BeamNewmark};const require=k=>{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]};
// W3.5 immutable provenance-bound actual time history, not manufactured replay.
'use strict';
const C=require('../core.js'),A=require('../analysis/dynamic-assembly.js'),N=require('../numerics/newmark.js');
const need=C.need,mv=(M,q)=>M.map(r=>r.reduce((s,v,j)=>s+v*q[j],0));
function freeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x}
async function run(modelText,meshText,settingsText,S){
 const settings=C.parse(settingsText);C.check(S.transientSettings,settings);const a=await A.assemble(modelText,meshText,S,settings.mass_form);
 need(settings.kind==='beam_linear_transient_settings'&&settings.schema_version==='0.1'&&settings.model_sha256===a.model_sha256&&settings.mesh_sha256===a.mesh_sha256,'Transient settings identity mismatch');
 need(Object.keys(settings).every(k=>['kind','schema_version','model_sha256','mesh_sha256','mass_form','dt_s','steps','initial_q','initial_v','forces'].includes(k)),'Unsupported transient settings');
 const n=a.dofs.length,good=x=>Array.isArray(x)&&x.length===n&&x.every(Number.isFinite);
 need(good(settings.initial_q)&&good(settings.initial_v)&&a.fixed.every(i=>settings.initial_q[i]===0&&settings.initial_v[i]===0),'Invalid or incompatible initial state');
 need(Array.isArray(settings.forces)&&settings.forces.every(good),'Invalid full DOF force samples');
 need(n*(settings.steps+1)*7<=N.policy.max_saved_scalars,'Full history exceeds saved-state cap');
 const reduce=x=>a.free.map(i=>x[i]),expand=x=>{let v=Array(n).fill(0);a.free.forEach((j,i)=>v[j]=x[i]);return v};
 const r=N.integrate(a.Mff,a.Kff,{dt_s:settings.dt_s,steps:settings.steps,initial_q:reduce(settings.initial_q),initial_v:reduce(settings.initial_v),forces:settings.forces.map(reduce)});
 const frames=r.frames.map((f,k)=>{let q=expand(f.q),v=expand(f.v),acc=expand(f.a),internal=mv(a.K,q),momentum=mv(a.M,v),inertia=mv(a.M,acc),force=settings.forces[k],reactions=Array(n).fill(0);a.fixed.forEach(i=>reactions[i]=internal[i]+inertia[i]-force[i]);need([q,v,acc,internal,momentum,inertia,reactions].every(x=>x.every(Number.isFinite)),'Nonfinite recovered state');return {...f,q,v,a:acc,internal_actions:internal,momentum,applied_loads:force.slice(),support_reactions:reactions}});
 const model=C.parse(modelText),snap={schema_version:'0.1',kind:'beam_physical_transient_candidate',status:'accepted_candidate',method:'linear_undamped_newmark_average_acceleration',model_id:model.model_id,model_revision:model.revision,model_sha256:a.model_sha256,mesh_sha256:a.mesh_sha256,settings_sha256:await C.sha(settingsText),units:'SI',frame:'RH_Z_UP',mass_form:a.mass_form,dt_s:settings.dt_s,dofs:a.dofs,fixed:a.fixed,free:a.free,frames,diagnostics:r.diagnostics};
 C.check(S.transient,snap);return freeze({modelText,meshText,settingsText,snapshot:snap});
}
// Convenience producer: exact global DOF order from fresh assembly, default zero initial state;
// explicit caller-supplied time scale on model preview loads. No automatic load activation.
async function makeSettings(modelText,meshText,S,{dt_s,scales,mass_form='consistent',initial_q,initial_v}){
 const a=await A.assemble(modelText,meshText,S,mass_form),z=()=>Array(a.dofs.length).fill(0);need(Array.isArray(scales)&&scales.length>=2&&scales.every(Number.isFinite),'Explicit finite force scales required');
 return C.serialize({schema_version:'0.1',kind:'beam_linear_transient_settings',model_sha256:a.model_sha256,mesh_sha256:a.mesh_sha256,mass_form,dt_s,steps:scales.length-1,initial_q:initial_q??z(),initial_v:initial_v??z(),forces:scales.map(s=>a.f.map(f=>s*f))});
}
module.exports=Object.freeze({run,makeSettings});

return module.exports;})();

globalThis.BeamLabRuntime=Object.freeze({C:BeamCore,S:CONTRACTS,Static:BeamStaticRun,Modal:BeamModalRun,StaticView:BeamStaticView,ModalView:BeamModalView,DynamicAssembly:BeamDynamicAssembly,Transient:BeamTransientRun});

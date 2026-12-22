# 3D Asset Manifest — CNC Learn Sim

Status: first interactive prototype exists in `src/next/WorkshopStudio.tsx`; production GLB asset not generated yet.

## Hero asset target
- Asset ID: `lathe_educational_hero_v1`
- Subject: one fictional compact enclosed CNC-style educational lathe, not a manufacturer-specific machine.
- Primary use: visual study in the mobile Workshop Studio.
- Runtime: glTF 2.0 / GLB, Three.js + React Three Fiber.
- Static display asset only; no moving/operating mechanisms, no real controller, no functional controls.
- Required visual groups: outer enclosure, base/cabinet, headstock housing, spindle group as a visual concept, carriage group, tailstock housing, generic display console.
- Preferred authoring result: clean separate named meshes or a modular assembly; generated geometry must be inspected and corrected before integration.

## Visual language
- Graphite powder-coated panels, brushed neutral metal, restrained amber details, dark glass.
- Neutral studio lighting and readable silhouette.
- No brand logos, text, model numbers, or proprietary industrial design.
- The asset must remain a fictional educational visualization, not a certified digital twin or fabrication drawing.

## Mobile budgets (initial targets, verify with real profiling)
- GLB target: 8–15 MB maximum for the hero assembly; aim lower after optimization.
- Runtime triangle target: 100k–250k for the complete hero scene, with a lower economy LOD.
- Texture target: 1K–2K PBR maps; use KTX2/Basis where supported and tested.
- Avoid real-time expensive shadows on mobile by default; use baked/soft contact shading.
- Load the 3D scene lazily, pause rendering when hidden, dispose resources on unmount.
- Device profiles: Economy / Balanced / Detail; test on POCO X6 Pro in a real Android WebView.

## Coordinate, scale and naming conventions
- Establish one scene scale only after receiving and inspecting the generated asset; do not assume text-to-3D scale is meaningful.
- Keep machine's longitudinal axis consistent across all assets.
- Mesh names use stable IDs: `enclosure_main`, `base_frame`, `headstock_shell`, `spindle_visual`, `carriage_visual`, `tailstock_shell`, `console_shell`.
- Origins/pivots must be documented and verified; no inferred mechanical joints or motion.
- Maintain an asset metadata record with source, generation model/version, license/usage terms, processing steps, triangle count, texture sizes and checksum.

## Generation and integration workflow
1. Create one hero model draft, not a batch of speculative assets.
2. Record exact endpoint, prompt, input settings and estimated cost before submission.
3. Inspect the GLB visually and structurally: silhouette, missing/fused parts, normals, materials, scale, hierarchy, mesh count, texture size and file size.
4. If generated mesh is monolithic or poor, use it only as a visual reference and author modular geometry in Blender; do not claim selectable subassemblies.
5. Optimize and create economy/balanced variants.
6. Integrate behind a lazy-loaded boundary and preserve the existing procedural fallback.
7. Verify touch camera controls, memory, frame pacing and offline loading on POCO X6 Pro.

## Current blocker
- Magnific 3D generation is unavailable on the connected plan for the selected text-to-3D operation.
- fal recommended `hunyuan-3d/v3.6/text-to-3d`, but the account currently has zero credits (`balance_exhausted`). The first submission was rejected before a job was accepted; no generation was charged.
- Do not retry until the user resolves the account balance. The current procedural 3D scene remains the in-app fallback.

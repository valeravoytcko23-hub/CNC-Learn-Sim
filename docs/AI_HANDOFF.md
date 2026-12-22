# CNC Learn Sim — AI Handoff / Persistent Project Brief

Last updated: 2026-12-22
Repository: https://github.com/valeravoytcko23-hub/CNC-Learn-Sim
Current implementation PR: #12 — Precision Glass learning shell and interactive 3D study scene, draft, not merged. Latest implementation head: d05211a249f9d953c0feb7366c08ced9a5c6db11. PR now includes README refresh, product audit, 3D manifest, persistent handoff and academy integrity tests.
Planning/audit PR: #11 — product and architecture audit, docs-only, draft, not merged.
Current implementation branch: `feat/precision-glass-workshop-foundation`.
Target device: POCO X6 Pro (Android).

## User goals and working preferences
- Beginner studying CNC machine-tool technology; wants a polished personal Android learning app and an installable APK.
- Quality, clarity, and technical care over rushing.
- Prefer large cohesive work batches, few unnecessary questions, and concise status updates.
- Primary device: POCO X6 Pro. Verify touch targets, camera gestures, safe areas, portrait/landscape, performance, and Android packaging.
- Visual direction: Precision Glass / Industrial Studio — graphite/slate, restrained amber, subtle glass, clear typography, premium but readable.

## Current milestone delivered in PR #12
- Replaced active five-tab shell with Home / Academy / 3D Studio / Reference / Progress.
- Added a selectable procedural 3D educational lathe assembly and component inspector in `src/next/WorkshopStudio.tsx`.
- Added a unified mobile visual layer in `src/next/precision.css` and `src/next/studio.css`.
- Optimized the 3D scene for mobile WebView with demand rendering, capped DPR, disabled real-time shadow maps, and constrained camera panning.
- Added `tests/lessons.test.ts` for lesson completeness, quiz answer validity and conceptual/non-operational content boundaries.
- Replaced operationally specific starter lessons with safe foundational topics: machine systems, coordinate concepts, drawings, measurement literacy, tool terminology, safety culture.
- Removed the active default G-code command catalog and operating-oriented lesson examples from the new primary experience.
- The current 3D scene is still procedural placeholder geometry, not a high-fidelity authored GLB and not a digital twin.
- CI validation for PR #12 is not yet visible for the latest head commit in the workflow-run lookup; do not treat the build as verified. The PR is mergeable according to GitHub metadata but remains Draft and unmerged. No merge has been performed.

## Repository architecture baseline
- Stack: React 19, TypeScript, Vite, Capacitor Android, Three.js, React Three Fiber, Drei. Keep this stack.
- `src/main.tsx` mounts `src/App.tsx`.
- Previous active shell: `src/App.tsx`, active lessons `src/next/Lessons.tsx` and `src/next/lessons.ts`, active shop `src/next/Shop.tsx`, simulation `src/sim/*`.
- Legacy experience: `src/Classic.tsx`, Academy, Reference, StudyWorkspace, LatheTrainer, MillingTrainer, WorkshopLab. Do not reintroduce duplicate shells without a consolidation plan.
- Original repo has multiple old feature branches; several are behind main. Compare branches before cherry-picking or merging.
- Full architecture findings: `docs/PRODUCT_ARCHITECTURE_AUDIT.md`.
- 3D asset specification: `docs/3D_ASSET_MANIFEST.md`.

## Creative tools and current generation blocker
- Magnific is connected, but its selected 3D text generation operation is unavailable on the connected plan.
- fal is connected and its live recommender selected `hunyuan-3d/v3.6/text-to-3d` for the hero asset.
- The first fal submission was rejected before acceptance with `balance_exhausted`: account has zero credits. No job was accepted and no generation was charged. Do not retry automatically or switch accounts.
- If user wants to generate the GLB, direct them once to add credits to the connected fal account: https://fal.ai/connect/credits?utm_medium=fal_mcp&utm_campaign=balance_exhausted&utm_content=openai . After user says balance is resolved, call the available account readiness check before generation.
- Current procedural Three.js scene is the fallback until a generated GLB can be created, inspected, optimized and integrated. The app's active default shell no longer exposes the old program editor or command glossary.
- Blender is a separate DCC workflow, not a ChatGPT plugin.

## Safety / learning scope
- User is a young learner. Keep the app educational and non-operational.
- No connection to physical CNC/controller/PLC/network; no machine-ready code export, transfer, or run-on-machine feature.
- Do not provide real-world setup/operation procedures, production-ready G-code, cutting recipes, or numeric settings for machining.
- Use conceptual explanations, terminology, diagrams, measurement/drawing literacy, component identification and general safety culture.
- Clearly label scenes as educational illustrations, not certified digital twins, manufacturing drawings or safe-operation validation.

## Work protocol
1. Before substantial changes, inspect current branch, PR and relevant files; preserve existing work.
2. Use feature branches and cohesive PRs. Do not merge without explicit user authorization.
3. Run and inspect build, lint, tests and Android APK CI before calling a milestone verified.
4. Never claim physical-device verification unless tested on POCO X6 Pro.
5. Update this handoff after every significant milestone, branch/PR change, build result or tool limitation.
6. Keep responses concise; the user prefers large implementation batches over many tiny status messages.

## Next large milestones
1. Resolve CI for PR #12; fix any build/type/lint/test failures in the same feature branch.
2. Add automated tests for new lesson data and navigation/progress behavior.
3. Improve 3D studio quality: camera presets, stable component highlighting, accessibility, low-power profile and lifecycle cleanup.
4. Generate one hero GLB after fal credits are available; inspect geometry/hierarchy/materials/scale and optimize. Keep procedural fallback.
5. Consolidate old workshop/reference capabilities without restoring operational code-writing or machine-operation features.
6. Expand Academy in substantial, reviewed modules and link concepts to 3D study.
7. Produce a verified Android debug APK and provide a test-install path; then perform manual POCO X6 Pro acceptance.

## Continuation prompt
Continue CNC Learn Sim in `valeravoytcko23-hub/CNC-Learn-Sim`. Read this handoff, `docs/PRODUCT_ARCHITECTURE_AUDIT.md`, and `docs/3D_ASSET_MANIFEST.md`. Inspect the actual current PR, branch, files and CI before acting. Build a polished Android learning app for POCO X6 Pro with one coherent shell, a substantial safe Academy, premium interactive educational 3D lathe studio, reference library and progress. Work in large cohesive batches, preserve existing work, use Magnific/fal only when actually available and affordable, inspect generated assets, verify mobile performance, and report only verified results. Keep every machine/code interaction strictly non-operational. Do not merge PRs without explicit authorization.

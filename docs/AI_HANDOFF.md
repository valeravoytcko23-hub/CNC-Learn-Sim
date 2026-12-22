# CNC Learn Sim — AI Handoff / Persistent Project Brief

Last updated: 2026-12-22
Repository: https://github.com/valeravoytcko23-hub/CNC-Learn-Sim
Active planning PR: #11 — docs-only product/architecture audit, draft, not merged.
Target: Android, POCO X6 Pro, portrait-first with landscape workshop support.

## User and product goals
- The user is a beginner studying CNC machine-tool technology and wants a personal, polished learning app.
- Deliver an installable Android APK, not merely a web demo.
- Prioritize quality, clarity, technical care, and a premium feel over speed.
- User prefers large, consolidated implementation steps, few unnecessary questions, and concise progress updates.
- Visual direction: Precision Glass / Industrial Studio — graphite/slate base, restrained amber accent, subtle glass surfaces, legible typography, touch-first controls.
- Product areas: Home cockpit, substantial Academy, Workshop Studio, Reference, Progress.
- Lathe-first; milling can follow after the lathe experience is stable.
- POCO X6 Pro is the primary performance and interaction target. Verify touch targets, camera gestures, safe areas, portrait/landscape, thermals/performance and Android packaging.

## Current repository findings
- Stack: React 19, TypeScript, Vite, Capacitor Android, Three.js, React Three Fiber, Drei. Keep it; no rewrite justified.
- src/main.tsx mounts src/App.tsx.
- Active shell is src/App.tsx with Home / Lessons / Shop / Codes / More.
- Active feature code: src/next/Lessons.tsx, src/next/lessons.ts, src/next/Shop.tsx, src/next/store.ts, src/next/Scene.tsx, src/sim/tasks.ts and src/sim/turning.ts.
- Legacy experience: src/Classic.tsx, Academy, Reference, StudyWorkspace, LatheTrainer, MillingTrainer, WorkshopLab. Consolidate selectively; do not duplicate systems.
- Active lesson set is short (6 lessons); legacy learning catalog has broader structure (10 topic groups / 20 lesson IDs).
- Active 3D scene is simplified stock/chuck/cutter, not a complete machine assembly.
- Two visual systems currently coexist: active dark/iOS blue and legacy graphite/orange.
- README is stale relative to active entry point.
- Detailed findings and phased plan: docs/PRODUCT_ARCHITECTURE_AUDIT.md.

## Connected creative tools
- Magnific is connected. Account check on 2026-12-22 showed Free plan, 20 image generations remaining today, 2 short Grok Imagine videos remaining today. 3D generation is available as a separate tool; check exact model/account limits before use.
- fal is connected. Use its live model catalog and recommendation tools rather than guessing endpoint IDs.
- Use a draft-review-final workflow. Inspect every generated asset before integrating it. Never claim geometry, topology, scale, pivots, or mobile readiness are correct without checking.
- For Magnific: read magnific-essentials skill before first generation; price calls that may exceed 500 credits; ask before a plan costing over about 1,000 credits. Do not duplicate asynchronous jobs.
- Blender is a separate DCC workflow, not a ChatGPT plugin. Runtime delivery should use optimized GLB/glTF assets where appropriate.

## Safety and educational scope
- This is an educational app for a young learner. All machine scenes and code-like interactions must be non-operational.
- No physical CNC/controller/PLC/network connection; no machine-ready code export, file transfer, or run-on-machine path.
- Do not provide real-world machine setup/operation procedures, production-ready G-code, cutting recipes, or numeric settings intended for machining.
- Use fictional bounded simulation tokens and pre-authored abstract scenarios. Teach general concepts, terminology, visual identification, measurement/drawing literacy, and safety awareness.
- Clearly label visualizations as educational models, not certified digital twins; never claim collision safety or machine compatibility.

## Work protocol
1. Before each substantial change, inspect the current branch/files and preserve existing user work.
2. Work on feature branches; do not merge PRs without explicit authorization.
3. Prefer cohesive milestones with tests/build evidence over superficial UI-only changes.
4. Update this file whenever architecture, branch/PR, milestone, build status, or decisions change.
5. In chat, use a compact checkpoint rather than pasting this entire brief every time. If context is lost, this file is the source of truth.
6. Never claim a change, test, APK, merge, or asset is complete unless a tool/result verifies it.

## Next implementation milestones
1. Finish reviewing PR #11 and establish the persistent project handoff (this file).
2. Inspect active branch and CI/build status; establish baseline typecheck, lint, tests, web build, Android APK.
3. Define design tokens and reusable mobile UI primitives; unify app shell.
4. Define machine asset manifest: named components, pivots, materials, LODs, scale convention, licensing/provenance.
5. Generate and inspect a single hero lathe asset or modular assembly; optimize before integrating.
6. Build the selectable 3D machine viewport and component inspector.
7. Consolidate workshop state and deterministic non-operational scenarios.
8. Expand Academy and Reference with reviewed, source-traceable content.
9. Validate on POCO X6 Pro and produce a test APK.

## Chat continuation prompt
Continue developing CNC Learn Sim in repository valeravoytcko23-hub/CNC-Learn-Sim. Read this handoff and docs/PRODUCT_ARCHITECTURE_AUDIT.md first, then inspect the actual current branch/PR/files before acting. The goal is a polished, offline-friendly Android learning app for POCO X6 Pro with one coherent shell, a substantial beginner Academy, a premium interactive educational 3D lathe workshop, reference library, and progress tracking. Work in large cohesive milestones, preserve existing work, use Magnific/fal only where they materially improve real assets, verify generated 3D geometry and mobile performance, and report only verified changes. Keep every machine/code interaction strictly non-operational: no real machine connection, machine-ready G-code, export, or real-world operating/setup instructions. Do not merge PRs without explicit permission.
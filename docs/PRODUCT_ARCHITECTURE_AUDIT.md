# CNC Learn Sim — Product & Architecture Audit

Date: 2026-12-22
Target device: POCO X6 Pro (Android)
Purpose: personal, offline-first learning companion for a beginner studying CNC machine-tool technology.

## Executive summary

The repository has a useful foundation, but the current default experience is not yet the unified premium learning product described in the project brief. The biggest issue is product fragmentation: the active app shell, the older "Classic" experience, two lesson systems, and two workshop/simulation approaches coexist. The README describes much of the older architecture and does not accurately describe the active entry point.

The recommended direction is a controlled consolidation, not a rewrite from zero:
- Keep the working React + TypeScript + Vite + Capacitor + Three.js / React Three Fiber stack.
- Make one app shell and one design system authoritative.
- Keep one learning-content model and one progress model.
- Keep the most useful educational ideas from both workshop implementations, but converge them behind one coherent simulation domain.
- Treat all machine scenes and code exercises as isolated educational visualizations, never as a way to operate, configure, or prepare programs for physical equipment.

## 1. What exists in the repository

### Active application entry

- `src/main.tsx` mounts `src/App.tsx`.
- The active `App.tsx` uses a compact five-tab shell: Home, Lessons, Shop, Codes, More.
- The active app imports `src/next/Lessons.tsx`, `src/next/lessons.ts`, `src/next/Shop.tsx`, `src/next/store.ts`, and `src/sim/tasks.ts`.
- The old, broader experience lives in `src/Classic.tsx` and is reached from the "More" tab, rather than being the default application.
- `Classic.tsx` lazy-loads the older Academy, Reference, StudyWorkspace, LatheTrainer, MillingTrainer, and WorkshopLab components.

### Active learning content

- `src/next/lessons.ts` currently contains 6 short lessons.
- Each lesson uses a few short text points, one generated SVG illustration, and a small quiz.
- This is a useful prototype for lesson flow, but it is not yet a substantial course library.
- The older `src/components/Academy.tsx`, `src/learning/catalog.ts`, and `src/learning/lessonGuides.ts` contain a broader course structure (10 subject groups / 20 lesson IDs) and longer notes. They are not the active default lesson system.
- Content needs editorial review for correctness, level progression, terminology, source traceability, and consistency. Some current short lessons are oversimplified and should not be treated as authoritative technical guidance.

### Active workshop and simulator

- `src/next/Shop.tsx` is the active workshop.
- It has task selection, a limited tool list, a small material selector, a text editor, a virtual key palette, playback, a 2D profile drawing, and a Three.js scene.
- `src/sim/turning.ts` implements a deliberately simplified parser and material-removal model.
- `src/next/Scene.tsx` visualizes the stock, a simplified chuck, a stylized cutter, and optional paths. It is not a complete machine model: it does not currently render a full enclosure, bed, headstock assembly, turret, tailstock, operator console, or detailed machine structure as a unified scene.
- The active workshop therefore demonstrates a simplified turning concept; it is not a professional machine-room simulator or a verified digital twin.
- The old `LatheTrainer`, `MillingTrainer`, and `WorkshopLab` provide additional Three.js scenes and educational controls. The older lab has a broader schematic machine model and component selection, but it is separate from the active workshop and should be selectively consolidated rather than duplicated.
- The active simulation engine is intentionally incomplete. It is not a controller emulator, CAD/CAM system, engineering-grade material-removal engine, or collision-certified simulator.

### Design and UI

- The active app's `src/ios.css` uses an iOS-inspired dark layout with a strong system-blue accent and translucent bottom navigation.
- The legacy application styles in `src/App.css` use a different graphite / orange industrial palette.
- The two systems do not yet form one coherent visual language.
- The active experience has useful mobile primitives (large tap targets, bottom navigation, safe-area padding), but does not yet achieve the requested premium glass / industrial instrument-panel quality.
- Avoid applying blur to every surface: on a phone, use restrained translucent layers, clear contrast, solid fallbacks, and reduced-motion / reduced-transparency support.

### Documentation and project structure

- The README documents the older application architecture and says the main curriculum has 10 directions and 20 lessons. It does not explain that `App.tsx` now launches the `src/next` experience.
- The README should be rewritten after consolidation so it describes the actual shipped app, the single source of truth for content and state, the simulator's exact educational limits, and the Android build/test process.
- The package uses React 19, TypeScript, Vite, Three.js, React Three Fiber, Drei, and Capacitor Android. This is a sensible foundation for an Android-first 3D learning app; a framework replacement is not justified by the current audit.

## 2. Main gaps to close

1. **Fragmented product architecture:** active and legacy shells, lessons, progress keys, and workshop implementations overlap.
2. **Shallow active curriculum:** six short lessons are not enough for a complete vocational learning route.
3. **Disconnected learning and practice:** lesson topics, machine components, tool references, and workshop exercises do not yet form one linked knowledge graph.
4. **Incomplete machine visualization:** active 3D view is primarily a stock/chuck/cutter scene, not a complete educational machine model.
5. **Workshop UI is not yet a full instrument workspace:** the current editor and key palette are a starting point, not a polished integrated console.
6. **Limited simulator model:** the current parser and stock-removal logic only cover a narrow educational subset and should be labelled accordingly.
7. **Inconsistent visual design:** active blue iOS styling and legacy orange/graphite styling compete.
8. **Documentation drift:** repository documentation does not match the current entry point and file layout.
9. **Content provenance:** lessons need a source record and a technical review checklist so facts are not copied from random summaries or mixed across controller families.

## 3. Product direction

### A. One premium visual system

Proposed direction: **Precision Glass / Industrial Studio**.
- Base: near-black graphite, deep slate, cool neutral surfaces.
- Accent: restrained warm amber for active machining/attention; cool cyan only for coordinate and informational overlays.
- Surfaces: layered translucent glass for navigation, toolbars, and floating controls; opaque high-contrast panels for long reading and code-like text.
- Typography: strong compact headings, highly legible body text, tabular numerals for measurements, monospaced labels for simulated console data.
- Motion: purposeful transitions, short explanatory animations, no decorative constant motion.
- Touch: bottom navigation, large controls, reachable action zones, landscape-capable workshop, pinch/rotate camera controls.
- Accessibility/performance: reduced motion, high-contrast mode, reduced transparency, and a low-power graphics profile.

### B. One coherent app information architecture

1. **Home / Learning cockpit** — resume lesson, current learning route, workshop shortcut, recent activity.
2. **Academy** — structured modules, substantial readable lesson pages, interactive diagrams, checkpoints, review queue.
3. **Workshop Studio** — the central feature, with a machine viewport and dedicated panels for model, virtual workpiece, tool library, educational material library, lesson-linked tasks, and a non-exportable learning console.
4. **Reference** — searchable terms, component atlas, symbol/code concepts with controller-family context, measurement concepts, materials, and tool geometry.
5. **Progress** — mastery by topic, quiz history, weak areas, completed practical-style simulations.

### C. Workshop Studio: central product investment

The workshop should feel like a coherent professional learning environment, not a collection of cards:
- Large 3D viewport with named selectable components and stable camera presets.
- Component tree and inspector panel linked to the selected 3D object.
- Separate tool / insert / holder visual library with exploded educational views.
- Workpiece and material concepts shown as selectable study configurations.
- A virtual console with screen states, soft keys, keypad interaction, line-by-line explanation, diagnostics, playback timeline, and reset.
- A clearly labelled sandbox language for learning program structure. It must not export, copy, or generate machine-ready programs and must not connect to physical equipment.
- A visual path / stock-change demonstration driven only by safe, predefined learning scenarios.
- Every simulator warning should explain what the educational model can and cannot infer.

### D. 3D quality strategy

Do not attempt to make every part from arbitrary boxes and cylinders indefinitely. Build a small, consistent asset pipeline:
- Use reusable parametric geometry for generic educational machine assemblies.
- Use authored GLB assets for visually complex, static assemblies where appropriate.
- Keep component names, pivots, material slots, and LOD variants consistent.
- Provide high / balanced / economy profiles and use device-aware pixel ratio, shadows, and geometry budgets.
- Use instancing for repeated bolts / teeth / fasteners where appropriate.
- Dispose geometries, materials, and textures; lazy-load heavy scenes; pause rendering when hidden.
- Use compressed textures and glTF optimization where compatible with the mobile WebView.
- Keep model provenance and license information for every external asset. Prefer original assets or permissively licensed models; do not copy proprietary models from competitor apps.

## 4. Competitor and reference-product review

The following products demonstrate useful product patterns. The aim is to learn from their publicly described feature sets, not copy proprietary code, branding, or assets.

| Product | Useful publicly described ideas | CNC Learn Sim adaptation |
|---|---|---|
| CNC Code / CNC Simulator Italia | Separate lathe and mill environments, operator-style panel, tool management, reference manual, 3D material-removal presentation | One integrated learning studio, touch-first virtual panel, linked tool atlas and step explanations |
| CNC Programming Training (Alfa Robotics) | Drawing-led learning, lathe/mill/router coverage, stepwise simulation, examples and question generation | Visual lesson tasks, staged progression, reusable part drawings and knowledge checks |
| CNC Milling Simulator (Virtual Laboratories) | Editable program, configurable tool geometry, step playback, 3D trajectory view | Safe sandbox editor, timeline scrubber, visual overlays and explainable diagnostics |
| Haas Certification / operator education | Structured beginner learning, safety as a first-class topic, clear progression | A curriculum with prerequisites, mastery checks and safety literacy |
| FANUC CNC Simulator / CNC Guide | Familiar control-panel interaction and machine/console integration | A generic fictional console with teachable modes and contextual help, not a copied controller interface |
| Siemens SinuTrain / Run MyVirtual Machine | Coherent virtual machine environment, linked learning modules, machine/workpiece/tool visualization | A unified machine viewport and lesson-linked simulation scenes, scaled for a phone |

## 5. Learning-content research plan

Use multiple authoritative references and keep source records at lesson level. Good starting points include:
- Michael Fitzpatrick, *Machining and CNC Technology* (2024 release): manufacturing foundations, drawing reading, measurement, cutting-tool geometry, turning, milling, materials, CNC systems, programming concepts, and quality.
- Jon Stenerson, Kelly Curran, Erich Krowas, Richard R. Kibbe, *Machine Tool Practices*, 12th edition (2025): machine-tool fundamentals, blueprint reading / GD&T, and CNC education.
- Steve F. Krar et al., *Technology of Machine Tools*, 8th edition: machine-tool technology and CNC fundamentals.
- Manufacturer learning libraries from Siemens SINUMERIK / CNC4you, FANUC, Haas, and cutting-tool makers such as Sandvik Coromant.
- Standards and technical drawings should be referenced by exact edition and jurisdiction only after verification; never invent a standard number or imply one controller's conventions are universal.

Recommended content sequence:
1. Workshop literacy, machine families, terminology, and safety culture.
2. Machine structure and component relationships.
3. Drawings, dimensions, tolerances, fits, and surface texture.
4. Measurement concepts and instrument recognition.
5. Workpiece materials and material-property concepts.
6. Cutting-tool families, insert shapes, holders, coatings, and wear concepts.
7. Turning concepts and workpiece geometry.
8. Milling concepts and tool families.
9. Coordinate systems and the conceptual structure of NC programs.
10. Controller families and why syntax / cycles differ.
11. Quality control, process documentation, and troubleshooting literacy.
12. Integrated case studies and cumulative assessments.

Each substantial lesson should contain: learning goals, prerequisite links, a 5–10 minute readable explanation, diagrams/3D scenes, a worked conceptual example, vocabulary, common misconceptions, 3–5 knowledge checks, a short final quiz, sources, and a "what this model does not represent" note where simulation is involved.

## 6. Safety and scope boundary

CNC Learn Sim is an educational app for a young learner. All machine scenes, controls, and code exercises must remain non-operational:
- No connection to a real CNC machine, PLC, controller, or shop-floor network.
- No machine-ready program export, file transfer, or "run on machine" pathway.
- Do not present generated code, tool choices, material choices, or numeric settings as instructions for physical machining.
- Use fictionalized, bounded simulation tokens and pre-authored educational scenarios rather than a production-ready controller dialect.
- Avoid real-world setup / operating procedures. Emphasize qualified supervision, the exact machine manual, and workshop safety rules in any real-world context.
- Never claim collision safety, material-removal accuracy, or controller compatibility unless actually implemented and independently validated.

## 7. Recommended implementation sequence

### Phase 0 — Foundation and consolidation
- Make the active entry point explicit and retire the duplicate shell from normal navigation.
- Establish a single route/navigation model.
- Establish a single lesson schema and progress store.
- Move all legacy capabilities into clearly owned feature modules before removing anything.
- Rewrite README and architecture docs to match reality.
- Add baseline visual snapshots / acceptance checklist and verify Android build.

### Phase 1 — Design system and app shell
- Implement the Precision Glass design tokens and component primitives.
- Redesign home cockpit, bottom navigation, lesson cards, panels, sheets, typography, and motion.
- Keep a robust opaque fallback for devices or settings where blur is expensive or disabled.
- Verify at POCO X6 Pro viewport sizes and both portrait / landscape workshop layouts.

### Phase 2 — 3D asset foundation
- Define a machine assembly manifest, component IDs, material palette, pivots, labels, and LOD policy.
- Build one visually coherent generic lathe model with selectable components and inspection states.
- Add a reusable component inspector and exploded educational view.
- Benchmark on the target phone before adding more geometry.
- Add a milling machine model only after the lathe scene is stable.

### Phase 3 — Workshop Studio
- Unify viewport, inspector, tool atlas, workpiece visualizer, virtual console, and timeline.
- Implement deterministic, predefined simulation scenarios and robust reset / pause / step controls.
- Keep the console non-exportable and educational only.
- Add automated tests for state transitions, simulation determinism, and resource cleanup.

### Phase 4 — Academy and reference library
- Expand from the short prototype to the full learning route.
- Link each lesson to relevant 3D components, glossary entries, and workshop scenes.
- Add substantial, source-backed lesson content, interactive diagrams, quizzes, and spaced review.
- Review all content for technical accuracy and controller-specific caveats.

### Phase 5 — Quality and delivery
- Run typecheck, build, lint, unit tests, Android APK build, and dependency audit.
- Run performance checks for cold start, memory, frame rate, battery, and long sessions.
- Verify touch, safe areas, Android back navigation, app pause/resume, persistence, and offline behavior on POCO X6 Pro.
- Publish a test APK only after all automated checks pass; clearly label it as a test build until device acceptance is complete.

## 8. Definition of done

The app is ready for personal beta only when:
- There is one coherent app shell and one source of truth for learning and progress.
- The visual system is consistent across every screen.
- The 3D machine is recognizably complete as an educational model, with selectable components and stable touch controls.
- The workshop integrates the viewport, component inspector, tool/material study libraries, virtual console, timeline, and useful diagnostics.
- Lessons are substantial, source-backed, interactive, and linked to practice.
- All simulated actions are deterministic, resettable, and explicitly non-operational.
- Automated checks and Android packaging pass.
- The APK is installed and manually checked on POCO X6 Pro.

## 9. Public references reviewed

- CNC Code / CNC Simulator Italia: https://play.google.com/store/apps/details?id=it.benstudios12.cnc_code
- CNC Programming Training: https://play.google.com/store/apps/details?id=com.alfarobotics8084.cnc
- CNC Milling Simulator: https://play.google.com/store/apps/details?id=com.virtlab.cncvmcsim
- FANUC CNC Simulator: https://www.fanucamerica.com/products/simulator/cnc-simulator
- FANUC CNC Guide: https://www.fanucamerica.com/products/software/cnc/cnc-guide
- Siemens CNC lifelong learning: https://www.siemens.com/en-gb/industries/machine-tools/cnc-lifelong-learning/
- Siemens Run MyVirtual Machine: https://www.siemens.com/en-gb/products/sinumerik/run-my-virtual-machine/
- Haas Certification Program: https://learn.haascnc.com/
- Haas lathe safety guidance: https://haascnc.com/service/service-content/guide-procedures/lathe---operators-manual---safety.html
- Sandvik Coromant cutting-tool materials: https://www.sandvik.coromant.com/en-us/knowledge/materials/cutting-tool-materials
- McGraw Hill, *Machining and CNC Technology* (2024): https://www.mheducation.com/highered/product/machining-and-cnc-technology-fitzpatrick.html
- Pearson, *Machine Tool Practices*, 12th edition: https://www.pearson.com/en-us/subject-catalog/p/machine-tool-practices/P200000012402
- McGraw Hill, *Technology of Machine Tools*, 8th edition: https://www.mheducation.co.uk/ise-ebook-technology-of-machine-tools-9781260569926-emea

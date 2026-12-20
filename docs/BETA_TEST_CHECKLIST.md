# CNC Learn Sim — beta test checklist

Build target: **0.3.0-beta.1**  
Primary device: Android phone, including POCO X6 Pro.

This is a pre-release learning build. It is an educational visual simulator, not production CNC software. Never connect it to real equipment or use it to validate a real manufacturing program.

## Before installing

- Download the APK from the successful **Android APK** workflow run for the commit being tested. Prefer the run linked from the current `main` commit.
- Keep the previous test build until the new one launches successfully.
- Install the debug APK and confirm the app opens without a blank screen or crash.
- Record the tested commit SHA and Android version.

## Navigation and persistence

- [ ] Open each bottom tab: Home, Academy, Workshop, Reference and Profile.
- [ ] Switch tabs repeatedly and use Android Back from nested Academy and full-screen 3D views.
- [ ] Complete an Academy lesson question, leave the screen, return and confirm progress remains.
- [ ] Change the selected trainer and return to Workshop.
- [ ] Close and reopen the app; confirm lesson progress, selected tab and saved trainer/workspace state are retained.
- [ ] Check that the bottom navigation does not cover the last interactive control.

## Academy and practice

- [ ] Open a course and inspect its lesson list, lesson explanation, terminology and knowledge check.
- [ ] In lesson scenes, switch available camera presets and confirm the model remains framed.
- [ ] Rotate and zoom lesson scenes with touch gestures; use reset and confirm the default view returns.
- [ ] Confirm an incorrect answer shows an explanation and does not complete the lesson.
- [ ] Complete a practice question and confirm XP/progress changes only once.
- [ ] Navigate to the end of the practice set and confirm the completion state is clear.
- [ ] Use Android Back from a nested lesson and confirm it returns one level rather than unexpectedly leaving the Academy.

## Educational trainers

- [ ] Open both the lathe and milling trainers.
- [ ] Switch camera presets and inspect the scene in full-screen mode if available.
- [ ] Load only a built-in educational sample; inspect its visualized steps and use play, pause and reset.
- [ ] Check that unsupported or malformed educational input produces a readable diagnostic.
- [ ] Switch between trainers and confirm the app remains responsive.

Only use the built-in educational examples. Do not send code from the app to real equipment.

## 3D workshop

- [ ] Open the 3D constructor and wait for the model to appear.
- [ ] Rotate and zoom the model with touch gestures; verify the page does not scroll while directly interacting with the scene.
- [ ] Switch between 3D, front, top, side and rear camera presets; check framing.
- [ ] Open full-screen 3D mode, inspect the model, then close it; verify safe areas and navigation remain usable.
- [ ] Select the bed, spindle head, chuck, jaws, stock, carriage, tool assembly, tailstock, guard and control panel; check the selected-part highlight and matching detail.
- [ ] Select a component from the assembly guide/tree and verify selection is reflected in the 3D scene.
- [ ] Test isolate mode, exploded view and exploded-spacing control.
- [ ] Toggle the internal cutaway and each of its visual layers.
- [ ] Toggle fine-detail geometry, coordinate guide, markers and worklight; confirm each affects only the educational scene.
- [ ] Test the virtual console modes and confirm its guard indicator is clearly described as simulated.
- [ ] Change educational model options (shape, tool category, stock material, model size, jaw count, tailstock and guard).
- [ ] Complete the assembly study and knowledge-check interactions; verify progress and answers behave consistently.
- [ ] Leave and reopen the constructor; confirm supported preferences persist.

## Study workspace and reference

- [ ] Create, rename, select and delete a local study project.
- [ ] Type in the educational document, insert section markers, save manually and confirm autosave.
- [ ] Select a diagnostic and verify the editor moves to the relevant line.
- [ ] Confirm the workspace rejects unsupported content and does not offer machine export or execution.
- [ ] Search the reference, open an entry, add/remove a favourite and check recently viewed entries.

## Device and usability

- [ ] Check portrait layout at normal system font size and at a larger font size.
- [ ] Check narrow-screen layout and landscape orientation where supported.
- [ ] Check touch targets, focus visibility, text contrast and readable labels.
- [ ] Use the app for 10–15 minutes; note freezes, crashes, unusual heat or excessive battery use.
- [ ] Repeat key 3D interactions after returning from another tab to detect stale scene state.
- [ ] If a problem occurs, record the screen, exact action immediately before it and whether restarting fixes it.

## Known limitations

- The machine is an educational visual model, not a dimensionally accurate replica of a particular machine.
- The 3D scene does not calculate real cutting forces, collision envelopes, tool wear or validated process parameters.
- Virtual switches and indicators only change local UI/visual state; they do not control or verify real equipment.
- The educational code parsers support a limited subset and are not complete Fanuc/Siemens controllers.
- A successful CI build does not replace installation and testing on a physical Android device.
- The debug APK is a test build, not a signed store release.

## Feedback template

- Device / Android version:
- App build / commit:
- Screen:
- Steps to reproduce:
- Expected result:
- Actual result:
- Screenshot or short screen recording:

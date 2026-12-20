# CNC Learn Sim — beta test checklist

Build target: **0.3.0-beta.1**  
Device focus: Android phone, including POCO X6 Pro.

This is a pre-release learning build. It is not production CNC software and must never be connected to a machine.

## Before installing

- Download the APK only from the successful **Android APK** workflow artifact for the latest commit in `feat/android-foundation`.
- Keep the previous test build until the new one launches successfully.
- Install the APK and open the app. Confirm the app name and that the first screen loads without a blank view.

## Navigation and persistence

- [ ] Open each bottom tab: Home, Academy, Workshop, Reference, Profile.
- [ ] Switch tabs repeatedly and use Android Back.
- [ ] Complete one Academy question, leave the screen, return and confirm progress remains.
- [ ] Change the active machine and return to Workshop.
- [ ] Close and reopen the app; confirm saved lesson progress, selected tab and trainer program are retained.

## Academy and practice

- [ ] Open lessons, read the explanation and answer a question.
- [ ] In each lesson scene, switch 3D/front/top camera presets and confirm the model stays framed.
- [ ] Rotate and zoom the lesson scene with touch gestures; use reset and confirm the default 3D view returns.
- [ ] Confirm a wrong answer does not mark the lesson complete.
- [ ] Complete a practice question and confirm XP/progress changes only once.
- [ ] Navigate through the full practice set and confirm the final screen appears.

## G-code trainers

- [ ] Open the lathe trainer and the milling trainer.
- [ ] Switch camera presets and test full-screen inspection in both trainers.
- [ ] Load the built-in sample, inspect the displayed path and step forward/back; confirm rapid and feed segments use different visual styles in the milling view.
- [ ] Test play, pause, reset and speed controls.
- [ ] Enter a deliberately unsupported or malformed sample and confirm the diagnostic message is visible.
- [ ] Confirm the app remains responsive when switching between trainers.

Only use the built-in educational examples. Do not send generated code to real equipment.

## 3D workshop

- [ ] Open the 3D constructor and wait for the model to appear.
- [ ] Rotate and zoom the model using touch gestures; verify gestures do not scroll the page while interacting with the model.
- [ ] Switch between 3D, front and top camera presets; verify each view frames the machine clearly.
- [ ] Open full-screen 3D mode, rotate/zoom, then close it; verify Android safe areas and navigation are not obstructed.
- [ ] Tap the bed, spindle head, chuck, jaws, stock, carriage, tool assembly, tailstock and guard; check the selected-part highlight and that the matching learning card updates.
- [ ] Select a component in the learning guide; verify the same component becomes highlighted in the 3D model.
- [ ] Change insert shape, tool category and stock material.
- [ ] Switch to machine settings; change model size, chuck jaw count, tailstock and guard.
- [ ] Leave and reopen the constructor; confirm choices persist.
- [ ] Scroll through the component guide and complete its three-question quiz.
- [ ] Repeat the same interactions after rotating the phone, if orientation rotation is enabled.

## Device and usability

- [ ] Check portrait layout at normal system font size.
- [ ] Check that bottom navigation does not cover the last controls.
- [ ] Check text is readable and buttons are large enough to tap.
- [ ] Use the app for 10–15 minutes; note freezes, crashes, unusual heat or excessive battery use.
- [ ] If a problem occurs, record the screen, action immediately before it, and whether restarting fixes it.

## Known limitations

- The 3D machine is an educational visual model, not a dimensionally accurate machine replica.
- Camera presets and full-screen mode are intended for visual inspection; they do not add machine-control functionality.
- The lathe and milling scenes do not calculate real cutting forces, collision envelopes, tool wear or validated process parameters.
- The G-code parsers support only a documented educational subset; they are not complete Fanuc/Siemens controllers.
- The debug APK is a test build, not a signed store release.

## Feedback template

- Device / Android version:
- App build / commit:
- Screen:
- Steps to reproduce:
- Expected result:
- Actual result:
- Screenshot or short screen recording:

# PocketLab: The Hypothesis & Experiment Workbench

## Built for Someone

I made this for a younger sibling whose favorite question is “What if?” A real experiment can mean hunting for parts or risking a blown fuse. Here a wrong prediction costs nothing. Even on a trip without internet, a Junior Scientist can run the test, see what changed and try again.

## Explore

- In **Free Play**, drag the laser’s dial to aim, open a branch on the breadboard, or inject a catalyst. Pause the reaction to inspect an impact. Your Free Play setup stays put while you try a mystery. Turn on **X-Ray Math** to see the equations at work.
- In each of nine **Mysteries**, choose a prediction and run the preset. The result describes that trial. Adjust controls afterward or reset to repeat. All six badges reward investigation, including surprising results.
- **Share Puzzle** copies a link or short code for a fresh run with the same controls and positions. Paste a code into that panel on another device. Links carry the setup after `#p=`, so they work without a sharing service.
- Use Tab to reach the controls and arrows to adjust sliders. On the focused canvas, L/P/A/B selects the laser, prism or mirror, then arrows move it. Use + or − to aim the laser. In Circuits, 1/2 toggle switches and F resets the fuse. R refills Kinetics. Escape closes a dialog or exits the expanded view.

## Run and install

From this directory, run `python3 -m http.server 3000` and visit [localhost:3000](http://localhost:3000/). Use HTTP on localhost or HTTPS on a host. Opening the HTML file directly does not support service workers.

Wait for **Offline Ready** on the first visit. **Install Lab App** opens the available install prompt or shows browser-specific instructions. The same browser can reload the workbench offline. Clearing site data removes the cached files and local progress.

**GitHub Pages** — Push the project files at the root of the repository on `main`. Under **Settings → Pages**, choose **Deploy from a branch**, **main**, **/(root)**, then save. Open the published HTTPS address, including its project subdirectory. No build, package installation, secrets or external assets are needed. Increment the cache version in `sw.js` when changing cached files. Close all app tabs and reopen to activate an updated worker.

## How the models work

- **Optics** uses ray intersections, Snell’s law and unpolarized Fresnel power fractions. Drag the laser body to move it. The laser angle increases clockwise from horizontal. Angles in the readouts are measured from the first surface normal. Choose among 14 materials. Air has a constant index of 1. Water, acrylic, diamond, ice, ethanol, glycerol and polycarbonate use two-term Cauchy approximations. Calcium fluoride, fused silica, crown glass (N-BK7), flint glass (F2), sapphire and dense flint glass (N-SF11) use three-term Sellmeier equations. The model treats each material as uniform and ignores double refraction. Tints help distinguish the materials on screen. Mirrors are ideal. To keep tracing fast, rays below 0.9% power, beyond 18 interactions or past 120 segments are omitted.
- **Circuits** uses ideal wires, DC sources and ideal current-indicating LEDs with zero voltage drop. The meter shows supply voltage, total current, equivalent resistance and power. Electron speeds are illustrative and proportional to current. A simulated 150 mA fuse accumulates heat above its rating. A 0.5 Ω fault trips it immediately. Remove the fault before resetting. This is a virtual model, not wiring advice.
- **Kinetics** uses a seeded two-dimensional gas. Changing concentration refills the chamber. Speeds scale with the square root of temperature. Elastic impacts conserve momentum and kinetic energy. An A–B impact above the normal collision energy threshold makes a double-mass C particle with conserved momentum. The catalyst lowers that threshold from 6.8 to 2.7 simulation units. The graph counts products in the last second. The pH indicator illustrates a color scale with neutrality at 7, independent of the reaction.

Only badge and mystery progress, sound, lens and note preferences are saved locally. No accounts, identifying inputs, trackers, camera access or external media. Sound is synthesized after a gesture.

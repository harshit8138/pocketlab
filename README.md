# PocketLab: The Hypothesis & Experiment Workbench

## Built for Someone

I made this for a younger sibling whose favorite question is “What if?” A real experiment can mean hunting for parts or risking a blown fuse. Here a wrong prediction costs nothing. Even on a trip without internet, a Junior Scientist can run the test, see what changed and try again.

## Explore

The experiment library opens with 16 stations. Move the altitude slider to see how fast a satellite flies, then open the orbit lab with that same setting. Choose a topic or use **Surprise me** to draw an unsolved challenge. Each station has three prediction experiments and six challenges, plus Free Play. The preview drawings come from the simulations themselves.

**Returning to an older installation?** Open `./experiments.html` online. It lets the browser update a previously installed service worker before entering the library. The footer shows PocketLab 7. Progress lives on the device and is separate for each website address.

- Each station opens in **Free Play**. Drag the laser’s dial to aim, open a branch on the breadboard, inject a catalyst, or launch a ball on three worlds. Pause the reaction to inspect an impact. Your Free Play setup stays put while you try a mystery. Turn on **X-Ray Math** to see the equations at work.
- **Pin readings** keeps a first measurement beside the live one. In Orbit, pin one satellite and move the second. Compare them against the same clock. Look for the dotted trace in Springs, the original height in Energy, the previous swatch in Light mix and a gold ring in Ripples. Pins last for the current setup.
- Use **Pause** and **Step** to advance a moving model by 0.05 seconds of playback. **¼ speed** slows the action.
- In each of 48 **Mysteries**, choose a prediction and run the preset. The result describes that trial. Adjust controls afterward or reset to repeat. All six badges reward investigation, including surprising results.
- **Challenges** has 96 hands-on problems, from easy to expert. Start with the flag on Earth, then try steering light with two mirrors or balancing two branches below the fuse limit. Each problem checks your measurements, gives two optional hints and shows the last three trials. The challenge list tracks solved problems. Use **New target** in the final medium challenge of each of the original 12 stations to change its goal. The 12 adjustable challenges have 514 possible target settings altogether. Each is built from the model’s legal controls. A comparison challenge requires both observations in order. Reset starts a fresh trial notebook and keeps your progress.
- **Share Puzzle** copies a link or short code for a fresh run with the same controls and positions. Paste a code into that panel on another device. Links carry the setup after `#p=`, so they work without a sharing service. In a challenge, use **Copy challenge link** to share the original problem without your answers. For example, `#challenge=1` opens the first flight challenge.
- Use Tab to reach the controls and arrows to adjust sliders. On the focused canvas, L/P/A/B selects the laser, prism or mirror, then arrows move it. Use + or − to aim the laser. In Circuits, 1/2 toggle switches and F resets the fuse. R refills Kinetics. Space launches the ball in Flight. Challenges use the controls listed for that task. Escape closes a dialog or exits the expanded view.

## Run and install

From this directory, run `python3 -m http.server 3000` and visit [localhost:3000](http://localhost:3000/). Use HTTP on localhost or HTTPS on a host. Opening the HTML file directly does not support service workers.

Wait for **Offline Ready** on the first visit. **Install Lab App** opens the available install prompt or shows browser-specific instructions. The same browser can reload the workbench offline. Clearing site data removes the cached files and local progress.

**GitHub Pages** — Push the project files at the root of the repository on `main`. Under **Settings → Pages**, choose **Deploy from a branch**, **main**, **/(root)**, then save. Open the published HTTPS address, including its project subdirectory. No build, package installation, secrets or external assets are needed. Increment the cache version in `sw.js` when changing cached files. After an update, reload the page once the new worker has finished installing.

## How the models work

- **Optics** uses ray intersections, Snell’s law and unpolarized Fresnel power fractions. Drag the laser body to move it. The laser angle increases clockwise from horizontal. Angles in the readouts are measured from the first surface normal. Choose among 14 materials. Air has a constant index of 1. Water, acrylic, diamond, ice, ethanol, glycerol and polycarbonate use two-term Cauchy approximations. Calcium fluoride, fused silica, crown glass (N-BK7), flint glass (F2), sapphire and dense flint glass (N-SF11) use three-term Sellmeier equations. The model treats each material as uniform and ignores double refraction. Tints help distinguish the materials on screen. Mirrors are ideal. To keep tracing fast, rays below 0.9% power, beyond 18 interactions or past 120 segments are omitted.
- **Circuits** uses ideal wires, DC sources and ideal current-indicating LEDs with zero voltage drop. The meter shows supply voltage, total current, equivalent resistance and power. Electron speeds are illustrative and proportional to current. A simulated 150 mA fuse accumulates heat above its rating. A 0.5 Ω fault trips it immediately. Remove the fault before resetting. This is a virtual model, not wiring advice.
- **Kinetics** uses a seeded two-dimensional gas. Changing concentration refills the chamber. Speeds scale with the square root of temperature. Elastic impacts conserve momentum and kinetic energy. An A–B impact above the normal collision energy threshold makes a double-mass C particle with conserved momentum. The catalyst lowers that threshold from 6.8 to 2.7 simulation units. The graph counts products in the last second. The pH indicator illustrates a color scale with neutrality at 7, independent of the reaction.
- **Flight** models a ball launched and caught at equal height, with no drag. Earth, Mars and Moon gravity are 9.81, 3.71 and 1.62 m/s² respectively. The simulation computes the exact ballistic arc and scales playback time for long flights. Both axes use the same length scale. The dotted path shows the previous shot or the reference shot in a comparison experiment.
- **Pendulum** uses a small-angle, frictionless swing. The period is 2π times the square root of length divided by gravity.
- **Levers** compares force times arm length on each side of a massless beam. The tilt indicates direction.
- **Buoyancy** compares average density with liquid density and shows displacement up to complete immersion.
- **Sound** uses two sine waves with a shared start time. The envelope shows beats at the frequency difference. Sound is optional.
- **Gas** uses the ideal gas equation. The pressure dial uses a logarithmic scale and the particle drawing is illustrative.
- **Heat** uses a mass-weighted equilibrium temperature for two water samples in an insulated system.
- **Orbit** uses circular motion around one spherical body. Distances start at the center. The drawing speeds up long orbits.
- **Shadows** uses similar triangles for a point lamp and a flat object parallel to the screen.
- **Energy** integrates the motion of a frictionless cart on a circular track of radius 10 m. The two bars split mechanical energy into gravitational potential and kinetic energy.
- **Springs** shows a frictionless oscillator obeying Hooke’s law. The graph compares four seconds of displacement from equilibrium.
- **Light mix** adds red, green and blue display channels. Percentages describe display values, without calibration for physical intensity.
- **Ripples** adds two equal-amplitude sinusoidal waves traveling at 15 cm/s. The probe compares the paths and reports the peak amplitude relative to perfect reinforcement. The model ignores attenuation and reflections.

Only badge, mystery and challenge progress, sound, lens and note preferences are saved locally. No accounts, identifying inputs, trackers, camera access or external media. Sound is synthesized after a gesture.

# DCS REAPER Learning Hub — v2.0

This cumulative release includes all eight introductory lessons, a guided project with original synthetic practice sounds, a searchable quick reference and an introduction to five advanced topics.

## Install / update
Extract DCS-REAPER-v2.0.zip. Place its `reaper/` directory directly in the root of the existing `sound-dsp` repository, replacing the previous REAPER directory after backing up any local changes. Do not replace the DSP files. The shared stylesheet at `../style.css` (relative to REAPER's home page) is required. Use the same GitHub Pages deployment as the DSP site.

Local: open `reaper/index.html` inside the repository. GitHub Pages: open the existing published site URL followed by `reaper/`. The GitHub repository's HTML preview is not the published site.

## SharePoint
Use a Quick Links web part pointing to the published REAPER URL, or embed it with an Embed web part if the domain is allowed by the tenant. For example (replace the placeholder with the actual published URL):
```html
<iframe src="https://YOUR-USERNAME.github.io/sound-dsp/reaper/" title="DCS REAPER Learning Hub" width="100%" height="1000" style="border:0"></iframe>
```
If embedding is restricted, use the Quick Link instead. No server, build or extra hosting needed. The GitHub Pages content is public; avoid student data or restricted material. Confirm institutional publishing permissions.

## Acceptance tests
- Open the REAPER landing page at desktop and phone widths. Verify the shared DCS header and styles. Open every module and check the previous/next and All modules links.
- 01: at 48 kHz, buffer 256 gives 5.33 ms for one buffer; 512 gives 10.67 ms.
- 02: select each workspace region; verify highlighted region and description.
- 03: raise input gain to overload; reset; verify headroom indicator.
- 04: trim, fade, split and reset; compare linear and equal-power crossfades.
- 05: adjust EQ center, compressor ratio/threshold and delay feedback; check plots.
- 06: compare pre/post sends, polarity cancellation and center/edge pan values.
- 07: change the envelope shape, LFO waveform/rate and attack/release.
- 08: 5 min, 48 kHz, 24-bit stereo gives 86.40 MB; 8 channels gives 345.60 MB. Test invalid duration and reset.
- Guided exercise: download and unzip the three practice WAVs; import in REAPER; check checklist behavior and complete a render.
- Reference: switch OS, search for Split, clear the search, inspect troubleshooting.
- Advanced topics: open each resource; check the links to DSP and the introductory lessons.
- Verify actual REAPER commands on the studio installation and test SharePoint embedding in a student account.
- Confirm DSP page and its sound labs remain functional.

## Maintenance
The project uses static HTML, shared DCS CSS, page-specific JavaScript and visual teaching models. No analytics, accounts, data collection or automatic sound playback. Practice WAVs are original, nonmusical synthetic signals. Browser simulations are intentionally simplified and are not replicas of REAPER's DSP or interface. Advanced material is introductory; room configuration must be checked with staff. Check commands and shortcuts against the installed REAPER version.

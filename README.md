# DCS Sound & DSP Learning Hub — V2.3

## Local test
Extract the ZIP and open index.html in Safari, Chrome or Firefox. No server or dependencies are required. Click concept cards and test the waveform controls. Start with low device volume. The Waveform Explorer phase control is visual only; the Additive Synthesis Lab controls initial phase in both the theoretical model and its oscillator bank. Audio is attenuated. The 15 initial concept notes provide introductory lessons, worked examples and exercises.

## GitHub Pages
Upload the nine files in this folder directly to the root of your existing repository (not inside another folder). Commit to main. In Settings > Pages choose Deploy from a branch, main, / (root). Wait for a successful deployment. Copy the exact published URL from Settings > Pages.

## SharePoint
Add an Embed web part and paste an iframe using the published HTTPS URL, width="100%", height="1000", title="DCS Sound and DSP Learning Hub", allow="autoplay". Test navigation and audio before publishing. If the domain or audio is blocked, use a native Quick Link to open the site in a separate tab. The site is public; do not upload student data or restricted material.

## Maintenance
Edit content.js for concept notes (title, diagram key, overview, formula, exercise). Edit style.css for appearance, app.js for lesson and waveform interaction, additive.js for additive synthesis, sampling.js for the ADC/DAC lab, filter.js for the Filter Playground, and spectrum.js for FFT / STFT analysis. Keep the files together. The diagrams are schematic. Future releases will add interactive labs and a glossary. The labeled plots in the DSP module are idealized models. No analytics, external scripts, or student data collection are included. Confirm institutional approval for public use of the DCS/McGill name.

## v1.1 — Acoustics
Six expanded lessons, worked examples, dedicated SVG diagrams, REAPER exercises and self-checks. Other modules and audio engine remain unchanged. Replace content.js, app.js and style.css to update v1.0.

## v1.2 — Digital audio
Expanded Sampling, Quantization and Nyquist & Aliasing with worked examples, diagrams, REAPER exercises and self-checks. Existing acoustics and audio lab retained. Dedicated interactive sampling lab remains planned.

## v1.3 — Digital signal processing
Six expanded lessons: Filtering, Fourier Analysis, Delay & Convolution, Signal Flow, Modulation, and Dynamics Processing. Each includes a labeled explanatory diagram, mathematical principles, worked example, REAPER exercise and self-check. All 15 original concept lessons are now developed. Retains the existing Waveform Explorer. Replace app.js, content.js and README.md to update v1.2, or upload all five files. The additional dedicated interactive labs are planned for later releases.


## v2.0 — Additive Synthesis Lab

- Twelve independently enabled sine partials. Harmonic mode locks frequency ratios to 1…12; free mode permits each ratio from 0.25 to 16 relative to a 55–660 Hz reference.
- Six presets (sine, sawtooth, square, triangle, bright harmonic, inharmonic). Fourier approximations are finite; amplitude and phase are adjustable independently.
- The line spectrum combines coincident frequencies as complex vectors. Both plots include the headroom gain, 1/max(1, sum of enabled amplitudes). The theoretical waveform shows four reference periods, not a measured oscilloscope. Peak is estimated on a dense time grid. A fixed extra 0.04 playback gain limits digital output; start with low device volume.
- Native Web Audio oscillators use phase-specific periodic waves. Retuning or changing presets re-aligns time origins; a short gain ramp mitigates clicks. Audio playback is only initiated by a student click, stops when the page becomes hidden, and is mutually exclusive with Waveform Explorer. Actual embedded playback depends on browser/SharePoint permissions.
- Self-contained, no network requests, dependencies or account. The first 15 concept notes remain intact. Spectrum & Timbre and Phase & Interference link to the new lab.

### Update from v1.3

Upload all six files directly into the repository root. The changed files are index.html, style.css, app.js and README.md; additive.js is new. content.js is unchanged. Test from index.html locally, then test the published URL and SharePoint embed.

Suggested checks: select all six presets, change ratio in free mode, alter amplitudes, randomize phases, mute and unmute partials, verify coincident-frequency phase cancellation, play/stop/reset the sound, and switch between the two labs while one is playing. Lower monitoring volume before playing.

## v2.1 — Sampling, Quantization & Aliasing Lab

The third interactive lab offers three stages: continuous source, virtual ADC and DAC.
- Sine or two harmonics, 100–8000 Hz reference in 50 Hz steps, adjustable amplitude.
- Seven independent virtual sample rates (2–48 kHz), 2–16 bit uniform mid-rise quantization or bypass, ideal anti-aliasing toggle.
- Three reconstruction models: periodic band-limited interpolation, zero-order hold and linear interpolation.
- Synchronized waveform, sample/quantization markers and one-sided line spectrum; measures Nyquist, sample interval, quantization levels and RMS quantization error. Frequency mapping table describes aliasing before quantization.
- All source frequencies are multiples of 50 Hz and virtual rates are divisible by 50. A repeating 20 ms sequence enables exact discrete Fourier coefficients and periodic reconstruction. Ideal anti-aliasing removes components at or above the virtual Nyquist limit. At a sampling boundary the zero-phase sine can vanish. No dither or hardware converter simulation.
- Playback uses periodic Web Audio oscillators with Fourier coefficients, restricted to components below the device Nyquist frequency; DC is omitted. The theoretical hold/linear plots are unrestricted continuous models; audio excludes out-of-band images. Original and reconstructed signals use the same attenuated gain at a given setting. The three labs are mutually exclusive.
- Presets illustrate clean sampling, aliasing, 4-bit quantization, anti-alias filtering, and reconstruction images. Lessons in the Digital Audio module link directly to the new lab.

### Update from v2.0
Upload all seven files directly to the repository root, including the new sampling.js. Existing concept content is unchanged. Test the aliasing preset (6 kHz at 8 kHz → 2 kHz), the anti-aliasing toggle, quantization on/off, all reconstruction methods, and switching audio between all three labs. Start with a low monitoring volume.

## v2.2 — Filter Playground

Eight filter types: low-pass, high-pass, band-pass (constant peak gain), notch, low shelf, high shelf, peaking EQ and all-pass. Control cutoff/centre frequency, Q, order, EQ gain and shelf shape S as relevant to the selected topology. First-order and 4th/6th/8th-order Butterworth options are available for low/high-pass; the second-order option has adjustable Q (default 1/sqrt(2)). Higher-order Butterworth sections use their specific pole Q values, not repeated identical biquads. Nominal roll-offs are 6–48 dB/octave; digital responses warp near Nyquist.

- Logarithmic magnitude and wrapped/unwrapped phase plots use complex response calculations from the exact normalized IIR coefficients. The initial model uses 48 kHz; playback reconfigures it to the AudioContext's actual rate. The phase at an exact or numerically negligible zero is undefined. Gain below −160 dB is shown as below the readout floor; the magnitude graph clips below its display range.
- Independent response probe, direct probe-to-filter and oscillator-to-filter tuning controls. Active order and model sample rate shown.
- Five test sources: deterministic white noise, approximate pink-like noise (octave-stepped random components), sine, square and sawtooth. Noise is generated locally and loops. Native Web Audio periodic/oscillator sources and IIR nodes; the dry and filtered branches share a conservative playback gain and are crossfaded on selection. Parameter edits update plots immediately and replace/crossfade the filter chain after a short debounce; this avoids discontinuous coefficient replacement on a running IIR.
- Live dry and filtered spectra use browser FFT analysers and illustrate the response to the selected input, not a measured or calibrated transfer function. Nearest-bin values are plotted on a log frequency axis; resolution is limited at low frequencies.
- All four laboratories are mutually exclusive. The Filtering lesson links to the new lab. No external libraries or recorded assets are required.

### Update from v2.1
Upload the eight files from the archive directly into the repository root, including the new filter.js. Test the low-pass cutoff at Q ≈ 0.707 (−3.01 dB), higher-order Butterworth cutoff, notch centre, positive/negative peaking EQ, flat all-pass magnitude, shelves, dry/filtered comparison and switching between labs. Lower monitoring volume first. The browser must support Web Audio IIRFilterNode for listening; response plots work independently.

## v2.3 — Spectrum & Spectrogram Lab

A fifth, independent laboratory for offline spectral analysis and synchronized listening. 
- Six original generated test signals: two closely spaced sinusoids (1,000 and 1,060 Hz), linear chirp, harmonic stack, short impulses, noise bursts and a single sine.
- Import a locally selected audio file using browser Web Audio decoding (supported formats vary by browser). No uploads, network requests or external dependencies. Files are limited to 60 MB; after local decoding, recordings over five minutes are rejected. The browser resamples the decoded audio to 48 kHz. Select any decoded channel or an arithmetic mono mix. Select a 1, 2, 4, 6 or 8 s excerpt (shorter if the audio is shorter), and its start within the recording. Only that excerpt is analysed and played.
- Radix-2 FFT using rectangular, periodic Hann, Hamming and Blackman analysis windows of 256–8192 samples. Optional 2×/4× zero-padding; coherent window gain correction. DC and Nyquist bins are not doubled. The amplitude is dB relative to amplitude 1; the display clips below its selected floor/above 0 dB, while numerical readings are not clipped. This is an amplitude spectrum, not a calibrated PSD or SPL.
- STFT with 0%, 50%, 75% or 87.5% overlap. Window centres are spaced by the hop size, with zero padding beyond the excerpt edges. Computation is asynchronous in small batches and interrupted by new settings. Display uses max pooling if multiple frames or frequency bins share a pixel; the heatmap is a visualization of the STFT and not a power-averaged measurement.
- Waveform cursor/window, spectrogram and spectrum at cursor are synchronized. Both plots can be clicked to position the cursor; the frequency spectrum can be clicked to position the probe. Linear/logarithmic frequencies, 2/5/10 kHz or Nyquist upper bound, adjustable dB floor, strongest non-DC and probe-bin readings. A logarithmic axis omits DC. The largest bin is the strongest FFT bin, not an interpolated fundamental-frequency estimator.
- Playback from cursor of the exact selected mono excerpt at a deliberately attenuated level. Cursor advances during playback. Clicking another lab's Play button stops this lab, and vice versa. Spectrum & Timbre and Fourier Analysis lessons link to the new lab.

### Update from v2.2

Upload the nine files directly into the GitHub repository root, including the new spectrum.js. Test close tones at 256 and 8192 samples, change zero padding without changing window duration, compare transient timing at different windows, change overlap, test linear/log axes and the cursor/probe, import an audio file, select channels and excerpts, then test playback and audio exclusivity. Start with low monitoring volume. File support and embedded audio playback depend on the student's browser.

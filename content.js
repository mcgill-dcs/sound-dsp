window.modules=[['The Physics of Sound','Understand sound as a physical phenomenon.',[
['Frequency & Pitch','wave','Frequency is the number of cycles per second, measured in hertz (Hz). Pitch is the perceptual correlate of periodicity.','f = 1/T; λ = c/f','Compare 220 Hz and 440 Hz sine tones using a tone generator in REAPER.'],
['Amplitude & Loudness','wave','Amplitude measures signal magnitude. Loudness is a perceptual quantity influenced by level, frequency and duration.','L = 20 log₁₀(A/Aref)','Compare two copies of a recording with different track gains.'],
['Spectrum & Timbre','spectrum','A spectrum describes the frequency components of a sound. Their levels and evolution contribute to timbre.','x(t) = Σ Aₖ sin(2πfₖt + φₖ)','Compare the spectra of two instruments playing the same note.'],
['Phase & Interference','phase','Phase describes position within a cycle. Identical signals in opposite phase cancel when summed.','sin(θ + π) = −sin(θ)','Duplicate a mono track and invert the polarity of one copy.'],
['Temporal Envelope','envelope','An envelope describes the evolution of a parameter over time. ADSR is one common amplitude envelope model.','y(t) = a(t)x(t)','Apply a fade-in and fade-out to an audio item.'],
['Sound Propagation','space','Sound travels through a medium as a mechanical wave. Reflection and resonance affect its propagation.','c ≈ 343 m/s in air at 20°C','Compare a dry recording with a reverberant recording.']]],
['From Analog to Digital','Learn how continuous signals become numerical data.',[
['Sampling','sample','Sampling measures a continuous signal at regular time intervals.','Tₛ = 1/fₛ','Inspect the project sample rate in REAPER.'],
['Quantization','quant','Quantization maps amplitudes to a finite set of numerical levels.','Number of levels = 2ᴺ','Render a quiet recording at different PCM bit depths and compare.'],
['Nyquist & Aliasing','sample','Ideal reconstruction of a band-limited signal requires a sample rate greater than twice its highest frequency. Aliasing occurs when spectral components overlap after sampling.','fₛ > 2fmax','Compare properly resampled audio with an intentionally aliased signal.']]],
['Digital Signal Processing','Explore operations used to analyze and transform sound.',[
['Filtering','filter','Filters alter the magnitude and phase of frequency components.','Y(f) = H(f)X(f)','Use ReaEQ to compare low-pass and high-pass filters.'],
['Fourier Analysis','spectrum','Fourier analysis decomposes signals into sinusoidal components. The FFT efficiently computes the discrete Fourier transform.','X[k] = Σ x[n] exp(−i2πkn/N)','Inspect a recording with a spectrum analyzer.'],
['Delay & Convolution','delay','Delay shifts a signal in time. Convolution describes the output of a linear time-invariant system from its impulse response.','y[n] = Σ h[k]x[n−k]','Explore ReaDelay and ReaVerb with an impulse response.'],
['Signal Flow','flow','Signal flow describes the path of audio through interconnected processing stages.','y[n] = g₁x₁[n] + g₂x₂[n]','Route two tracks to a common bus.'],
['Modulation','wave','Modulation varies a signal parameter using another signal.','y(t) = (1 + m cos(2πfₘt)) cos(2πfct)','Experiment with amplitude modulation using a suitable JSFX.'],
['Dynamics Processing','filter','Dynamics processors vary gain according to signal level and control parameters.','y[n] = g[n]x[n]','Use ReaComp to compare threshold and ratio settings.']]]];

window.acousticNotes = [
  [
    "Sound in air consists of local pressure variations around atmospheric pressure. A periodic signal repeats after a period T. Frequency is the reciprocal of that period; pitch is the auditory interpretation of periodicity and is not identical to frequency. A complex tone may have a perceived fundamental even when that component is absent.",
    "For a sinusoid, x(t) = A sin(2πft + φ). A is peak amplitude, f is frequency in Hz, t is time in seconds and φ is initial phase in radians. T = 1/f; wavelength λ = c/f for a traveling wave in a medium of speed c.",
    "At 220 Hz, T = 4.55 ms and λ ≈ 1.56 m in air at 20°C. Doubling frequency to 440 Hz halves both period and wavelength and normally raises pitch by an octave.",
    "Open the Waveform Explorer. Select sine, set amplitude to 0.3 and compare 220 and 440 Hz. Count cycles over the same 20 ms window.",
    [
      "Create a track and insert a JS tone generator (search FX for tone generator). Lower monitoring volume before enabling it.",
      "Set the frequency to 220 Hz, then 440 Hz, keeping gain unchanged.",
      "Compare the pitch and count cycles in a rendered waveform."
    ],
    "Does doubling frequency double perceived loudness? No: pitch and loudness are distinct.",
    "Two sine waves of equal amplitude, at 100 and 200 Hz over 20 ms."
  ],
  [
    "Amplitude is the magnitude of a pressure variation or signal value. Sound pressure is measured in pascals; digital samples are commonly normalized to ±1. Loudness is perceptual and depends on spectrum, duration and listening conditions as well as level.",
    "For a sinusoid, A_rms = A_peak/√2. Sound pressure level Lp = 20 log₁₀(p_rms / 20 µPa). For a digital peak referenced to full scale, L = 20 log₁₀(|A|). Power ratios use 10 log₁₀(P/Pref).",
    "Halving amplitude gives −6.02 dB relative to the original amplitude. A normalized peak of 0.5 is −6.02 dBFS; this does not specify acoustic SPL.",
    "Keep frequency fixed and compare amplitude 0.5 with 0.25. Observe the peak level change in the lab.",
    [
      "Import a short recording and duplicate the track.",
      "Solo one track at a time; set the second track gain to −6 dB.",
      "Compare meters and perceived loudness at a fixed monitoring level."
    ],
    "Why can two tones with equal peak levels sound differently loud? Hearing sensitivity varies with frequency and duration.",
    "Equal-frequency sinusoids with peak amplitudes 1 and 0.5."
  ],
  [
    "A spectrum represents the frequency content of a signal. A harmonic partial has frequency kf₀ for positive integer k; inharmonic partials do not follow this relation. Timbre depends on spectral distribution, noise, temporal evolution and other perceptual cues.",
    "A harmonic model is x(t) = Σ Aₖ sin(2πkf₀t + φₖ). Aₖ and φₖ are the amplitude and phase of partial k. A spectrum of a finite recording depends on the analysis window and duration.",
    "For f₀ = 220 Hz, the first four harmonics are 220, 440, 660 and 880 Hz. Changing their relative amplitudes changes waveform and often timbre without changing the fundamental.",
    "Compare sine, triangle and square waves at the same frequency. Their harmonic distributions differ; the ideal square wave contains odd harmonics with amplitudes proportional to 1/k.",
    [
      "Import two instruments playing approximately the same sustained pitch.",
      "Insert a spectrum analyzer (search FX for spectrum analyzer) on each track.",
      "Compare partial frequencies and relative levels during attack and sustain."
    ],
    "Can two sounds with the same fundamental have different timbres? Yes, because their spectra and temporal evolution can differ.",
    "Illustrative harmonic line spectrum: partial amplitudes proportional to 1/k."
  ],
  [
    "Phase specifies position within a periodic cycle. When signals combine, instantaneous amplitudes add. Equal sinusoids of the same frequency can reinforce or cancel depending on relative phase. Polarity inversion changes the sign of every sample, which is not a general time delay.",
    "For two equal sinusoids with relative phase Δφ, the sum has amplitude 2A|cos(Δφ/2)|. A time delay τ produces a phase lag of 2πfτ radians at frequency f.",
    "At 500 Hz, a delay of 1 ms produces a 180° phase lag; at 250 Hz the same delay produces 90°. Broadband signals therefore exhibit frequency-dependent interference.",
    "Change phase in the Waveform Explorer to see a horizontal shift. The current lab displays absolute phase only; it does not synthesize two interacting signals.",
    [
      "Duplicate a mono audio track with identical gain and routing.",
      "Enable polarity inversion on one copy; play both together.",
      "Disable inversion and shift one item by a small time offset; listen for comb filtering."
    ],
    "Why does a fixed delay not cancel all frequencies? Its phase shift depends on frequency.",
    "Two equal sinusoids separated by 90° and their sum."
  ],
  [
    "An amplitude envelope describes how a sound level evolves over time. Attack and release strongly influence articulation. ADSR is a synthesis model with attack, decay, sustain level and release; real instrumental envelopes need not follow this shape.",
    "Amplitude shaping can be modeled as y(t) = a(t)x(t), where a(t) is a time-varying gain. Fast changes in a(t) can introduce additional spectral components.",
    "A 10 ms attack and a 500 ms attack can make the same sustained oscillator sound percussive or gradual. Sustain is a level, not a fixed duration.",
    "Compare short and long fades in REAPER; listen for the difference in onset rather than only overall level.",
    [
      "Import a sustained sound and duplicate the item.",
      "Apply a short fade-in to one copy and a longer fade-in to the other.",
      "Compare attacks, then change fade-out duration and curve shape."
    ],
    "Why can a very abrupt cut create a click? A discontinuity introduces broadband energy.",
    "Schematic ADSR envelope with attack, decay, sustain and release."
  ],
  [
    "Sound propagates as mechanical disturbances in a medium. In air, pressure and particle motion are predominantly longitudinal. Boundaries reflect, absorb and scatter energy; repeated reflections and resonances shape the sound of a room.",
    "In air near 20°C, c ≈ 343 m/s. Travel time t = d/c. For an ideal point source in a free field, pressure amplitude falls approximately as 1/r and intensity as 1/r².",
    "A reflection traveling 3.43 m farther than the direct sound arrives about 10 ms later. Doubling distance in an ideal free field reduces SPL by about 6 dB; rooms can depart from this model.",
    "Use the wavelength readout in the Waveform Explorer to compare 100 Hz and 1000 Hz. Consider how these wavelengths relate to room dimensions.",
    [
      "Import a dry transient recording.",
      "Insert ReaDelay and set a single 10 ms delay tap with feedback at zero.",
      "Compare dry and delayed sound, then use ReaVerb with an available room impulse response to explore multiple reflections."
    ],
    "Why is distance attenuation in a reverberant room not always 6 dB per doubling? Reflected energy changes the sound field.",
    "Wavefronts spreading from a point source; spacing represents wavelength schematically."
  ]
];

window.digitalNotes = [["A microphone converts acoustic pressure variations into an electrical signal. An analog-to-digital converter (ADC) samples that signal at regular intervals and quantizes the measurements. A digital-to-analog converter (DAC) reconstructs a continuous electrical signal using reconstruction filtering. Sample rate describes temporal spacing, not amplitude precision.", "x[n] = x(nTₛ), where n is an integer, Tₛ = 1/fₛ and fₛ is the sample rate in Hz. For uncompressed PCM, data rate = fₛ × bit depth × channel count (bits/s).", "At 48 kHz, samples are 20.83 µs apart. Stereo 24-bit PCM requires 2,304,000 bits/s, or 17.28 MB per minute, excluding file headers.", "In the diagram, compare the continuous curve with its discrete measurements. The samples are not a staircase-shaped acoustic wave; ideal reconstruction of a band-limited signal is continuous.", ["Open File > Project Settings and inspect the project sample rate.", "Render the same short recording as WAV at 44.1 kHz and 48 kHz with the same bit depth and channel count.", "Compare file sizes and durations. Proper resampling should preserve pitch and duration."], "Does increasing sample rate automatically increase amplitude precision? No. Bit depth determines the number of available PCM amplitude codes.", "A 1 kHz sine wave sampled at 8 kHz over 2 ms. Dots represent samples."], ["Quantization assigns each measured amplitude to one of a finite number of codes. The difference between the original value and its quantized value is quantization error. At low levels this error can become correlated with the signal and audible as distortion. Dither adds controlled noise before quantization to reduce such correlation.", "For an ideal uniform N-bit quantizer spanning a normalized range of width 2, there are 2ᴺ codes and step size Δ = 2/2ᴺ. Away from overload, rounding error is at most Δ/2. For an ideal full-scale sine under the usual uniform-error assumptions, SQNR ≈ 6.02N + 1.76 dB.", "16-bit PCM has 65,536 codes and an ideal full-scale sine SQNR of about 98 dB; 24-bit PCM has 16,777,216 codes and about 146 dB theoretically. Real converters are limited by analog noise and other imperfections.", "Observe how each sample is rounded to a nearby level. Fewer levels produce larger errors. Floating-point processing inside a DAW is distinct from fixed-point PCM export.", ["Import a quiet recording or generate a low-level sine tone.", "Render to 16-bit PCM with dither off, then with dither enabled; also render a 24-bit reference.", "Reimport the files and compare at equal gain. If needed, amplify all copies equally after rendering to reveal low-level artifacts; keep monitoring volume low."], "Does dither remove all noise? No. It trades correlated quantization distortion for controlled noise.", "Illustrative 3-bit mid-rise quantizer: gray input curve, red quantized sample values, eight available levels."], ["Sampling repeats the spectrum at multiples of the sample rate. If these copies overlap, frequencies can become indistinguishable: this is aliasing. Anti-aliasing filters limit bandwidth before conversion or downsampling. Nonlinear DSP can generate new high frequencies, so oversampling can reduce aliasing in some processors.", "For ideal reconstruction of a band-limited signal, fₛ > 2fmax. The Nyquist frequency is fₛ/2. A sinusoidal input folds to f_alias = |f − kfₛ|, choosing integer k so the result lies between 0 and fₛ/2.", "At fₛ = 8 kHz, a 6 kHz sinusoid aliases to 2 kHz. At 48 kHz, the Nyquist frequency is 24 kHz; practical anti-alias filters require a transition band.", "Compare the two curves in the diagram. At the sample instants they have identical values, despite different continuous frequencies. A reconstruction filter cannot recover which original frequency produced those samples.", ["Create a new project and insert a tone generator at a low monitoring level.", "Generate a 6 kHz tone at a project rate of 48 kHz, then render to 8 kHz WAV using normal resampling.", "Inspect the result with a spectrum analyzer. Proper anti-alias filtering should suppress the 6 kHz tone rather than deliberately fold it to 2 kHz. Compare with the theoretical diagram."], "Can increasing bit depth prevent aliasing? No. Aliasing depends on bandwidth and sample rate, not amplitude resolution.", "6 kHz and phase-inverted 2 kHz sinusoids sampled at 8 kHz over 1 ms: identical sample values."]];

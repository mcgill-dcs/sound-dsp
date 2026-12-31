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
['Modulation','wave','Modulation varies a signal parameter using another signal.','y(t) = (1 + m cos(2πfₘt)) cos(2πf_ct)','Experiment with amplitude modulation using a suitable JSFX.'],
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

window.dspNotes = [
  [
    "Filters reshape a signal by changing the gain and phase of its frequency components. A low-pass filter attenuates high frequencies, a high-pass filter attenuates low frequencies, and a band-pass filter retains a band. Shelving filters raise or lower frequencies on one side of a transition. A parametric equalizer can boost or attenuate a region around a centre frequency. Cutoff, slope, resonance and bandwidth describe different aspects of a filter; phase response matters too.",
    "For a linear time-invariant (LTI) filter, Y(f) = H(f)X(f), where X and Y are the complex input and output spectra and H is the frequency response. Gain in dB is 20 log₁₀|H(f)|. An ideal first-order low-pass prototype has |H(f)| = 1/√(1 + (f/fc)²), where fc is its −3 dB cutoff. Its asymptotic slope is −6 dB/octave. Digital implementations approximate or map such analog prototypes; their high-frequency behaviour depends on design and sample rate.",
    "With fc = 1 kHz, the prototype attenuates a 1 kHz sinusoid by 3.01 dB and a 2 kHz sinusoid by 6.99 dB. The cutoff is not a sharp boundary. Raising the order can make the transition steeper, and some designs introduce resonance near the cutoff.",
    "Use a recording rich in harmonics or noise. Imagine gradually lowering a low-pass cutoff: upper partials become weaker before disappearing from perception. Compare this action with changing a track fader, which scales all frequency components equally.",
    [
      "Import a sound with a broad spectrum, such as a cymbal recording or noise, and reduce monitoring level.",
      "Insert ReaEQ. Select a low-pass band, then move its frequency from 10 kHz toward 500 Hz. Compare the sound and the response curve.",
      "Change the band to high-pass, then a peaking band. Vary gain and bandwidth; bypass ReaEQ to compare."
    ],
    "Does a low-pass filter make every frequency below its cutoff unchanged? No. Most real filters have a transition region, and even frequencies in the passband can experience phase changes.",
    "Magnitude response of first-order low-pass and high-pass analog prototypes, both with a 1 kHz cutoff. The horizontal frequency axis is logarithmic."
  ],
  [
    "Waveforms show amplitude as a function of time. Fourier analysis describes a signal through sinusoidal components with complex amplitudes that encode magnitude and phase. The discrete Fourier transform (DFT) works with a finite block of samples; the fast Fourier transform (FFT) is an efficient family of algorithms for computing it. A spectrogram displays successive short-time spectra, revealing how they evolve.",
    "For N samples, X[k] = Σₙ₌₀ᴺ⁻¹ x[n]e^(−i2πkn/N), with bin frequency fₖ = kfₛ/N. The bin spacing is Δf = fₛ/N, and block duration is N/fₛ. Window functions reduce spectral leakage at the cost of broadening peaks. Raising N by zero-padding increases the plotted bin density but does not add new information or improve the underlying spectral resolving power of a fixed-length observation.",
    "At 48 kHz with N = 2048, Δf = 23.4375 Hz and the observation lasts 42.67 ms. Doubling the observed block length halves bin spacing, but temporal localization becomes poorer. A sinusoid lying between bin frequencies can distribute energy over multiple bins.",
    "The illustration shows the sum of two sinusoids at 200 and 500 Hz, with relative amplitudes 1 and 0.5. The time-domain waveform is complex, but its ideal one-sided amplitude spectrum has only two lines. Real recordings have finite duration, so measured spectra will usually show broadened peaks.",
    [
      "Import a sustained pitched sound and a short percussive sound.",
      "Insert a spectrum analyzer on each track (search the FX browser for spectrum analyzer). Compare their distributions of energy.",
      "If the analyzer offers FFT size and window settings, compare short and long analysis windows. Observe the trade-off between frequency detail and temporal responsiveness."
    ],
    "Does a longer FFT always improve frequency resolution? Only when it uses a longer informative observation. Zero-padding a fixed observation does not separate components that the original window could not resolve.",
    "One 20 ms waveform made from 200 Hz and 500 Hz sinusoids, and its ideal one-sided amplitude line spectrum."
  ],
  [
    "A delay stores a signal and reads it later. Mixing the delayed signal with the original can create an echo, or frequency-dependent interference when the delay is short. Feedback produces repeated echoes. Convolution generalizes this idea: the output is the weighted sum of shifted copies of the input, with weights given by a system's impulse response. A room impulse response captures the timing and amplitudes of reflections for a particular source and receiver arrangement.",
    "For an integer delay of D samples, y[n] = x[n − D], where D = τfₛ for delay time τ in seconds. An LTI system obeys y[n] = Σₖ h[k]x[n − k], where h is its impulse response. A feedforward echo has h[n] = δ[n] + gδ[n − D]; g is the delayed copy gain. For feedback y[n] = x[n] + gy[n − D], stability requires |g| < 1 for D > 0.",
    "At 48 kHz a 100 ms delay corresponds to 4800 samples. An impulse response with taps at 0, 100 and 220 ms and gains 1, 0.5 and 0.25 yields three scaled copies of an isolated transient. More complex impulse responses can model reverberation or other LTI systems.",
    "Listen first to a dry isolated transient, then to a delayed copy. With increasing delay time, a fused coloration can turn into a distinct repetition. A convolution reverb can create a dense sequence of reflections rather than a single echo.",
    [
      "Import a dry, isolated transient into REAPER.",
      "Insert ReaDelay. Configure one 100 ms delay tap, zero feedback and a lower wet level than dry. Increase the delay time and compare.",
      "Load a room impulse response you have permission to use into ReaVerb. Begin with a low wet level, then compare dry and wet signals."
    ],
    "Can convolution reproduce every possible sound effect? No. A fixed impulse response describes an LTI system, not arbitrary time-varying or nonlinear processing.",
    "Three-tap impulse response: the direct impulse at 0 ms and weighted copies at 100 and 220 ms."
  ],
  [
    "Signal flow is the path of a signal through sources, processing, routing and outputs. In a DAW, processors may be in series (the output of one feeds the next) or parallel (signals travel along independent paths and are combined). A bus sums tracks and allows common processing; a send creates a copy routed to another destination. A return receives that signal. Metering before and after processing helps diagnose gain, clipping and unexpected routing.",
    "For a linear mixer, y[n] = Σᵢ gᵢxᵢ[n], with input signals xᵢ and linear gains gᵢ. A gain of G dB corresponds to g = 10^(G/20). Series LTI responses multiply: Htotal(f) = H₂(f)H₁(f). Parallel signals sum, including their phase relationships. Nonlinear or time-varying processors generally cannot be reordered without consequences.",
    "Two identical in-phase signals of amplitude 0.4 sum to 0.8, a gain of 6.02 dB relative to either one. Two uncorrelated signals of equal RMS level have an expected combined RMS level 3.01 dB higher. Leave headroom for summing, even if every individual track is below full scale.",
    "Compare a dry track with a parallel effects return. Muting the return should remove the effect while leaving the original signal. A serial insert with wet/dry mixing and a separate send/return configuration may produce similar results, but latency and routing influence the outcome.",
    [
      "Create two source tracks and an additional track called BUS. Open the routing controls and send both source tracks to BUS; disable their direct master/parent sends if they would otherwise be duplicated.",
      "Insert ReaEQ on BUS and observe that it affects both source tracks. Compare the bus meter with individual track meters.",
      "Create a separate reverb return track, send from the bus, and set the effect to wet only. Keep the bus dry route to Master, then adjust the return level independently."
    ],
    "Why might two tracks individually below 0 dBFS clip when summed? Their instantaneous sample values can add to a peak beyond full scale; gain staging is essential.",
    "Two source tracks sum into a bus processed by EQ. A parallel wet-only effects return joins the dry bus at the master."
  ],
  [
    "Modulation uses one signal (the modulator) to alter a parameter of another signal (the carrier). Slow amplitude modulation (AM) can create tremolo; faster AM changes the spectrum. Ring modulation multiplies carrier and modulator without a separate carrier term. Frequency modulation (FM) varies instantaneous frequency and phase modulation (PM) varies phase; both can produce many sidebands. The modulation depth and frequency determine the spectral and perceptual result.",
    "Sinusoidal AM: y(t) = A[1 + m cos(2πfₘt)] cos(2πf_ct), with carrier frequency f_c, modulator frequency fₘ, amplitude A and modulation index m (0 ≤ m ≤ 1 for an envelope that does not invert). This yields components at fc and fc ± fₘ, each sideband with amplitude Am/2. Simple sinusoidal FM: y(t) = A cos(2πfct + β sin(2πfₘt)), where β = Δf/fₘ is the modulation index and Δf is peak frequency deviation.",
    "For f_c = 440 Hz, fₘ = 100 Hz and m = 0.5, AM produces lines at 340, 440 and 540 Hz. Each sideband has one quarter of the carrier amplitude (−12.04 dB relative to the carrier). In ideal ring modulation of these sinusoids, only the sum and difference lines remain.",
    "Imagine a slow cyclic gain variation becoming faster. At low rates, the listener may hear level fluctuations; at audio rates, distinct spectral components can change the timbre. Observe the AM envelope and the three-component line spectrum shown below.",
    [
      "Insert a tone generator on a track, setting a low monitoring volume and carrier frequency near 440 Hz.",
      "Use an available amplitude modulation or tremolo effect (search the FX browser), and vary rate and depth. If it supports audio-rate modulation, test near 100 Hz.",
      "Observe the spectrum. As a separate experiment, apply a ring modulation effect if available and compare the presence or absence of the original carrier."
    ],
    "Does faster AM merely make tremolo faster? No. At sufficiently high modulation rates, the resulting sidebands can produce a different perceived timbre.",
    "AM with f_c = 440 Hz, fm = 100 Hz and m = 0.5: waveform, upper/lower envelopes, and ideal sidebands at 340 and 540 Hz."
  ],
  [
    "Dynamics processing changes signal gain in response to a measured level, often using a peak or RMS detector with smoothing. A compressor reduces level growth above a threshold; a limiter uses a high ratio and often lookahead to control peaks. An expander increases dynamic contrast, while a gate attenuates low-level signals. Attack and release shape how quickly gain changes, influencing transients, pumping and perceived articulation. Makeup gain changes overall output level after compression.",
    "For an ideal static hard-knee compressor, input level Lᵢ and output level Lₒ are in dB. Below threshold T, Lₒ = Lᵢ. Above threshold, Lₒ = T + (Lᵢ − T)/R, where R is compression ratio. Gain reduction is Lᵢ − Lₒ. In real processors, detector smoothing and attack/release mean the instantaneous output need not follow this static curve.",
    "With threshold −18 dBFS and ratio 4:1, an input level of −6 dBFS lies 12 dB above threshold. Its steady-state output is −15 dBFS, or 9 dB of gain reduction before makeup gain. At 0 dBFS input the curve gives −13.5 dBFS. This example assumes a hard knee and settled gain.",
    "Compare a recording with prominent transients and a compressor set to a moderate ratio. Shorter attack can reduce the transient more; longer attack can preserve it. Match perceived output levels when comparing bypass and processed signals.",
    [
      "Import a dynamic recording such as percussion or voice and insert ReaComp.",
      "Disable automatic makeup gain if enabled; set a 4:1 ratio and threshold so the gain-reduction meter responds to peaks.",
      "Vary attack and release while monitoring gain reduction. Compare bypass at a comparable output level and listen to changes in the transient and decay."
    ],
    "Does a compressor always reduce the peak level by the amount predicted by the static curve? No. Detector behaviour, knee, attack, release, and lookahead influence the actual result.",
    "Static transfer curves for unity gain and a 4:1 hard-knee compressor with threshold −18 dBFS; makeup gain is zero."
  ]
];

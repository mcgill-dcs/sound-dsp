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

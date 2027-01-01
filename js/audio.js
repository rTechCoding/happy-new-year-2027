/* ==========================================================================
   CELEBRATION AUDIO ENGINE (Pure Web Audio API — Zero External Dependencies)
   Includes 3 melodic festive music tracks + synthesized SFX
   ========================================================================== */

const CelebrationAudio = (() => {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let isPlaying = false;
  let sfxEnabled = true;
  let volume = 0.45;
  let currentTrackIndex = 0;
  let seqTimer = null;
  let stepIndex = 0;
  const listeners = new Set();

  const tracks = [
    {
      name: 'Midnight Starlight',
      mood: 'Dreamy Harp & Cosmic Chimes',
      tempo: 420,
      bpm: '142 BPM',
      duration: 'Looping Live',
      notes: [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33,
              440.00, 523.25, 659.25, 880.00, 783.99, 659.25, 523.25, 493.88],
      bass: [130.81, 130.81, 196.00, 196.00, 110.00, 110.00, 174.61, 174.61]
    },
    {
      name: 'Golden Countdown',
      mood: 'Uplifting Festival Bells',
      tempo: 330,
      bpm: '180 BPM',
      duration: 'Looping Live',
      notes: [587.33, 739.99, 880.00, 1174.66, 880.00, 739.99, 659.25, 739.99,
              493.88, 659.25, 783.99, 987.77, 880.00, 739.99, 587.33, 659.25],
      bass: [146.83, 146.83, 220.00, 220.00, 123.47, 123.47, 196.00, 220.00]
    },
    {
      name: 'New Year Jubilee',
      mood: 'Sparkling Music-Box Anthem',
      tempo: 470,
      bpm: '128 BPM',
      duration: 'Looping Live',
      notes: [392.00, 523.25, 523.25, 659.25, 587.33, 523.25, 587.33, 659.25,
              523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25],
      bass: [130.81, 130.81, 174.61, 174.61, 196.00, 196.00, 130.81, 196.00]
    }
  ];

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      musicGain = ctx.createGain();
      sfxGain = ctx.createGain();
      masterGain.gain.value = volume;
      musicGain.gain.value = 0.55;
      sfxGain.gain.value = 0.65;
      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function notify() {
    const state = getState();
    listeners.forEach(fn => fn(state));
  }

  function playNote(freq, dur, type = 'triangle', gainPeak = 0.14, dest = musicGain) {
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function tickMusic() {
    if (!isPlaying) return;
    const t = tracks[currentTrackIndex];
    const n = t.notes[stepIndex % t.notes.length];
    playNote(n, 0.72, 'sine', 0.14);
    playNote(n * 2, 0.28, 'triangle', 0.04);
    if (stepIndex % 2 === 0) {
      const b = t.bass[(stepIndex / 2) % t.bass.length];
      playNote(b, 0.95, 'triangle', 0.11);
    }
    stepIndex++;
    seqTimer = setTimeout(tickMusic, t.tempo);
  }

  function playMusic() {
    if (!ensureContext()) return;
    if (isPlaying) return;
    isPlaying = true;
    clearTimeout(seqTimer);
    tickMusic();
    notify();
  }

  function pauseMusic() {
    isPlaying = false;
    clearTimeout(seqTimer);
    notify();
  }

  function toggleMusic() {
    if (isPlaying) pauseMusic();
    else playMusic();
    return isPlaying;
  }

  function nextTrack() {
    currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
    stepIndex = 0;
    if (isPlaying) { clearTimeout(seqTimer); tickMusic(); }
    notify();
  }

  function prevTrack() {
    currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    stepIndex = 0;
    if (isPlaying) { clearTimeout(seqTimer); tickMusic(); }
    notify();
  }

  function selectTrack(idx) {
    currentTrackIndex = (idx + tracks.length) % tracks.length;
    stepIndex = 0;
    if (!isPlaying) playMusic();
    else { clearTimeout(seqTimer); tickMusic(); notify(); }
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, Number(v)));
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.04);
    }
    notify();
  }

  function toggleSfx() {
    sfxEnabled = !sfxEnabled;
    notify();
    return sfxEnabled;
  }

  // Synthesized SFX
  function playFireworkPop() {
    if (!sfxEnabled || !ensureContext()) return;
    const now = ctx.currentTime;
    const bufSize = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 2.4);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520 + Math.random() * 900, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    noise.connect(filter);
    filter.connect(g);
    g.connect(sfxGain);
    noise.start(now);
    // tiny sparkle chime
    playNote(1046 + Math.random() * 700, 0.22, 'sine', 0.05, sfxGain);
  }

  function playChime() {
    if (!sfxEnabled || !ensureContext()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playNote(f, 0.45, 'sine', 0.12, sfxGain), i * 65);
    });
  }

  function playTick() {
    if (!sfxEnabled || !ensureContext()) return;
    playNote(920, 0.07, 'square', 0.04, sfxGain);
  }

  function playSuccess() {
    if (!sfxEnabled || !ensureContext()) return;
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      setTimeout(() => playNote(f, 0.4, 'triangle', 0.14, sfxGain), i * 80);
    });
  }

  function playWrong() {
    if (!sfxEnabled || !ensureContext()) return;
    playNote(260, 0.22, 'sawtooth', 0.07, sfxGain);
    setTimeout(() => playNote(210, 0.3, 'sawtooth', 0.07, sfxGain), 130);
  }

  function playMidnightFanfare() {
    if (!sfxEnabled || !ensureContext()) return;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, i) => {
      setTimeout(() => playNote(f, 1.5, 'triangle', 0.12, sfxGain), i * 110);
    });
    for (let i = 0; i < 4; i++) {
      setTimeout(() => playFireworkPop(), i * 420);
    }
  }

  function getState() {
    return { isPlaying, sfxEnabled, volume, currentTrackIndex, tracks };
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return {
    playMusic, pauseMusic, toggleMusic,
    nextTrack, prevTrack, selectTrack,
    setVolume, toggleSfx,
    playFireworkPop, playChime, playTick, playSuccess, playWrong, playMidnightFanfare,
    getState, onChange
  };
})();

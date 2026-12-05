/* NEVERENDING QROOM — procedural audio (Web Audio API).
 * Every sound is synthesized at runtime: no sample files, no third-party music rights.
 * Signature motif: three rising notes (D5 – A5 – E6) = "the exit always exists". */
(function (root) {
  'use strict';
  var ctx = null, master = null, sfxBus = null, musicBus = null, verb = null;
  var settings = { sound: true, music: true, volume: 0.7 };
  var pad = null, padChord = 0;

  var NOTE = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };

  function ensure() {
    if (ctx) return ctx;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    master = ctx.createGain(); master.gain.value = settings.volume; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = settings.sound ? 0.9 : 0; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    verb = makeReverb(); verb.connect(master);
    return ctx;
  }

  function makeReverb() {
    var c = ctx.createConvolver(), len = ctx.sampleRate * 2.2, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    c.buffer = buf;
    var g = ctx.createGain(); g.gain.value = 0.22; c.connect(g);
    return { connect: function (n) { g.connect(n); }, input: c };
  }

  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (settings.music && !pad) startPad();
  }

  function env(g, t, a, peak, d) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }

  function tone(freq, opts) {
    if (!ctx || !settings.sound) return;
    opts = opts || {};
    var t = ctx.currentTime + (opts.delay || 0);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = opts.type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + (opts.slide || opts.dur || 0.2));
    env(g, t, opts.attack || 0.008, opts.gain || 0.18, opts.dur || 0.18);
    o.connect(g); g.connect(sfxBus);
    if (opts.wet) { var w = ctx.createGain(); w.gain.value = opts.wet; g.connect(w); w.connect(verb.input); }
    o.start(t); o.stop(t + (opts.attack || 0.008) + (opts.dur || 0.18) + 0.05);
  }

  function noise(dur, opts) {
    if (!ctx || !settings.sound) return;
    opts = opts || {};
    var t = ctx.currentTime + (opts.delay || 0);
    var len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(); s.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = opts.q || 6;
    f.frequency.setValueAtTime(opts.from || 300, t);
    f.frequency.exponentialRampToValueAtTime(opts.to || 3000, t + dur);
    var g = ctx.createGain(); env(g, t, dur * 0.3, opts.gain || 0.25, dur * 0.7);
    s.connect(f); f.connect(g); g.connect(sfxBus);
    var w = ctx.createGain(); w.gain.value = 0.6; g.connect(w); w.connect(verb.input);
    s.start(t); s.stop(t + dur + 0.05);
  }

  /* Ambient pad: two detuned voices through a slow-moving low-pass, chord shifts per room. */
  var CHORDS = [[50, 57, 62, 66], [48, 55, 62, 64], [45, 52, 60, 64], [47, 54, 59, 62], [43, 50, 59, 62]];
  function startPad() {
    if (!ctx || pad) return;
    var filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 520; filter.Q.value = 0.7;
    var lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
    lfo.frequency.value = 0.05; lfoGain.gain.value = 260; lfo.connect(lfoGain); lfoGain.connect(filter.frequency); lfo.start();
    var out = ctx.createGain(); out.gain.value = 0.0001;
    filter.connect(out); out.connect(musicBus);
    var w = ctx.createGain(); w.gain.value = 0.5; out.connect(w); w.connect(verb.input);
    var voices = CHORDS[0].map(function (n, i) {
      var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o2.type = 'sawtooth';
      o.frequency.value = NOTE(n); o2.frequency.value = NOTE(n) * 1.004;
      g.gain.value = i === 0 ? 0.09 : 0.05;
      var g2 = ctx.createGain(); g2.gain.value = 0.18;
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(filter);
      o.start(); o2.start();
      return [o, o2];
    });
    out.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 3);
    musicBus.gain.setTargetAtTime(settings.music ? 0.55 : 0, ctx.currentTime, 0.8);
    pad = { voices: voices, out: out, lfo: lfo };
  }
  function padTo(index) {
    if (!pad || !ctx) return;
    padChord = ((index % CHORDS.length) + CHORDS.length) % CHORDS.length;
    var ch = CHORDS[padChord], t = ctx.currentTime;
    pad.voices.forEach(function (v, i) {
      v[0].frequency.setTargetAtTime(NOTE(ch[i]), t, 0.6);
      v[1].frequency.setTargetAtTime(NOTE(ch[i]) * 1.004, t, 0.6);
    });
  }

  var sfx = {
    tap: function () { tone(1320, { dur: 0.05, gain: 0.06, type: 'sine' }); },
    pick: function (i) { tone(NOTE(74 + [0, 3, 7, 10][i % 4]), { dur: 0.12, gain: 0.1, type: 'triangle', wet: 0.2 }); },
    confirm: function () { tone(NOTE(74), { dur: 0.1, gain: 0.12, type: 'triangle' }); tone(NOTE(81), { dur: 0.22, gain: 0.12, type: 'triangle', delay: 0.07, wet: 0.3 }); },
    measure: function () { tone(NOTE(86), { dur: 0.5, gain: 0.08, type: 'sine', wet: 0.6 }); tone(NOTE(93), { dur: 0.6, gain: 0.05, type: 'sine', delay: 0.05, wet: 0.6 }); },
    slip: function () { tone(1400, { to: 160, slide: 0.7, dur: 0.75, gain: 0.12, type: 'sawtooth', wet: 0.5 }); noise(0.7, { from: 4000, to: 200, gain: 0.12 }); },
    back: function () { tone(160, { to: 900, slide: 0.45, dur: 0.5, gain: 0.08, type: 'triangle', wet: 0.4 }); },
    warp: function () { noise(0.9, { from: 120, to: 6000, gain: 0.22, q: 3 }); tone(110, { to: 1760, slide: 0.85, dur: 0.9, gain: 0.1, type: 'sawtooth', wet: 0.5 }); },
    fail: function () { tone(NOTE(57), { dur: 0.5, gain: 0.16, type: 'triangle', wet: 0.4 }); tone(NOTE(53), { dur: 0.9, gain: 0.16, type: 'triangle', delay: 0.28, wet: 0.5 }); tone(NOTE(41), { dur: 1.1, gain: 0.12, type: 'sine', delay: 0.28 }); },
    check: function (i) { tone(NOTE(69 + i * 2), { dur: 0.09, gain: 0.07, type: 'square' }); },
    win: function () { [74, 81, 88, 86, 93].forEach(function (n, i) { tone(NOTE(n), { dur: 0.6 + i * 0.1, gain: 0.11, type: 'triangle', delay: i * 0.11, wet: 0.6 }); }); tone(NOTE(50), { dur: 1.8, gain: 0.1, type: 'sine', delay: 0.1 }); },
    signature: function () { [74, 81, 88].forEach(function (n, i) { tone(NOTE(n), { dur: 0.9, gain: 0.09, type: 'sine', delay: i * 0.22, wet: 0.8 }); }); },
    unlock: function () { [79, 83, 86, 91].forEach(function (n, i) { tone(NOTE(n), { dur: 0.35, gain: 0.09, type: 'triangle', delay: i * 0.07, wet: 0.5 }); }); },
    error: function () { tone(220, { dur: 0.12, gain: 0.08, type: 'square' }); }
  };

  root.QAudio = {
    unlock: unlock,
    play: function (name, arg) { if (!ctx) return; try { sfx[name] && sfx[name](arg); } catch (e) { /* audio is optional */ } },
    room: function (n) { padTo(n); },
    configure: function (s) {
      settings.sound = !!s.sound; settings.music = !!s.music;
      settings.volume = Math.max(0, Math.min(1, Number(s.volume)));
      if (!ctx) return;
      master.gain.setTargetAtTime(settings.volume, ctx.currentTime, 0.05);
      sfxBus.gain.setTargetAtTime(settings.sound ? 0.9 : 0, ctx.currentTime, 0.05);
      if (settings.music && !pad) startPad();
      musicBus.gain.setTargetAtTime(settings.music ? 0.55 : 0, ctx.currentTime, 0.4);
    },
    suspend: function () { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume: function () { if (ctx && ctx.state === 'suspended') ctx.resume(); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

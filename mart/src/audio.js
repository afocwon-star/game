/* ZERO'S STRANGE MART — sound, synthesised with WebAudio (no files to download).
 * Store sounds are what the player listens to; every one of them is also shown as a caption + waveform by app.js,
 * so nothing here is ever the only way to notice something. Music is a soft per-chapter pad. */
(function (root) {
  'use strict';
  var ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null, pad = null;
  var opts = { master: 0.8, sfx: true, music: true };

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.connect(master);
    var len = ctx.sampleRate * 2; noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    apply();
    return ctx;
  }
  function apply() {
    if (!ctx) return;
    var t = ctx.currentTime;
    master.gain.setTargetAtTime(opts.master, t, 0.05);
    sfxBus.gain.setTargetAtTime(opts.sfx ? 1 : 0, t, 0.05);
    musicBus.gain.setTargetAtTime(opts.music ? 0.5 : 0, t, 0.3);
  }

  function env(g, t, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function tone(type, freq, t, dur, peak, out, a) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    env(g, t, a || 0.01, peak, dur); o.connect(g); g.connect(out || sfxBus);
    o.start(t); o.stop(t + dur + 0.05); return o;
  }
  function noise(t, dur, peak, ftype, f, q, out, a) {
    var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; fl.type = ftype || 'bandpass'; fl.frequency.setValueAtTime(f || 1000, t); fl.Q.value = q || 1;
    env(g, t, a || 0.005, peak, dur); s.connect(fl); fl.connect(g); g.connect(out || sfxBus);
    s.start(t, Math.random()); s.stop(t + dur + 0.05); return fl;
  }

  /* one "hearing" of a store sound. near: the player is looking at that zone (louder). */
  function play(kind, variant, near) {
    if (!ensure() || opts.master <= 0 || !opts.sfx) return;
    var out = ctx.createGain(); out.gain.value = near ? 1 : 0.4; out.connect(sfxBus);
    var t = ctx.currentTime + 0.02, i;
    switch (kind) {
      case 'fridge':
        if (variant === 'melody') { [196, 220, 247, 220, 262, 247, 196].forEach(function (f, k) { tone('triangle', f, t + k * 0.32, 0.5, 0.06, out, 0.08); }); }
        else { tone('sine', 60, t, 2.2, 0.09, out, 0.4); tone('sine', 120, t, 2.2, 0.03, out, 0.4); }
        break;
      case 'tube': { var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = 100; f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 4; env(g, t, 0.05, 0.025, 1.4); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 1.5); break; }
      case 'tick':
        for (i = 0; i < 3; i++) {
          if (variant === 'rewind') { var s = ctx.createOscillator(), gg = ctx.createGain(); s.type = 'square'; s.frequency.setValueAtTime(900, t + i); s.frequency.exponentialRampToValueAtTime(2400, t + i + 0.06); gg.gain.setValueAtTime(0.0001, t + i); gg.gain.exponentialRampToValueAtTime(0.05, t + i + 0.055); gg.gain.exponentialRampToValueAtTime(0.0001, t + i + 0.07); s.connect(gg); gg.connect(out); s.start(t + i); s.stop(t + i + 0.1); }
          else noise(t + i, 0.04, 0.25, 'highpass', 3000, 1, out, 0.002);
        }
        break;
      case 'door': tone('sine', 1319, t, 0.9, 0.12, out); tone('sine', 1047, t + 0.45, 1.1, 0.12, out); break;
      case 'steps':
        for (i = 0; i < 3; i++) { noise(t + i * 0.5, 0.12, 0.3, 'lowpass', 400, 1, out); if (variant === 'double') noise(t + i * 0.5 + 0.13, 0.12, 0.26, 'lowpass', 380, 1, out); }
        break;
      case 'scan': for (i = 0; i < (variant === 'triple' ? 3 : 1); i++) tone('square', 1800, t + i * 0.28, 0.09, 0.05, out, 0.003); break;
      case 'storage':
        if (variant === 'wind') { var fl = noise(t, 3, 0.2, 'bandpass', 300, 6, out, 0.8); fl.frequency.linearRampToValueAtTime(900, t + 1.5); fl.frequency.linearRampToValueAtTime(350, t + 3); }
        else for (i = 0; i < 4; i++) noise(t + i * 0.55, 0.14, 0.22, 'lowpass', 220, 1, out);
        break;
      case 'mirror': tone('sine', 2400, t, 2.6, 0.05, out, 0.02); tone('sine', 2407, t, 2.6, 0.04, out, 0.02); break;
      case 'radio':
        noise(t, 2.4, 0.03, 'bandpass', 2500, 0.7, out, 0.2);
        [392, 440, 494, 440, 392, 330].forEach(function (f, k) { tone('square', f, t + 0.2 + k * 0.33, 0.28, 0.012, out, 0.02); });
        break;
      case 'mop': for (i = 0; i < 2; i++) { var f2 = noise(t + i * 0.7, 0.5, 0.12, 'bandpass', 900, 2, out, 0.15); f2.frequency.linearRampToValueAtTime(2200, t + i * 0.7 + 0.5); } break;
    }
  }

  /* interface sounds */
  function ui(name) {
    if (!ensure() || opts.master <= 0 || !opts.sfx) return;
    var t = ctx.currentTime + 0.01;
    if (name === 'tap') tone('sine', 660, t, 0.06, 0.04);
    else if (name === 'pin') { tone('triangle', 880, t, 0.1, 0.06); tone('triangle', 1320, t + 0.05, 0.12, 0.05); }
    else if (name === 'unpin') tone('triangle', 520, t, 0.1, 0.05);
    else if (name === 'zoom') noise(t, 0.12, 0.04, 'bandpass', 1800, 2);
    else if (name === 'right') [523, 659, 784, 1047].forEach(function (f, k) { tone('triangle', f, t + k * 0.09, 0.35, 0.07); });
    else if (name === 'wrong') { tone('sawtooth', 220, t, 0.35, 0.04); tone('sawtooth', 207, t + 0.18, 0.5, 0.04); }
    else if (name === 'night') [392, 523, 659].forEach(function (f, k) { tone('sine', f, t + k * 0.14, 0.8, 0.05); });
    else if (name === 'ach') [784, 988, 1175, 1568].forEach(function (f, k) { tone('sine', f, t + k * 0.07, 0.5, 0.05); });
    else if (name === 'knock') noise(t, 0.09, 0.4, 'lowpass', 260, 1);
    else if (name === 'ending') [262, 330, 392, 523, 659, 784].forEach(function (f, k) { tone('sine', f, t + k * 0.22, 1.6, 0.05, null, 0.05); });
  }

  /* per-chapter pad: a slow chord; chapter 4–5 slightly detuned and darker */
  var CHORDS = { 1: [196, 247, 294], 2: [175, 220, 262], 3: [165, 196, 247], 4: [147, 175, 220], 5: [131, 165, 196] };
  function music(ch) {
    if (!ensure()) return;
    stopMusic();
    var t = ctx.currentTime, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = ch >= 4 ? 700 : 1100;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 3);
    g.connect(musicBus); lp.connect(g);
    var oscs = (CHORDS[ch] || CHORDS[1]).map(function (f, k) {
      var o = ctx.createOscillator(); o.type = k === 0 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = ch >= 4 ? (k - 1) * 9 : (k - 1) * 3;
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07 + k * 0.03; lg.gain.value = 4; lfo.connect(lg); lg.connect(o.detune); lfo.start();
      o.connect(lp); o.start(); return [o, lfo];
    });
    pad = { g: g, oscs: oscs };
  }
  function stopMusic() {
    if (!pad || !ctx) return;
    var p = pad, t = ctx.currentTime; pad = null;
    p.g.gain.cancelScheduledValues(t); p.g.gain.setTargetAtTime(0.0001, t, 0.4);
    setTimeout(function () { p.oscs.forEach(function (x) { try { x[0].stop(); x[1].stop(); } catch (e) { } }); }, 2000);
  }

  root.ZM_AUDIO = {
    unlock: ensure, play: play, ui: ui, music: music, stopMusic: stopMusic,
    set: function (o) { for (var k in o) opts[k] = o[k]; apply(); },
    audible: function () { return opts.master > 0 && opts.sfx; },
    suspend: function () { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume: function () { if (ctx && ctx.state === 'suspended') ctx.resume(); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

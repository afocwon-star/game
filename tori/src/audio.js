/* TORI'S REPAIR SHOP — sound, synthesised with WebAudio (no files).
 * Every output on the bench has a voice (bell, horn, motor…) heard during a test run; the same events are always also
 * drawn on screen, so sound is never the only way to notice anything. Music: a soft music-box line per season. */
(function (root) {
  'use strict';
  var ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null, song = null, hums = {};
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
    musicBus.gain.setTargetAtTime(opts.music ? 0.45 : 0, t, 0.3);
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
  function ok() { return ensure() && opts.master > 0 && opts.sfx; }

  /* one event of an output during a test run. kind: the output's widget kind; v: its value now (0–100) */
  function out(kind, v) {
    if (!ok()) return;
    var t = ctx.currentTime + 0.01, k = Math.max(0.2, Math.min(1, v / 100));
    switch (kind) {
      case 'hand': noise(t, 0.03, 0.18 * k, 'highpass', 3500, 1, null, 0.002); break;
      case 'pendulum': noise(t, 0.06, 0.3 * k, 'bandpass', 900, 3, null, 0.002); tone('sine', 440, t, 0.15, 0.03); break;
      case 'bell': tone('sine', 1568, t, 1.2, 0.07 * k); tone('sine', 2093, t, 0.9, 0.03 * k); tone('sine', 3136, t, 0.4, 0.015 * k); break;
      case 'horn': tone('sawtooth', 233, t, 0.35, 0.03 * k, null, 0.03); tone('square', 349, t, 0.35, 0.015 * k, null, 0.03); break;
      case 'speaker': tone('triangle', 392 + 196 * k, t, 0.25, 0.05 * k, null, 0.02); break;
      case 'coin': tone('square', 1976, t, 0.08, 0.03); tone('square', 2637, t + 0.07, 0.3, 0.03); break;
      case 'stamp': noise(t, 0.12, 0.45, 'lowpass', 300, 1, null, 0.003); break;
      case 'pop': noise(t, 0.05, 0.3, 'bandpass', 1400, 2, null, 0.002); tone('sine', 900, t, 0.12, 0.05); break;
      case 'shutter': noise(t, 0.08, 0.25, 'highpass', 2000, 1, null, 0.002); noise(t + 0.06, 0.06, 0.2, 'highpass', 2600, 1, null, 0.002); break;
      case 'lid': tone('triangle', 600, t, 0.18, 0.05); tone('triangle', 800, t + 0.08, 0.2, 0.04); break;
      case 'lamp': noise(t, 0.03, 0.15, 'highpass', 4000, 1, null, 0.002); break;
      case 'needle': tone('sine', 300 + 600 * k, t, 0.12, 0.02); break;
      default: tone('sine', 660, t, 0.1, 0.03);
    }
  }
  /* continuous outputs (motor, pump, heater): a hum that follows the value; hum(id, kind, 0) stops it */
  function hum(id, kind, v) {
    if (!ctx || !ok()) { stopHums(); return; }
    var h = hums[id], t = ctx.currentTime;
    if (!v) { if (h) { h.g.gain.setTargetAtTime(0.0001, t, 0.05); setTimeout(function () { try { h.o.stop(); } catch (e) { } }, 400); delete hums[id]; } return; }
    if (!h) {
      var o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = kind === 'heater' ? 'triangle' : 'sawtooth'; fl.type = 'lowpass'; fl.frequency.value = kind === 'heater' ? 300 : 700;
      g.gain.value = 0.0001; o.connect(fl); fl.connect(g); g.connect(sfxBus); o.start();
      h = hums[id] = { o: o, g: g };
    }
    var base = kind === 'pump' ? 70 : kind === 'heater' ? 55 : 90;
    h.o.frequency.setTargetAtTime(base + base * v / 100, t, 0.05);
    h.g.gain.setTargetAtTime(0.015 + 0.02 * v / 100, t, 0.05);
  }
  function stopHums() { Object.keys(hums).forEach(function (id) { hum(id, '', 0); }); }

  /* interface + bench sounds */
  function ui(name) {
    if (!ok()) return;
    var t = ctx.currentTime + 0.01;
    switch (name) {
      case 'tap': tone('sine', 660, t, 0.06, 0.035); break;
      case 'place': noise(t, 0.05, 0.3, 'bandpass', 1800, 4, null, 0.002); tone('triangle', 880, t + 0.03, 0.08, 0.03); break;
      case 'remove': noise(t, 0.06, 0.25, 'bandpass', 900, 3, null, 0.002); break;
      case 'wire': tone('triangle', 1175, t, 0.06, 0.03); tone('triangle', 1568, t + 0.04, 0.08, 0.025); break;
      case 'unwire': tone('triangle', 784, t, 0.08, 0.03); break;
      case 'probe': tone('square', 1760, t, 0.05, 0.02); break;
      case 'magnet': { var o = tone('sine', 220, t, 0.4, 0.04, null, 0.05); o.frequency.linearRampToValueAtTime(330, t + 0.4); break; }
      case 'light': noise(t, 0.2, 0.05, 'highpass', 5000, 1, null, 0.05); break;
      case 'note': noise(t, 0.12, 0.06, 'bandpass', 3000, 2, null, 0.01); break;
      case 'start': for (var i = 0; i < 3; i++) noise(t + i * 0.12, 0.04, 0.2, 'highpass', 3000, 1, null, 0.002); break;
      case 'pass': [523, 659, 784].forEach(function (f, k) { tone('triangle', f, t + k * 0.08, 0.3, 0.06); }); break;
      case 'fail': tone('triangle', 330, t, 0.25, 0.05); tone('triangle', 262, t + 0.16, 0.35, 0.05); break;
      case 'heat': noise(t, 0.5, 0.08, 'bandpass', 600, 1, null, 0.05); break;
      case 'deliver': tone('sine', 1319, t, 0.9, 0.08); tone('sine', 1047, t + 0.4, 1.1, 0.08); break;
      case 'star': tone('sine', 1568, t, 0.4, 0.05); tone('sine', 2093, t + 0.05, 0.5, 0.03); break;
      case 'memory': [392, 494, 587, 784].forEach(function (f, k) { tone('sine', f, t + k * 0.18, 1.2, 0.04, null, 0.04); }); break;
      case 'season': [262, 330, 392, 523].forEach(function (f, k) { tone('triangle', f, t + k * 0.15, 0.9, 0.04); }); break;
      case 'ach': [784, 988, 1175, 1568].forEach(function (f, k) { tone('sine', f, t + k * 0.07, 0.5, 0.05); }); break;
      case 'ending': [262, 330, 392, 523, 659, 784, 1047].forEach(function (f, k) { tone('sine', f, t + k * 0.26, 2, 0.05, null, 0.05); }); break;
    }
  }

  /* music: a slow music-box tune over a soft drone, one per season */
  var SONGS = {
    spring: { drone: [131, 196], notes: [523, 659, 784, 659, 587, 523, 494, 523, 0, 659, 784, 880, 784, 659, 587, 0], step: 0.55 },
    summer: { drone: [147, 220], notes: [587, 740, 880, 740, 659, 587, 659, 740, 0, 880, 988, 880, 740, 659, 587, 0], step: 0.5 },
    autumn: { drone: [110, 165], notes: [440, 523, 659, 523, 494, 440, 392, 440, 0, 523, 587, 523, 494, 440, 392, 0], step: 0.62 },
    winter: { drone: [98, 147], notes: [392, 466, 587, 466, 440, 392, 349, 392, 0, 466, 523, 587, 523, 466, 392, 0], step: 0.7 },
    hidden: { drone: [117, 175], notes: [466, 587, 698, 587, 523, 466, 440, 466, 0, 587, 698, 784, 698, 587, 523, 0], step: 0.6 },
    ending: { drone: [131, 196], notes: [523, 659, 784, 1047, 988, 784, 659, 784, 0, 659, 784, 880, 1047, 880, 784, 0], step: 0.6 }
  };
  function music(name) {
    if (!ensure()) return;
    if (song && song.name === name) return;
    stopMusic();
    var S = SONGS[name] || SONGS.spring, t0 = ctx.currentTime + 0.1, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1400; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.06, t0 + 3);
    lp.connect(g); g.connect(musicBus);
    var drones = S.drone.map(function (f, k) { var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.detune.value = (k - 0.5) * 4; var dg = ctx.createGain(); dg.gain.value = 0.25; o.connect(dg); dg.connect(lp); o.start(); return o; });
    var me = { name: name, g: g, drones: drones, timer: null, i: 0, next: t0 };
    function tick() {
      if (song !== me) return;
      while (me.next < ctx.currentTime + 0.6) {
        var f = S.notes[me.i % S.notes.length];
        if (f) { tone('sine', f, me.next, S.step * 2.2, 0.35, lp, 0.005); tone('sine', f * 2, me.next, S.step, 0.06, lp, 0.005); }
        me.i += 1; me.next += S.step;
      }
      me.timer = setTimeout(tick, 250);
    }
    song = me; tick();
  }
  function stopMusic() {
    if (!song || !ctx) { song = null; return; }
    var s = song, t = ctx.currentTime; song = null;
    clearTimeout(s.timer);
    s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0.0001, t, 0.4);
    setTimeout(function () { s.drones.forEach(function (o) { try { o.stop(); } catch (e) { } }); }, 2000);
  }

  root.TS_AUDIO = {
    unlock: ensure, out: out, hum: hum, stopHums: stopHums, ui: ui, music: music, stopMusic: stopMusic,
    set: function (o) { for (var k in o) opts[k] = o[k]; apply(); if (!opts.sfx) stopHums(); },
    suspend: function () { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume: function () { if (ctx && ctx.state === 'suspended') ctx.resume(); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* CHRONO'S BUTTERFLY DECK — sound, synthesised with WebAudio (no files).
 * Every sound has a picture: the same moment is always drawn on screen too, so sound is never needed to play.
 * Music: a ticking music-box loop per act, a darker one for bosses. */
(function (root) {
  'use strict';
  var ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null, song = null;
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
    musicBus.gain.setTargetAtTime(opts.music ? 0.4 : 0, t, 0.3);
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

  function sfx(name, v) {
    if (!ok()) return;
    var t = ctx.currentTime + 0.01, o;
    switch (name) {
      case 'tap': tone('sine', 700, t, 0.05, 0.03); break;
      case 'card': noise(t, 0.07, 0.18, 'highpass', 2500, 1, null, 0.004); tone('triangle', 520, t, 0.08, 0.025); break;
      case 'hit': noise(t, 0.12, 0.4, 'lowpass', 900 + Math.min(1600, (v || 6) * 60), 1, null, 0.002); tone('square', 150, t, 0.1, 0.04); break;
      case 'hurt': noise(t, 0.2, 0.45, 'lowpass', 500, 1, null, 0.003); tone('sawtooth', 110, t, 0.2, 0.05); break;
      case 'block': noise(t, 0.08, 0.25, 'bandpass', 2200, 6, null, 0.002); tone('triangle', 1320, t, 0.12, 0.03); break;
      case 'blocked': noise(t, 0.1, 0.3, 'bandpass', 1800, 8, null, 0.002); break;
      case 'sched': for (var i = 0; i < 2; i++) noise(t + i * 0.09, 0.03, 0.22, 'highpass', 4200, 1, null, 0.002); tone('sine', 1760, t + 0.18, 0.15, 0.02); break;
      case 'fire': tone('sine', 1047, t, 0.5, 0.06); tone('sine', 1568, t + 0.04, 0.5, 0.04); noise(t, 0.08, 0.18, 'highpass', 3000, 1, null, 0.003); break;
      case 'reso': [784, 988, 1175, 1568, 1976].forEach(function (f, k) { tone('sine', f, t + k * 0.05, 0.6, 0.045); }); break;
      case 'rift': o = tone('sawtooth', 880, t, 0.35, 0.03, null, 0.02); o.frequency.exponentialRampToValueAtTime(110, t + 0.35); noise(t, 0.3, 0.12, 'bandpass', 600, 3, null, 0.02); break;
      case 'anchor': tone('triangle', 196, t, 0.5, 0.06); tone('sine', 392, t, 0.5, 0.03); break;
      case 'cancel': o = tone('triangle', 660, t, 0.25, 0.04); o.frequency.exponentialRampToValueAtTime(220, t + 0.25); break;
      case 'rewind':
        for (var k = 0; k < 10; k++) noise(t + k * 0.045, 0.025, 0.15 + k * 0.01, 'highpass', 3500 - k * 200, 1, null, 0.002);
        o = tone('sine', 1500, t, 0.7, 0.05, null, 0.05); o.frequency.exponentialRampToValueAtTime(300, t + 0.7); break;
      case 'power': [392, 523, 659].forEach(function (f, k) { tone('triangle', f, t + k * 0.06, 0.5, 0.05); }); break;
      case 'heal': [659, 880].forEach(function (f, k) { tone('sine', f, t + k * 0.08, 0.4, 0.04); }); break;
      case 'draw': noise(t, 0.04, 0.12, 'highpass', 3000, 1, null, 0.002); break;
      case 'curse': tone('sawtooth', 147, t, 0.4, 0.04, null, 0.03); tone('sawtooth', 156, t, 0.4, 0.03, null, 0.03); break;
      case 'turn': noise(t, 0.04, 0.25, 'bandpass', 1600, 3, null, 0.002); noise(t + 0.5, 0.04, 0.2, 'bandpass', 1300, 3, null, 0.002); break;
      case 'enemy': tone('triangle', 220, t, 0.15, 0.04); break;
      case 'kill': o = tone('square', 440, t, 0.3, 0.03); o.frequency.exponentialRampToValueAtTime(110, t + 0.3); noise(t, 0.25, 0.2, 'lowpass', 1200, 1, null, 0.005); break;
      case 'win': [523, 659, 784, 1047].forEach(function (f, k) { tone('triangle', f, t + k * 0.11, 0.6, 0.06); }); break;
      case 'lose': [392, 330, 262, 196].forEach(function (f, k) { tone('triangle', f, t + k * 0.2, 0.7, 0.05); }); break;
      case 'coin': tone('square', 1976, t, 0.07, 0.025); tone('square', 2637, t + 0.06, 0.25, 0.025); break;
      case 'relic': [1047, 1319, 1568].forEach(function (f, k) { tone('sine', f, t + k * 0.08, 0.7, 0.05); }); break;
      case 'upgrade': o = tone('triangle', 523, t, 0.4, 0.05); o.frequency.exponentialRampToValueAtTime(1047, t + 0.3); break;
      case 'door': noise(t, 0.25, 0.15, 'lowpass', 400, 1, null, 0.03); tone('sine', 262, t + 0.1, 0.4, 0.03); break;
      case 'ach': [784, 988, 1175, 1568].forEach(function (f, k) { tone('sine', f, t + k * 0.07, 0.5, 0.05); }); break;
      case 'deny': tone('triangle', 220, t, 0.12, 0.04); break;
      case 'ending': [262, 330, 392, 523, 659, 784, 1047].forEach(function (f, k) { tone('sine', f, t + k * 0.26, 2, 0.05, null, 0.05); }); break;
    }
  }

  /* music: a slow music-box line over a ticking clock and a drone */
  var SONGS = {
    title: { drone: [110, 165], notes: [440, 0, 523, 659, 587, 0, 523, 494, 440, 0, 392, 440, 494, 0, 523, 0], step: 0.5 },
    act1: { drone: [131, 196], notes: [523, 659, 784, 659, 587, 523, 494, 523, 0, 659, 784, 880, 784, 659, 587, 0], step: 0.5 },
    act2: { drone: [147, 220], notes: [587, 0, 740, 880, 740, 659, 587, 0, 659, 740, 880, 988, 880, 740, 659, 0], step: 0.46 },
    act3: { drone: [117, 175], notes: [466, 587, 698, 587, 523, 466, 440, 466, 0, 587, 698, 784, 698, 587, 523, 0], step: 0.52 },
    boss: { drone: [98, 147], notes: [392, 392, 466, 392, 349, 0, 311, 349, 392, 0, 466, 523, 466, 392, 349, 0], step: 0.36 },
    final: { drone: [87, 131], notes: [349, 415, 523, 415, 392, 349, 311, 0, 349, 415, 523, 622, 523, 415, 392, 0], step: 0.4 },
    ending: { drone: [131, 196], notes: [523, 659, 784, 1047, 988, 784, 659, 784, 0, 659, 784, 880, 1047, 880, 784, 0], step: 0.6 }
  };
  function music(name) {
    if (!ensure()) return;
    if (song && song.name === name) return;
    stopMusic();
    var S = SONGS[name] || SONGS.title, t0 = ctx.currentTime + 0.1, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1500; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.06, t0 + 3);
    lp.connect(g); g.connect(musicBus);
    var drones = S.drone.map(function (f, k) { var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.detune.value = (k - 0.5) * 5; var dg = ctx.createGain(); dg.gain.value = 0.22; o.connect(dg); dg.connect(lp); o.start(); return o; });
    var me = { name: name, g: g, drones: drones, timer: null, i: 0, next: t0 };
    function tick() {
      if (song !== me) return;
      while (me.next < ctx.currentTime + 0.6) {
        var f = S.notes[me.i % S.notes.length];
        if (f) { tone('sine', f, me.next, S.step * 2.2, 0.32, lp, 0.005); tone('sine', f * 2, me.next, S.step, 0.05, lp, 0.005); }
        if (me.i % 2 === 0) noise(me.next, 0.02, 0.05, 'highpass', 5000, 1, lp, 0.001); // the clock ticks under the tune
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

  root.CB_AUDIO = {
    unlock: ensure, sfx: sfx, music: music, stopMusic: stopMusic,
    set: function (o) { for (var k in o) opts[k] = o[k]; apply(); },
    suspend: function () { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume: function () { if (ctx && ctx.state === 'suspended') ctx.resume(); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

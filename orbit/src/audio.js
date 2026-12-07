/* NEXI'S MARBLE ORBIT — sound, synthesised with WebAudio (no files).
 * Every sound has a picture: the same moment is always drawn on screen too, so sound is never needed to play
 * (and no sound shakes the screen, spec A4.4). Music is kept low; collisions and the room carry play (spec A5.3). */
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

  /* collisions are throttled so a marble rolling along a ramp doesn't buzz */
  var lastHit = 0;
  function sfx(name, v, kind) {
    if (!ok()) return;
    var t = ctx.currentTime + 0.01, o;
    switch (name) {
      case 'tap': tone('sine', 700, t, 0.05, 0.03); break;
      case 'place': noise(t, 0.05, 0.25, 'bandpass', 1400, 4, null, 0.002); tone('triangle', 330, t, 0.08, 0.04); break;
      case 'rotate': noise(t, 0.03, 0.15, 'highpass', 3500, 1, null, 0.002); break;
      case 'remove': o = tone('triangle', 440, t, 0.15, 0.04); o.frequency.exponentialRampToValueAtTime(180, t + 0.15); break;
      case 'run': [392, 523].forEach(function (f, i) { tone('triangle', f, t + i * 0.06, 0.2, 0.04); }); noise(t, 0.12, 0.12, 'highpass', 2500, 1, null, 0.004); break;
      case 'stop': tone('triangle', 330, t, 0.12, 0.04); break;
      case 'hit': { // metal · wood · glass by what was hit; louder for a harder knock
        if (ctx.currentTime - lastHit < 0.045) return; lastHit = ctx.currentTime;
        var p = Math.min(0.5, 0.06 + (v || 200) / 2400);
        if (kind === 'D_MIRROR') { tone('sine', 1760, t, 0.25, p * 0.25); tone('sine', 2637, t, 0.18, p * 0.15); }
        else if (kind === 'D_RAMP' || kind === 'D_PLATFORM' || kind === 'wood') { noise(t, 0.06, p, 'bandpass', 700, 3, null, 0.002); tone('triangle', 180, t, 0.07, p * 0.12); }
        else if (kind === 'D_SPRING') { o = tone('triangle', 300, t, 0.3, 0.06); o.frequency.exponentialRampToValueAtTime(900, t + 0.18); }
        else if (kind === 'D_GRAV_FLIP') { tone('triangle', 520, t, 0.12, p * 0.2); }
        else { noise(t, 0.05, p, 'bandpass', 2600, 6, null, 0.001); tone('square', 880 + (v || 0) % 300, t, 0.05, p * 0.05); }
        break;
      }
      case 'flip': o = tone('sine', 300, t, 0.5, 0.06, null, 0.02); o.frequency.exponentialRampToValueAtTime(900, t + 0.4); break;
      case 'unflip': o = tone('sine', 700, t, 0.4, 0.04, null, 0.02); o.frequency.exponentialRampToValueAtTime(260, t + 0.35); break;
      case 'portal': o = tone('sine', 1200, t, 0.35, 0.05, null, 0.01); o.frequency.exponentialRampToValueAtTime(300, t + 0.15); o.frequency.exponentialRampToValueAtTime(1600, t + 0.33); noise(t, 0.3, 0.08, 'bandpass', 2000, 5, null, 0.02); break;
      case 'slow': noise(t, 0.3, 0.12, 'lowpass', 500, 1, null, 0.02); tone('sine', 220, t, 0.3, 0.03); break;
      case 'star': [1319, 1760, 2093].forEach(function (f, i) { tone('sine', f, t + i * 0.05, 0.35, 0.045); }); break;
      case 'stars3': [1047, 1319, 1568, 2093, 2637].forEach(function (f, i) { tone('sine', f, t + i * 0.07, 0.6, 0.05); }); break;
      case 'goal': [523, 659, 784, 1047].forEach(function (f, i) { tone('triangle', f, t + i * 0.09, 0.6, 0.06); }); noise(t, 0.4, 0.06, 'highpass', 4000, 1, null, 0.05); break;
      case 'reject': tone('square', 196, t, 0.12, 0.04); tone('square', 147, t + 0.08, 0.15, 0.04); break;
      case 'fail': [392, 311, 262].forEach(function (f, i) { tone('triangle', f, t + i * 0.12, 0.35, 0.04); }); break;
      case 'ach': [784, 988, 1175, 1568].forEach(function (f, i) { tone('sine', f, t + i * 0.07, 0.5, 0.05); }); break;
      case 'deny': tone('triangle', 220, t, 0.12, 0.04); break;
      case 'nexiHappy': [880, 1175].forEach(function (f, i) { tone('sine', f, t + i * 0.07, 0.16, 0.03); }); break;
      case 'nexiSad': o = tone('sine', 660, t, 0.3, 0.03); o.frequency.exponentialRampToValueAtTime(440, t + 0.28); break;
      case 'nexiWow': o = tone('sine', 520, t, 0.25, 0.035); o.frequency.exponentialRampToValueAtTime(1300, t + 0.2); break;
    }
  }

  /* music (9 pieces, spec A5.3): soft bell lines over a drone, quiet under the play */
  var SONGS = {
    title: { drone: [110, 165], notes: [659, 0, 784, 880, 784, 0, 659, 587, 523, 0, 587, 659, 0, 784, 0, 0], step: 0.5 },
    zone1: { drone: [131, 196], notes: [523, 0, 659, 0, 784, 659, 0, 587, 523, 0, 0, 659, 587, 0, 523, 0], step: 0.55 },
    zone2: { drone: [147, 220], notes: [587, 0, 880, 0, 740, 0, 659, 587, 0, 554, 587, 0, 659, 0, 740, 0], step: 0.6 },
    zone3: { drone: [117, 175], notes: [466, 698, 0, 622, 587, 0, 523, 466, 0, 698, 0, 784, 698, 0, 622, 0], step: 0.5 },
    zone4: { drone: [98, 147], notes: [392, 0, 494, 587, 0, 494, 440, 0, 392, 440, 0, 494, 587, 659, 0, 0], step: 0.42 },
    editor: { drone: [131, 196], notes: [784, 0, 659, 0, 523, 0, 587, 0, 659, 0, 0, 0, 523, 0, 0, 0], step: 0.7 },
    result: { drone: [131, 196], notes: [523, 659, 784, 1047, 0, 988, 784, 0, 880, 0, 1047, 0, 0, 0, 0, 0], step: 0.32 },
    sandbox: { drone: [110, 165], notes: [440, 0, 554, 0, 659, 0, 554, 0, 494, 0, 587, 0, 554, 0, 440, 0], step: 0.55 },
    challenge: { drone: [123, 185], notes: [494, 587, 0, 740, 0, 659, 587, 0, 494, 0, 554, 587, 0, 659, 0, 0], step: 0.45 }
  };
  function music(name) {
    if (!ensure()) return;
    if (song && song.name === name) return;
    stopMusic();
    var S = SONGS[name] || SONGS.title, t0 = ctx.currentTime + 0.1, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1500; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.045, t0 + 3);
    lp.connect(g); g.connect(musicBus);
    var drones = S.drone.map(function (f, k) { var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.detune.value = (k - 0.5) * 5; var dg = ctx.createGain(); dg.gain.value = 0.22; o.connect(dg); dg.connect(lp); o.start(); return o; });
    var me = { name: name, g: g, drones: drones, timer: null, i: 0, next: t0 };
    function tick() {
      if (song !== me) return;
      while (me.next < ctx.currentTime + 0.6) {
        var f = S.notes[me.i % S.notes.length];
        if (f) { tone('sine', f, me.next, S.step * 2.2, 0.32, lp, 0.005); tone('sine', f * 2, me.next, S.step, 0.05, lp, 0.005); }
        if (me.i % 4 === 0) noise(me.next, 0.03, 0.03, 'highpass', 6000, 1, lp, 0.001); // a faint lab hum tick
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

  root.ORB_AUDIO = {
    unlock: ensure, sfx: sfx, music: music, stopMusic: stopMusic,
    set: function (o) { for (var k in o) opts[k] = o[k]; apply(); },
    suspend: function () { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume: function () { if (ctx && ctx.state === 'suspended') ctx.resume(); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

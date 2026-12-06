/* QUANTUM PET RESCUE — sound, synthesised with WebAudio (no files, no rights issues).
 * Music: a light electro-pop loop per mode (title / puzzle / battle / boss). Effects: link ticks that climb with the chain,
 * pops, combo chimes that rise, shots, hits, skills, and short chirps for each pet's voice cue (always shown as text too). */
(function (root) {
  'use strict';
  var ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null, opts = { volume: 0.8, sfx: true, music: true };
  var song = { mode: null, timer: null, step: 0, next: 0 };
  var lastShot = 0, unlocked = false;

  /* iPhone / iPad: Web Audio follows the ring/silent switch, so a phone on silent plays nothing.
   * Asking for a "playback" audio session (Safari 17+) — or, on older iOS, looping a silent <audio> element
   * started from a tap — moves the page into the media category, like a game or video, and the sound plays. */
  var IOS = /iP(hone|ad|od)/.test(root.navigator.userAgent || '') || (/Macintosh/.test(root.navigator.userAgent || '') && root.navigator.maxTouchPoints > 1);
  var keeper = null;
  function silentWav() {
    var n = 4410, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
    function str(o, x) { for (var i = 0; i < x.length; i++) v.setUint8(o + i, x.charCodeAt(i)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
    return root.URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
  function mediaSession() {
    try { if (root.navigator.audioSession && root.navigator.audioSession.type !== 'playback') root.navigator.audioSession.type = 'playback'; } catch (e) { }
    if (!IOS || root.navigator.audioSession || !root.document || !root.Blob) return;
    try {
      if (!keeper) { keeper = root.document.createElement('audio'); keeper.setAttribute('x-webkit-airplay', 'deny'); keeper.setAttribute('playsinline', ''); keeper.loop = true; keeper.preload = 'auto'; keeper.src = silentWav(); }
      if (keeper.paused && (opts.sfx || opts.music) && opts.volume > 0) { var pr = keeper.play(); if (pr && pr.catch) pr.catch(function () { }); }
    } catch (e) { }
  }
  function ensure() {
    if (ctx) { if (ctx.state !== 'running' && ctx.state !== 'closed') { var r = ctx.resume(); if (r && r.catch) r.catch(function () { }); } return ctx; }
    var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return null;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { ctx = new AC(); }
    master = ctx.createGain(); master.connect(ctx.destination);
    var comp = ctx.createDynamicsCompressor(); comp.connect(master);
    sfxBus = ctx.createGain(); sfxBus.connect(comp);
    musicBus = ctx.createGain(); musicBus.connect(comp);
    var len = ctx.sampleRate; noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    apply(); return ctx;
  }
  function apply() {
    if (!ctx) return; var t = ctx.currentTime;
    master.gain.setTargetAtTime(opts.volume * 0.9, t, 0.05);
    sfxBus.gain.setTargetAtTime(opts.sfx ? 0.9 : 0, t, 0.05);
    musicBus.gain.setTargetAtTime(opts.music ? 0.32 : 0, t, 0.2);
  }
  function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  function tone(type, f, t, dur, peak, out, a, f2) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(g, t, a || 0.005, peak, dur); o.connect(g); g.connect(out || sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t, dur, peak, type, f, out) {
    var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; fl.type = type || 'highpass'; fl.frequency.value = f || 6000; env(g, t, 0.002, peak, dur);
    s.connect(fl); fl.connect(g); g.connect(out || sfxBus); s.start(t); s.stop(t + dur + 0.05);
  }
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  var PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];

  var SFX = {
    tick: function (n) { var t = ctx.currentTime; tone('triangle', hz(72 + PENTA[Math.min(n, PENTA.length - 1)]), t, 0.09, 0.18); },
    pop: function (len, combo) {
      var t = ctx.currentTime, base = 72 + Math.min(combo, 12);
      for (var i = 0; i < Math.min(len, 6); i++) tone('sine', hz(base + PENTA[i]), t + i * 0.035, 0.12, 0.16);
      noise(t, 0.08, 0.12, 'bandpass', 3000);
    },
    combo: function (n) { var t = ctx.currentTime; [0, 4, 7, 12].forEach(function (k, i) { tone('square', hz(76 + Math.min(n, 14) + k), t + i * 0.05, 0.14, 0.07); }); },
    special: function () { var t = ctx.currentTime; tone('sine', hz(84), t, 0.3, 0.15, null, 0.01, hz(96)); tone('triangle', hz(91), t + 0.06, 0.3, 0.1); },
    core: function () { var t = ctx.currentTime; [0, 7, 12, 19, 24].forEach(function (k, i) { tone('sine', hz(79 + k), t + i * 0.07, 0.4, 0.13); }); },
    bad: function () { var t = ctx.currentTime; tone('square', 220, t, 0.12, 0.05, null, 0.005, 180); },
    shot: function () { var now = ctx.currentTime; if (now - lastShot < 0.09) return; lastShot = now; tone('square', 1200, now, 0.04, 0.02, null, 0.002, 700); },
    hit: function () { noise(ctx.currentTime, 0.04, 0.05, 'highpass', 5000); },
    kill: function (big) { var t = ctx.currentTime; noise(t, big ? 0.6 : 0.16, big ? 0.3 : 0.14, 'lowpass', big ? 900 : 2400); tone('sine', big ? 300 : 600, t, big ? 0.5 : 0.15, 0.12, null, 0.005, big ? 60 : 200); },
    hurt: function () { var t = ctx.currentTime; tone('sawtooth', 380, t, 0.25, 0.12, null, 0.005, 120); noise(t, 0.2, 0.15, 'lowpass', 1200); },
    block: function () { var t = ctx.currentTime; tone('triangle', 1500, t, 0.12, 0.1); tone('triangle', 2200, t + 0.03, 0.1, 0.06); },
    charge: function () { var t = ctx.currentTime; tone('sawtooth', 200, t, 0.35, 0.12, null, 0.02, 1400); noise(t + 0.1, 0.3, 0.1, 'bandpass', 2000); },
    spread: function () { var t = ctx.currentTime; for (var i = 0; i < 4; i++) tone('square', hz(84 + i * 3), t + i * 0.03, 0.08, 0.05); },
    shield: function () { var t = ctx.currentTime; tone('sine', hz(72), t, 0.5, 0.12, null, 0.05); tone('sine', hz(79), t, 0.5, 0.1, null, 0.05); tone('sine', hz(84), t, 0.5, 0.08, null, 0.05); },
    warn: function () { var t = ctx.currentTime; for (var i = 0; i < 3; i++) { tone('square', 440, t + i * 0.36, 0.16, 0.08); tone('square', 330, t + i * 0.36 + 0.18, 0.16, 0.08); } },
    phase: function () { var t = ctx.currentTime; tone('sawtooth', 110, t, 0.6, 0.12, null, 0.02, 55); },
    laser: function () { var t = ctx.currentTime; tone('sawtooth', 900, t, 0.9, 0.04, null, 0.3, 1800); },
    win: function () { var t = ctx.currentTime; [0, 4, 7, 12, 16].forEach(function (k, i) { tone('triangle', hz(72 + k), t + i * 0.09, 0.35, 0.14); }); },
    lose: function () { var t = ctx.currentTime; [7, 4, 0, -5].forEach(function (k, i) { tone('triangle', hz(67 + k), t + i * 0.16, 0.3, 0.12); }); },
    fanfare: function () { var t = ctx.currentTime; [[0, 0], [4, 0.12], [7, 0.24], [12, 0.36], [7, 0.5], [12, 0.62], [16, 0.74], [19, 0.9]].forEach(function (p) { tone('square', hz(72 + p[0]), t + p[1], 0.22, 0.07); tone('triangle', hz(60 + p[0]), t + p[1], 0.25, 0.1); }); },
    star: function (i) { var t = ctx.currentTime; tone('sine', hz(84 + i * 4), t, 0.4, 0.15); tone('sine', hz(91 + i * 4), t + 0.05, 0.3, 0.08); },
    flip: function () { var t = ctx.currentTime; noise(t, 0.12, 0.12, 'bandpass', 1800); tone('triangle', hz(88), t + 0.08, 0.2, 0.1); },
    click: function () { tone('triangle', hz(84), ctx.currentTime, 0.05, 0.06); }
  };
  /* a pet "voice": three quick chirps shaped by the pet's pitch — the words are always on screen */
  var VOICE = { nyang: [79, 84, 88], meong: [76, 79, 83], tabi: [67, 72, 70], coco: [81, 86, 81] };
  function voice(id) {
    if (!ctx || !opts.sfx) return; var v = VOICE[id] || VOICE.nyang, t = ctx.currentTime;
    v.forEach(function (n, i) {
      var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(hz(n), t + i * 0.07); o.frequency.exponentialRampToValueAtTime(hz(n + 3), t + i * 0.07 + 0.06);
      f.type = 'bandpass'; f.frequency.value = 1400 + i * 300; f.Q.value = 3;
      env(g, t + i * 0.07, 0.005, 0.1, 0.08); o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.12);
    });
  }

  /* ---------- music: 16-step loops ---------- */
  var SONGS = {
    title: { bpm: 108, root: 60, chords: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], arp: [0, 1, 2, 1], drums: 'soft' },
    puzzle: { bpm: 118, root: 62, chords: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [-5, -1, 2]], arp: [0, 2, 1, 2], drums: 'light' },
    battle: { bpm: 140, root: 57, chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]], arp: [0, 1, 2, 3], drums: 'drive' },
    boss: { bpm: 150, root: 55, chords: [[0, 3, 7], [1, 4, 8], [0, 3, 7], [-2, 1, 5]], arp: [0, 2, 1, 3], drums: 'drive' },
    result: { bpm: 112, root: 64, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], arp: [0, 1, 2, 1], drums: 'soft' }
  };
  function schedule() {
    var S = SONGS[song.mode]; if (!S || !ctx) return;
    var spb = 60 / S.bpm / 4;
    while (song.next < ctx.currentTime + 0.25) {
      var st = song.step, t = song.next, bar = Math.floor(st / 16) % 4, s16 = st % 16, ch = S.chords[bar];
      if (s16 % 4 === 0) tone('triangle', hz(S.root - 24 + ch[0]), t, spb * 3.2, 0.22, musicBus);
      if (s16 % 2 === 0) { var k = S.arp[(s16 / 2) % S.arp.length], note = k < 3 ? ch[k] : ch[0] + 12; tone('square', hz(S.root + 12 + note), t, spb * 1.4, 0.035, musicBus); }
      if (s16 === 0 || s16 === 8) [0, 1, 2].forEach(function (i) { tone('sine', hz(S.root + ch[i]), t, spb * 7.5, 0.04, musicBus, 0.04); });
      if (S.drums !== 'soft' || s16 % 8 === 0) {
        if (s16 % 4 === 0) { tone('sine', 120, t, 0.18, S.drums === 'drive' ? 0.5 : 0.32, musicBus, 0.002, 45); }
        if (S.drums !== 'soft' && s16 % 8 === 4) noise(t, 0.12, 0.12, 'bandpass', 1800, musicBus);
        if (S.drums === 'drive' || s16 % 2 === 0) noise(t, 0.03, s16 % 2 ? 0.03 : 0.05, 'highpass', 8000, musicBus);
      }
      song.step++; song.next += spb;
    }
  }
  function music(mode) {
    if (song.mode === mode) return;
    song.mode = mode;
    if (song.timer) { clearInterval(song.timer); song.timer = null; }
    if (!mode || !ensure()) return;
    song.step = 0; song.next = ctx.currentTime + 0.08;
    song.timer = setInterval(schedule, 90); schedule();
  }

  root.QP_AUDIO = {
    unlock: function () {
      mediaSession(); if (!ensure()) return;
      if (!unlocked) { unlocked = true; try { var b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, 22050); b.connect(ctx.destination); b.start(0); } catch (e) { } }
      if (song.mode && !song.timer) { var m = song.mode; song.mode = null; music(m); }
    },
    state: function () { return ctx ? ctx.state : 'none'; },
    play: function (name, a, b) { if (!ctx || !opts.sfx) return; if (ctx.state !== 'running') ensure(); try { SFX[name] && SFX[name](a, b); } catch (e) { } },
    voice: function (id) { if (ctx) { ensure(); voice(id); } },
    music: function (mode) { if (!ctx) { song.mode = mode; return; } music(mode); },
    set: function (o) { for (var k in o) opts[k] = o[k]; apply(); if (keeper && !keeper.paused && !((opts.sfx || opts.music) && opts.volume > 0)) keeper.pause(); },
    suspend: function () { if (ctx && ctx.state === 'running') ctx.suspend(); if (keeper && !keeper.paused) keeper.pause(); },
    resume: function () { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') { var r = ctx.resume(); if (r && r.catch) r.catch(function () { }); } }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* LUCKY STACK — sound, synthesised with WebAudio (no files, no rights issues).
 * Music: a mellow lo-fi loop per mode (title / play / boss / shop). Effects: block thunks, line chimes that climb with
 * the combo, charm ticks that rise as the score adds up, coins, shop, round clear, level up.
 * iOS: plays even with the ring/silent switch on (see mediaSession below). */
(function (root) {
  'use strict';
  var ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null, opts = { volume: 0.8, sfx: true, music: true };
  var song = { mode: null, timer: null, step: 0, next: 0 };
  var unlocked = false;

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
    pick: function () { var t = ctx.currentTime; tone('triangle', hz(79), t, 0.05, 0.08); },
    place: function (n) { var t = ctx.currentTime, f = 180 - Math.min(n || 1, 9) * 8; tone('sine', f, t, 0.12, 0.35, null, 0.002, f * 0.6); noise(t, 0.05, 0.08, 'lowpass', 1400); tone('triangle', hz(84), t + 0.01, 0.06, 0.05); },
    deny: function () { var t = ctx.currentTime; tone('square', 200, t, 0.09, 0.05, null, 0.003, 150); },
    clear: function (lines, combo) {
      var t = ctx.currentTime, base = 72 + Math.min(combo || 0, 10) * 2;
      for (var i = 0; i < 3 + Math.min(lines, 4); i++) tone('triangle', hz(base + PENTA[i]), t + i * 0.045, 0.22, 0.14);
      noise(t, 0.25, 0.1, 'highpass', 5000);
      if (lines >= 2) { tone('sine', hz(base - 12), t, 0.5, 0.2, null, 0.01); noise(t, 0.35, 0.16, 'bandpass', 900); }
    },
    flush: function () { var t = ctx.currentTime; for (var i = 0; i < 8; i++) tone('sine', hz(91 + PENTA[i]), t + i * 0.03, 0.3, 0.06); },
    perfect: function () { var t = ctx.currentTime; [[0, 0], [4, 0.1], [7, 0.2], [12, 0.3], [16, 0.42], [19, 0.54], [24, 0.7]].forEach(function (p) { tone('square', hz(72 + p[0]), t + p[1], 0.25, 0.06); tone('triangle', hz(60 + p[0]), t + p[1], 0.3, 0.1); }); },
    tick: function (i) { var t = ctx.currentTime; tone('square', hz(76 + PENTA[Math.min(i || 0, PENTA.length - 1)]), t, 0.06, 0.05); tone('sine', hz(88 + PENTA[Math.min(i || 0, PENTA.length - 1)]), t, 0.08, 0.06); },
    times: function () { var t = ctx.currentTime; tone('sawtooth', hz(67), t, 0.18, 0.08, null, 0.005, hz(79)); noise(t, 0.12, 0.08, 'bandpass', 2500); },
    total: function (big) { var t = ctx.currentTime; tone('triangle', hz(big ? 84 : 79), t, 0.3, 0.14); tone('triangle', hz(big ? 91 : 86), t + 0.06, 0.35, 0.1); if (big) noise(t, 0.4, 0.1, 'highpass', 7000); },
    coin: function () { var t = ctx.currentTime; tone('square', hz(95), t, 0.06, 0.05); tone('square', hz(100), t + 0.06, 0.12, 0.05); },
    buy: function () { var t = ctx.currentTime; [0, 7, 12].forEach(function (k, i) { tone('triangle', hz(79 + k), t + i * 0.05, 0.15, 0.1); }); },
    sell: function () { var t = ctx.currentTime; [12, 7, 0].forEach(function (k, i) { tone('triangle', hz(79 + k), t + i * 0.05, 0.12, 0.08); }); },
    roll: function () { var t = ctx.currentTime; for (var i = 0; i < 6; i++) tone('square', hz(72 + (i * 5) % 12), t + i * 0.035, 0.04, 0.035); },
    turn: function () { var t = ctx.currentTime; noise(t, 0.06, 0.08, 'bandpass', 3000); tone('triangle', hz(86), t + 0.02, 0.05, 0.06); },
    bomb: function () { var t = ctx.currentTime; noise(t, 0.7, 0.35, 'lowpass', 700); tone('sine', 140, t, 0.6, 0.3, null, 0.005, 40); },
    spell: function () { var t = ctx.currentTime; tone('sine', hz(79), t, 0.4, 0.1, null, 0.02, hz(91)); tone('triangle', hz(86), t + 0.08, 0.3, 0.08); },
    feather: function () { var t = ctx.currentTime; [0, 5, 9, 12, 17].forEach(function (k, i) { tone('sine', hz(76 + k), t + i * 0.08, 0.5, 0.1); }); },
    stuck: function () { var t = ctx.currentTime; tone('triangle', hz(64), t, 0.3, 0.12); tone('triangle', hz(60), t + 0.18, 0.4, 0.12); },
    win: function () { var t = ctx.currentTime; [0, 4, 7, 12, 16].forEach(function (k, i) { tone('triangle', hz(72 + k), t + i * 0.09, 0.35, 0.14); }); },
    lose: function () { var t = ctx.currentTime; [7, 4, 0, -5].forEach(function (k, i) { tone('triangle', hz(67 + k), t + i * 0.16, 0.3, 0.12); }); },
    fanfare: function () { var t = ctx.currentTime; [[0, 0], [4, 0.12], [7, 0.24], [12, 0.36], [7, 0.5], [12, 0.62], [16, 0.74], [19, 0.9]].forEach(function (p) { tone('square', hz(72 + p[0]), t + p[1], 0.22, 0.07); tone('triangle', hz(60 + p[0]), t + p[1], 0.25, 0.1); }); },
    level: function () { var t = ctx.currentTime; [0, 7, 12, 16, 19, 24].forEach(function (k, i) { tone('sine', hz(72 + k), t + i * 0.07, 0.4, 0.12); }); },
    click: function () { tone('triangle', hz(84), ctx.currentTime, 0.05, 0.06); }
  };

  /* ---------- music: 16-step loops ---------- */
  var SONGS = {
    title: { bpm: 92, root: 60, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], arp: [0, 2, 1, 3], drums: 'soft' },
    play: { bpm: 96, root: 62, chords: [[0, 4, 7, 11], [5, 9, 12, 16], [-3, 0, 4, 7], [-5, -1, 2, 5]], arp: [0, 1, 2, 3], drums: 'light' },
    boss: { bpm: 104, root: 57, chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9], [-5, -2, 2, 5]], arp: [0, 2, 1, 3], drums: 'drive' },
    shop: { bpm: 100, root: 65, chords: [[0, 4, 7, 11], [2, 5, 9, 12], [-1, 2, 5, 9], [0, 4, 7, 11]], arp: [0, 1, 2, 1], drums: 'soft' }
  };
  function schedule() {
    var S = SONGS[song.mode]; if (!S || !ctx) return;
    var spb = 60 / S.bpm / 4;
    while (song.next < ctx.currentTime + 0.25) {
      var st = song.step, t = song.next, bar = Math.floor(st / 16) % 4, s16 = st % 16, ch = S.chords[bar];
      if (s16 === 0 || s16 === 10) tone('triangle', hz(S.root - 24 + ch[0]), t, spb * 5, 0.2, musicBus);
      if (s16 % 2 === 0) { var note = ch[S.arp[(s16 / 2) % S.arp.length]]; tone('sine', hz(S.root + 12 + note), t, spb * 1.8, 0.05, musicBus); }
      if (s16 === 0 || s16 === 8) [0, 1, 2, 3].forEach(function (i) { tone('triangle', hz(S.root + ch[i]), t, spb * 7.5, 0.03, musicBus, 0.06); });
      if (S.drums !== 'soft' || s16 % 8 === 0) {
        if (s16 === 0 || s16 === 6 || s16 === 10) tone('sine', 110, t, 0.2, S.drums === 'drive' ? 0.42 : 0.3, musicBus, 0.002, 45);
        if (S.drums !== 'soft' && (s16 === 4 || s16 === 12)) noise(t, 0.14, 0.09, 'bandpass', 1600, musicBus);
        if (S.drums !== 'soft' && s16 % 2 === 0) noise(t, 0.03, s16 % 4 ? 0.025 : 0.04, 'highpass', 8000, musicBus);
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

  root.LS_AUDIO = {
    unlock: function () {
      mediaSession(); if (!ensure()) return;
      if (!unlocked) { unlocked = true; try { var b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, 22050); b.connect(ctx.destination); b.start(0); } catch (e) { } }
      if (song.mode && !song.timer) { var m = song.mode; song.mode = null; music(m); }
    },
    state: function () { return ctx ? ctx.state : 'none'; },
    play: function (name, a, b) { if (!ctx || !opts.sfx) return; if (ctx.state !== 'running') ensure(); try { SFX[name] && SFX[name](a, b); } catch (e) { } },
    music: function (mode) { if (!ctx) { song.mode = mode; return; } music(mode); },
    set: function (o) { for (var k in o) opts[k] = o[k]; apply(); if (keeper && !keeper.paused && !((opts.sfx || opts.music) && opts.volume > 0)) keeper.pause(); },
    suspend: function () { if (ctx && ctx.state === 'running') ctx.suspend(); if (keeper && !keeper.paused) keeper.pause(); },
    resume: function () { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') { var r = ctx.resume(); if (r && r.catch) r.catch(function () { }); } }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

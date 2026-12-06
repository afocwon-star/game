#!/bin/sh
# Balance report (spec B3.9): the bot plays N whole runs and every encounter, and prints win rates.
#   sh chrono/tests/balance.sh [runs] [difficulty]
cd "$(dirname "$0")/.." || exit 1
osascript -l JavaScript - "$(pwd)" "${1:-60}" "${2:-standard}" <<'JXA'
ObjC.import('Foundation');
function run(argv) {
  var root = argv[0], N = +argv[1], diff = argv[2];
  function read(p) { return $.NSString.stringWithContentsOfFileEncodingError(root + '/' + p, $.NSUTF8StringEncoding, null).js; }
  var g = this;
  ['src/cards.js', 'src/content.js', 'src/data.js', 'src/battle.js', 'src/run.js', 'tests/bot.js'].forEach(function (f) { (0, eval)(read(f)); });
  var R = g.CB_RUN, BOT = g.CB_BOT, out = [];
  var reach = { 1: 0, 2: 0, 3: 0, clear: 0 }, enc = {}, kinds = {}, t0 = Date.now(), deaths = {};
  for (var i = 0; i < N; i++) {
    var r = BOT.playRun({ seed: 1000 + i * 7919, difficulty: diff });
    reach[1]++; if (r.run.act >= 2 || (r.run.over && r.run.over.win)) reach[2]++; if (r.run.act >= 3 || (r.run.over && r.run.over.win)) reach[3]++;
    if (r.run.over && r.run.over.win) reach.clear++;
    else if (r.run.over) { var k = r.run.over.act + ':' + (r.run.over.enemies || []).join('+'); deaths[k] = (deaths[k] || 0) + 1; }
    r.log.forEach(function (l) {
      if (l.retry) return;
      var key = l.act + ' ' + l.kind + ' ' + l.enc;
      enc[key] = enc[key] || { n: 0, w: 0, loss: 0, turns: 0 }; enc[key].n++; if (l.win) enc[key].w++; enc[key].loss += l.hpLoss; enc[key].turns += l.turns;
      var kk = l.act + ' ' + l.kind; kinds[kk] = kinds[kk] || { n: 0, w: 0, loss: 0, turns: 0 }; kinds[kk].n++; if (l.win) kinds[kk].w++; kinds[kk].loss += l.hpLoss; kinds[kk].turns += l.turns;
    });
  }
  function pct(a, b) { return b ? Math.round(a * 100 / b) + '%' : '-'; }
  out.push('runs ' + N + ' (' + diff + ')  reach act2 ' + pct(reach[2], N) + '  act3 ' + pct(reach[3], N) + '  clear ' + pct(reach.clear, N) + '  ' + ((Date.now() - t0) / 1000).toFixed(1) + 's');
  out.push('-- by kind');
  Object.keys(kinds).sort().forEach(function (k) { var x = kinds[k]; out.push(k + '  win ' + pct(x.w, x.n) + '  n ' + x.n + '  avg hp loss ' + (x.loss / x.n).toFixed(1) + '  turns ' + (x.turns / x.n).toFixed(1)); });
  out.push('-- by encounter');
  Object.keys(enc).sort().forEach(function (k) { var x = enc[k]; out.push(k + '  win ' + pct(x.w, x.n) + '  n ' + x.n + '  loss ' + (x.loss / x.n).toFixed(1) + '  turns ' + (x.turns / x.n).toFixed(1)); });
  out.push('-- deaths'); Object.keys(deaths).sort(function (a, b) { return deaths[b] - deaths[a]; }).forEach(function (k) { out.push(k + '  ' + deaths[k]); });
  return out.join('\n');
}
JXA

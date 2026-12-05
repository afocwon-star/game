/* NEVERENDING QROOM — record card (1080×1350 PNG) drawn on canvas. No personal data unless the
 * player typed a nickname; marked LOCAL · UNVERIFIED because device records are editable. */
(function (root) {
  'use strict';
  var MARK = {
    loop: 'M60 50C41 12 8 17 8 50S41 88 60 50S112 12 112 50S79 88 60 50',
    door: 'M60 31L69 29V70L60 67Z',
    tail: 'M91 68L105 83'
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawMark(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    var g = ctx.createLinearGradient(0, 0, 120, 100); g.addColorStop(0, '#8AF4D9'); g.addColorStop(1, '#BCA7FF');
    ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = g; ctx.stroke(new Path2D(MARK.loop));
    roundRect(ctx, 49, 25, 23, 49, 3); ctx.fillStyle = '#111827'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#FFD18E'; ctx.stroke();
    ctx.globalAlpha = 0.6; ctx.fillStyle = '#BCA7FF'; ctx.fill(new Path2D(MARK.door)); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(64, 51, 2.4, 0, Math.PI * 2); ctx.fillStyle = '#FFD18E'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = '#8AF4D9'; ctx.stroke(new Path2D(MARK.tail));
    ctx.restore();
  }

  function font(weight, size) {
    return weight + ' ' + size + 'px "Space Grotesk", -apple-system, "Apple SD Gothic Neo", "Hiragino Sans", "PingFang SC", "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
  }

  /** d: { img, lab, tier, tierColor, score, parts, route, routeDesc, actions, min, prediction, code, nickname, labels{...} } */
  function draw(d) {
    return new Promise(function (resolve) {
      var c = root.document.createElement('canvas');
      c.width = 1080; c.height = 1350;
      var ctx = c.getContext('2d');
      var bg = ctx.createLinearGradient(0, 0, 1080, 1350);
      bg.addColorStop(0, '#1B1F45'); bg.addColorStop(0.55, '#0E1730'); bg.addColorStop(1, '#090E1B');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1350);
      // starfield
      var seed = 7;
      for (var i = 0; i < 120; i++) {
        seed = (seed * 16807) % 2147483647; var x = seed % 1080; seed = (seed * 16807) % 2147483647; var y = seed % 1350;
        ctx.globalAlpha = 0.15 + (i % 5) * 0.08; ctx.fillStyle = i % 3 ? '#8AF4D9' : '#BCA7FF';
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
      // glow
      var glow = ctx.createRadialGradient(540, 420, 40, 540, 420, 420);
      glow.addColorStop(0, 'rgba(138,244,217,.35)'); glow.addColorStop(1, 'rgba(138,244,217,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, 1080, 900);

      drawMark(ctx, 72, 64, 1.1);
      ctx.fillStyle = '#F2F6FF'; ctx.font = font(800, 40); ctx.textAlign = 'left'; ctx.fillText('NEVERENDING QROOM', 222, 112);
      ctx.fillStyle = '#BCA7FF'; ctx.font = font(600, 24); ctx.fillText('ASCENSION · ' + d.lab, 222, 150);

      function finish() {
        ctx.textAlign = 'center';
        ctx.fillStyle = d.tierColor || '#FFD18E'; ctx.font = font(800, 56); ctx.fillText(d.tier, 540, 718, 960);
        ctx.textAlign = 'left';
        ctx.font = font(800, 168); var w1 = ctx.measureText(String(d.score)).width;
        ctx.font = font(700, 54); var w2 = ctx.measureText('/100').width;
        var sx = 540 - (w1 + 14 + w2) / 2;
        ctx.fillStyle = '#FFFFFF'; ctx.font = font(800, 168); ctx.fillText(String(d.score), sx, 900);
        ctx.fillStyle = '#8D9CB8'; ctx.font = font(700, 54); ctx.fillText('/100', sx + w1 + 14, 900);
        ctx.textAlign = 'center';
        // metric pills
        var pills = [[d.labels.route, d.route], [d.labels.actions, d.actions + ' (' + d.labels.min + ')'], [d.labels.prediction, d.prediction]];
        pills.forEach(function (p, k) {
          var x = 72 + k * 318, y = 960;
          roundRect(ctx, x, y, 298, 150, 28); ctx.fillStyle = 'rgba(18,27,45,.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(138,244,217,.35)'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#8D9CB8'; ctx.font = font(600, 26); ctx.fillText(p[0], x + 149, y + 52, 270);
          ctx.fillStyle = '#8AF4D9'; ctx.font = font(800, 38); ctx.fillText(p[1], x + 149, y + 108, 270);
        });
        ctx.fillStyle = '#C9D4E8'; ctx.font = font(600, 30); ctx.fillText(d.labels.noTime, 540, 1176, 960);
        roundRect(ctx, 290, 1206, 500, 70, 35); ctx.fillStyle = '#FFD18E'; ctx.fill();
        ctx.fillStyle = '#10141F'; ctx.font = font(800, 34); ctx.fillText(d.code, 540, 1253);
        ctx.fillStyle = '#6B7F9E'; ctx.font = font(600, 20);
        ctx.fillText('LOCAL · UNVERIFIED' + (d.nickname ? ' · ' + d.nickname : ''), 540, 1316, 960);
        c.toBlob(function (blob) { resolve({ blob: blob, url: c.toDataURL('image/png') }); }, 'image/png');
      }

      var img = new root.Image();
      img.onload = function () {
        ctx.save(); ctx.beginPath(); ctx.arc(540, 420, 210, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(img, 330, 210, 420, 420); ctx.restore();
        ctx.beginPath(); ctx.arc(540, 420, 216, 0, Math.PI * 2); ctx.lineWidth = 8;
        var rg = ctx.createLinearGradient(330, 210, 750, 630); rg.addColorStop(0, '#8AF4D9'); rg.addColorStop(1, '#BCA7FF');
        ctx.strokeStyle = rg; ctx.stroke();
        finish();
      };
      img.onerror = finish;
      img.src = d.img;
    });
  }

  root.QCard = { draw: draw, drawMark: drawMark };
})(typeof globalThis !== 'undefined' ? globalThis : this);

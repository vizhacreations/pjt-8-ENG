/* Vintage Garden (engagement) – tap, the carved garden doors open onto the rose terrace, the
   couple dance, and the film (10 s) stops on its last frame, the two of them under the rose arch.
   From 0:07 the names (each with their family) are written into the sky above them while the
   film plays on, as in Ring Box. Then the page scrolls on: the invitation under the Mughal arch,
   and the date under a gold locket cover, scratched away by the guest (Ring Box's).
   Everything the couple changes is in content.js. No inline scripts: the site's security
   policy blocks them. */
(function () {
  'use strict';

  var C = window.INVITE || {};
  var DV = window.DV || { mid: false, reduce: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) };
  var root = document.documentElement;
  var overlay = document.getElementById('weiOverlay');
  var opened = false, written = false;

  // the page starts at the opening card, and stays locked until it opens
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  root.classList.add('is-locked');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = String(text);
    return n;
  }

  /* ---------- the names and families, from content.js ----------
     each name with "Daughter of" / "Son of" and the parents under it, "&" between the two;
     k is the class the lines get (fd: in the film's sky, ic: under the arch after it) */
  function couple(box, k) {
    var order = Array.isArray(C.order) && C.order.length === 2 ? C.order : ['bride', 'groom'];
    var names = C.couple || {}, fam = C.families || {}, shown = [];
    order.forEach(function (key) {
      var name = String(names[key] || '').trim();
      if (!name) return;
      if (shown.length) box.appendChild(el('p', k + ' ' + k + '--amp', '&'));
      shown.push(name);
      box.appendChild(el('p', k + ' ' + k + '--name', name));
      var f = fam[key] || {};
      if (!f.parents) return;
      if (f.relation) box.appendChild(el('p', k + ' ' + k + '--rel', f.relation));
      // the parents in two parts, broken after the "&" (in the film always; under the arch only
      // when they don't fit on one line)
      var p = el('p', k + ' ' + k + '--parents'), parts = String(f.parents).split(/\s+&\s+/);
      parts.forEach(function (part, i) {
        if (i) p.appendChild(document.createTextNode(' '));
        p.appendChild(el('span', null, part + (i < parts.length - 1 ? ' &' : '')));
      });
      box.appendChild(p);
    });
    // each line appears a moment after the one above it
    var lines = box.querySelectorAll('.' + k);
    for (var i = 0; i < lines.length; i++) lines[i].style.setProperty('--i', i);
    return shown;
  }
  function details() {
    var order = Array.isArray(C.order) && C.order.length === 2 ? C.order : ['bride', 'groom'];
    var names = C.couple || {};
    var shown = order.map(function (k) { return String(names[k] || '').trim(); }).filter(Boolean);
    var box = document.getElementById('details');
    if (box) couple(box, 'fd');
    if (shown.length) document.title = shown.join(' & ') + ' · Engagement';
  }

  /* ---------- the invitation under the Mughal arch, after the film ---------- */
  function card() {
    var box = document.getElementById('card'), inv = C.invite || {};
    if (inv.heading) box.appendChild(el('h2', 'ic ic--heading', inv.heading));
    if (inv.intro) box.appendChild(el('p', 'ic ic--intro', inv.intro));
    box.appendChild(el('div', 'ic ic--rule'));
    couple(box, 'ic');
    var lines = box.querySelectorAll('.ic');
    for (var i = 0; i < lines.length; i++) lines[i].style.setProperty('--i', i);
    fits(box);
  }
  // the words always stay inside their arch: if a couple's words are long, they are drawn a little
  // smaller (down to 78%) rather than running over the roses, the balustrade or the couple
  function fit(box) {
    box.style.setProperty('--k', 1);
    var room = box.clientHeight, need = box.scrollHeight;
    if (room && need > room) box.style.setProperty('--k', Math.max(.78, room / need * .98).toFixed(3));
  }
  function fits(box) {
    function again() { fit(box); }
    again();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    window.addEventListener('resize', again);
  }

  /* ---------- when and where, in the empty arch above the couple's portrait ----------
     the day (from `date`: "Sunday, 14 February 2027"), the time, a gold line, the place, its address */
  function venue() {
    var box = document.getElementById('venue-words'), V = C.venue || {}, D = C.date || {};
    var day = [D.day, D.month, D.year].filter(Boolean).join(' ');
    var when = [D.weekday, day].filter(Boolean).join(', ');
    if (V.heading) box.appendChild(el('p', 'vd vd--heading', V.heading));
    if (when) box.appendChild(el('p', 'vd vd--when', when));
    if (D.time) box.appendChild(el('p', 'vd vd--time', D.time));
    if (V.name || V.address) box.appendChild(el('span', 'vd vd--rule'));
    if (V.name) box.appendChild(el('p', 'vd vd--place', V.name));
    if (V.address) box.appendChild(el('p', 'vd vd--address', V.address));
    // Get directions (Google Maps), as in Ring Box
    var q = V.mapsQuery || [V.name, V.address].filter(Boolean).join(', ');
    if (V.mapsUrl || q) {
      var go = el('a', 'vd vd--go');
      go.href = V.mapsUrl || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q));
      go.target = '_blank'; go.rel = 'noopener';
      go.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5c-3.9 0-7 3-7 6.9 0 5 7 12.1 7 12.1s7-7.1 7-12.1c0-3.9-3.1-6.9-7-6.9Zm0 9.4a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z"/></svg><span>Get directions</span>';
      box.appendChild(go);
    }
    var lines = box.querySelectorAll('.vd');
    for (var i = 0; i < lines.length; i++) lines[i].style.setProperty('--i', i);
    fits(box);
  }
  // a part of the page shows itself as it scrolls into view (and stays)
  function reveal(sec, margin) {
    if (!sec) return;
    if (!('IntersectionObserver' in window)) { sec.classList.add('is-shown'); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { sec.classList.add('is-shown'); io.disconnect(); }
      });
    }, { rootMargin: margin || '0px 0px -8% 0px' });
    io.observe(sec);
  }

  /* ---------- Save the Date: glitter heart scratch card + glitter splash + Add to Calendar ---------- */
  function petals() {
    var box = document.getElementById('medal-petals');
    if (!box || DV.reduce || box.childNodes.length) return;
    var n = DV.mid ? 14 : 26;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i');
      var a = (i / n) * 2 * Math.PI + (Math.random() - .5) * .45;
      var d = 38 + Math.random() * 22;
      if (i % 3 === 0) p.className = 'is-glitter';
      else if (i % 5 === 4) p.className = 'is-gold';
      else if (i % 4 === 1) p.className = 'is-cream';
      else if (i % 3 === 2) p.className = 'is-small';
      p.style.setProperty('--x', (Math.cos(a) * d).toFixed(1) + 'cqw');
      p.style.setProperty('--y', (Math.sin(a) * d * .92).toFixed(1) + 'cqw');
      p.style.setProperty('--r', Math.round((Math.random() - .5) * 540) + 'deg');
      p.style.setProperty('--d', (Math.random() * .28).toFixed(2) + 's');
      box.appendChild(p);
    }
  }

  var unlockCountdown = function () {};

  function scratch() {
    var sec = document.getElementById('date'), cv = document.getElementById('medal-foil');
    var splashCv = document.getElementById('medal-splash');
    var S = C.saveDate || C.scratch || {}, D = C.date || {};
    var title = S.title && S.title !== 'Reveal the day' ? S.title : 'The Engagement Day';
    var hintText = S.hint || 'Scratch the heart to reveal';
    [['medal-eyebrow', S.eyebrow || 'Save the date'], ['medal-title', title], ['medal-hint', hintText]].forEach(function (p) {
      var n = document.getElementById(p[0]);
      if (!n) return;
      if (p[1]) n.textContent = String(p[1]); else n.hidden = true;
    });

    var box = document.getElementById('medal-date'), said = [];
    if (box) {
      [['weekday', D.weekday], ['day', D.day], ['month', [D.month, D.year].filter(Boolean).join(' ')], ['time', D.time]]
        .forEach(function (p) {
          var t = String(p[1] || '').trim();
          if (!t) return;
          box.appendChild(el('span', 'ld ld--' + p[0], t));
          said.push(t);
        });
    }

    var calBtn = document.getElementById('medal-cal');
    if (calBtn) {
      var start = (C.countdown || {}).to;
      if (!start || !DV.calendar || !isFinite(new Date(start).getTime())) {
        calBtn.hidden = true;
      } else {
        calBtn.addEventListener('click', function () {
          var order = Array.isArray(C.order) && C.order.length === 2 ? C.order : ['bride', 'groom'];
          var names = order.map(function (k) { return String((C.couple || {})[k] || '').trim(); }).filter(Boolean);
          var coupleTitle = names.length ? names.join(' & ') + ' — Engagement' : 'Engagement Ceremony';
          var V = C.venue || {};
          var loc = [V.name, V.address].filter(Boolean).join(', ');
          DV.calendar([{
            uid: 'engagement-' + start.replace(/[^0-9]/g, ''),
            start: start,
            title: coupleTitle,
            location: loc,
            description: (C.invite && C.invite.intro) ? C.invite.intro : ''
          }], names.join('-') || 'engagement', coupleTitle);
        });
      }
    }

    if (!sec || !cv) return;

    function star(c, x, y, L, a, fill) {
      var glow = c.createRadialGradient(x, y, 0, x, y, L * .75);
      glow.addColorStop(0, 'rgba(255, 246, 218, ' + (.78 * a) + ')');
      glow.addColorStop(1, 'rgba(255, 224, 170, 0)');
      c.fillStyle = glow; c.beginPath(); c.arc(x, y, L * .75, 0, 2 * Math.PI); c.fill();
      c.fillStyle = fill || ('rgba(255, 253, 245, ' + a + ')');
      var w = L * .14;
      c.beginPath();
      c.moveTo(x, y - L); c.quadraticCurveTo(x + w, y - w, x + L, y); c.quadraticCurveTo(x + w, y + w, x, y + L);
      c.quadraticCurveTo(x - w, y + w, x - L, y); c.quadraticCurveTo(x - w, y - w, x, y - L);
      c.fill();
    }

    /* Celebratory glitter splash canvas (both micro-flakes during scratch & full burst on reveal) */
    var sctx = splashCv && splashCv.getContext ? splashCv.getContext('2d') : null;
    var SW = splashCv ? splashCv.width : 960, SH = splashCv ? splashCv.height : 852;
    var particles = [], splashRaf = 0;
    var PALETTE = [
      '255, 253, 246',
      '255, 232, 168',
      '243, 196, 109',
      '247, 178, 196',
      '250, 220, 228'
    ];
    function toSplash(nx, ny) {
      return [((nx + 0.25) / 1.50) * SW, ((ny + 0.25) / 1.50) * SH];
    }
    function runSplash() {
      if (!sctx) return;
      splashRaf = 0;
      sctx.clearRect(0, 0, SW, SH);
      var alive = [];
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.age++;
        if (p.age >= p.life) continue;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.grav;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        p.spin += p.vspin;
        var lifeT = p.age / p.life;
        var fade = lifeT < 0.14 ? lifeT / 0.14 : Math.pow(1 - (lifeT - 0.14) / 0.86, 1.35);
        var twinkle = 0.58 + 0.42 * Math.sin(p.age * p.twinkle + p.phase);
        var a = Math.max(0, Math.min(1, fade * twinkle));
        if (a <= 0.01) { alive.push(p); continue; }

        if (p.kind === 'star') {
          star(sctx, p.x, p.y, p.size * (0.8 + 0.3 * twinkle), a, 'rgba(' + p.rgb + ', ' + a + ')');
        } else if (p.kind === 'flake') {
          var sx = Math.cos(p.spin);
          sctx.save();
          sctx.translate(p.x, p.y);
          sctx.rotate(p.rot);
          sctx.scale(Math.abs(sx) < 0.16 ? 0.16 : sx, 1);
          var flash = Math.abs(sx) > 0.82 ? 1 : 0.82;
          sctx.fillStyle = 'rgba(' + p.rgb + ', ' + (a * flash).toFixed(3) + ')';
          sctx.beginPath();
          sctx.moveTo(0, -p.size);
          sctx.lineTo(p.size * 0.72, 0);
          sctx.lineTo(0, p.size);
          sctx.lineTo(-p.size * 0.72, 0);
          sctx.closePath();
          sctx.fill();
          sctx.restore();
        } else {
          sctx.fillStyle = 'rgba(' + p.rgb + ', ' + (a * 0.9).toFixed(3) + ')';
          sctx.beginPath();
          sctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          sctx.fill();
        }
        alive.push(p);
      }
      particles = alive;
      if (particles.length) splashRaf = requestAnimationFrame(runSplash);
      else sctx.clearRect(0, 0, SW, SH);
    }
    function wakeSplash() {
      if (sctx && !splashRaf && particles.length) splashRaf = requestAnimationFrame(runSplash);
    }
    function emitDust(nx, ny) {
      if (!sctx || DV.reduce || particles.length > 200) return;
      var pt = toSplash(nx, ny);
      var count = DV.mid ? 1 : 3;
      for (var i = 0; i < count; i++) {
        var ang = Math.random() * Math.PI * 2;
        var spd = 0.9 + Math.random() * 2.4;
        particles.push({
          x: pt[0] + (Math.random() - .5) * 14,
          y: pt[1] + (Math.random() - .5) * 14,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.6,
          drag: 0.95,
          grav: 0.08,
          size: 3 + Math.random() * 4.5,
          kind: Math.random() < 0.35 ? 'star' : 'flake',
          rgb: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - .5) * 0.16,
          spin: Math.random() * Math.PI * 2,
          vspin: 0.18 + Math.random() * 0.22,
          twinkle: 0.22 + Math.random() * 0.2,
          phase: Math.random() * 6.28,
          age: 0,
          life: 26 + Math.floor(Math.random() * 18)
        });
      }
      wakeSplash();
    }
    function glitterSplash() {
      if (!sctx || DV.reduce) return;
      var total = DV.mid ? 65 : 150;
      var center = toSplash(0.50, 0.48);
      for (var i = 0; i < total; i++) {
        var a = (i / total) * Math.PI * 2 + (Math.random() - .5) * 0.28;
        var rad = (0.04 + Math.random() * 0.24);
        var nx = 0.50 + Math.cos(a) * rad;
        var ny = 0.48 + Math.sin(a) * rad;
        var pt = toSplash(nx, ny);
        var dx = pt[0] - center[0], dy = pt[1] - center[1];
        var len = Math.hypot(dx, dy) || 1;
        var spd = (4.5 + Math.random() * 9.0) * (DV.mid ? 0.85 : 1);
        var r = Math.random();
        var kind = r < 0.28 ? 'star' : (r < 0.80 ? 'flake' : 'dot');
        particles.push({
          x: pt[0],
          y: pt[1],
          vx: (dx / len) * spd + (Math.random() - .5) * 2.4,
          vy: (dy / len) * spd - 1.9 + (Math.random() - .5) * 2.2,
          drag: 0.955,
          grav: 0.11 + Math.random() * 0.05,
          size: kind === 'star' ? (9 + Math.random() * 12) : (kind === 'flake' ? (4.5 + Math.random() * 5.8) : (2.2 + Math.random() * 2.8)),
          kind: kind,
          rgb: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - .5) * 0.14,
          spin: Math.random() * Math.PI * 2,
          vspin: 0.16 + Math.random() * 0.25,
          twinkle: 0.18 + Math.random() * 0.22,
          phase: Math.random() * 6.28,
          age: -Math.floor(Math.random() * 6),
          life: 64 + Math.floor(Math.random() * 44)
        });
      }
      wakeSplash();
    }

    var revealed = false;
    function done() {
      if (revealed) return;
      revealed = true;
      petals();
      glitterSplash();
      sec.classList.add('is-scratched', 'is-revealed');
      cv.setAttribute('tabindex', '-1');
      cv.setAttribute('aria-label', 'The date: ' + said.join(', '));
      setTimeout(unlockCountdown, DV.reduce ? 80 : 750);
    }

    cv.setAttribute('aria-label', 'Scratch the glitter heart to reveal the date, or press Enter');
    cv.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); }
    });

    var ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) { done(); return; }
    var W = cv.width, H = cv.height, R = W / 2;
    function layer() { var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }

    function traceHeart(c, scale) {
      var s = scale || 1, cx = W * 0.500, cy = H * 0.485;
      function px(nx) { return cx + (nx * W - cx) * s; }
      function py(ny) { return cy + (ny * H - cy) * s; }
      c.beginPath();
      c.moveTo(px(0.500), py(0.286));
      c.bezierCurveTo(px(0.570), py(0.121), px(0.806), py(0.099), px(0.835), py(0.346));
      c.bezierCurveTo(px(0.856), py(0.536), px(0.655), py(0.726), px(0.500), py(0.869));
      c.bezierCurveTo(px(0.345), py(0.726), px(0.144), py(0.536), px(0.165), py(0.346));
      c.bezierCurveTo(px(0.194), py(0.099), px(0.430), py(0.121), px(0.500), py(0.286));
      c.closePath();
    }

    /* Rich rose-gold glitter heart base + subtle embossed heart-cover.png + dense glitter facets */
    var base = layer(), bctx = base.getContext('2d');
    function drawBase(img) {
      bctx.clearRect(0, 0, W, H);
      bctx.save();
      traceHeart(bctx, 1);
      bctx.clip();
      var g = bctx.createLinearGradient(W * .16, H * .10, W * .84, H * .86);
      g.addColorStop(0, '#FBE2D0');
      g.addColorStop(.38, '#ECA8AE');
      g.addColorStop(.72, '#D97F89');
      g.addColorStop(1, '#B35D68');
      bctx.fillStyle = g;
      bctx.fillRect(0, 0, W, H);
      if (img) {
        bctx.save();
        bctx.globalAlpha = 0.44;
        bctx.drawImage(img, W * 0.085, H * 0.03, W * 0.83, H * 0.935);
        bctx.restore();
      }
      /* Dense multi-faceted glitter grain across the heart surface */
      var flecks = DV.mid ? 650 : 1450;
      var grainCols = ['255, 253, 246', '255, 232, 168', '244, 196, 120', '252, 192, 204', '175, 92, 100'];
      for (var f = 0; f < flecks; f++) {
        var gx = W * (0.14 + Math.random() * 0.72);
        var gy = H * (0.09 + Math.random() * 0.78);
        var gr = 0.7 + Math.random() * 2.1;
        var col = grainCols[Math.floor(Math.random() * grainCols.length)];
        bctx.fillStyle = 'rgba(' + col + ', ' + (0.32 + Math.random() * 0.56).toFixed(2) + ')';
        bctx.beginPath();
        bctx.arc(gx, gy, gr, 0, Math.PI * 2);
        bctx.fill();
      }
      bctx.restore();
    }
    drawBase(null);

    var foilImg = new Image();
    foilImg.onload = function () {
      drawBase(foilImg);
      paint(moving() ? now() : 2);
    };
    foilImg.src = 'media/heart-cover.png';

    var cut = layer(), cctx = cut.getContext('2d');
    cctx.lineCap = 'round';
    cctx.lineJoin = 'round';

    var few = DV.mid, glints = [], k;
    traceHeart(bctx, 0.94);
    function spot() {
      for (var tries = 0; tries < 40; tries++) {
        var x = W * (0.15 + Math.random() * 0.70);
        var y = H * (0.10 + Math.random() * 0.76);
        if (bctx.isPointInPath(x, y)) {
          return {
            x: x,
            y: y,
            phase: Math.random() * 6.3,
            pace: 1.0 + Math.random() * 2.0,
            rgb: PALETTE[Math.floor(Math.random() * PALETTE.length)]
          };
        }
      }
      return { x: R, y: H * 0.48, phase: Math.random() * 6.3, pace: 1.2, rgb: PALETTE[0] };
    }
    for (k = 0; k < (few ? 64 : 140); k++) { var s1 = spot(); s1.size = 1.4 + Math.random() * 2.4; s1.star = false; glints.push(s1); }
    for (k = 0; k < (few ? 12 : 26); k++) { var s2 = spot(); s2.size = 8 + Math.random() * 13; s2.star = true; glints.push(s2); }

    function paint(t) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      traceHeart(ctx, 1);
      ctx.clip();
      ctx.drawImage(base, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < glints.length; i++) {
        var p = glints[i];
        var a = Math.pow(Math.max(0, Math.sin(t * p.pace + p.phase)), moving() ? 5 : 3);
        if (a < .02) continue;
        if (p.star) star(ctx, p.x, p.y, p.size * (.75 + .30 * a), a, 'rgba(' + p.rgb + ', ' + a + ')');
        else { ctx.fillStyle = 'rgba(' + p.rgb + ', ' + (.90 * a) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 2 * Math.PI); ctx.fill(); }
      }
      var ph = (t % 3.6) / 3.6;
      if (moving() && ph < .52 && !sec.classList.contains('is-scratched')) {
        var gx = -W * .25 + (W * 1.5) * (ph / .52);
        ctx.save();
        ctx.translate(gx, H * .5); ctx.rotate(-.44);
        var sh = ctx.createLinearGradient(-W * .12, 0, W * .12, 0);
        sh.addColorStop(0, 'rgba(255, 248, 232, 0)'); sh.addColorStop(.5, 'rgba(255, 248, 232, .36)'); sh.addColorStop(1, 'rgba(255, 248, 232, 0)');
        ctx.fillStyle = sh; ctx.fillRect(-W * .12, -H, W * .24, H * 2);
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(cut, 0, 0);
      ctx.restore();
    }
    function now() { return (window.performance ? performance.now() : Date.now()) / 1000; }

    function moving() { return !DV.reduce && !DV.mid; }
    var near = false, raf = 0, last = 0, still = 0;
    window.addEventListener('scroll', function () { still = (window.performance ? performance.now() : Date.now()) + 180; }, { passive: true });
    function tick(ms) {
      raf = 0;
      if (revealed || !near) return;
      if (!moving()) { paint(2); return; }
      if (ms - last > 28 && ms > still) { last = ms; paint(ms / 1000); }
      raf = requestAnimationFrame(tick);
    }
    function wake() { if (!raf && near && !revealed && moving()) raf = requestAnimationFrame(tick); }
    paint(moving() ? now() : 2);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { near = en[0].isIntersecting; wake(); }, { rootMargin: '10% 0px' }).observe(cv);
    } else { near = true; wake(); }

    // Heart interior hit-grid inside the floral heart frame
    var N = 24, cellX = W / N, cellY = H / N, seen = new Uint8Array(N * N), insideMask = new Uint8Array(N * N);
    var total = 0, gone = 0, i, j;
    traceHeart(bctx, 0.88);
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var cx0 = (i + .5) * cellX, cy0 = (j + .5) * cellY;
      if (bctx.isPointInPath(cx0, cy0)) {
        insideMask[j * N + i] = 1;
        total++;
      }
    }

    var brush = W * .082;
    function rub(x, y) {
      var i0 = Math.max(0, Math.floor((x - brush) / cellX)), i1 = Math.min(N - 1, Math.floor((x + brush) / cellX));
      var j0 = Math.max(0, Math.floor((y - brush) / cellY)), j1 = Math.min(N - 1, Math.floor((y + brush) / cellY));
      for (var cj = j0; cj <= j1; cj++) for (var ci = i0; ci <= i1; ci++) {
        var k = cj * N + ci, dx = (ci + .5) * cellX - x, dy = (cj + .5) * cellY - y;
        if (!seen[k] && insideMask[k] && dx * dx + dy * dy <= brush * brush) { seen[k] = 1; gone++; }
      }
    }

    function strokeCurve(x0, y0, cx, cy, x1, y1) {
      cctx.save();
      cctx.globalAlpha = 0.48;
      cctx.lineWidth = brush * 2.35;
      cctx.beginPath(); cctx.moveTo(x0, y0); cctx.quadraticCurveTo(cx, cy, x1 + .01, y1); cctx.stroke();
      cctx.globalAlpha = 1;
      cctx.lineWidth = brush * 1.9;
      cctx.beginPath(); cctx.moveTo(x0, y0); cctx.quadraticCurveTo(cx, cy, x1 + .01, y1); cctx.stroke();
      cctx.restore();

      var d = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(1, Math.ceil(d / (brush * .42)));
      for (var s = 0; s <= steps; s++) {
        var t = s / steps, it = 1 - t;
        rub(it * it * x0 + 2 * it * t * cx + t * t * x1, it * it * y0 + 2 * it * t * cy + t * t * y1);
      }
      if (d > 2) emitDust(x1 / W, y1 / H);
      if (!revealed) paint(moving() ? now() : 2);
      if (total && gone / total >= .42) done();
    }

    var down = false, lx = 0, ly = 0, mx = 0, my = 0;
    function at(pt) {
      var r = cv.getBoundingClientRect();
      return [(pt.clientX - r.left) * W / r.width, (pt.clientY - r.top) * H / r.height];
    }
    cv.addEventListener('pointerdown', function (e) {
      if (revealed) return;
      e.preventDefault();
      down = true;
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      sec.classList.add('is-scratched');
      var p = at(e); lx = mx = p[0]; ly = my = p[1];
      strokeCurve(lx, ly, lx, ly, lx, ly);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!down || revealed) return;
      e.preventDefault();
      var events = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      var list = events && events.length ? events : [e];
      for (var ei = 0; ei < list.length; ei++) {
        var p = at(list[ei]);
        var nx = p[0], ny = p[1];
        var nextMidX = (lx + nx) * .5, nextMidY = (ly + ny) * .5;
        strokeCurve(mx, my, lx, ly, nextMidX, nextMidY);
        mx = nextMidX; my = nextMidY;
        lx = nx; ly = ny;
        if (revealed) break;
      }
    });
    function up() {
      if (!down) return;
      if (!revealed) strokeCurve(mx, my, lx, ly, lx, ly);
      down = false;
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('lostpointercapture', up);
  }

  /* ---------- the countdown in the four hanging gold frames (as in Ring Box) ----------
     days, hours, minutes and seconds to countdown.to, changing on each new second (timed to the
     clock's own second, so it never skips or doubles a number). Each number that changes fades in
     afresh. It ticks only while it is near the screen; coming back, it jumps to the right time. */
  function countdown() {
    var sec = document.getElementById('count'), box = document.getElementById('countdown'), K = C.countdown || {};
    if (!sec || !box) return;
    var to = K.to ? new Date(K.to).getTime() : NaN;
    if (!isFinite(to)) { sec.hidden = true; return; }
    var cells = [0, 1, 2, 3].map(function (i) {
      var c = el('div', 'count__cell count__cell--' + i);
      var n = el('span', 'count__num', '0');
      c.appendChild(n);
      box.appendChild(c);
      return { n: n, v: null, flip: false };
    });
    var doneLine = null;
    function set(cell, val) {
      if (cell.v === val) return;
      var first = cell.v === null;
      cell.v = val;
      cell.n.textContent = val;
      if (first || DV.reduce) return;
      // two names for the same fade, used in turn, so it starts again on every change
      cell.flip = !cell.flip;
      cell.n.style.animationName = cell.flip ? 'countA' : 'countB';
    }
    function pad(x) { return x < 10 ? '0' + x : String(x); }
    var near = true, timer = 0;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var was = near;
        near = en[0].isIntersecting;
        if (near && !was) { clearTimeout(timer); tick(); }
      }, { rootMargin: '25% 0px' }).observe(box);
    }
    function tick() {
      timer = 0;
      var left = Math.max(0, to - Date.now()), s = Math.floor(left / 1000);
      set(cells[0], pad(Math.floor(s / 86400)));
      set(cells[1], pad(Math.floor(s / 3600) % 24));
      set(cells[2], pad(Math.floor(s / 60) % 60));
      set(cells[3], pad(s % 60));
      box.setAttribute('aria-label', Math.floor(s / 86400) + ' days, ' + (Math.floor(s / 3600) % 24) + ' hours, ' + (Math.floor(s / 60) % 60) + ' minutes to go');
      if (left <= 0) {
        if (K.done && !doneLine) { doneLine = el('p', 'count__done', K.done); sec.appendChild(doneLine); }
        return;
      }
      // the next tick lands just after the next whole second
      if (near) timer = setTimeout(tick, (left % 1000) + 20);
    }
    tick();
    unlockCountdown = function () {
      if (sec.hidden) return;
      sec.removeAttribute('aria-hidden');
      sec.classList.remove('dv-paused');
      sec.classList.add('is-unlocked', 'is-shown');
      near = true;
      clearTimeout(timer);
      tick();
      setTimeout(function () {
        var r = sec.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        if (r.bottom > vh - 16) {
          sec.scrollIntoView({ behavior: DV.reduce ? 'auto' : 'smooth', block: 'nearest' });
        }
      }, 320);
    };
  }

  /* ---------- the ending: the thank-you in the sky above the couple under the rose arch (as in Ring Box) ---------- */
  function closing() {
    var sec = document.getElementById('thanks');
    if (!sec) return;
    var K = C.closing || {};
    var order = Array.isArray(C.order) && C.order.length === 2 ? C.order : ['bride', 'groom'];
    var names = order.map(function (k) { return String((C.couple || {})[k] || '').trim(); }).filter(Boolean);
    [['end-title', K.heading], ['end-text', K.text], ['end-names', names.join(' & ')], ['end-families', K.families], ['end-date', C.dateLong]].forEach(function (p) {
      var n = document.getElementById(p[0]);
      if (p[1]) n.textContent = String(p[1]); else n.hidden = true;
    });
    var ins = sec.querySelectorAll('.e-in');
    for (var i = 0; i < ins.length; i++) ins[i].style.setProperty('--i', i);
    fits(document.getElementById('end-words'));
  }

  /* ---------- the pictures after the film, made ready while the guest is still watching it ----------
     Loaded lazily, each picture was otherwise fetched and decoded the moment it scrolled into view:
     on a slow phone that is a stutter of a sixth of a second as the arch, and again as the
     medallion, comes up. Once the names are written, they are fetched and decoded one after
     another, off the main thread (img.decode), so scrolling only has to draw them. */
  var warmed = false;
  function warmUp() {
    if (warmed) return;
    warmed = true;
    var imgs = [].slice.call(document.querySelectorAll('.scroller img'));
    var bg = new Image(); bg.src = 'media/heart-cover.png'; imgs.unshift(bg);
    (function next() {
      var im = imgs.shift();
      if (!im) return;
      im.loading = 'eager';
      var go = function () { setTimeout(next, 60); };
      if (im.decode) im.decode().then(go, go);
      else if (im.complete) go(); else { im.onload = im.onerror = go; }
    })();
  }

  /* ---------- smooth scrolling (Lenis), on computers only ----------
     the mouse wheel glides; phones keep their own touch scrolling, which is smoother there
     (README, "Keeping the motion smooth on phones", rule 4). Started once the page can be scrolled. */
  var lenis = null;
  function smoothScroll() {
    if (lenis || DV.reduce || !window.Lenis) return;
    if (!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches)) return;
    lenis = new window.Lenis({ lerp: .085, smoothWheel: true, syncTouch: false, autoRaf: true });
  }

  /* ---------- the song (only when content.js has one) ----------
     It starts with the tap that opens the doors; the round button in the corner pauses or plays
     it, and it rests while the page is in the background. */
  var song = null, songOn = true, songAway = false;
  function prepareSong() {
    var M = C.music || {};
    if (!M.src) return;
    song = new Audio();
    song.preload = 'metadata';
    song.loop = true;
    song.src = M.src;
    if (DV.preloadLater) DV.preloadLater(song);
  }
  function startSong() {
    if (!song) return;
    var M = C.music || {};
    try { song.volume = Math.max(0, Math.min(1, Number(M.volume) || .7)); } catch (e) { /* iPhones */ }
    var p = song.play();
    if (p && p.then) p.then(songButton, function () { /* not allowed: no button */ });
    else songButton();
  }
  function songButton() {
    var btn = document.getElementById('music-btn');
    if (!btn || !btn.hidden) return;
    btn.hidden = false;
    function set(on) {
      songOn = on;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? 'Pause the music' : 'Play the music');
      btn.classList.toggle('is-off', !on);
    }
    btn.addEventListener('click', function () {
      if (songOn) { song.pause(); set(false); }
      else { var p = song.play(); if (p && p.catch) p.catch(function () { set(false); }); set(true); }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (songOn && !song.paused) { songAway = true; song.pause(); } }
      else if (songAway) { songAway = false; if (songOn) song.play(); }
    });
  }

  /* ---------- colorful smoothly flying butterflies ---------- */
  var butterflyLayer = document.getElementById('butterflyLayer');
  var butterflyTimer = null;
  var BUTTERFLY_VARIANTS = [
    { src: 'media/butterfly-gold.webp', cls: 'is-gold', naturalDir: 1 },
    { src: 'media/butterfly-blue.webp', cls: 'is-blue', naturalDir: -1 },
    { src: 'media/butterfly-blue.webp', cls: 'is-rose', naturalDir: -1 },
    { src: 'media/butterfly-blue.webp', cls: 'is-violet', naturalDir: -1 },
    { src: 'media/butterfly-blue.webp', cls: 'is-emerald', naturalDir: -1 },
    { src: 'media/butterfly-gold.webp', cls: 'is-amber', naturalDir: 1 }
  ];

  function spawnButterfly(fromCenter) {
    if (!butterflyLayer || DV.reduce) return;
    if (butterflyLayer.childElementCount > 18) return;

    var w = window.innerWidth || 390;
    var h = window.innerHeight || 844;
    var spec = BUTTERFLY_VARIANTS[Math.floor(Math.random() * BUTTERFLY_VARIANTS.length)];
    var size = Math.round((fromCenter ? 38 : 30) + Math.random() * 22);

    var startX, startY, endX, endY;
    if (fromCenter) {
      startX = w * 0.5 + (Math.random() - 0.5) * 44;
      startY = h * 0.5 + (Math.random() - 0.5) * 44;
      var angle = Math.random() * Math.PI * 2;
      var reach = Math.max(w, h) * 0.72;
      endX = startX + Math.cos(angle) * reach;
      endY = startY + Math.sin(angle) * reach * 0.78 - h * 0.14;
    } else {
      var fromLeft = Math.random() < 0.5;
      startX = fromLeft ? -size * 1.4 : w + size * 1.4;
      startY = h * (0.25 + Math.random() * 0.62);
      endX = fromLeft ? w + size * 1.6 : -size * 1.6;
      endY = h * (0.08 + Math.random() * 0.58);
    }

    var dir = endX >= startX ? 1 : -1;
    var needsFlip = dir !== spec.naturalDir;

    var el = document.createElement('div');
    el.className = 'flying-butterfly';
    el.style.width = size + 'px';
    el.style.height = size + 'px';

    var orient = document.createElement('div');
    orient.className = 'butterfly-orient' + (needsFlip ? ' is-flipped' : '');

    var img = document.createElement('img');
    img.className = 'butterfly-sprite ' + spec.cls;
    img.src = spec.src;
    img.alt = '';
    img.draggable = false;
    img.style.setProperty('--beat', (0.32 + Math.random() * 0.18).toFixed(2) + 's');

    orient.appendChild(img);
    el.appendChild(orient);
    butterflyLayer.appendChild(el);

    var dx = endX - startX;
    var dy = endY - startY;
    var arc1 = (Math.random() - 0.5) * 140;
    var arc2 = (Math.random() - 0.5) * 140;
    var tiltStart = dir * (6 + Math.random() * 10);
    var tiltMid = -dir * (4 + Math.random() * 10);
    var tiltEnd = dir * (8 + Math.random() * 10);
    var duration = (fromCenter ? 4600 : 7600) + Math.random() * 3200;

    var anim = el.animate([
      {
        transform: 'translate3d(' + startX.toFixed(1) + 'px,' + startY.toFixed(1) + 'px,0) rotate(' + tiltStart.toFixed(1) + 'deg) scale(' + (fromCenter ? 0.55 : 0.9) + ')',
        opacity: 0
      },
      {
        transform: 'translate3d(' + (startX + dx * 0.25).toFixed(1) + 'px,' + (startY + dy * 0.25 + arc1).toFixed(1) + 'px,0) rotate(' + tiltMid.toFixed(1) + 'deg) scale(1)',
        opacity: 0.95,
        offset: 0.2
      },
      {
        transform: 'translate3d(' + (startX + dx * 0.62).toFixed(1) + 'px,' + (startY + dy * 0.62 + arc2).toFixed(1) + 'px,0) rotate(' + tiltStart.toFixed(1) + 'deg) scale(1.04)',
        opacity: 0.92,
        offset: 0.65
      },
      {
        transform: 'translate3d(' + endX.toFixed(1) + 'px,' + endY.toFixed(1) + 'px,0) rotate(' + tiltEnd.toFixed(1) + 'deg) scale(0.92)',
        opacity: 0
      }
    ], {
      duration: duration,
      easing: 'cubic-bezier(0.37, 0.08, 0.63, 0.92)',
      fill: 'forwards'
    });

    anim.onfinish = function () { el.remove(); };
  }

  function startButterflies() {
    if (!butterflyLayer || DV.reduce) return;
    [380, 620, 920, 1220, 1520, 1850, 2180, 2500].forEach(function (delay, i) {
      setTimeout(function () { spawnButterfly(i < 6); }, delay);
    });
    if (!butterflyTimer) {
      butterflyTimer = setInterval(function () {
        if (!document.hidden) spawnButterfly(false);
      }, 1500);
    }
  }

  /* ---------- the opening video clip (M&T ring box, trimmed 1.5s start / 1s end -> slow glow transition) ---------- */
  var START_AT = 1.5;
  var TRIM_END = 1.0;
  var GLOW_LEAD = 1.0;
  var film = document.getElementById('film');
  var openBtn = document.getElementById('openBtn');
  var skipBtn = document.getElementById('skip');
  var butterfliesStarted = false;
  var glowStarted = false;
  var finished = false;

  function seekStart() {
    if (film && film.readyState >= 1 && film.currentTime < START_AT - 0.1) {
      try { film.currentTime = START_AT; } catch (e) { /* ignore */ }
    }
  }
  if (film) {
    if (film.readyState >= 1) seekStart();
    else film.addEventListener('loadedmetadata', seekStart, { once: true });
  }

  function initScrollProgress() {
    var bar = document.getElementById('scrollProgress');
    if (!bar) return;
    var raf = 0;
    function update() {
      raf = 0;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.max(0, Math.min(1, window.scrollY / max));
      bar.style.setProperty('--p', p.toFixed(4));
    }
    update();
    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  function revealAll() {
    if (written) return;
    written = true;
    root.classList.remove('is-locked');
    smoothScroll();
    initScrollProgress();
    reveal(document.getElementById('couple'));
    reveal(document.getElementById('date'));
    reveal(document.getElementById('venue'));
    reveal(document.getElementById('thanks'));
    var bridges = document.querySelectorAll('.sec-bridge');
    for (var i = 0; i < bridges.length; i++) reveal(bridges[i], '0px 0px -4% 0px');
    if (DV.adapt) DV.adapt(1500);
    setTimeout(warmUp, 400);
  }

  function finishOpening() {
    if (finished) return;
    finished = true;
    if (!butterfliesStarted) {
      butterfliesStarted = true;
      startButterflies();
    }
    revealAll();
    if (!overlay) return;
    if (!glowStarted) {
      glowStarted = true;
      overlay.classList.add('is-glowing');
    }
    overlay.classList.add('is-fading');
    if (film && !film.paused) {
      try { film.pause(); } catch (e) { /* ignore */ }
    }
    setTimeout(function () {
      overlay.style.display = 'none';
    }, DV.reduce ? 150 : 1100);
  }

  function openCard() {
    if (opened) return;
    opened = true;
    startSong();
    if (!overlay || !film || DV.reduce) {
      finishOpening();
      return;
    }
    seekStart();
    overlay.classList.add('is-playing');
    setTimeout(warmUp, 600);

    var onTime = function () {
      if (!butterfliesStarted && film.currentTime >= 3.8) {
        butterfliesStarted = true;
        startButterflies();
      }
      if (!film.duration || !isFinite(film.duration)) return;
      var endAt = Math.max(START_AT + 1, film.duration - TRIM_END);
      if (!glowStarted && film.currentTime >= endAt - GLOW_LEAD) {
        glowStarted = true;
        overlay.classList.add('is-glowing');
      }
      if (film.currentTime >= endAt) {
        film.removeEventListener('timeupdate', onTime);
        finishOpening();
      }
    };
    film.addEventListener('timeupdate', onTime);
    film.addEventListener('ended', finishOpening, { once: true });
    film.addEventListener('error', finishOpening, { once: true });

    try {
      var p = film.play();
      if (p && p.catch) p.catch(finishOpening);
    } catch (e) {
      finishOpening();
    }
  }

  details();
  card();
  scratch();
  if (window.requestIdleCallback) requestIdleCallback(petals, { timeout: 4000 });
  else setTimeout(petals, 1500);
  venue();
  countdown();
  closing();
  prepareSong();
  if (DV.pauseOffscreen) DV.pauseOffscreen('.scroller section, .scroller footer');
  if (skipBtn) {
    skipBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!opened) {
        opened = true;
        startSong();
      }
      finishOpening();
    });
  }
  if (openBtn) {
    openBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      openCard();
    });
  }
  if (overlay) {
    overlay.addEventListener('click', openCard);
  }
})();

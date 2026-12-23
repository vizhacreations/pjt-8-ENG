/*
  DreamyVibes shared helpers: window.DV
  Loaded by every template (and every couple's invitation copied from one) before its own script:
      <script src="../../assets/lib/dv.js"></script>
  (one more ../ from templates/<type>/<name>/, for example templates/wedding/ambari/).
  The path is relative so it works from templates/<type>/<name>/, public/invitations/wedding/<slug>/ and staging/<name>/,
  and from a folder opened straight from the disk.

  DV.lite      a genuinely low-end phone: 2 GB of memory, or 4 GB with 4 cores; data saver; 2G.
               Pages drop costly paint effects (filters, frosted glass) and use fewer particles.
  DV.mid       a mid-range phone or weaker (Chrome reports 4 GB of memory or less; includes lite).
               Everything still moves; pages drop only what is redrawn on every frame,
               such as frosted-glass blurs behind floating buttons and the film-grain overlay.
  DV.reduce    the visitor asked their device for less motion.
               Add ?lite, ?mid or ?full to the address to preview or force a tier.
               <html> gets the classes "lite" and "mid" to match, for the stylesheets.

  DV.onScreen(elements, className, margin)  keeps className on each element while it is on
               (or within `margin` of) the screen: used to pause endless animations nobody can see.
  DV.pauseOffscreen(elements, margin)       pauses every CSS animation inside those parts of the page while
               they are well off-screen. Every running animation (even one the graphics chip runs) is restyled
               on each frame the page draws, so dozens of sparkles and petals far down the page made scrolling
               stutter. Nothing visible changes: they carry on from where they were when scrolled back to.
  DV.calendar(events, fileName, appName)    downloads one .ics calendar file with every event.
  DV.download(blob, fileName)               saves a Blob as a file.
  DV.afterLoad(fn)                          runs fn once the page has loaded and the browser is idle.
  DV.adapt(delayMs)                         a check on the phone itself: a moment after the opening, the page
               watches ~1.5 s of its own frames; if more than a third come late it switches to the mid-range
               version (html.mid) for the rest of the visit, and for the next pages in the same session.
               Memory alone misjudges many phones (lots of mid-range phones report 8 GB).
  DV.slowNet   the phone reports a slow connection (2G-like, under 0.4 Mbps, or data saver on).
  (no call needed) the opening film guard: if a template's film (video#film) cannot keep playing on a slow
               connection, its Skip button (#skip) is pressed for the guest; see "the opening film" below.
  DV.preloadLater(audio)                    an <audio> made with preload="metadata" downloads in full once the
               page has loaded and a film still downloading can play through, so the photos and the film come
               first (never interrupts a song already playing).
*/
(() => {
  'use strict';
  const root = document.documentElement;
  const nav = navigator, conn = nav.connection || {}, q = location.search;
  const mem = nav.deviceMemory, cores = nav.hardwareConcurrency;   /* deviceMemory: Chrome only */
  const full = /[?&]full\b/.test(q);
  const lite = !full && !!(/[?&]lite\b/.test(q) || (mem && mem <= 2) || (mem && mem <= 4 && cores && cores <= 4) ||
    conn.saveData || /(^|-)2g/.test(conn.effectiveType || ''));
  let slowBefore = false;   /* this phone already struggled earlier in the session (DV.adapt) */
  try { slowBefore = sessionStorage.getItem('dv-mid') === '1'; } catch (e) { /* storage blocked */ }
  const mid = !full && !!(lite || /[?&]mid\b/.test(q) || (mem && mem <= 4) || slowBefore);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.toggle('lite', lite);
  root.classList.toggle('mid', mid);

  const onScreen = (elements, className = 'is-near', margin = '20% 0px') => {
    const list = typeof elements === 'string' ? document.querySelectorAll(elements) : elements;
    if (!('IntersectionObserver' in window)) {
      list.forEach(el => el.classList.add(className));
      return null;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => en.target.classList.toggle(className, en.isIntersecting));
    }, { rootMargin: margin });
    list.forEach(el => io.observe(el));
    return io;
  };

  let pauseRule = false;
  const pauseOffscreen = (elements, margin = '30% 0px') => {
    if (!('IntersectionObserver' in window)) return null;
    if (!pauseRule) {
      pauseRule = true;
      const st = document.createElement('style');
      st.textContent = '.dv-paused, .dv-paused *, .dv-paused *::before, .dv-paused *::after { animation-play-state: paused !important; }';
      document.head.appendChild(st);
    }
    const list = typeof elements === 'string' ? document.querySelectorAll(elements) : elements;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => en.target.classList.toggle('dv-paused', !en.isIntersecting));
    }, { rootMargin: margin });
    list.forEach(el => io.observe(el));
    return io;
  };

  const download = (blob, fileName) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  };

  /* events: [{ uid, start, end, title, location, description }]
     start/end: a Date, a timestamp or an ISO date-time; end defaults to 3 hours after start.
     Times are written in UTC, so every phone shows them right wherever the guest lives. */
  const calendar = (events, fileName = 'celebrations', appName = 'Invitation') => {
    const stamp = d => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const text = s => String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//DreamyVibes//${appName}//EN`, 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    const now = stamp(Date.now());
    events.forEach((ev, i) => {
      const start = new Date(ev.start).getTime();
      if (!isFinite(start)) return;
      const end = ev.end ? new Date(ev.end).getTime() : start + 3 * 3600e3;
      lines.push('BEGIN:VEVENT',
        `UID:${ev.uid || `${start}-${i}`}@dreamyvibes.in`,
        `DTSTAMP:${now}`,
        `DTSTART:${stamp(start)}`,
        `DTEND:${stamp(end)}`,
        `SUMMARY:${text(ev.title)}`);
      if (ev.location) lines.push(`LOCATION:${text(ev.location)}`);
      if (ev.description) lines.push(`DESCRIPTION:${text(ev.description)}`);
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    const name = String(fileName).replace(/[^a-z0-9-]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'celebrations';
    download(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }), `${name}.ics`);
  };

  const afterLoad = fn => {
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 400));
    if (document.readyState === 'complete') idle();
    else addEventListener('load', idle, { once: true });
  };

  const preloadLater = media => afterLoad(() => {
    const go = () => {
      if (!media || !media.paused || media.currentTime > 0 || media.preload === 'auto') return;
      media.preload = 'auto';
      media.load();   /* changing preload alone does not resume a download the browser has parked */
    };
    /* "loaded" does not wait for videos: a film still downloading (the opening one) would have to share a
       slow connection with the whole song. So the song waits until each such film can play to its end
       without stopping (or ends, or fails), and never more than 20 s. A tap plays the song at once anyway. */
    const films = [...document.querySelectorAll('video')].filter(v => v.networkState === 2 && v.readyState < 4);
    if (!films.length) { go(); return; }
    let left = films.length, started = false;
    const start = () => { if (!started) { started = true; go(); } };
    films.forEach(v => {
      let counted = false;
      const one = () => { if (counted) return; counted = true; if (--left <= 0) start(); };
      ['canplaythrough', 'ended', 'error'].forEach(type => v.addEventListener(type, one, { once: true }));
      if (v.readyState >= 4) one();
    });
    setTimeout(start, 20000);
  });

  let adapting = false;
  const adapt = (delayMs = 0) => {
    if (full || reduce || adapting || root.classList.contains('mid') || /[?&](mid|lite)\b/.test(q)) return;
    adapting = true;
    setTimeout(() => {
      const gaps = [];
      let last = 0;
      const step = t => {
        if (document.hidden) return;   /* a hidden tab says nothing about the phone */
        if (last) gaps.push(t - last);
        last = t;
        if (gaps.length < 90) { requestAnimationFrame(step); return; }
        /* the screen's own rhythm (60, 90 or 120 Hz) is about the 20th-percentile gap; "late" is 1.7 times that */
        const sorted = gaps.slice().sort((a, b) => a - b), beat = sorted[Math.floor(sorted.length * .2)];
        const late = gaps.filter(g => g > beat * 1.7).length / gaps.length;
        if (late > 1 / 3) {
          root.classList.add('mid');
          try { sessionStorage.setItem('dv-mid', '1'); } catch (e) { /* storage blocked */ }
        }
      };
      requestAnimationFrame(step);
    }, delayMs);
  };

  /* ---------- the opening film never holds the invitation hostage ----------
     Every film template has its opening film (video#film, #doorVideo in Padharo Sa) and a Skip button (#skip)
     that shows the invitation at once. On a slow connection (a phone on its post-quota 64 kbps, say: about
     8 KB/s) a 4-8 MB film cannot arrive, and the guest was left looking at the doors. So once the film has
     been asked to play: if it has not started moving after 10 s (at once where the phone itself reports a slow
     connection), or it stops for 8 s on the way, this presses Skip for the guest, and then stops the film's
     download, so the connection goes to the invitation's pictures instead. A paused, ended or skipped film,
     or a tab in the background, is left alone. */
  const slowNet = !!(conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '') || (conn.downlink > 0 && conn.downlink < .4));
  const filmGuard = () => {
    const video = document.getElementById('film') || document.getElementById('doorVideo');
    const skip = document.getElementById('skip');
    if (!video || !skip || video.tagName !== 'VIDEO') return;
    let armed = false, moved = false, best = 0, lastMove = 0, timer = 0;
    const stop = () => { clearInterval(timer); timer = 0; };
    const dropFilm = () => {
      if (!video.paused) return;
      try {
        video.preload = 'none';
        video.querySelectorAll('source').forEach(src => src.remove());
        video.removeAttribute('src');
        video.load();
      } catch (e) { /* the picture covers it anyway */ }
    };
    const check = () => {
      if (video.paused || video.ended) { stop(); return; }
      if (document.hidden) { lastMove = Date.now(); return; }
      if (video.currentTime > best + .05) { best = video.currentTime; lastMove = Date.now(); moved = true; return; }
      if (Date.now() - lastMove < (moved ? 8000 : slowNet ? 600 : 10000)) return;
      stop();
      skip.click();
      setTimeout(dropFilm, 2000);
    };
    video.addEventListener('play', () => {
      if (armed) return;
      armed = true;
      best = video.currentTime;
      lastMove = Date.now();
      timer = setInterval(check, 500);
    });
    /* where the phone already knows its connection is too slow for the film, the film is not downloaded at
       all: its few megabytes would only hold up the first picture. The tap then goes straight to the
       invitation (the guard above presses Skip). */
    if (slowNet) dropFilm();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', filmGuard, { once: true });
  else filmGuard();

  window.DV = Object.freeze({
    lite, reduce, slowNet, onScreen, pauseOffscreen, calendar, download, afterLoad, preloadLater, adapt,
    /* true from the start on a modest phone, or once DV.adapt has seen this one struggle */
    get mid() { return mid || root.classList.contains('mid'); }
  });
})();

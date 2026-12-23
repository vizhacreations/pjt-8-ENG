/*
  Dreamy Vibes RSVP client (the same file is in every template)
  ------------------------------------------------------------
  Sends a guest's reply to rsvp.endpoint and remembers it on this device so
  the guest sees their reply when they come back, and can change it.

  With the Dreamy Vibes API (endpoint '/api/rsvp/<slug>'):
    - the first reply is saved, and the server returns a private edit key
    - "Change my reply" updates that same reply instead of adding a second one
    - editLink() gives a link that opens the reply on any other phone
    - a Cloudflare Turnstile check runs quietly if rsvp.turnstileSiteKey is set
  Any other endpoint that accepts a JSON POST (Formspree, Apps Script) still works.
  With no endpoint, replies stay in the guest's own browser (demo mode).
*/
(function () {
  'use strict';

  const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  const FALLBACK_ERROR = 'We could not send your reply just now. Please try again in a moment.';

  function friendly(message) {
    const e = new Error(message);
    e.userMessage = message;
    return e;
  }

  function create({ endpoint, siteKey, storeKey, mount }) {
    const base = (endpoint || '').replace(/\/+$/, '');

    const store = {
      get() {
        try {
          const v = JSON.parse(localStorage.getItem(storeKey) || 'null');
          if (!v) return null;
          return v.data ? v : (v.name ? { data: v } : null); // older saves held only the form data
        } catch (_) { return null; }
      },
      set(v) { try { localStorage.setItem(storeKey, JSON.stringify(v)); } catch (_) { /* private mode */ } }
    };

    /* ---------- Turnstile (bot check) ---------- */
    let loading = null, widget = null, used = false, pending = null;
    const settle = (fn, value) => { if (pending) { const p = pending; pending = null; p[fn](value); } };

    function prepare() {
      if (!siteKey || !base || !mount) return Promise.resolve(null);
      if (loading) return loading;
      loading = new Promise((resolve, reject) => {
        const render = () => {
          widget = window.turnstile.render(mount, {
            sitekey: siteKey,
            appearance: 'interaction-only', // invisible unless Cloudflare needs the guest to tick a box
            execution: 'execute',
            callback: t => settle('resolve', t),
            'error-callback': () => settle('reject', new Error('turnstile')),
            'expired-callback': () => { used = true; }
          });
          resolve(widget);
        };
        if (window.turnstile) return render();
        const s = document.createElement('script');
        s.src = TURNSTILE_SRC;
        s.async = true;
        s.onload = render;
        s.onerror = () => { loading = null; reject(new Error('turnstile-load')); };
        document.head.appendChild(s);
      });
      return loading;
    }

    async function getTurnstileToken() {
      if (!siteKey) return undefined;
      try { await prepare(); } catch (_) { throw friendly('We could not load a quick security check. Please check your connection and try again.'); }
      return new Promise((resolve, reject) => {
        pending = { resolve, reject };
        if (used) window.turnstile.reset(widget); // each token works only once
        used = true;
        window.turnstile.execute(widget);
        setTimeout(() => settle('reject', new Error('turnstile-timeout')), 120000);
      }).catch(() => { throw friendly('We could not confirm you are not a robot. Please try again.'); });
    }

    /* ---------- network ---------- */
    async function call(method, url, body, editKey) {
      const headers = { 'Content-Type': 'application/json' };
      if (editKey) headers['X-Edit-Key'] = editKey;
      let res;
      try {
        res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
      } catch (_) {
        throw friendly('You seem to be offline. Please check your connection and try again.');
      }
      let data = {};
      try { data = await res.json(); } catch (_) { /* not JSON: fine for other endpoints */ }
      return { res, data };
    }

    /* send or update the reply; returns { data, id?, key? } */
    async function send(data, extra) {
      if (!base) { const saved = { data }; store.set(saved); return saved; }
      const prev = store.get();
      let result = null;
      if (prev && prev.id && prev.key) {
        result = await call('PUT', `${base}/${prev.id}`, { ...data, ...extra }, prev.key);
        if (result.res.status === 404) result = null; // the couple removed it: send it as a new reply
      }
      if (!result) {
        result = await call('POST', base, { ...data, ...extra, turnstileToken: await getTurnstileToken() });
      }
      if (!result.res.ok) throw friendly(result.data.error || FALLBACK_ERROR);
      const saved = result.data.editKey
        ? { data, id: result.data.id, key: result.data.editKey } // a new reply
        : { data, id: prev && prev.id, key: prev && prev.key }; // an update, or an endpoint without edit keys
      store.set(saved);
      return saved;
    }

    /* a link that reopens this reply on any device */
    function editLink() {
      const s = store.get();
      if (!s || !s.id || !s.key) return null;
      const u = new URL(location.href);
      u.search = '';
      u.hash = 'rsvp';
      u.searchParams.set('reply', `${s.id}.${s.key}`);
      return u.toString();
    }

    /* open the reply from ?reply=<id>.<key>, if the page was opened with one */
    async function fromLink() {
      const params = new URLSearchParams(location.search);
      const token = params.get('reply');
      if (!token || !base) return null;
      params.delete('reply');
      const clean = `${location.pathname}${params.toString() ? `?${params}` : ''}${location.hash}`;
      try { history.replaceState(null, '', clean); } catch (_) { /* ignore */ }
      const m = token.match(/^([A-Za-z0-9_-]{12})\.([A-Za-z0-9_-]{20,64})$/);
      if (!m) return null;
      const { res, data } = await call('GET', `${base}/${m[1]}`, null, m[2]).catch(() => ({ res: { ok: false }, data: {} }));
      if (!res.ok || !data.reply) return null;
      const saved = { data: data.reply, id: m[1], key: m[2] };
      store.set(saved);
      return saved;
    }

    return { send, prepare, editLink, fromLink, saved: () => store.get(), connected: Boolean(base) };
  }

  window.DreamyRSVP = { create };
})();

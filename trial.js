// The iPhone test page. It holds no company data and signs nobody in to the company: it only finds out what works on this phone.
(function () {
  const CFG = window.TRIAL_CONFIG, SAMPLE = window.TRIAL_SAMPLES;
  const store = { get: k => { try { return localStorage.getItem('trial.' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('trial.' + k, v); } catch { /* private mode */ } }, del: k => { try { localStorage.removeItem('trial.' + k); } catch { /* same */ } } };
  let lang = store.get('lang') || 'fa';
  const T = (fa, en) => lang === 'fa' ? fa : en;
  const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const results = {}; // id -> { state, text: [fa, en], note } — note goes in the report, always in English, never an address or a name
  const files = {};   // a picture or sound to show, on this phone only

  const TESTS = [
    { id: 'open', name: ['صفحه باز شد', 'The page opened'] },
    { id: 'home', name: ['روی صفحه اصلی', 'On the Home Screen'] },
    { id: 'server', name: ['ارتباط با سرور ما', 'Reaching our server'], run: server, button: ['دوباره', 'Try again'] },
    { id: 'locks', name: ['باز کردن پیام‌های قفل‌شده', 'Opening locked messages'], run: locks, button: ['دوباره', 'Try again'] },
    { id: 'keep', name: ['نگه داشتن کلید', 'Keeping a key'], help: ['برنامه را ببندید و بعداً دوباره باز کنید. باید بگوید کلید هنوز هست.', 'Close the app and open it again later. It should say the key is still here.'] },
    { id: 'offline', name: ['آماده برای بدون اینترنت', 'Ready to open without internet'], help: ['بعد از آماده شدن، حالت هواپیما را روشن کنید و برنامه را دوباره باز کنید.', 'Once ready, turn on airplane mode and open the app again.'] },
    { id: 'google', name: ['ورود با گوگل', 'Google sign-in'], run: google, button: ['ورود با گوگل', 'Sign in with Google'], help: ['رمز شما فقط به گوگل داده می‌شود. این صفحه شما را وارد برنامه شرکت نمی‌کند.', 'Your password goes only to Google. This page doesn’t sign you in to the company app.'] },
    { id: 'mic', name: ['میکروفون', 'Microphone'], run: mic, button: ['ضبط ۳ ثانیه', 'Record 3 seconds'], help: ['صدا فقط روی همین گوشی می‌ماند.', 'The sound stays on this phone.'] },
    { id: 'camera', name: ['دوربین', 'Camera'], camera: true, help: ['عکس فقط روی همین گوشی می‌ماند.', 'The photo stays on this phone.'] },
  ];

  const set = (id, state, fa, en, note) => { results[id] = { state, text: [fa, en], note: note || en }; draw(); };

  // ---------- drawing ----------
  const digits = s => lang === 'fa' ? s.replace(/(\d)\.(\d)/g, '$1٫$2').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) : s;
  function el(tag, props, ...kids) { const e = Object.assign(document.createElement(tag), props || {}); e.append(...kids.filter(k => k !== null && k !== undefined)); return e; }
  const STATE = { good: ['✓ درست', '✓ Works'], bad: ['✗ نشد', '✗ Failed'], wait: ['…', '…'], todo: ['آزمایش نشده', 'Not tried'] };

  function draw() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    const app = document.getElementById('app');
    const focus = document.activeElement && document.activeElement.id, at = scrollY;
    const cards = TESTS.map(t => {
      const r = results[t.id], state = r ? r.state : 'todo';
      const c = el('section', { className: 'card' },
        el('div', { className: 'head' }, el('h2', { textContent: T(...t.name) }), el('span', { className: 'state ' + (state === 'todo' ? 'wait' : state), textContent: T(...STATE[state]) })),
        r ? el('p', { textContent: t.id === 'google' ? T(...r.text) : digits(T(...r.text)) }) : null,
        t.help ? el('p', { className: 'small', textContent: T(...t.help) }) : null);
      if (t.run && (t.id !== 'server' && t.id !== 'locks' || state !== 'good')) c.append(el('button', { id: 'b-' + t.id, textContent: T(...t.button), disabled: state === 'wait', onclick: () => t.run() }));
      if (t.camera) {
        const input = el('input', { id: 'b-camera', type: 'file', accept: 'image/*', onchange: e => camera(e.target.files[0]) });
        input.setAttribute('capture', 'environment');
        c.append(el('label', { className: 'pick' }, T('عکس بگیرید', 'Take a photo'), input));
      }
      if (files[t.id]) c.append(t.id === 'mic' ? el('audio', { controls: true, src: files.mic }) : el('img', { src: files[t.id], alt: T('عکسی که گرفتید', 'The photo you took') }));
      return c;
    });
    app.replaceChildren(
      el('header', {}, el('h1', { textContent: T('آزمایش مَسداکو روی آیفون', 'MasdaCo iPhone test') }),
        el('button', { id: 'b-lang', className: 'quiet', textContent: T('English', 'فارسی'), onclick: () => { lang = T('en', 'fa'); store.set('lang', lang); draw(); } })),
      el('p', { className: 'small', textContent: T('هیچ اطلاعاتی از شرکت اینجا نیست. همه آزمایش‌ها را بزنید و در پایان گزارش را بفرستید.', 'There is no company data here. Try every test, then send the report at the end.') }),
      installed ? '' : el('section', { className: 'card' }, el('h2', { textContent: T('اول این کار را بکنید', 'Do this first') }),
        el('p', { textContent: T('در سافاری دکمه اشتراک‌گذاری را بزنید، \u2068«Add to Home Screen»\u2069 را انتخاب کنید و بعد برنامه را از صفحه اصلی باز کنید. اگر آن را نمی‌بینید، فهرست را پایین بکشید.',
          'In Safari press Share, choose “Add to Home Screen”, then open the app from the Home Screen. If you don’t see it, scroll the list down.') })),
      ...cards,
      el('section', { className: 'card' }, el('h2', { textContent: T('گزارش', 'Report') }),
        el('p', { className: 'small', textContent: T('نام، جیمیل، عکس یا صدا در آن نیست.', 'It has no name, Gmail, photo or sound in it.') }),
        el('textarea', { id: 'report', readOnly: true, rows: 12, value: report() }),
        el('button', { id: 'b-copy', textContent: T('کپی گزارش', 'Copy the report'), onclick: copy })));
    document.getElementById('report').setAttribute('aria-label', T('گزارش', 'Report'));
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    scrollTo(0, at);
  }

  function report() {
    const v = /OS (\d+[_\d]*) like Mac/.exec(navigator.userAgent);
    return ['MasdaCo iPhone test ' + CFG.version, v ? 'iOS ' + v[1].replace(/_/g, '.') : navigator.userAgent.slice(0, 120), `Screen ${innerWidth}x${innerHeight}`,
      ...TESTS.map(t => `${t.name[1]}: ${results[t.id] ? results[t.id].state.toUpperCase() + ' - ' + results[t.id].note : 'NOT TRIED'}`)].join('\n');
  }
  async function copy() {
    const b = document.getElementById('b-copy'), box = document.getElementById('report');
    try { await navigator.clipboard.writeText(box.value); b.textContent = T('کپی شد', 'Copied'); }
    catch { box.focus(); box.select(); b.textContent = T('متن انتخاب شد؛ کپی را بزنید', 'Selected: now press Copy'); }
  }
  const why = e => String(e && (e.name || e.message) || e).slice(0, 60);

  // ---------- the tests ----------
  async function server() {
    if (!CFG.serverUrl) return set('server', 'bad', 'نشانی سرور در این نسخه نیست.', 'This copy has no server address.');
    set('server', 'wait', 'در حال پرسیدن…', 'Asking…');
    const t0 = performance.now(), stop = new AbortController(), timer = setTimeout(() => stop.abort(), 40000);
    try {
      // An empty request. Plain text, so the browser asks no permission first (Google can't answer that question). A refusal is the right answer.
      const r = await fetch(CFG.serverUrl, { method: 'POST', body: '{}', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', redirect: 'follow', signal: stop.signal });
      const a = await r.json(), s = ((performance.now() - t0) / 1000).toFixed(1);
      if (a.ok !== false || a.error !== 'bad_request') throw new Error('unexpected answer');
      set('server', 'good', `سرور در ${s} ثانیه پاسخ داد.`, `The server answered in ${s} seconds.`);
    } catch (e) { set('server', 'bad', 'پاسخی نیامد: ' + why(e), 'No answer: ' + why(e)); }
    finally { clearTimeout(timer); }
  }

  async function locks() {
    set('locks', 'wait', 'چند ثانیه صبر کنید…', 'A few seconds…');
    try {
      const s = SAMPLE, key = await Locks.aes(Locks.bytes(s.key));
      if (await Locks.unlockText(key, s.place, s.writer, s.locked) !== s.words) throw new Error('message');
      if (Locks.b64(await Locks.openKey(s.public, await Locks.privateKey(s.public, s.private), s.grant, s.grantWords)) !== s.key) throw new Error('key');
      const t0 = performance.now();
      if (await Locks.openVault(s.typedAs, { publicKey: s.vaultPublic, sealed: s.sealed, salt: s.salt, iterations: s.iterations }) !== s.vaultPrivate) throw new Error('phrase');
      const sec = ((performance.now() - t0) / 1000).toFixed(1);
      set('locks', 'good', `هر سه نمونه باز شد. قفل کلمه‌ها ${sec} ثانیه طول کشید.`, `All three samples opened. The key words took ${sec} seconds.`);
    } catch (e) { set('locks', 'bad', 'باز نشد: ' + why(e), 'Did not open: ' + why(e)); }
  }

  const db = (mode, act) => new Promise((ok, no) => {
    const o = indexedDB.open('masdaco-trial', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('kept');
    o.onerror = () => no(o.error);
    o.onsuccess = () => {
      const tx = o.result.transaction('kept', mode), r = act(tx.objectStore('kept'));
      tx.oncomplete = () => { o.result.close(); ok(r.result); };
      tx.onerror = tx.onabort = () => { o.result.close(); no(tx.error); };
    };
  });
  async function keep() {
    try {
      const persisted = navigator.storage && navigator.storage.persist ? await navigator.storage.persist() : 'unknown';
      const k = await db('readonly', s => s.get('key'));
      if (!k) {
        const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
        const box = await Locks.lock(key, new TextEncoder().encode('still here'), 'keep');
        await db('readwrite', s => s.put({ key, box, since: Date.now(), opens: 1 }, 'key'));
        // This marker outlives nothing on purpose: if it is here while the key is gone, the phone threw the key away.
        const before = store.get('kept'); store.set('kept', '1');
        return before ? set('keep', 'bad', 'کلید قبلی پاک شده بود.', 'The earlier key was gone.', `The earlier key was gone, persisted=${persisted}`)
          : set('keep', 'wait', 'کلید تازه ساخته شد. ببندید و دوباره باز کنید.', 'A new key was made. Close and open again.', `Made just now, persisted=${persisted}`);
      }
      if (new TextDecoder().decode(await Locks.unlock(k.key, k.box, 'keep')) !== 'still here') throw new Error('changed');
      k.opens++;
      await db('readwrite', s => s.put(k, 'key'));
      const h = Math.floor((Date.now() - k.since) / 3600000);
      set('keep', 'good', `کلید هنوز هست. این باز شدن شماره ${k.opens} است.`, `The key is still here. This is opening number ${k.opens}.`, `Kept for ${h} h, opening ${k.opens}, persisted=${persisted}`);
    } catch (e) { set('keep', 'bad', 'کلید نگه داشته نشد: ' + why(e), 'The key was not kept: ' + why(e)); }
  }

  async function offline() {
    if (!('serviceWorker' in navigator)) return set('offline', 'bad', 'این مرورگر نمی‌تواند.', 'This browser can’t.');
    try {
      await navigator.serviceWorker.register('sw.js');
      await navigator.serviceWorker.ready;
      if (navigator.onLine) set('offline', 'good', 'آماده است.', 'Ready.');
      else set('offline', 'good', 'همین حالا بدون اینترنت باز شد.', 'It opened without internet just now.');
    } catch (e) { set('offline', 'bad', 'نشد: ' + why(e), 'Failed: ' + why(e)); }
  }

  // ---------- Google: a full page, not a pop-up (as in DuoCal) ----------
  const here = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const random = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('');
  function google() {
    if (!CFG.clientId) return set('google', 'bad', 'شناسه گوگل هنوز در این نسخه نیست.', 'This copy has no Google ID yet.');
    const state = random(), nonce = random();
    store.set('signin', JSON.stringify({ state, nonce, t: Date.now(), installed }));
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: CFG.clientId, redirect_uri: here(), response_type: 'id_token', scope: 'openid email', state, nonce, prompt: 'select_account' }));
  }
  function backFromGoogle() {
    const saved = (() => { try { return JSON.parse(store.get('signin')); } catch { return null; } })();
    if (!/[#&](id_token|error)=/.test(location.hash)) {
      if (saved) { store.del('signin'); set('google', 'bad', 'پاسخ گوگل به این پنجره برنگشت.', 'Google’s answer did not come back to this window.'); }
      return;
    }
    const h = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', here()); // out of the address bar at once
    store.del('signin');
    if (!saved) return set('google', 'bad', 'پاسخ گوگل در پنجره دیگری باز شد.', 'Google’s answer opened in a different window.');
    if (saved.state !== h.get('state') || Date.now() - saved.t > 600000) return set('google', 'bad', 'پاسخ مال این ورود نبود.', 'The answer was not for this sign-in.');
    if (h.get('error')) return set('google', 'bad', 'گوگل نپذیرفت: ' + h.get('error').slice(0, 40), 'Google refused: ' + h.get('error').slice(0, 40));
    try {
      const p = JSON.parse(new TextDecoder().decode(Locks.bytes(h.get('id_token').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))));
      if (p.aud !== CFG.clientId || p.nonce !== saved.nonce || !(p.exp * 1000 > Date.now())) throw new Error('not ours');
      const ok = saved.installed === installed;
      set('google', ok ? 'good' : 'bad', (ok ? 'گوگل شما را شناخت: ' : 'ورود شد ولی در پنجره دیگری: ') + '\u2068' + p.email + '\u2069', (ok ? 'Google knows you: ' : 'Signed in, but in another window: ') + p.email,
        (ok ? 'Came back to the same window' : 'Came back to another window') + `, home screen=${installed}`);
    } catch (e) { set('google', 'bad', 'پاسخ درست نبود: ' + why(e), 'The answer was not right: ' + why(e)); }
  }

  async function mic() {
    set('mic', 'wait', 'حرف بزنید…', 'Say something…');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ['audio/mp4', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined), parts = [];
      rec.ondataavailable = e => parts.push(e.data);
      const done = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = e => no(e.error || e); });
      rec.start(); setTimeout(() => rec.state !== 'inactive' && rec.stop(), 3000);
      await done;
      const sound = new Blob(parts, { type: rec.mimeType });
      if (!sound.size) throw new Error('empty');
      if (files.mic) URL.revokeObjectURL(files.mic);
      files.mic = URL.createObjectURL(sound);
      const kb = Math.ceil(sound.size / 1024);
      set('mic', 'good', 'ضبط شد. پخش کنید و گوش دهید.', 'Recorded. Play it and listen.', `Recorded ${kb} KB as ${rec.mimeType}`);
    } catch (e) { set('mic', 'bad', 'نشد: ' + why(e), 'Failed: ' + why(e)); }
    finally { if (stream) stream.getTracks().forEach(t => t.stop()); }
  }

  async function camera(file) {
    if (!file) return;
    if (files.camera) URL.revokeObjectURL(files.camera);
    files.camera = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = files.camera; await img.decode();
      set('camera', 'good', 'عکس رسید.', 'The photo arrived.', `${file.type || 'unknown type'}, ${Math.ceil(file.size / 1024)} KB, ${img.naturalWidth}x${img.naturalHeight}`);
    } catch (e) { set('camera', 'bad', 'عکس باز نشد: ' + why(e), 'The photo did not open: ' + why(e)); }
  }

  // ---------- start ----------
  set('open', 'good', 'باز شد.', 'It opened.');
  set('home', installed ? 'good' : 'wait', installed ? 'از صفحه اصلی باز شده است.' : 'هنوز در مرورگر است.', installed ? 'Opened from the Home Screen.' : 'Still in the browser.');
  backFromGoogle();
  keep().then(offline).then(server).then(locks);
})();

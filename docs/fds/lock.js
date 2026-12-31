/* Shop password.
   The real lock is the database rule: it lets only the shop's account read and write.
   This screen is how a shop phone signs in as that account. It stays signed in until
   someone logs out on the phone or the password is changed. */
(function () {
  'use strict';
  let o = null, box = null, mode = '';
  const flag = () => 'shoplock_out_' + o.id, mailKey = () => 'shoplock_mail_' + o.id;
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* the shop account this phone is signed in with, '' when it is only anonymous */
  function account() { const u = o && o.auth().currentUser; return (u && !u.isAnonymous && u.email) ? u.email : ''; }

  /* wait for the saved sign-in; only a phone with none signs in anonymously, so a shop login is never replaced */
  function start(opts) {
    o = opts;
    const a = o.auth();
    return new Promise(res => { let off = null; off = a.onAuthStateChanged(u => { setTimeout(() => off && off(), 0); res(u); }); })
      .then(u => u || a.signInAnonymously().catch(e => console.warn('auth', e)))
      .then(() => { if (get(flag()) && !account()) show('out'); });
  }
  /* the database said no: ask for the password */
  function refused(e) {
    const s = ((e && e.code) || '') + ' ' + ((e && e.message) || '');
    if (!o || !/permission/i.test(s)) return;
    /* a weak connection can leave the phone with no sign-in at all: try once more before asking for a password */
    const tried = 'shoplock_retry_' + o.id;
    let again = false;
    try { again = !o.auth().currentUser && !sessionStorage.getItem(tried); if (again) sessionStorage.setItem(tried, '1'); } catch (x) {}
    if (again) o.auth().signInAnonymously().then(() => location.reload(), () => show('refused'));
    else show('refused');
  }
  function why(e) {
    const s = ((e && e.code) || '') + ' ' + ((e && e.message) || '');
    if (/too-many|TOO_MANY/i.test(s)) return 'Too many tries. Wait a few minutes and try again.';
    if (/network/i.test(s)) return 'No internet. Try again when you are online.';
    if (/operation-not-allowed|PASSWORD_LOGIN_DISABLED/i.test(s)) return 'Email/Password sign-in is not switched on yet in Firebase (Authentication → Sign-in method).';
    if (/invalid-email/i.test(s)) return 'That email does not look right.';
    if (/user-disabled/i.test(s)) return 'This account is switched off.';
    if (/wrong-password|user-not-found|invalid-credential|invalid-login|INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|internal-error/i.test(s)) return 'Email or password is wrong.';
    return 'Could not sign in. ' + ((e && e.message) || '');
  }

  const CSS = '#shopLock{position:fixed;inset:0;z-index:100000;background:#F3F6FA;overflow:auto;display:flex;padding:18px;font-family:inherit;color:#0F172A}' +
    '#shopLock .slc{margin:auto;width:100%;max-width:380px;background:#fff;border-radius:20px;padding:24px 20px;box-shadow:0 10px 40px rgba(15,23,42,.12);text-align:center;box-sizing:border-box}' +
    '#shopLock h2{margin:6px 0 6px;font-size:21px}#shopLock p{margin:0 0 14px;font-size:13px;line-height:1.5;color:#475569}' +
    '#shopLock input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px 13px;border:2px solid #E2E8F0;border-radius:12px;margin-bottom:10px;background:#fff;color:#0F172A}' +
    '#shopLock .slpw{position:relative}#shopLock .slpw input{padding-right:64px}' +
    '#shopLock .slpw button{position:absolute;right:6px;top:7px;border:0;background:none;font:inherit;font-size:12px;font-weight:700;color:#475569;padding:8px;cursor:pointer}' +
    '#shopLock .slb{display:block;width:100%;font:inherit;font-size:15px;font-weight:800;border:0;border-radius:13px;padding:13px;margin-top:8px;cursor:pointer}' +
    '#shopLock .slgo{color:#fff}#shopLock .sl2{background:#EEF2F7;color:#0F172A}' +
    '#shopLock .sll{background:none;border:0;font:inherit;font-size:13px;font-weight:700;color:#475569;margin-top:12px;cursor:pointer;text-decoration:underline}' +
    '#shopLock .slm{font-size:13px;line-height:1.5;margin-top:10px;font-weight:700;color:#B91C1C;min-height:1px}#shopLock .slm.ok{color:#15803D}' +
    '#shopLock textarea{width:100%;box-sizing:border-box;height:160px;font:11px/1.4 monospace;margin-top:10px}';

  function close() { if (box) box.remove(); box = null; mode = ''; }
  function frame(html) {
    if (!document.getElementById('shopLockCss')) {
      const st = document.createElement('style'); st.id = 'shopLockCss'; st.textContent = CSS; document.head.appendChild(st);
    }
    if (!box) { box = document.createElement('div'); box.id = 'shopLock'; box.setAttribute('role', 'dialog'); document.body.appendChild(box); }
    box.innerHTML = '<div class="slc"><div style="font-size:34px" aria-hidden="true">🔒</div>' + html + '</div>';
  }
  function msg(t, ok) { const m = box && box.querySelector('.slm'); if (m) { m.textContent = t; m.className = 'slm' + (ok ? ' ok' : ''); } }
  function color() { box.querySelectorAll('.slgo').forEach(b => { b.style.background = o.color; }); }
  const on = (sel, fn) => { const el = box.querySelector(sel); if (el) el.onclick = fn; };

  /* kind: 'refused' (database said no) · 'out' (logged out on this phone) · 'manage' (opened from More) */
  function show(kind) {
    if (box && (mode === kind || (kind !== 'manage' && mode !== 'manage'))) return;   /* keep what is being typed */
    mode = kind;
    if (kind === 'manage' && account()) return signedIn();
    if (kind === 'refused' && account()) return wrongAccount();
    form(kind);
  }
  function form(kind) {
    frame('<h2>Shop password</h2><p>' + (kind === 'manage'
      ? 'Sign in with the shop email and password that was made in Firebase.'
      : esc(o.name) + ' is locked. Enter the shop email and password. You only do this once on this phone.') + '</p>' +
      '<form><input type="email" id="slMail" placeholder="Shop email" autocomplete="username" required>' +
      '<div class="slpw"><input type="password" id="slPass" placeholder="Password" autocomplete="current-password" required><button type="button" id="slEye">Show</button></div>' +
      '<button type="submit" class="slb slgo" id="slGo">Sign in</button></form>' +
      (kind === 'manage' ? '<button type="button" class="slb sl2" id="slX">Close</button>' : '') +
      '<button type="button" class="sll" id="slForgot">Forgot password?</button>' +
      (kind === 'refused' ? ' &nbsp; <button type="button" class="sll" id="slRetry">Try again</button>' : '') +
      '<div class="slm" aria-live="polite"></div>');
    color();
    const mail = box.querySelector('#slMail'), pass = box.querySelector('#slPass');
    mail.value = get(mailKey()) || '';
    on('#slEye', () => { const hide = pass.type === 'text'; pass.type = hide ? 'password' : 'text'; box.querySelector('#slEye').textContent = hide ? 'Show' : 'Hide'; });
    on('#slX', close);
    on('#slRetry', () => location.reload());
    box.querySelector('form').onsubmit = ev => {
      ev.preventDefault();
      const go = box.querySelector('#slGo'); go.disabled = true; msg('');
      o.auth().signInWithEmailAndPassword(mail.value.trim(), pass.value)
        .then(() => { put(mailKey(), mail.value.trim()); put(flag(), null); msg('Signed in. Opening…', true); location.reload(); })
        .catch(e => { go.disabled = false; msg(why(e)); });
    };
    on('#slForgot', () => {
      const m = mail.value.trim();
      if (!m) { msg('Type the shop email first.'); return; }
      o.auth().sendPasswordResetEmail(m)
        .then(() => msg('If that is the shop email, a reset link is on its way. Check spam too.', true))
        .catch(e => msg(why(e)));
    });
  }
  function signedIn() {
    frame('<h2>Shop password</h2><p>This phone is signed in as <b>' + esc(account()) + '</b>.</p>' +
      (o.status ? '<p id="slStatus">' + esc(o.status()) + '</p>' : '') +
      '<button type="button" class="slb slgo" id="slCopy">Copy database rules</button>' +
      '<button type="button" class="slb sl2" id="slOut">Log out of this phone</button>' +
      '<button type="button" class="slb sl2" id="slX">Close</button><div class="slm" aria-live="polite"></div>');
    color();
    on('#slX', close);
    on('#slOut', logout);
    on('#slCopy', () => {
      const text = o.rules(account().replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
      const byHand = () => {
        let t = box.querySelector('textarea');
        if (!t) { t = document.createElement('textarea'); box.querySelector('.slc').appendChild(t); }
        t.value = text; t.focus(); t.select(); msg('Select all of this text and copy it.');
      };
      if (navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(text).then(() => msg('Copied. Paste it in Firebase → Realtime Database → Rules → Publish.', true), byHand);
      else byHand();
    });
  }
  function wrongAccount() {
    frame('<h2>Not allowed</h2><p>The database did not accept this sign-in (<b>' + esc(account()) + '</b>). This happens when the password was changed, or the database rules name a different email.</p>' +
      '<button type="button" class="slb slgo" id="slOut">Sign in again</button>' +
      '<button type="button" class="slb sl2" id="slAgain">Try again</button><div class="slm" aria-live="polite"></div>');
    color();
    on('#slAgain', () => location.reload());
    on('#slOut', () => o.auth().signOut().then(() => location.reload()));
  }
  function logout() {
    if (!confirm('Log out of this phone?\n\nIt will ask for the shop password again.')) return;
    put(flag(), '1');
    o.auth().signOut().then(() => location.reload()).catch(e => msg(why(e)));
  }

  window.ShopLock = { start: start, refused: refused, account: account, open: () => show('manage') };
})();

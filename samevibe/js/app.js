import { CONFIG } from './config.js';
import {
  INTEREST_CATEGORIES, INTERESTS, interestLabel, LIFESTYLE, lifestyleLabel, GENDERS, REPORT_REASONS,
  COUNTRIES, CITY_SUGGESTIONS, ROOM_CATEGORIES, ROOM_LANGS, label,
  LEVELS, EXCHANGE_ROOMS, exchangePair, dailyTopic,
} from './data.js';
import { t, tn, getLang, setLang, locale, LANGS, countryName, flagOf, slugify, legal, pick } from './i18n.js';
import { DemoBackend, ageFrom } from './backend-demo.js';
import { attachSwipe } from './swipe.js';

// ---------------------------------------------------------------------
// Stato e utilità
// ---------------------------------------------------------------------
const S = {
  be: null, user: null, profile: null,
  tab: 'discover', candidates: [], matches: [], chat: null,
  draft: null, step: 0, editMode: false, unread: new Set(), roomLang: null,
};
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = sel => app.querySelector(sel);
const genderLabel = id => { const g = GENDERS.find(x => x.id === id); return g ? label(g) : id; };
const placeOf = p => [p.city, p.country && p.country !== (S.profile && S.profile.country) ? countryName(p.country) : ''].filter(Boolean).join(', ');

function toast(msg, ms = 2600) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms);
}
function ask(msg, okLabel = t('confirm'), danger = true) {
  return new Promise(res => {
    const el = document.createElement('div');
    el.className = 'overlay sheet-wrap';
    el.innerHTML = `<div class="sheet small-sheet"><div class="sheet-body">
      <p class="bio">${esc(msg)}</p>
      <button class="btn primary ok ${danger ? 'danger' : ''}">${esc(okLabel)}</button>
      <button class="btn ghost no">${t('cancel')}</button></div></div>`;
    document.body.appendChild(el);
    const done = v => { el.remove(); res(v); };
    el.querySelector('.ok').onclick = () => done(true);
    el.querySelector('.no').onclick = () => done(false);
    el.onclick = e => { if (e.target === el) done(false); };
  });
}
async function guard(fn, btn) {
  if (btn) btn.disabled = true;
  try { return await fn(); }
  catch (e) { console.error(e); toast(e.message || t('err_generic')); }
  finally { if (btn) btn.disabled = false; }
}
function timeLabel(iso) {
  const d = new Date(iso), now = new Date();
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
}
const photo = p => (p.photos && p.photos[0]) || '';
const LANG = id => LANGS.find(x => x.id === id) || { id, name: id, flag: '🌐' };
const exchangeName = id => { const [a, b] = exchangePair(id); return `${LANG(a).name} ⇄ ${LANG(b).name}`; };
const exchangeFlags = id => { const [a, b] = exchangePair(id); return `${LANG(a).flag}${LANG(b).flag}`; };

// Confronto parola per parola tra frase originale e correzione (per evidenziare cosa è cambiato)
function wordDiff(a, b) {
  const A = String(a).trim().split(/\s+/), B = String(b).trim().split(/\s+/);
  const n = A.length, m = B.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const oldOut = [], newOut = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { oldOut.push(esc(A[i])); newOut.push(esc(B[j])); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { oldOut.push(`<del>${esc(A[i])}</del>`); i++; }
    else { newOut.push(`<mark>${esc(B[j])}</mark>`); j++; }
  }
  while (i < n) oldOut.push(`<del>${esc(A[i++])}</del>`);
  while (j < m) newOut.push(`<mark>${esc(B[j++])}</mark>`);
  return { old: oldOut.join(' '), new: newOut.join(' ') };
}
// Corpo di una correzione: "testo corretto" + eventuale "\n💬 spiegazione"
const splitCorrection = body => { const k = String(body).indexOf('\n💬 '); return k < 0 ? [body, ''] : [body.slice(0, k), body.slice(k + 3)]; };

// Donazioni: sul web link Ko-fi; nell'app del Play Store i link a pagamenti esterni
// non sono ammessi da Google, quindi lì si usa la fatturazione di Google Play (tips.js).
const IS_STORE_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
let TIPS_OK = false;
const coffeeBanner = () => {
  if (IS_STORE_APP) {
    if (!TIPS_OK) return '';
    return `<button class="coffee tip" type="button"><span>☕</span><span><b>${t('free_for_all', { app: esc(CONFIG.APP_NAME) })}</b> ${t('buy_coffee')}</span></button>`;
  }
  return `<a class="coffee" href="${esc(CONFIG.DONATE_URL)}" target="_blank" rel="noopener">
    <span>☕</span><span><b>${t('free_for_all', { app: esc(CONFIG.APP_NAME) })}</b> ${t('buy_coffee_kofi')}</span></a>`;
};

async function openTipSheet() {
  const { getTips, buyTip } = await import('./tips.js');
  const el = document.createElement('div');
  el.className = 'overlay sheet-wrap';
  el.innerHTML = `<div class="sheet small-sheet"><button class="close" aria-label="${t('close')}">×</button>
    <div class="sheet-body tip-body">
      <div class="tip-cup">☕</div>
      <h2>${t('support_app', { app: esc(CONFIG.APP_NAME) })}</h2>
      <p class="muted">${t('support_text')}</p>
      <div class="tips-list"><div class="loader"></div></div>
      <p class="fine">${t('support_fine')}</p>
    </div></div>`;
  document.body.appendChild(el);
  el.querySelector('.close').onclick = () => el.remove();
  el.onclick = e => { if (e.target === el) el.remove(); };
  const list = el.querySelector('.tips-list');
  const tips = await getTips();
  if (!tips.length) { list.innerHTML = `<p class="muted">${t('tips_unavailable')}</p>`; return; }
  const names = { tip_caffe: t('tip_coffee'), tip_dolce: t('tip_cake'), tip_regalo: t('tip_gift') };
  list.innerHTML = tips.map(x => `<button class="tip-btn" data-id="${esc(x.id)}"><span>${x.icon} ${esc(names[x.id] || x.label)}</span><b>${esc(x.price)}</b></button>`).join('');
  list.querySelectorAll('.tip-btn').forEach(b => b.onclick = () => guard(async () => {
    const err = await buyTip(b.dataset.id);
    if (err) toast(err); else el.remove();
  }, b));
}
document.addEventListener('click', e => { if (e.target.closest('.coffee.tip')) openTipSheet(); });

// Ridimensiona e comprime una foto prima di caricarla (max 1080px, JPEG)
async function compressImage(file, max = 1080, quality = 0.82) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(res => c.toBlob(res, 'image/jpeg', quality));
  } finally { URL.revokeObjectURL(url); }
}

const LOGO_SVG = `<svg viewBox="0 0 100 100" width="70" height="70" aria-hidden="true">
  <path d="M12 44c10-16 20-16 30 0s20 16 30 0 14-10 16-8" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
  <path d="M12 62c10-16 20-16 30 0s20 16 30 0 14-10 16-8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="9" stroke-linecap="round"/>
</svg>`;

const langSelect = cls => `<select class="lang-select ${cls || ''}" aria-label="${t('app_language')}">${LANGS.map(l => `<option value="${l.id}" ${l.id === getLang() ? 'selected' : ''}>${l.flag} ${l.name}</option>`).join('')}</select>`;

// ---------------------------------------------------------------------
// Avvio
// ---------------------------------------------------------------------
async function boot() {
  const params = new URLSearchParams(location.search);
  const inv = params.get('invito') || params.get('invite');
  if (inv) {
    try { localStorage.setItem('sv-invite', inv.slice(0, 20)); } catch (e) { /* ignora */ }
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* ignora */ }
  }
  document.title = CONFIG.APP_NAME;
  if (IS_STORE_APP && CONFIG.STORE_TIPS) {
    import('./tips.js').then(m => m.initTips(() => toast(t('tip_thanks'), 4000)))
      .then(ok => { TIPS_OK = !!ok; if (ok && S.profile && !S.chat) renderMain(); }).catch(() => {});
  }
  if (CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY) {
    const { SupabaseBackend } = await import('./backend-supabase.js');
    S.be = new SupabaseBackend(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  } else {
    S.be = new DemoBackend();
  }
  await guard(async () => {
    S.user = await S.be.init();
    if (S.user) S.profile = await S.be.getMyProfile();
    if (S.profile && S.profile.ui_lang) setLang(S.profile.ui_lang);
    if (S.profile && S.be.moderationStatus) {
      const ms = await S.be.moderationStatus();
      S.banned = ms && ms.banned_until ? ms.banned_until : null;
    }
  });
  route();
}

function route() {
  if (!S.user) return renderWelcome();
  if (!S.profile) return startWizard(false);
  startLive();
  renderMain();
}

let liveOff = null;
function startLive() {
  if (liveOff) return;
  liveOff = S.be.subscribe({
    onMessage: msg => {
      if (S.chat && S.chat.match.id === msg.match_id) {
        S.chat.messages.push(msg);
        renderChatMessages(true);
      } else {
        S.unread.add(msg.match_id);
        const m = S.matches.find(x => x.id === msg.match_id);
        if (m) m.lastMessage = msg;
        toast(m ? t('new_message_from', { name: m.other.name }) : t('new_message'));
        if (!S.chat) renderMain();
      }
    },
    onMatch: match => {
      if (!S.matches.find(m => m.id === match.id)) S.matches.unshift({ ...match, lastMessage: null });
      showMatch(match);
    },
  });
}

// ---------------------------------------------------------------------
// Benvenuto e accesso
// ---------------------------------------------------------------------
function renderWelcome() {
  app.innerHTML = `
  <section class="screen welcome">
    <div class="welcome-lang">${langSelect()}</div>
    <div class="welcome-art">
      <div class="bubble b1">🎸</div><div class="bubble b2">🍕</div><div class="bubble b3">🏔️</div>
      <div class="bubble b4">📚</div><div class="bubble b5">🐶</div>
      <div class="logo-heart">${LOGO_SVG}</div>
    </div>
    <h1 class="brand">${esc(CONFIG.APP_NAME)}</h1>
    <p class="tagline">${t('tagline')}<br><b>${t('free_forever')}</b></p>
    ${S.be.isDemo ? `<p class="demo-pill">${t('demo_pill')}</p>` : ''}
    <div class="stack">
      <button class="btn primary" data-go="register">${t('create_account')}</button>
      <button class="btn ghost" data-go="login">${t('have_account')}</button>
    </div>
    <p class="fine">${t('adults_only')} · <a href="${legal('privacy')}" target="_blank">${t('privacy')}</a> · <a href="${legal('terms')}" target="_blank">${t('rules')}</a></p>
  </section>`;
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => renderAuth(b.dataset.go));
  $('.lang-select').onchange = e => { setLang(e.target.value); renderWelcome(); };
}

function renderAuth(mode) {
  const reg = mode === 'register';
  app.innerHTML = `
  <section class="screen auth">
    <button class="back" aria-label="${t('back')}">←</button>
    <h2>${reg ? t('create_your_account') : t('welcome_back')}</h2>
    ${S.be.isDemo ? `<p class="muted">${t('demo_any_email')}</p>` : ''}
    <form class="form" novalidate>
      <label>${t('email')}<input name="email" type="email" autocomplete="email" required></label>
      <label>${t('password')}<input name="password" type="password" minlength="6" autocomplete="${reg ? 'new-password' : 'current-password'}" required></label>
      ${reg ? `
      <label class="check"><input type="checkbox" name="adult" required> ${t('declare_adult')}</label>
      <label class="check"><input type="checkbox" name="terms" required> <span>${t('accept_terms', { terms: `<a href="${legal('terms')}" target="_blank">${t('community_rules')}</a>`, privacy: `<a href="${legal('privacy')}" target="_blank">${t('privacy_policy')}</a>` })}</span></label>` : ''}
      <button class="btn primary" type="submit">${reg ? t('sign_up') : t('log_in')}</button>
      ${reg ? '' : `<button type="button" class="link forgot">${t('forgot_password')}</button>`}
    </form>
  </section>`;
  $('.back').onclick = renderWelcome;
  const f = $('form');
  const forgot = $('.forgot');
  if (forgot) forgot.onclick = () => guard(async () => {
    if (!f.email.value) return toast(t('enter_email_first'));
    await S.be.resetPassword(f.email.value.trim());
    toast(t('reset_sent'));
  });
  f.onsubmit = e => {
    e.preventDefault();
    const email = f.email.value.trim(), password = f.password.value;
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast(t('invalid_email'));
    if (password.length < 6) return toast(t('password_short'));
    if (reg && (!f.adult.checked || !f.terms.checked)) return toast(t('confirm_both'));
    guard(async () => {
      const user = reg ? await S.be.signUp(email, password) : await S.be.signIn(email, password);
      if (!user) { toast(t('check_email_confirm'), 5000); return renderAuth('login'); }
      S.user = user;
      S.profile = await S.be.getMyProfile();
      if (S.profile && S.profile.ui_lang) setLang(S.profile.ui_lang);
      route();
    }, f.querySelector('[type=submit]'));
  };
}

// ---------------------------------------------------------------------
// Creazione / modifica profilo (procedura a passi)
// ---------------------------------------------------------------------
const STEP_KEYS = ['step_about', 'step_photos', 'step_interests', 'step_lifestyle', 'step_looking'];

function guessCountry() {
  const l = (navigator.language || '').split('-')[1];
  if (l && COUNTRIES.includes(l.toUpperCase())) return l.toUpperCase();
  return { it: 'IT', es: 'ES', fr: 'FR', de: 'DE', pt: 'PT', en: 'GB' }[getLang()] || '';
}

function startWizard(edit, step = 0) {
  S.editMode = edit;
  S.step = step;
  const cc = guessCountry();
  S.draft = edit ? JSON.parse(JSON.stringify(S.profile)) : {
    name: '', birthdate: '', gender: '', nationality: cc, country: cc, city: '', bio: '', photos: [],
    languages: [getLang()], native_lang: getLang(), learning: [], interests: [], lifestyle: {}, interested_in: [], age_min: 18, age_max: 60,
  };
  S.draft.languages ||= [getLang()];
  S.draft.native_lang ||= getLang();
  S.draft.learning ||= [];
  renderWizard();
}

function renderWizard() {
  const d = S.draft, st = S.step, last = st === STEP_KEYS.length - 1;
  app.innerHTML = `
  <section class="screen wizard">
    <header class="wiz-head">
      <button class="back" aria-label="${t('back')}">←</button>
      <div class="progress">${STEP_KEYS.map((_, i) => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>
      <span class="muted small">${st + 1}/${STEP_KEYS.length}</span>
    </header>
    <h2>${t(STEP_KEYS[st])}</h2>
    <div class="wiz-body">${wizardStep(st, d)}</div>
    <footer class="wiz-foot">
      ${S.editMode ? `<button class="btn primary save">${t('save')}</button>` : `<button class="btn primary next">${last ? t('start_meeting') : t('continue')}</button>`}
    </footer>
  </section>`;
  $('.back').onclick = () => {
    if (S.editMode) return renderMain();
    if (st === 0) return guard(async () => { await S.be.signOut(); S.user = null; renderWelcome(); });
    collectStep(); S.step--; renderWizard();
  };
  bindStep(st);
  const next = $('.next'), save = $('.save');
  if (next) next.onclick = () => { collectStep(); const err = validateStep(st); if (err) return toast(err); if (last) finishWizard(next); else { S.step++; renderWizard(); window.scrollTo(0, 0); } };
  if (save) save.onclick = () => { collectStep(); const err = validateStep(st); if (err) return toast(err); finishWizard(save); };
}

const countryOptions = sel => {
  const list = COUNTRIES.map(c => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], locale()));
  return `<option value="">${t('choose')}</option>` + list.map(([c, n]) => `<option value="${c}" ${sel === c ? 'selected' : ''}>${flagOf(c)} ${esc(n)}</option>`).join('');
};
const cityDatalist = cc => (CITY_SUGGESTIONS[cc] || []).map(c => `<option value="${esc(c)}">`).join('');

function wizardStep(st, d) {
  if (st === 0) {
    const maxDate = new Date(); maxDate.setFullYear(maxDate.getFullYear() - 18);
    return `
    <div class="form">
      <label>${t('name')}<input name="name" maxlength="40" value="${esc(d.name)}" placeholder="${t('name_ph')}"></label>
      <label>${t('birthdate')}<input name="birthdate" type="date" max="${maxDate.toISOString().slice(0, 10)}" value="${esc(d.birthdate)}"></label>
      <div class="field"><span>${t('i_am')}</span><div class="seg">${GENDERS.map(g => `<button type="button" data-gender="${g.id}" class="${d.gender === g.id ? 'on' : ''}">${label(g)}</button>`).join('')}</div></div>
      <label>${t('nationality')}<select name="nationality">${countryOptions(d.nationality)}</select></label>
      <label>${t('country_live')}<select name="country">${countryOptions(d.country)}</select></label>
      <label>${t('city')}<input name="city" maxlength="60" list="city-list" autocomplete="off" value="${esc(d.city)}" placeholder="${t('city_ph')}"><datalist id="city-list">${cityDatalist(d.country)}</datalist></label>
      <div class="field"><span>${t('languages_spoken')}</span><small class="muted">${t('languages_hint')}</small>
        <div class="chips">${LANGS.map(l => `<button type="button" class="chip ${d.languages.includes(l.id) ? 'on' : ''}" data-lang="${l.id}">${l.flag} ${l.name}</button>`).join('')}</div></div>
      <label>${t('native_language')}<select name="native_lang">${LANGS.map(l => `<option value="${l.id}" ${d.native_lang === l.id ? 'selected' : ''}>${l.flag} ${l.name}</option>`).join('')}<option value="other" ${d.native_lang === 'other' ? 'selected' : ''}>🌐 ${t('other_language')}</option></select></label>
      <div class="field"><span>${t('learning_languages')}</span><small class="muted">${t('learning_hint')}</small>
        <div class="learn-list">${LANGS.map(l => { const e = d.learning.find(x => x.l === l.id); return `<div class="learn-row" data-learn="${l.id}"><button type="button" class="chip ${e ? 'on' : ''}">${l.flag} ${l.name}</button><select class="lv" aria-label="${t('level')}" ${e ? '' : 'hidden'}>${LEVELS.map(v => `<option ${(e ? e.lv : 'A2') === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`; }).join('')}</div></div>
      <label>${t('about_you')} <small class="muted">(${t('optional')})</small><textarea name="bio" maxlength="500" rows="4" placeholder="${t('bio_ph')}">${esc(d.bio)}</textarea></label>
    </div>`;
  }
  if (st === 1) {
    const slots = Array.from({ length: 6 }, (_, i) => d.photos[i]
      ? `<div class="slot filled" style="background-image:url('${esc(d.photos[i])}')"><button class="rm" data-rm="${i}" aria-label="${t('remove')}">×</button>${i === 0 ? `<span class="main-tag">${t('main_photo')}</span>` : ''}</div>`
      : `<label class="slot"><input type="file" accept="image/*" hidden data-add><span>+</span></label>`).join('');
    return `<p class="muted">${t('photos_hint')}</p>
      <div class="photo-grid">${slots}</div>
      <p class="hint">${t('photos_resized')}</p>`;
  }
  if (st === 2) {
    const custom = d.interests.filter(i => !INTERESTS[i]);
    return `<p class="muted">${t('interests_hint')} <b class="count">${d.interests.length}</b> ${t('selected')}</p>
      ${INTEREST_CATEGORIES.map(c => `
        <div class="cat"><h4>${c.icon} ${label(c)}</h4>
        <div class="chips">${c.items.map(i => `<button type="button" class="chip ${d.interests.includes(i.id) ? 'on' : ''}" data-int="${esc(i.id)}">${esc(label(i))}</button>`).join('')}</div></div>`).join('')}
      <div class="cat"><h4>✨ ${t('your_interests')}</h4>
        <div class="chips custom">${custom.map(i => `<button type="button" class="chip on" data-int="${esc(i)}">${esc(i)} ×</button>`).join('')}</div>
        <div class="add-row"><input class="custom-in" maxlength="30" placeholder="${t('add_interest_ph')}"><button type="button" class="btn small add-int">${t('add')}</button></div>
      </div>`;
  }
  if (st === 3) {
    return `<p class="muted">${t('lifestyle_hint')}</p>
      ${LIFESTYLE.map(l => `
        <div class="cat"><h4>${l.icon} ${label(l)}</h4>
        <div class="chips">${l.options.map(o => `<button type="button" class="chip ${d.lifestyle[l.key] === o.id ? 'on' : ''}" data-ls="${l.key}" data-val="${esc(o.id)}">${esc(label(o))}</button>`).join('')}</div></div>`).join('')}`;
  }
  return `
    <div class="form">
      <div class="field"><span>${t('interested_in')}</span><div class="seg multi">${GENDERS.map(g => `<button type="button" data-want="${g.id}" class="${d.interested_in.includes(g.id) ? 'on' : ''}">${label(g)}</button>`).join('')}</div></div>
      <div class="field"><span>${t('age')}: <b class="age-lbl">${d.age_min} – ${d.age_max}</b></span>
        <div class="range2"><input type="range" name="age_min" min="18" max="99" value="${d.age_min}"><input type="range" name="age_max" min="18" max="99" value="${d.age_max}"></div>
      </div>
    </div>`;
}

function bindStep(st) {
  const d = S.draft;
  if (st === 0) {
    const country = app.querySelector('[name=country]');
    country.onchange = () => { app.querySelector('#city-list').innerHTML = cityDatalist(country.value); };
    app.querySelectorAll('[data-gender]').forEach(b => b.onclick = () => {
      d.gender = b.dataset.gender;
      app.querySelectorAll('[data-gender]').forEach(x => x.classList.toggle('on', x === b));
    });
    app.querySelectorAll('[data-learn]').forEach(row => {
      const l = row.dataset.learn, chip = row.querySelector('.chip'), sel = row.querySelector('.lv');
      chip.onclick = () => {
        const i = d.learning.findIndex(x => x.l === l);
        if (i >= 0) d.learning.splice(i, 1); else d.learning.push({ l, lv: sel.value });
        chip.classList.toggle('on', i < 0); sel.hidden = i >= 0;
      };
      sel.onchange = () => { const e = d.learning.find(x => x.l === l); if (e) e.lv = sel.value; };
    });
    app.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => {
      const l = b.dataset.lang, i = d.languages.indexOf(l);
      if (i >= 0) d.languages.splice(i, 1); else d.languages.push(l);
      b.classList.toggle('on');
    });
  }
  if (st === 1) {
    app.querySelectorAll('[data-add]').forEach(inp => inp.onchange = () => {
      const file = inp.files[0]; if (!file) return;
      const slot = inp.closest('.slot'); slot.classList.add('loading');
      guard(async () => {
        const blob = await compressImage(file);
        d.photos.push(await S.be.uploadPhoto(blob));
        renderWizard();
      }).finally(() => slot.classList.remove('loading'));
    });
    app.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => {
      const [url] = d.photos.splice(+b.dataset.rm, 1);
      S.be.removePhoto(url).catch(() => {});
      renderWizard();
    });
  }
  if (st === 2) {
    const count = () => { $('.count').textContent = d.interests.length; };
    const toggle = b => {
      const v = b.dataset.int, i = d.interests.indexOf(v);
      if (i >= 0) d.interests.splice(i, 1); else if (d.interests.length < 40) d.interests.push(v); else return toast(t('max_interests'));
      if (b.closest('.custom')) b.remove(); else b.classList.toggle('on');
      count();
    };
    app.querySelectorAll('[data-int]').forEach(b => b.onclick = () => toggle(b));
    const add = () => {
      const inp = $('.custom-in'); const v = inp.value.trim().replace(/\s+/g, ' ');
      if (!v) return;
      if (d.interests.some(x => interestLabel(x).toLowerCase() === v.toLowerCase())) { inp.value = ''; return toast(t('already_have')); }
      if (d.interests.length >= 40) return toast(t('max_interests'));
      d.interests.push(v);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip on'; b.dataset.int = v; b.textContent = v + ' ×';
      b.onclick = () => toggle(b);
      $('.chips.custom').appendChild(b);
      inp.value = ''; count();
    };
    $('.add-int').onclick = add;
    $('.custom-in').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
  }
  if (st === 3) {
    app.querySelectorAll('[data-ls]').forEach(b => b.onclick = () => {
      const k = b.dataset.ls, v = b.dataset.val;
      const same = d.lifestyle[k] === v;
      if (same) delete d.lifestyle[k]; else d.lifestyle[k] = v;
      app.querySelectorAll(`[data-ls="${k}"]`).forEach(x => x.classList.toggle('on', !same && x === b));
    });
  }
  if (st === 4) {
    app.querySelectorAll('[data-want]').forEach(b => b.onclick = () => {
      const g = b.dataset.want, i = d.interested_in.indexOf(g);
      if (i >= 0) d.interested_in.splice(i, 1); else d.interested_in.push(g);
      b.classList.toggle('on');
    });
    const mn = app.querySelector('[name=age_min]'), mx = app.querySelector('[name=age_max]');
    const upd = e => {
      let a = +mn.value, b = +mx.value;
      if (a > b) { if (e.target === mn) b = a; else a = b; mn.value = a; mx.value = b; }
      d.age_min = a; d.age_max = b;
      $('.age-lbl').textContent = `${a} – ${b}`;
    };
    mn.oninput = upd; mx.oninput = upd;
  }
}

function collectStep() {
  const d = S.draft;
  if (S.step === 0) {
    const v = n => app.querySelector(`[name=${n}]`).value;
    d.name = v('name').trim(); d.birthdate = v('birthdate'); d.bio = v('bio').trim();
    d.nationality = v('nationality'); d.country = v('country');
    d.city = v('city').trim().replace(/\s+/g, ' ');
    d.city_slug = d.country && d.city ? d.country.toLowerCase() + '-' + slugify(d.city) : '';
    d.native_lang = v('native_lang');
    d.learning = (d.learning || []).filter(x => x.l !== d.native_lang);
    if (ROOM_LANGS.includes(d.native_lang) && !d.languages.includes(d.native_lang)) d.languages.push(d.native_lang);
  }
}

function validateStep(st) {
  const d = S.draft;
  if (st === 0) {
    if (!d.name) return t('err_name');
    if (!d.birthdate) return t('err_birthdate');
    if (ageFrom(d.birthdate) < 18) return t('err_adult');
    if (ageFrom(d.birthdate) > 110) return t('err_birthdate_check');
    if (!d.gender) return t('err_gender');
    if (!d.nationality) return t('err_nationality');
    if (!d.country) return t('err_country');
    if (!d.city || !slugify(d.city)) return t('err_city');
    if (!d.languages.length) return t('err_languages');
  }
  if (st === 1 && !d.photos.length) return t('err_photo');
  if (st === 2 && d.interests.length < 3) return t('err_interests');
  if (st === 4 && !d.interested_in.length) return t('err_interested');
  return null;
}

function finishWizard(btn) {
  // in modifica controlliamo tutti i passi prima di salvare
  for (let i = 0; i < STEP_KEYS.length; i++) { const err = validateStep(i); if (err) { S.step = i; renderWizard(); return toast(err); } }
  S.draft.ui_lang = getLang();
  guard(async () => {
    S.profile = await S.be.saveProfile(S.draft);
    const wasEdit = S.editMode;
    if (!wasEdit) {
      let code = null;
      try { code = localStorage.getItem('sv-invite'); } catch (e) { /* ignora */ }
      if (code && S.be.claimInvite) { await S.be.claimInvite(code).catch(() => {}); try { localStorage.removeItem('sv-invite'); } catch (e) { /* ignora */ } }
    }
    S.waitlist = null;
    S.candidates = [];
    S.roomLang = null;
    if (wasEdit) { toast(t('profile_updated')); S.tab = 'profile'; }
    else { S.tab = 'discover'; }
    startLive();
    renderMain();
  }, btn);
}

// ---------------------------------------------------------------------
// Schermata principale con le schede in basso
// ---------------------------------------------------------------------
function renderMain() {
  S.chat = null;
  S.partnersOpen = false;
  if (S.roomOff) { S.roomOff(); S.roomOff = null; }
  if (S.vibeOff && S.tab !== 'vibe') { S.vibeOff(); S.vibeOff = null; }
  if (S.banned) return renderBanned();
  const badge = S.unread.size ? `<i class="dot"></i>` : '';
  app.innerHTML = `
  <section class="screen main">
    <header class="top">
      <span class="brand small">${esc(CONFIG.APP_NAME)}</span>
      ${S.be.isDemo ? '<span class="demo-pill">demo</span>' : ''}
    </header>
    <div class="content"></div>
    <nav class="tabs">
      <button data-tab="discover" class="${S.tab === 'discover' ? 'on' : ''}"><span>🔥</span>${t('tab_discover')}</button>
      <button data-tab="vibe" class="${S.tab === 'vibe' ? 'on' : ''}"><span>✨</span>${t('tab_vibe')}</button>
      <button data-tab="rooms" class="${S.tab === 'rooms' ? 'on' : ''}"><span>💭</span>${t('tab_rooms')}</button>
      <button data-tab="matches" class="${S.tab === 'matches' ? 'on' : ''}"><span>💬${badge}</span>${t('tab_matches')}</button>
      <button data-tab="profile" class="${S.tab === 'profile' ? 'on' : ''}"><span>👤</span>${t('tab_profile')}</button>
    </nav>
  </section>`;
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; renderMain(); });
  const c = $('.content');
  if (S.tab === 'discover') renderDiscover(c);
  else if (S.tab === 'matches') renderMatches(c);
  else if (S.tab === 'rooms') renderRooms(c);
  else if (S.tab === 'vibe') renderVibes(c);
  else renderProfile(c);
}

// ----- Scopri (swipe) -----
async function renderDiscover(c) {
  c.innerHTML = '<div class="loader"></div>';
  if (S.be.waitlistStatus) {
    await guard(async () => { S.waitlist = await S.be.waitlistStatus(); });
    const w = S.waitlist;
    if (w && !w.is_open && !w.early_access) return renderWaitlist(c, w);
  }
  c.innerHTML = `${coffeeBanner()}<div class="deck"><div class="loader"></div></div>
    <div class="actions">
      <button class="round pass" aria-label="${t('pass')}">✕</button>
      <button class="round info" aria-label="${t('details')}">i</button>
      <button class="round like" aria-label="${t('like')}">♥</button>
    </div>`;
  if (!S.candidates.length) await guard(async () => { S.candidates = await S.be.getCandidates(); });
  drawDeck();
}

// ----- Lista d'attesa -----
function inviteLink(code) {
  const base = (CONFIG.SITE_URL || (location.origin + location.pathname)).replace(/\/$/, '');
  return `${base}/?invito=${encodeURIComponent(code)}`;
}

function renderWaitlist(c, w) {
  const pct = Math.min(100, Math.round(w.count / w.threshold * 100));
  const missing = Math.max(0, w.threshold - w.count);
  const R = 70, C = 2 * Math.PI * R;
  const link = inviteLink(w.invite_code);
  const msg = t('share_msg', { app: CONFIG.APP_NAME, city: w.city, link });
  c.innerHTML = `
  <div class="wait">
    <div class="ring">
      <svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="${R}" class="ring-bg"/><circle cx="80" cy="80" r="${R}" class="ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}"/></svg>
      <div class="ring-txt"><b>${w.count}</b><span>${t('of_n', { n: w.threshold })}</span></div>
    </div>
    <h2>${t('opens_in', { app: esc(CONFIG.APP_NAME), city: esc(w.city), n: w.threshold })}</h2>
    <p class="muted">${t('missing_people', { n: `<b>${missing}</b>` })}</p>

    ${w.likes_waiting > 0 ? `<div class="wait-card likes"><span>💛</span><div><b>${tn('likes_waiting_one', 'likes_waiting_other', w.likes_waiting)}</b><small>${t('see_them_soon')}</small></div></div>` : ''}

    <div class="wait-card">
      <h3>${t('invite_3')}</h3>
      <div class="steps3">${[0, 1, 2].map(i => `<i class="${i < w.invites ? 'on' : ''}">${i < w.invites ? '✓' : i + 1}</i>`).join('')}</div>
      <p class="muted small">${w.invites >= 3 ? t('in_preview') : `${t('friends_joined', { n: w.invites })} ${t('your_position', { n: `<b>${w.position}</b>`, city: esc(w.city) })}`}</p>
      <div class="link-box"><input readonly value="${esc(link)}" aria-label="${t('your_invite_link')}"></div>
      <div class="share-row">
        <button class="btn primary small share">${t('share')}</button>
        <a class="btn ghost small wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">WhatsApp</a>
        <button class="btn ghost small copy">${t('copy_link')}</button>
      </div>
    </div>

    <div class="wait-card tip">
      <b>${t('meanwhile')}</b>
      <p class="muted small">${t('meanwhile_text')}</p>
      <button class="btn link edit-prof">${t('improve_profile')}</button>
    </div>
    ${S.be.isDemo ? `<button class="btn link sim">${t('demo_sim_invite')}</button>` : ''}
    ${coffeeBanner()}
  </div>`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast(t('link_copied')); }
    catch (e) { const i = c.querySelector('.link-box input'); i.select(); toast(t('hold_to_copy')); }
  };
  c.querySelector('.copy').onclick = copy;
  c.querySelector('.share').onclick = async () => {
    if (navigator.share) { try { await navigator.share({ title: CONFIG.APP_NAME, text: msg }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    copy();
  };
  c.querySelector('.edit-prof').onclick = () => startWizard(true, 2);
  const sim = c.querySelector('.sim');
  if (sim) sim.onclick = async () => { await S.be.simulateInvite(); S.candidates = []; renderMain(); };
}

function drawDeck() {
  const deck = $('.deck'); if (!deck) return;
  const list = S.candidates.slice(0, 3);
  if (!list.length) {
    deck.innerHTML = `<div class="empty">
      <div class="empty-ico">🌱</div>
      <h3>${t('seen_everyone')}</h3>
      <p class="muted">${t('seen_everyone_text')}</p>
      <button class="btn ghost small reload">${t('reload')}</button>
      ${S.be.isDemo ? `<button class="btn link reset">${t('demo_review')}</button>` : ''}
    </div>`;
    $('.reload').onclick = () => { S.candidates = []; renderMain(); };
    const r = $('.reset'); if (r) r.onclick = async () => { await S.be.resetSwipes(); S.candidates = []; renderMain(); };
    app.querySelectorAll('.actions button').forEach(b => b.disabled = true);
    return;
  }
  app.querySelectorAll('.actions button').forEach(b => b.disabled = false);
  deck.innerHTML = list.map((p, i) => cardHtml(p, i)).reverse().join('');
  const top = deck.querySelector('.card[data-i="0"]');
  attachSwipe(top, dir => doSwipe(dir === 'right'));
  setupPhotoTaps(top, list[0]);
  $('.pass').onclick = () => top.swipeOut('left');
  $('.like').onclick = () => top.swipeOut('right');
  $('.info').onclick = () => showProfileSheet(list[0]);
  top.querySelector('.card-info').onclick = e => { e.stopPropagation(); showProfileSheet(list[0]); };
}

function cardHtml(p, i) {
  const mine = S.profile.interests;
  const ints = [...p.interests].sort((a, b) => mine.includes(b) - mine.includes(a)).slice(0, 5);
  const photos = p.photos || [];
  return `
  <article class="card" data-i="${i}" style="--z:${10 - i}">
    <div class="card-photo" style="background-image:url('${esc(photos[0] || '')}')"></div>
    ${photos.length > 1 ? `<div class="bars">${photos.map((_, k) => `<i class="${k === 0 ? 'on' : ''}"></i>`).join('')}</div>` : ''}
    <div class="stamp like-stamp">${t('stamp_like')}</div><div class="stamp nope-stamp">${t('stamp_nope')}</div>
    <div class="card-text">
      ${p.shared ? `<span class="shared">✨ ${tn('shared_one', 'shared_other', p.shared)}</span>` : ''}
      <h3>${esc(p.name)}, ${p.age} <button class="card-info" aria-label="${t('open_profile')}">i</button></h3>
      ${p.city ? `<p class="city">📍 ${esc(placeOf(p))}${p.nationality && p.nationality !== p.country ? ` · ${flagOf(p.nationality)}` : ''}</p>` : ''}
      ${p.lifestyle?.goal ? `<p class="goal">💞 ${esc(lifestyleLabel('goal', p.lifestyle.goal))}</p>` : ''}
      <div class="chips mini">${ints.map(x => `<span class="chip ${mine.includes(x) ? 'on' : ''}">${esc(interestLabel(x))}</span>`).join('')}</div>
    </div>
  </article>`;
}

function setupPhotoTaps(card, p) {
  if (!p.photos || p.photos.length < 2) return;
  let idx = 0;
  card.addEventListener('tap', e => {
    const rect = card.getBoundingClientRect();
    idx = e.detail.x - rect.left < rect.width / 2 ? Math.max(0, idx - 1) : Math.min(p.photos.length - 1, idx + 1);
    card.querySelector('.card-photo').style.backgroundImage = `url('${p.photos[idx]}')`;
    card.querySelectorAll('.bars i').forEach((b, k) => b.classList.toggle('on', k === idx));
  });
}

async function doSwipe(liked) {
  const p = S.candidates.shift();
  drawDeck();
  if (S.candidates.length < 3) S.be.getCandidates().then(list => {
    const ids = new Set(S.candidates.map(x => x.id).concat(p.id));
    S.candidates.push(...list.filter(x => !ids.has(x.id)));
    if (S.candidates.length && !$('.card')) drawDeck();
  }).catch(() => {});
  await guard(async () => {
    const { match } = await S.be.swipe(p.id, liked);
    if (match) {
      if (!S.matches.find(m => m.id === match.id)) S.matches.unshift({ ...match, lastMessage: null });
      showMatch(match);
    }
  });
}

function showMatch(match) {
  const o = match.other;
  if (match.kind === 'tandem') {
    toast(t('tandem_matched', { name: o.name }), 4000);
    if (S.partnersOpen) openPartners(S.partnersTab);
    return;
  }
  const el = document.createElement('div');
  el.className = 'overlay match-pop';
  el.innerHTML = `
    <div class="match-inner">
      <h2 class="match-title">${t('its_a_match')}</h2>
      <p>${t('like_each_other', { name: esc(o.name) })}</p>
      <div class="match-faces">
        <div style="background-image:url('${esc(photo(S.profile))}')"></div>
        <span>♥</span>
        <div style="background-image:url('${esc(photo(o))}')"></div>
      </div>
      <button class="btn primary write">${t('write_to', { name: esc(o.name) })}</button>
      <button class="btn ghost light later">${t('keep_discovering')}</button>
    </div>`;
  document.body.appendChild(el);
  el.querySelector('.later').onclick = () => el.remove();
  el.querySelector('.write').onclick = () => { el.remove(); openChat(match); };
}

// ----- Dettaglio profilo -----
function showProfileSheet(p, fromChat = null, opts = {}) {
  const mine = S.profile.interests;
  const el = document.createElement('div');
  el.className = 'overlay sheet-wrap';
  const ls = LIFESTYLE.filter(l => p.lifestyle?.[l.key]);
  const langs = (p.languages || []).map(l => LANGS.find(x => x.id === l)).filter(Boolean);
  el.innerHTML = `
  <div class="sheet">
    <button class="close" aria-label="${t('close')}">×</button>
    <div class="sheet-photos">${(p.photos || []).map(u => `<div style="background-image:url('${esc(u)}')"></div>`).join('')}</div>
    <div class="sheet-body">
      <h2>${esc(p.name)}, ${p.age}</h2>
      ${p.city ? `<p class="muted">📍 ${esc([p.city, countryName(p.country)].filter(Boolean).join(', '))}</p>` : ''}
      ${p.nationality ? `<p class="muted small">${flagOf(p.nationality)} ${t('nationality')}: ${esc(countryName(p.nationality))}${langs.length ? ` · 🗣️ ${langs.map(l => l.name).join(', ')}` : ''}</p>` : ''}
      ${p.native_lang || (p.learning || []).length ? `<p class="muted small">${p.native_lang && p.native_lang !== 'other' ? `${t('native_language')}: ${LANG(p.native_lang).flag} ${LANG(p.native_lang).name}` : ''}${(p.learning || []).length ? ` · ${t('learns')}: ${p.learning.map(x => `${LANG(x.l).flag} ${LANG(x.l).name} ${esc(x.lv)}`).join(', ')}` : ''}</p>` : ''}
      ${p.bio ? `<p class="bio">${esc(p.bio)}</p>` : ''}
      <h4>${t('interests')}</h4>
      <div class="chips">${p.interests.map(x => `<span class="chip ${mine.includes(x) ? 'on' : ''}">${esc(interestLabel(x))}</span>`).join('')}</div>
      ${ls.length ? `<h4>${t('lifestyle')}</h4><ul class="ls-list">${ls.map(l => `<li><span>${l.icon} ${label(l)}</span><b>${esc(lifestyleLabel(l.key, p.lifestyle[l.key]))}</b></li>`).join('')}</ul>` : ''}
      ${opts.canLike ? `<button class="btn primary like-from-room">♥ ${t('like')}</button>` : ''}
      <div class="safety">
        ${fromChat ? `<button class="link unmatch">${t('unmatch')}</button>` : ''}
        <button class="link block">${t('block')}</button>
        <button class="link report">${t('report')}</button>
      </div>
    </div>
  </div>`;
  document.body.appendChild(el);
  const close = () => el.remove();
  el.querySelector('.close').onclick = close;
  el.onclick = e => { if (e.target === el) close(); };
  el.querySelector('.report').onclick = () => { close(); showReport(p, fromChat); };
  const lk = el.querySelector('.like-from-room');
  if (lk) lk.onclick = () => guard(async () => {
    const { match } = await S.be.swipe(p.id, true);
    S.candidates = S.candidates.filter(x => x.id !== p.id);
    close();
    if (match) { if (!S.matches.find(m => m.id === match.id)) S.matches.unshift({ ...match, lastMessage: null }); showMatch(match); }
    else toast(t('liked_toast', { name: p.name }));
  }, lk).catch(() => {});
  el.querySelector('.block').onclick = () => guard(async () => {
    if (!await ask(t('block_confirm', { name: p.name }), t('block'))) return;
    await S.be.block(p.id);
    afterRemoval(p.id); close(); toast(t('blocked_toast', { name: p.name }));
  });
  const um = el.querySelector('.unmatch');
  if (um) um.onclick = () => guard(async () => {
    if (!await ask(t('unmatch_confirm', { name: p.name }), t('unmatch'))) return;
    await S.be.unmatch(fromChat.id);
    afterRemoval(p.id); close();
  });
}

function afterRemoval(userId) {
  S.candidates = S.candidates.filter(c => c.id !== userId);
  S.matches = S.matches.filter(m => m.other.id !== userId);
  if (S.chat && S.chat.match.other.id === userId) S.tab = 'matches';
  renderMain();
}

function showReport(p) {
  const el = document.createElement('div');
  el.className = 'overlay sheet-wrap';
  el.innerHTML = `
  <div class="sheet small-sheet">
    <button class="close" aria-label="${t('close')}">×</button>
    <div class="sheet-body">
      <h2>${t('report_title', { name: esc(p.name) })}</h2>
      <p class="muted">${t('report_anonymous')}</p>
      <div class="reasons">${REPORT_REASONS.map((r, i) => `<label class="radio"><input type="radio" name="r" value="${esc(r.id)}" ${i === 0 ? 'checked' : ''}> ${esc(label(r))}</label>`).join('')}</div>
      <textarea class="details" rows="3" maxlength="1000" placeholder="${t('details_optional')}"></textarea>
      <label class="check"><input type="checkbox" class="alsoblock" checked> ${t('also_block')}</label>
      <button class="btn primary send">${t('send_report')}</button>
    </div>
  </div>`;
  document.body.appendChild(el);
  el.querySelector('.close').onclick = () => el.remove();
  el.querySelector('.send').onclick = e => guard(async () => {
    const reason = el.querySelector('input[name=r]:checked').value;
    await S.be.report(p.id, reason, el.querySelector('.details').value.trim());
    if (el.querySelector('.alsoblock').checked) { await S.be.block(p.id); afterRemoval(p.id); }
    el.remove(); toast(t('report_sent'));
  }, e.target);
}

// ----- La mia vibe: una sola storia per persona, in tempo reale -----
const MOODS = [['happy', '😊'], ['chill', '😌'], ['party', '🎉'], ['sport', '💪'], ['music', '🎧'], ['coffee', '☕'], ['travel', '✈️'], ['food', '🍕'], ['work', '💻'], ['sleepy', '😴']];
const moodIcon = id => (MOODS.find(m => m[0] === id) || [])[1] || '';
function agoLabel(iso) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
  if (min < 60) return new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' }).format(-min, 'minute');
  if (min < 1440) return new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' }).format(-Math.round(min / 60), 'hour');
  return timeLabel(iso);
}
function vibeCard(v) {
  const mood = v.mood ? `<span class="vibe-mood">${moodIcon(v.mood)} ${esc(t('mood_' + v.mood))}</span>` : '';
  return `
  <article class="vibe ${v.mine ? 'mine' : ''}" data-id="${esc(v.user_id)}">
    <header class="vibe-head">
      <button class="vibe-who"><div class="av" style="background-image:url('${esc(photo(v))}')"></div>
        <span><b>${esc(v.name)}${v.age ? `, ${v.age}` : ''}</b>${v.match_id && !v.mine ? ` <small class="match-chip">${t('vibe_match')}</small>` : ''}
        <small class="muted">${v.nationality ? flagOf(v.nationality) + ' ' : ''}${esc(placeOf(v))} · ${esc(agoLabel(v.created_at))}</small></span></button>
    </header>
    ${v.photo ? `<div class="vibe-photo" style="background-image:url('${esc(v.photo)}')"></div>` : ''}
    <div class="vibe-body">${mood}${v.body ? `<p>${esc(v.body)}</p>` : ''}</div>
    <footer class="vibe-actions">
      ${v.mine
        ? `<span class="vibe-likes">${t('vibe_likes', { n: v.likes || 0 })}</span><span class="grow"></span>
           <button class="btn ghost small vibe-del">${t('vibe_delete')}</button><button class="btn primary small vibe-edit">${t('vibe_change')}</button>`
        : `<button class="heart ${v.liked ? 'on' : ''}" aria-label="${t('like')}">${v.liked ? '❤️' : '🤍'} <span>${v.likes || 0}</span></button><span class="grow"></span>
           ${v.match_id ? `<button class="btn primary small vibe-reply">💬 ${t('vibe_reply')}</button>` : `<button class="btn ghost small vibe-prof">${t('vibe_profile')}</button>`}`}
    </footer>
  </article>`;
}
async function renderVibes(c, quiet = false) {
  if (!quiet) c.innerHTML = '<div class="loader"></div>';
  await guard(async () => { S.vibes = await S.be.getVibes(); });
  if (!c.isConnected) return;
  const list = S.vibes || [];
  const mine = list.find(v => v.mine);
  const others = list.filter(v => !v.mine);
  c.innerHTML = `
    <section class="vibes">
      <h3 class="vibes-h">✨ ${t('vibe_title')}</h3>
      ${mine ? vibeCard(mine) : `<div class="vibe-cta"><p class="muted">${t('vibe_empty_mine')}</p><button class="btn primary vibe-edit">✨ ${t('vibe_share')}</button></div>`}
      <h3 class="vibes-h">${t('vibe_feed_title')}</h3>
      ${others.length ? others.map(vibeCard).join('') : `<div class="empty small-empty"><div class="empty-ico">🌊</div><h3>${t('vibe_feed_empty')}</h3><p class="muted">${t('vibe_feed_empty_text')}</p></div>`}
    </section>`;
  c.querySelectorAll('.vibe-edit').forEach(b => b.onclick = () => openVibeEditor(mine));
  const del = c.querySelector('.vibe-del');
  if (del) del.onclick = () => guard(async () => {
    if (!await ask(t('vibe_delete_confirm'), t('vibe_delete'))) return;
    await S.be.deleteVibe(); renderVibes(c, true);
  });
  c.querySelectorAll('.vibe:not(.mine)').forEach(card => {
    const v = others.find(x => String(x.user_id) === card.dataset.id); if (!v) return;
    const prof = () => guard(async () => { const p = await S.be.getProfile(v.user_id); if (p) showProfileSheet(p, null, { canLike: !v.match_id && S.profile.interested_in?.includes(p.gender) }); });
    card.querySelector('.vibe-who').onclick = prof;
    const pb = card.querySelector('.vibe-prof'); if (pb) pb.onclick = prof;
    card.querySelector('.heart').onclick = e => guard(async () => {
      const r = await S.be.toggleVibeLike(v.user_id);
      if (!r || !r.ok) return;
      v.liked = r.liked; v.likes = r.likes;
      e.currentTarget.classList.toggle('on', r.liked);
      e.currentTarget.innerHTML = `${r.liked ? '❤️' : '🤍'} <span>${r.likes}</span>`;
    });
    const rb = card.querySelector('.vibe-reply');
    if (rb) rb.onclick = () => guard(async () => {
      if (!S.matches.length) S.matches = await S.be.getMatches();
      const m = S.matches.find(x => x.id === v.match_id); if (!m) return;
      const quote = v.body ? (v.body.length > 60 ? v.body.slice(0, 57) + '…' : v.body) : `${moodIcon(v.mood)} 📷`;
      openChat(m, t('vibe_reply_prefix', { text: quote }) + ' ');
    });
  });
  if (!S.vibeOff && S.be.watchVibes) {
    let tm = null;
    S.vibeOff = S.be.watchVibes(ch => {
      if (S.tab !== 'vibe' || S.chat || S.partnersOpen || document.querySelector('.overlay')) return;
      clearTimeout(tm);
      tm = setTimeout(() => {
        const box = $('.content'); if (!box) return;
        const sc = box.scrollTop;
        renderVibes(box, true).then(() => { box.scrollTop = sc; });
        const name = ch.name || (S.vibes || []).find(x => x.user_id === ch.user_id)?.name;
        if (name) toast(t('vibe_new_from', { name }));
      }, 600);
    });
  }
}
function openVibeEditor(current) {
  const st = { mood: current?.mood || null, photo: current?.photo || null, blob: null, preview: current?.photo || null };
  const el = document.createElement('div');
  el.className = 'overlay sheet-wrap';
  el.innerHTML = `
  <div class="sheet small-sheet vibe-editor">
    <button class="close" aria-label="${t('close')}">×</button>
    <div class="sheet-body">
      <h2>✨ ${t('vibe_title')}</h2>
      <p class="muted small">${t('vibe_replace_note')}</p>
      <h4>${t('vibe_mood')}</h4>
      <div class="chips moods">${MOODS.map(([id, ic]) => `<button type="button" class="chip mood ${st.mood === id ? 'on' : ''}" data-m="${id}">${ic} ${esc(t('mood_' + id))}</button>`).join('')}</div>
      <textarea class="vibe-text" rows="3" maxlength="140" placeholder="${t('vibe_placeholder')}">${esc(current?.body || '')}</textarea>
      <div class="vibe-count muted small"><span>${(current?.body || '').length}</span>/140</div>
      <div class="vibe-pic"></div>
      <input type="file" accept="image/*" class="vibe-file" hidden>
      <p class="muted small rules-note">${t('vibe_rules')}</p>
      <button class="btn primary publish">${t('vibe_publish')}</button>
    </div>
  </div>`;
  document.body.appendChild(el);
  const close = () => el.remove();
  el.querySelector('.close').onclick = close;
  el.onclick = e => { if (e.target === el) close(); };
  el.querySelectorAll('.mood').forEach(b => b.onclick = () => {
    st.mood = st.mood === b.dataset.m ? null : b.dataset.m;
    el.querySelectorAll('.mood').forEach(x => x.classList.toggle('on', x.dataset.m === st.mood));
  });
  const ta = el.querySelector('.vibe-text');
  ta.oninput = () => { el.querySelector('.vibe-count span').textContent = ta.value.length; };
  const file = el.querySelector('.vibe-file');
  const drawPic = () => {
    const box = el.querySelector('.vibe-pic');
    box.innerHTML = st.preview
      ? `<div class="vibe-photo small" style="background-image:url('${esc(st.preview)}')"></div><button type="button" class="link rm">${t('vibe_remove_photo')}</button>`
      : `<button type="button" class="btn ghost add">${t('vibe_add_photo')}</button>`;
    const add = box.querySelector('.add'); if (add) add.onclick = () => file.click();
    const rm = box.querySelector('.rm'); if (rm) rm.onclick = () => { st.photo = null; st.blob = null; st.preview = null; drawPic(); };
  };
  drawPic();
  file.onchange = () => guard(async () => {
    const f = file.files[0]; if (!f) return;
    st.blob = await compressImage(f, 1080, 0.75);
    st.preview = URL.createObjectURL(st.blob); st.photo = null;
    drawPic();
  });
  el.querySelector('.publish').onclick = e => guard(async () => {
    const body = ta.value.trim();
    if (!body && !st.preview) return toast(t('vibe_empty_error'));
    let ph = st.photo;
    let uploaded = null;
    if (st.blob) { ph = uploaded = await S.be.uploadPhoto(st.blob); }
    const res = await S.be.setVibe(body, st.mood, ph || null);
    if (!res || !res.ok) {
      if (uploaded) S.be.removePhoto(uploaded).catch(() => {});
      if (res && res.error === 'EMPTY') return toast(t('vibe_empty_error'));
      if (res && res.error === 'SLOW') return toast(t('vibe_slow'));
      if (res && (res.error === 'LINK' || res.error === 'PERSONAL')) return toast(t('vibe_rules'), 5000);
      close(); return handleSendResult(res);
    }
    close(); toast(t('vibe_published'));
    const c = $('.content'); if (c && S.tab === 'vibe') renderVibes(c, true);
  }, e.target);
}

// ----- Match e chat -----
async function renderMatches(c) {
  c.innerHTML = '<div class="loader"></div>';
  await guard(async () => { S.matches = await S.be.getMatches(); });
  if (!S.matches.length) {
    c.innerHTML = `<div class="empty"><div class="empty-ico">💌</div><h3>${t('no_matches')}</h3>
      <p class="muted">${t('no_matches_text')}</p>
      <button class="btn primary small go">${t('go_discover')}</button></div>`;
    c.querySelector('.go').onclick = () => { S.tab = 'discover'; renderMain(); };
    return;
  }
  const fresh = S.matches.filter(m => !m.lastMessage);
  const convos = S.matches.filter(m => m.lastMessage).sort((a, b) => b.lastMessage.created_at.localeCompare(a.lastMessage.created_at));
  c.innerHTML = `
    ${fresh.length ? `<h4 class="sec">${t('new_matches')}</h4><div class="new-row">${fresh.map(m => `
      <button class="new-m ${m.kind === 'tandem' ? 'tandem' : ''}" data-m="${m.id}"><div style="background-image:url('${esc(photo(m.other))}')">${m.kind === 'tandem' ? '<i class="tb">🗣️</i>' : ''}</div><span>${esc(m.other.name)}</span></button>`).join('')}</div>` : ''}
    <h4 class="sec">${t('messages')}</h4>
    ${convos.length ? `<ul class="convos">${convos.map(m => `
      <li data-m="${m.id}" class="${S.unread.has(m.id) ? 'unread' : ''}">
        <div class="av" style="background-image:url('${esc(photo(m.other))}')"></div>
        <div class="cv"><b>${esc(m.other.name)}${m.kind === 'tandem' ? ` <small class="tandem-chip">🗣️ ${t('tandem_label')}</small>` : ''}</b><span>${m.lastMessage.sender === 'me' ? t('you') + ': ' : ''}${esc(m.lastMessage.body)}</span></div>
        <time>${timeLabel(m.lastMessage.created_at)}</time>
      </li>`).join('')}</ul>` : `<p class="muted pad">${t('break_ice_matches')}</p>`}`;
  c.querySelectorAll('[data-m]').forEach(el => el.onclick = () => openChat(S.matches.find(m => m.id === el.dataset.m)));
}

async function openChat(match, prefill = '') {
  S.unread.delete(match.id);
  S.chat = { match, messages: [] };
  const o = match.other;
  app.innerHTML = `
  <section class="screen chat">
    <header class="chat-head">
      <button class="back" aria-label="${t('back')}">←</button>
      <button class="who"><div class="av" style="background-image:url('${esc(photo(o))}')"></div><span class="who-t"><b>${esc(o.name)}</b>${match.kind === 'tandem' ? `<small class="tandem-chip">🗣️ ${t('tandem_label')}</small>` : ''}</span></button>
      <button class="more" aria-label="${t('options')}">⋯</button>
    </header>
    <div class="msgs"><div class="loader"></div></div>
    <div class="ice"></div>
    <form class="composer">
      <input name="t" maxlength="2000" autocomplete="off" placeholder="${t('write_message')}">
      <button class="send" aria-label="${t('send')}">➤</button>
    </form>
  </section>`;
  $('.back').onclick = () => { S.tab = 'matches'; renderMain(); };
  const sheet = () => showProfileSheet(o, match);
  $('.who').onclick = sheet; $('.more').onclick = sheet;
  await guard(async () => { S.chat.messages = await S.be.getMessages(match.id); });
  renderChatMessages(false);
  const f = $('.composer');
  if (prefill) { f.t.value = prefill; f.t.focus(); }
  f.onsubmit = e => {
    e.preventDefault();
    const body = f.t.value.trim(); if (!body) return;
    f.t.value = '';
    guard(async () => {
      const res = await S.be.sendMessage(match.id, body);
      if (!handleSendResult(res)) { f.t.value = body; return; }
      const msg = res.message;
      if (!S.chat || S.chat.match.id !== match.id) return;
      S.chat.messages.push(msg);
      const m = S.matches.find(x => x.id === match.id); if (m) m.lastMessage = msg;
      renderChatMessages(true);
    });
  };
}

function renderChatMessages(scroll) {
  const box = $('.msgs'); if (!box || !S.chat) return;
  const { messages, match } = S.chat;
  const o = match.other;
  if (!messages.length) {
    const shared = o.interests.filter(i => S.profile.interests.includes(i)).map(interestLabel);
    box.innerHTML = `<div class="chat-empty"><div class="av big" style="background-image:url('${esc(photo(o))}')"></div>
      <p>${t('matched_on', { date: timeLabel(match.created_at) })}<br>${shared.length ? `${t('in_common')}: <b>${shared.slice(0, 4).map(esc).join(', ')}</b>` : t('make_first_move')}</p></div>`;
    const ice = $('.ice');
    const ib = shared.length ? [t('ice_1', { i: shared[0] }), t('ice_2', { i: shared[0] }), t('ice_3'), t('ice_4')] : [t('ice_3'), t('ice_4')];
    ice.innerHTML = ib.map(x => `<button class="chip">${esc(x)}</button>`).join('');
    ice.querySelectorAll('button').forEach(b => b.onclick = () => { $('.composer').t.value = b.textContent; $('.composer').t.focus(); });
    return;
  }
  $('.ice').innerHTML = '';
  box.innerHTML = messages.map(m => `<div class="msg ${m.sender === 'me' ? 'me' : 'them'}"><p>${esc(m.body)}</p><time>${timeLabel(m.created_at)}</time></div>`).join('');
  box.scrollTop = box.scrollHeight;
  if (scroll) box.lastElementChild?.scrollIntoView({ behavior: 'smooth' });
}

// ----- Moderazione -----
// Gestisce la risposta del server a un invio: true se il messaggio è partito
function handleSendResult(res) {
  if (res && res.ok) return true;
  const e = res && res.error;
  if (e === 'BAD_WORD') toast(t('mod_bad_word', { n: res.strikes }), 5000);
  else if (e === 'BANNED') { S.banned = res.banned_until; renderBanned(); }
  else if (e === 'SLOW') toast(t('mod_slow'));
  else if (e === 'LINK') toast(t('mod_link'));
  else if (e === 'PERSONAL') toast(t('mod_personal'), 5000);
  else if (e === 'LENGTH') toast(t('mod_length'));
  else toast(t('mod_not_sent'));
  return false;
}

function renderBanned() {
  const until = new Date(S.banned);
  const forever = until.getFullYear() - new Date().getFullYear() > 50;
  app.innerHTML = `
  <section class="screen banned">
    <div class="ban-ico">⛔</div>
    <h2>${t('suspended')}</h2>
    <p>${forever ? t('suspended_forever') : t('suspended_until', { date: `<b>${until.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })}</b>`, time: until.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) })} ${t('suspended_reason')}</p>
    <p class="muted">${t('suspended_effects')} ${forever ? '' : t('suspended_next')}</p>
    <p class="muted small">${t('suspended_error', { email: esc(CONFIG.CONTACT_EMAIL) })}</p>
    <a class="link" href="${legal('terms')}" target="_blank">${t('read_rules')}</a>
    ${S.be.isDemo ? `<button class="btn ghost small unban">${t('demo_unban')}</button>` : ''}
  </section>`;
  const u = $('.unban');
  if (u) u.onclick = async () => { await S.be.demoUnban(); S.banned = null; S.tab = 'rooms'; renderMain(); };
}

// ----- Stanze chat (per lingua) -----
const NICK_COLORS = ['#d63c43', '#2f6fd6', '#1f9d6b', '#b8590f', '#8a3fc7', '#0f8a9d', '#c2378a', '#5a6b10'];
const nickColor = id => { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return NICK_COLORS[h % NICK_COLORS.length]; };

const roomRules = () => `
  <div class="room-rules">
    <h4>${t('rules_title')}</h4>
    <p>${t('rules_intro')}</p>
    <ul>
      <li><b>${t('rules_offense_t')}</b> ${t('rules_offense')}</li>
      <li><b>${t('rules_spam_t')}</b> ${t('rules_spam')}</li>
      <li><b>${t('rules_personal_t')}</b> ${t('rules_personal')}</li>
      <li><b>${t('rules_bother_t')}</b> ${t('rules_bother')}</li>
    </ul>
    <p>${t('rules_thanks', { app: esc(CONFIG.APP_NAME) })} · <a href="${legal('terms')}" target="_blank">${t('full_rules')}</a></p>
  </div>`;

async function renderRooms(c) {
  c.innerHTML = '<div class="loader"></div>';
  let rooms = [], ms = null;
  await guard(async () => {
    rooms = await S.be.getRooms();
    ms = S.be.moderationStatus ? await S.be.moderationStatus() : null;
  });
  const spoken = (S.profile.languages || [getLang()]).filter(l => ROOM_LANGS.includes(l));
  const order = [...new Set([...spoken, ...ROOM_LANGS])];
  if (!S.roomLang) S.roomLang = spoken.includes(getLang()) ? getLang() : (spoken[0] || getLang());
  const lang = S.roomLang;
  const cats = [];
  rooms.filter(r => r.kind !== 'exchange' && r.lang === lang).sort((a, b) => a.sort - b.sort).forEach(r => {
    let g = cats.find(x => x.id === r.category);
    if (!g) cats.push(g = { id: r.category, name: r.category_name, icon: (ROOM_CATEGORIES.find(x => x.id === r.category) || {}).icon || '💬', rooms: [] });
    g.rooms.push(r);
  });
  const tile = r => `<button class="room-tile" data-room="${esc(r.id)}"><span>${r.icon}</span><b>${esc(r.name)}</b></button>`;
  // Scambio lingue: in cima le coppie "lingua che conosco ⇄ lingua che imparo"
  const exRooms = rooms.filter(r => r.kind === 'exchange');
  const known = new Set([S.profile.native_lang, ...(S.profile.languages || [])]);
  const learning = new Set((S.profile.learning || []).map(x => x.l));
  const rel = r => { const [a, b] = exchangePair(r.id); return (known.has(a) && learning.has(b)) || (known.has(b) && learning.has(a)); };
  const forYou = exRooms.filter(rel), otherPairs = exRooms.filter(r => !rel(r));
  const exTile = r => `<button class="room-tile ex" data-room="${esc(r.id)}"><span>${exchangeFlags(r.id)}</span><b>${esc(exchangeName(r.id))}</b></button>`;
  const exchangeBox = exRooms.length ? `
    <section class="exchange-box">
      <h3>🗣️ ${t('exchange_title')}</h3>
      <p class="muted small">${t('exchange_intro')}</p>
      <button class="partner-cta"><span class="pc-ico">🤝</span><span><b>${t('partner_cta')}</b><small>${t('partner_cta_sub')}</small></span><i class="req-count" hidden></i></button>
      ${forYou.length ? `<h4 class="sec">⭐ ${t('for_you')}</h4><div class="room-grid nopad">${forYou.map(exTile).join('')}</div>`
        : `<p class="ex-tip">${t('exchange_add_learning')} <button class="link add-learning">${t('add_now')}</button></p>`}
      <details class="room-cat"><summary><span>🌍</span>${t('other_pairs')}<small>${otherPairs.length}</small></summary><div class="room-grid">${otherPairs.map(exTile).join('')}</div></details>
    </section>` : '';
  c.innerHTML = `
    <div class="rooms-head">
      <h2>${t('rooms_title')}</h2>
      <p class="muted small">${t('rooms_intro')}</p>
      ${ms && ms.strikes ? `<p class="strike-note">⚠️ ${tn('strikes_one', 'strikes_other', ms.strikes)}</p>` : ''}
    </div>
    ${exchangeBox}
    <h4 class="sec">💬 ${t('rooms_title')}</h4>
    <div class="lang-tabs" role="tablist">${order.map(l => { const L = LANGS.find(x => x.id === l); return `<button class="lang-tab ${l === lang ? 'on' : ''} ${spoken.includes(l) ? '' : 'other'}" data-rlang="${l}">${L.flag} ${L.name}</button>`; }).join('')}</div>
    ${spoken.includes(lang) ? '' : `<p class="muted small lang-note">${t('rooms_other_lang')}</p>`}
    ${cats.map((g, i) => `
      <details class="room-cat" ${i < 3 ? 'open' : ''}>
        <summary><span>${g.icon}</span>${esc(g.name)}<small>${g.rooms.length}</small></summary>
        <div class="room-grid">${g.rooms.map(tile).join('')}</div>
      </details>`).join('')}
    ${roomRules()}`;
  c.querySelectorAll('[data-rlang]').forEach(b => b.onclick = () => { S.roomLang = b.dataset.rlang; renderRooms(c); });
  const al = c.querySelector('.add-learning'); if (al) al.onclick = () => startWizard(true, 0);
  const pc = c.querySelector('.partner-cta');
  if (pc) {
    pc.onclick = () => openPartners();
    if (S.be.getTandemRequests) S.be.getTandemRequests().then(r => { const b = pc.querySelector('.req-count'); if (r.length && b) { b.textContent = r.length; b.hidden = false; } }).catch(() => {});
  }
  c.querySelectorAll('[data-room]').forEach(b => b.onclick = () => openRoom(rooms.find(r => r.id === b.dataset.room)));
}

async function openRoom(room) {
  S.chat = null;
  const ex = room.kind === 'exchange';
  const pair = ex ? exchangePair(room.id) : [];
  const L = LANG(room.lang);
  const title = ex ? exchangeName(room.id) : room.name;
  let pinned;
  if (ex) {
    const top = dailyTopic(room.id);
    const idx = LANGS.findIndex(x => x.id === top.lang);
    pinned = `<div class="pinned topic">
      <div class="topic-head">📝 <b>${t('todays_topic')}</b> · ${t('write_in', { lang: `${LANG(top.lang).flag} ${LANG(top.lang).name}` })}</div>
      <p class="topic-text">«${esc(top.text[idx])}»</p>
      ${getLang() !== top.lang ? `<p class="topic-tr">${esc(pick(top.text))}</p>` : ''}
      <p class="topic-foot">${t('tomorrow_in', { lang: `${LANG(top.next).flag} ${LANG(top.next).name}` })} · ${t('exchange_pinned')} <a href="${legal('terms')}" target="_blank">${t('rules')}</a></p>
    </div>`;
  } else {
    pinned = `<div class="pinned">📌 ${t('pinned_rules')} <a href="${legal('terms')}" target="_blank">${t('rules')}</a></div>`;
  }
  app.innerHTML = `
  <section class="screen chat room ${ex ? 'exchange' : ''}">
    <header class="chat-head">
      <button class="back" aria-label="${t('back')}">←</button>
      <div class="who"><span class="r-ico">${ex ? exchangeFlags(room.id) : room.icon}</span><b>${esc(title)}</b>${ex ? '' : `<small class="room-flag">${L.flag || ''}</small>`}</div>
      <button class="online-btn" aria-label="${t('who_online')}"><i class="dot-on"></i><span class="on-count">…</span></button>
    </header>
    ${pinned}
    <div class="msgs room-msgs"><div class="loader"></div></div>
    <form class="composer">
      <input name="t" maxlength="500" autocomplete="off" placeholder="${t('write_in_room')}">
      <button class="send" aria-label="${t('send')}">➤</button>
    </form>
  </section>`;
  let online = [], msgs = [];
  const box = $('.msgs');
  // Badge nelle stanze di scambio: madrelingua di una delle due lingue, oppure il livello
  const badge = a => {
    if (!ex || !a) return '';
    if (pair.includes(a.native_lang)) return `<span class="lv-badge native">${LANG(a.native_lang).flag} ${t('native_short')}</span>`;
    const e = (a.learning || []).find(x => pair.includes(x.l));
    return e ? `<span class="lv-badge">${LANG(e.l).flag} ${esc(e.lv)}</span>` : '';
  };
  const nick = (a, mine) => `<button class="r-nick" data-uid="${esc(a.id || '')}" style="color:${mine ? 'var(--coral)' : nickColor(a.id)}">${mine ? t('you') : esc(a.name)}</button>`;
  const line = m => {
    const a = m.author || { name: '?' };
    const tm = new Date(m.created_at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
    const av = `<button class="r-av" data-uid="${esc(a.id || '')}" style="background-image:url('${esc((a.photos || [])[0] || '')}')" aria-label="${esc(a.name)}"></button>`;
    if (m.kind === 'correction') {
      const orig = m.orig || msgs.find(x => x.id === m.reply_to);
      const [fixed, note] = splitCorrection(m.body);
      const d = orig ? wordDiff(orig.body, fixed) : null;
      const oa = orig && orig.author ? orig.author : { name: '?' };
      return `<div class="rmsg corr ${m.mine ? 'mine' : ''}">${av}
        <div class="corr-wrap"><span class="r-meta">✏️ ${t('correction_by', { name: nick(a, m.mine), orig: orig ? (orig.mine ? t('you') : esc(oa.name)) : '…' })} <time>${tm}</time></span>
        <div class="corr-box">${d ? `<p class="corr-old">${d.old}</p><p class="corr-new">${d.new}</p>` : `<p class="muted small">${t('original_gone')}</p><p class="corr-new">${esc(fixed)}</p>`}
        ${note ? `<p class="corr-note">💬 ${esc(note)}</p>` : ''}</div></div></div>`;
    }
    return `<div class="rmsg ${m.mine ? 'mine' : ''}">${av}
      <div class="r-body"><span class="r-meta">${nick(a, m.mine)}${a.country && !m.mine ? ` <span class="r-flag">${flagOf(a.country)}</span>` : ''} ${badge(a)} <time>${tm}</time></span>
      <p>${esc(m.body)}</p></div>
      ${ex && !m.mine ? `<button class="fix" data-fix="${esc(m.id)}" aria-label="${t('correct')}" title="${t('correct')}">✏️</button>` : ''}</div>`;
  };
  const draw = () => {
    box.innerHTML = msgs.length ? msgs.map(line).join('') : `<p class="muted pad center">${t('no_room_messages')}</p>`;
    box.scrollTop = box.scrollHeight;
  };
  const add = m => { msgs.push(m); if (msgs.length > 200) msgs.shift(); box.insertAdjacentHTML('beforeend', line(m)); box.querySelector('.center')?.remove(); box.scrollTop = box.scrollHeight; };

  const showCorrection = m => {
    const el = document.createElement('div');
    el.className = 'overlay sheet-wrap';
    el.innerHTML = `<div class="sheet small-sheet"><button class="close" aria-label="${t('close')}">×</button><div class="sheet-body">
      <h2>${t('correction_title', { name: esc((m.author || {}).name || '') })}</h2>
      <p class="muted small">${t('correction_hint')}</p>
      <p class="corr-orig">${esc(m.body)}</p>
      <textarea class="fix-text" rows="3" maxlength="380">${esc(m.body)}</textarea>
      <input class="fix-note" maxlength="100" placeholder="${t('correction_note_ph')}">
      <button class="btn primary send-fix">✏️ ${t('send_correction')}</button>
    </div></div>`;
    document.body.appendChild(el);
    const close = () => el.remove();
    el.querySelector('.close').onclick = close;
    el.onclick = e => { if (e.target === el) close(); };
    const ta = el.querySelector('.fix-text'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    el.querySelector('.send-fix').onclick = e => guard(async () => {
      const fixed = ta.value.trim().replace(/\s+/g, ' ');
      if (!fixed) return;
      if (fixed === String(m.body).trim().replace(/\s+/g, ' ')) return toast(t('correction_same'));
      const note = el.querySelector('.fix-note').value.trim();
      const res = await S.be.sendRoomMessage(room.id, note ? `${fixed}\n💬 ${note}` : fixed, m.id, 'correction');
      if (!handleSendResult(res)) return;
      close();
      add({ ...res.message, orig: m });
    }, e.target);
  };

  $('.back').onclick = () => { S.tab = 'rooms'; renderMain(); };
  $('.online-btn').onclick = () => showOnline(room, online);
  box.addEventListener('click', e => {
    const fx = e.target.closest('[data-fix]');
    if (fx) { const m = msgs.find(x => String(x.id) === fx.dataset.fix); if (m) showCorrection(m); return; }
    const b = e.target.closest('[data-uid]'); if (!b) return;
    const id = b.dataset.uid;
    if (!id || id === 'me' || (S.user && id === S.user.id)) return;
    guard(async () => { const p = await S.be.getProfile(id); if (p) showProfileSheet(p, null, { canLike: S.profile.interested_in.includes(p.gender) }); });
  });
  await guard(async () => { msgs = await S.be.getRoomMessages(room.id); });
  draw();
  S.roomOff = S.be.joinRoom(room.id, S.profile, {
    onMessage: m => { if ($('.room-msgs')) add(m); },
    onPresence: list => { online = list; const n = $('.on-count'); if (n) n.textContent = t('n_online', { n: list.length }); },
  });
  const f = $('.composer');
  f.onsubmit = e => {
    e.preventDefault();
    const body = f.t.value.trim(); if (!body) return;
    f.t.value = '';
    guard(async () => {
      const res = await S.be.sendRoomMessage(room.id, body);
      if (!handleSendResult(res)) { if (!S.banned) f.t.value = body; return; }
      add(res.message);
    });
  };
}

function showOnline(room, list) {
  const el = document.createElement('div');
  el.className = 'overlay sheet-wrap';
  el.innerHTML = `<div class="sheet small-sheet"><button class="close" aria-label="${t('close')}">×</button><div class="sheet-body">
    <h2>${t('online_in', { n: list.length, room: esc(room.kind === 'exchange' ? exchangeName(room.id) : room.name) })}</h2>
    <ul class="online-list">${list.map(u => `<li data-uid="${esc(u.id)}"><div class="av" style="background-image:url('${esc(u.photo || '')}')"></div><b>${esc(u.name)}</b>${u.age ? `<span class="muted">${u.age}</span>` : ''}${u.country ? `<span>${flagOf(u.country)}</span>` : ''}</li>`).join('')}</ul>
  </div></div>`;
  document.body.appendChild(el);
  el.querySelector('.close').onclick = () => el.remove();
  el.onclick = e => { if (e.target === el) el.remove(); };
  el.querySelectorAll('[data-uid]').forEach(li => li.onclick = () => {
    const id = li.dataset.uid; if (id === 'me' || (S.user && id === S.user.id)) return;
    el.remove();
    guard(async () => { const p = await S.be.getProfile(id); if (p) showProfileSheet(p, null, { canLike: S.profile.interested_in.includes(p.gender) }); });
  });
}

// ----- Partner di scambio -----
const langLine = p => {
  const parts = [];
  if (p.native_lang && p.native_lang !== 'other') parts.push(`${t('speaks')} ${LANG(p.native_lang).flag} ${LANG(p.native_lang).name}`);
  if ((p.learning || []).length) parts.push(`${t('learns_short')} ${p.learning.map(x => `${LANG(x.l).flag} ${esc(x.lv)}`).join(' ')}`);
  return parts.join(' · ');
};

async function openPartners(tab = 'suggested') {
  S.chat = null; S.partnersOpen = true; S.partnersTab = tab;
  if (S.roomOff) { S.roomOff(); S.roomOff = null; }
  app.innerHTML = `
  <section class="screen partners">
    <header class="chat-head">
      <button class="back" aria-label="${t('back')}">←</button>
      <div class="who"><span class="r-ico">🤝</span><b>${t('partner_title')}</b></div>
    </header>
    <div class="ptabs"><button data-ptab="suggested" class="${tab === 'suggested' ? 'on' : ''}">${t('suggested')}</button><button data-ptab="requests" class="${tab === 'requests' ? 'on' : ''}">${t('requests')} <i class="req-count" hidden></i></button></div>
    <div class="content plist"><div class="loader"></div></div>
  </section>`;
  $('.back').onclick = () => { S.partnersOpen = false; S.tab = 'rooms'; renderMain(); };
  app.querySelectorAll('[data-ptab]').forEach(b => b.onclick = () => openPartners(b.dataset.ptab));
  const box = $('.plist');
  let partners = [], requests = [];
  await guard(async () => { [partners, requests] = await Promise.all([S.be.getTandemPartners(), S.be.getTandemRequests()]); });
  const rc = $('.ptabs .req-count'); if (requests.length) { rc.textContent = requests.length; rc.hidden = false; }
  const card = (p, mode) => `
    <article class="pcard" data-pid="${esc(p.id)}">
      <div class="av" style="background-image:url('${esc(photo(p))}')"></div>
      <div class="pc-body">
        <b>${esc(p.name)}${p.age ? `, ${p.age}` : ''} ${flagOf(p.nationality || p.country)}</b>
        <span class="muted small">${esc(langLine(p))}</span>
        ${mode === 'request' ? `<span class="pc-tag">${t('wants_exchange')}</span>` : p.mutual ? `<span class="pc-tag good">✨ ${t('perfect_match')}</span>` : ''}
        ${p.shared ? `<span class="muted small">${tn('shared_one', 'shared_other', p.shared)}</span>` : ''}
      </div>
      <div class="pc-actions">
        ${mode === 'request'
          ? `<button class="btn primary small acc">${t('accept')}</button><button class="btn link dec">${t('decline')}</button>`
          : p.request === 'sent' ? `<span class="pc-sent">${t('proposed')}</span>`
          : p.request === 'received' ? `<button class="btn primary small acc">${t('accept')}</button>`
          : `<button class="btn primary small prop">${t('propose')}</button>`}
      </div>
    </article>`;
  const learnSet = (S.profile.learning || []).length;
  if (tab === 'suggested') {
    box.innerHTML = `<p class="muted small pad-s">${t('partner_intro')}</p>` + (!learnSet
      ? `<div class="empty"><div class="empty-ico">📚</div><p class="muted">${t('partner_need_learning')}</p><button class="btn primary small add-l">${t('add_now')}</button></div>`
      : partners.length ? partners.map(p => card(p)).join('')
      : `<div class="empty"><div class="empty-ico">🌍</div><h3>${t('no_partners')}</h3><p class="muted">${t('no_partners_text')}</p></div>`);
  } else {
    box.innerHTML = requests.length ? requests.map(p => card(p, 'request')).join('') : `<div class="empty"><div class="empty-ico">📭</div><p class="muted">${t('no_requests')}</p></div>`;
  }
  const addL = box.querySelector('.add-l'); if (addL) addL.onclick = () => startWizard(true, 0);
  const find = id => partners.find(x => x.id === id) || requests.find(x => x.id === id);
  const done = res => {
    if (!res || !res.ok) { toast(res && res.error === 'UNAVAILABLE' ? t('partner_unavailable') : t('err_generic')); return false; }
    if (res.match) { S.matches.unshift({ ...res.match, lastMessage: null }); toast(t('tandem_matched', { name: res.match.other.name }), 3500); openChat(res.match); return true; }
    return false;
  };
  box.querySelectorAll('.pcard').forEach(el => {
    const p = find(el.dataset.pid);
    el.querySelector('.av').onclick = () => showProfileSheet(p);
    el.querySelector('.pc-body b').onclick = () => showProfileSheet(p);
    const prop = el.querySelector('.prop');
    if (prop) prop.onclick = () => guard(async () => {
      const res = await S.be.proposeTandem(p.id);
      if (done(res)) return;
      if (res && res.ok) { toast(t('request_sent', { name: p.name })); prop.outerHTML = `<span class="pc-sent">${t('proposed')}</span>`; }
    }, prop);
    const acc = el.querySelector('.acc');
    if (acc) acc.onclick = () => guard(async () => { done(await S.be.respondTandem(p.id, true)); }, acc);
    const dec = el.querySelector('.dec');
    if (dec) dec.onclick = () => guard(async () => { await S.be.respondTandem(p.id, false); toast(t('request_declined')); openPartners('requests'); }, dec);
  });
}

// ----- Il mio profilo -----
function renderProfile(c) {
  const p = S.profile;
  c.innerHTML = `
  <div class="me-card">
    <div class="av big" style="background-image:url('${esc(photo(p))}')"></div>
    <h2>${esc(p.name)}, ${ageFrom(p.birthdate)}</h2>
    ${p.city ? `<p class="muted">📍 ${esc([p.city, countryName(p.country)].filter(Boolean).join(', '))}</p>` : ''}
    <button class="btn ghost small preview">${t('see_as_others')}</button>
  </div>
  <ul class="menu">
    <li data-step="0"><span>✏️ ${t('menu_about')}</span><i>›</i></li>
    <li data-step="1"><span>📷 ${t('step_photos')}</span><b>${p.photos.length}/6</b></li>
    <li data-step="2"><span>✨ ${t('interests')}</span><b>${p.interests.length}</b></li>
    <li data-step="3"><span>🌿 ${t('lifestyle')}</span><b>${Object.keys(p.lifestyle || {}).length}/${LIFESTYLE.length}</b></li>
    <li data-step="4"><span>🎯 ${t('menu_looking')}</span><b>${p.age_min}–${p.age_max}</b></li>
    <li class="lang-row"><span>🌐 ${t('app_language')}</span>${langSelect('inline')}</li>
    <li class="tandem-row"><label class="switch-row"><span>🤝 ${t('tandem_open_label')}</span><input type="checkbox" class="tandem-open" ${p.tandem_open !== false ? 'checked' : ''}></label></li>
  </ul>
  ${coffeeBanner()}
  <div class="tips">
    <h4>${t('safety')}</h4>
    <p class="muted small">${t('safety_text')}</p>
  </div>
  <ul class="menu">
    <li class="logout"><span>🚪 ${t('log_out')}</span><i>›</i></li>
    ${S.be.isDemo ? `<li class="reset-demo"><span>🔄 ${t('demo_restart')}</span><i>›</i></li>` : ''}
    <li class="del danger"><span>🗑️ ${t('delete_account')}</span><i>›</i></li>
  </ul>
  <p class="fine"><a href="${legal('privacy')}" target="_blank">${t('privacy')}</a> · <a href="${legal('terms')}" target="_blank">${t('community_rules_cap')}</a><br>${t('contacts')}: ${esc(CONFIG.CONTACT_EMAIL)}</p>`;
  c.querySelectorAll('[data-step]').forEach(li => li.onclick = () => startWizard(true, +li.dataset.step));
  c.querySelector('.preview').onclick = () => showProfileSheet({ ...p, age: ageFrom(p.birthdate) });
  c.querySelector('.lang-select').onchange = e => guard(async () => {
    setLang(e.target.value);
    S.profile = await S.be.saveProfile({ ...S.profile, ui_lang: e.target.value });
    S.roomLang = null;
    renderMain();
  });
  c.querySelector('.tandem-open').onchange = e => guard(async () => {
    S.profile = await S.be.saveProfile({ ...S.profile, tandem_open: e.target.checked });
  });
  c.querySelector('.logout').onclick = () => guard(async () => {
    await S.be.signOut(); if (liveOff) { liveOff(); liveOff = null; }
    Object.assign(S, { user: null, profile: null, candidates: [], matches: [], tab: 'discover' });
    renderWelcome();
  });
  const rd = c.querySelector('.reset-demo');
  if (rd) rd.onclick = () => guard(async () => {
    if (!await ask(t('demo_restart_confirm'), t('restart'), false)) return;
    await S.be.deleteAccount(); if (liveOff) { liveOff(); liveOff = null; }
    try { localStorage.removeItem('sv-invite'); } catch (e) { /* ignora */ }
    Object.assign(S, { user: null, profile: null, candidates: [], matches: [], tab: 'discover', banned: null, waitlist: null, roomLang: null });
    toast(t('demo_restarted')); renderWelcome();
  });
  c.querySelector('.del').onclick = () => guard(async () => {
    if (!await ask(t('delete_confirm'), t('delete_forever'))) return;
    await S.be.deleteAccount(); if (liveOff) { liveOff(); liveOff = null; }
    Object.assign(S, { user: null, profile: null, candidates: [], matches: [], tab: 'discover' });
    toast(t('account_deleted')); renderWelcome();
  });
}

boot();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

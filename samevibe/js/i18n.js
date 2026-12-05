// Traduzioni: lingua dell'interfaccia, testi, nomi dei paesi, utilità comuni
import { STRINGS } from './strings.js';

// Ordine fisso delle traduzioni in tutti gli elenchi: it, en, es, fr, de, pt
export const LANGS = [
  { id: 'it', name: 'Italiano', flag: '🇮🇹', locale: 'it-IT' },
  { id: 'en', name: 'English', flag: '🇬🇧', locale: 'en-GB' },
  { id: 'es', name: 'Español', flag: '🇪🇸', locale: 'es-ES' },
  { id: 'fr', name: 'Français', flag: '🇫🇷', locale: 'fr-FR' },
  { id: 'de', name: 'Deutsch', flag: '🇩🇪', locale: 'de-DE' },
  { id: 'pt', name: 'Português', flag: '🇵🇹', locale: 'pt-PT' },
];
const IDX = Object.fromEntries(LANGS.map((l, i) => [l.id, i]));
const KEY = 'sv-lang';

function detect() {
  try { const saved = localStorage.getItem(KEY); if (saved && saved in IDX) return saved; } catch (e) { /* ignora */ }
  if (typeof navigator === 'undefined') return 'it';
  const nav = (navigator.languages || [navigator.language || 'en']).map(x => String(x).slice(0, 2).toLowerCase());
  return nav.find(x => x in IDX) || 'en';
}
let current = detect();

export const getLang = () => current;
export const locale = () => LANGS[IDX[current]].locale;
export function setLang(l) {
  if (!(l in IDX)) return;
  current = l;
  try { localStorage.setItem(KEY, l); } catch (e) { /* ignora */ }
  if (typeof document !== 'undefined') document.documentElement.lang = l;
}
if (typeof document !== 'undefined') document.documentElement.lang = current;

// Testo dell'interfaccia: t('chiave', { n: 3 })
export function t(key, vars) {
  const row = STRINGS[key];
  let s = row ? (row[IDX[current]] || row[1] || row[0]) : key;
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
// Singolare/plurale: tn('like_one', 'like_other', n)
export const tn = (one, other, n, vars = {}) => t(n === 1 ? one : other, { n, ...vars });

// Voce tradotta da una stringa "id|it|en|es|fr|de|pt" o da un array [it,en,...]
export function pick(arr) { return arr[IDX[current]] || arr[1] || arr[0]; }

// Nomi dei paesi nella lingua dell'utente (dal browser)
let dn = null;
export function countryName(code) {
  if (!code) return '';
  try {
    if (!dn || dn._l !== current) { dn = new Intl.DisplayNames([locale()], { type: 'region' }); dn._l = current; }
    return dn.of(code.toUpperCase()) || code;
  } catch (e) { return code.toUpperCase(); }
}
export const flagOf = code => code && code.length === 2
  ? String.fromCodePoint(...code.toUpperCase().split('').map(c => 127397 + c.charCodeAt(0))) : '';

// Stesso algoritmo del database (slugify in schema.sql)
export function slugify(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 's').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// Pagine legali: italiano per chi usa l'app in italiano, inglese per tutti gli altri
export const legal = page => current === 'it' ? (page === 'privacy' ? 'privacy.html' : 'termini.html')
  : (page === 'privacy' ? 'privacy-en.html' : 'terms-en.html');

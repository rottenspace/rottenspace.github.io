// Filtro del linguaggio in 6 lingue. Il controllo che conta è nel database (schema.sql,
// generato da questo file): qui serve alla modalità demo.
// Per aggiungere parole: aggiungile qui e chiedi di rigenerare schema.sql,
// oppure inseriscile direttamente nella tabella banned_words (vedi LEGGIMI.md).

// Parole bloccate quando compaiono come parola intera (es. "fica" sì, "magnifica" no)
export const WORDS = [
  // italiano
  'cazzo', 'cazzi', 'cazzata', 'cazzate', 'minchia', 'minchie', 'vaffanculo', 'fanculo', 'affanculo',
  'stronzo', 'stronza', 'stronzi', 'stronze', 'merda', 'merde', 'puttana', 'puttane', 'troia', 'troie',
  'zoccola', 'zoccole', 'mignotta', 'mignotte', 'bastardo', 'bastarda', 'bastardi', 'coglione', 'coglioni',
  'cogliona', 'figa', 'fica', 'pompino', 'pompini', 'troione', 'frocio', 'froci', 'ricchione', 'ricchioni',
  'negro', 'negri', 'terrone', 'terroni', 'mongoloide', 'ritardato', 'cornuto', 'cornuta', 'pezzodimerda',
  // english
  'fuck', 'fucking', 'fucked', 'fucker', 'fuckers', 'motherfucker', 'shit', 'shitty', 'bullshit', 'bitch', 'bitches',
  'cunt', 'cunts', 'dick', 'dickhead', 'asshole', 'assholes', 'bastard', 'bastards', 'slut', 'sluts', 'whore', 'whores',
  'wanker', 'twat', 'prick', 'faggot', 'fag', 'nigger', 'nigga', 'retarded',
  // español
  'puta', 'putas', 'puto', 'putos', 'mierda', 'cabron', 'cabrona', 'cabrones', 'gilipollas', 'joder', 'jodete',
  'pendejo', 'pendeja', 'maricon', 'maricones', 'hijoputa', 'zorra', 'polla', 'culero', 'chinga',
  'chingada', 'chingar', 'mamon',
  // français
  'putain', 'pute', 'putes', 'salope', 'salopes', 'connard', 'connards', 'connasse', 'encule', 'enculer', 'nique',
  'niquer', 'batard', 'salaud', 'pede', 'pedes', 'fdp', 'ntm', 'tg',
  // deutsch
  'scheisse', 'scheise', 'arschloch', 'wichser', 'fotze', 'hurensohn', 'hure', 'schlampe', 'fick', 'ficken',
  'fickdich', 'missgeburt', 'spast', 'schwuchtel', 'neger', 'verpiss', 'verpissdich',
  // português
  'porra', 'caralho', 'foda', 'foder', 'fodase', 'filhodaputa', 'buceta', 'viado', 'cacete', 'arrombado',
  'desgracado', 'vagabunda', 'otario',
].filter(w => !['pede', 'pedes', 'tg'].includes(w)); // ambigue: "pede" in portoghese = chiede, "tg" = telegiornale

// Espressioni bloccate anche se scritte attaccate, spaziate o mascherate (bestemmie e simili)
export const STRONG = [
  'porcodio', 'diocane', 'dioporco', 'diobestia', 'dioboia', 'diomerda', 'diomaiale', 'diolupo',
  'porcamadona', 'madonaputana', 'madonatroia', 'cristodio', 'porcocristo', 'gesucristodio',
  'cazo', 'minchia', 'vafancul', 'stronz', 'coglion', 'merda',
  'motherfuck', 'fuck', 'nigger',
  'hijodeputa', 'hijoputa', 'gilipol', 'mecagoendios', 'mecagoendios',
  'niquetamere', 'enculer',
  'hurensohn', 'arschloch', 'fickdich',
  'filhodaputa', 'vaisefoder', 'caralho',
];

// Normalizza: minuscole, senza accenti, numeri-lettera (c4zz0 → cazzo), solo lettere, doppie ridotte
const FROM = 'àáâäãåèéêëìíîïòóôöõùúûüçñß0134578@$';
const TO = 'aaaaaaeeeeiiiiooooouuuucnsoieastbas';
export const NORM_FROM = FROM, NORM_TO = TO;
export function normText(t) {
  let s = String(t || '').toLowerCase().split('').map(ch => { const i = FROM.indexOf(ch); return i >= 0 ? TO[i] : ch; }).join('');
  s = s.replace(/[^a-z]+/g, ' ').replace(/([a-z])\1+/g, '$1').trim();
  return s;
}
const collapse = w => w.replace(/([a-z])\1+/g, '$1');
const WORDS_N = new Set(WORDS.map(w => collapse(normText(w))));
const STRONG_N = [...new Set(STRONG.map(w => collapse(normText(w))))];

// Restituisce la parola vietata trovata, oppure null
export function findBadWord(text) {
  const n = normText(text);
  for (const tok of n.split(' ')) if (WORDS_N.has(tok)) return tok;
  const stripped = collapse(n.replace(/ /g, ''));
  for (const w of STRONG_N) if (stripped.includes(w)) return w;
  return null;
}

// Link, email e numeri di telefono (non ammessi nelle stanze)
export function hasLinkOrPhone(text) {
  const t = String(text || '');
  return /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|it|net|org|io|app|me|ly|co|eu|info|es|fr|de|pt|br|uk)\b|@[a-z0-9_]{3,}|[^\s@]+@[^\s@]+\.[a-z]{2,})/i.test(t)
    || /(\d[\s.\-/]*){7,}/.test(t);
}

// Richieste o scambi di contatti e dati personali, in 6 lingue (non ammessi nelle stanze).
// \b = inizio/fine parola (nel database diventa \y)
export const PERSONAL_PATTERN = [
  'whats ?app', 'wa\\.me', 'telegram', 'instagram', '\\binsta\\b', 'snapchat', '\\bsnap\\b', 'tik ?tok', 'facebook', '\\bfb\\b', 'signal',
  // it
  'numero di (telefono|cell)', 'tuo numero', 'tuo (cell|cellulare)', '\\bcellulare\\b', 'indirizzo di casa', 'tuo indirizzo', 'dove abiti', 'dove vivi', 'in che via', 'tua e-?mail', 'tua mail',
  // en
  'phone number', 'your number', 'your phone', 'your digits', 'your address', 'where do you live', 'your e-?mail',
  // es
  'tu n[uú]mero', 'tu tel[eé]fono', 'tu m[oó]vil', 'tu celular', 'd[oó]nde vives', 'tu direcci[oó]n', 'tu correo',
  // fr
  'ton num[eé]ro', 'ton t[eé]l[eé]phone', 'ton portable', 'o[uù] (tu habites|habites-tu)', 'ton adresse', 'ton e-?mail',
  // de
  'deine nummer', 'handynummer', 'telefonnummer', 'wo wohnst', 'deine adresse', 'deine e-?mail',
  // pt
  'teu n[uú]mero', 'seu n[uú]mero', 'teu telem[oó]vel', 'seu celular', 'onde (moras|mora|vives)', 'tua morada', 'seu endere[cç]o',
].join('|');
const PERSONAL_RE = new RegExp('(' + PERSONAL_PATTERN + ')', 'i');
export function hasPersonalRequest(text) { return PERSONAL_RE.test(String(text || '')); }

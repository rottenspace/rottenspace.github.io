// Modalità DEMO: nessun server, profili finti, dati salvati solo su questo dispositivo.
import { INTERESTS, LIFESTYLE, CITY_SUGGESTIONS, ROOM_CATEGORIES, ROOM_LANGS, EXCHANGE_ROOMS, exchangePair, LEVELS } from './data.js';
import { findBadWord, hasLinkOrPhone, hasPersonalRequest } from './moderation.js';
import { getLang } from './i18n.js';

const KEY = 'samevibe-demo-v5';
const ALL_INTERESTS = Object.keys(INTERESTS);
const LI = { it: 0, en: 1, es: 2, fr: 3, de: 4, pt: 5 };

// Profili di prova da vari paesi: [nome, nazionalità, lingue]
const PEOPLE_F = [['Giulia', 'IT', ['it']], ['Sara', 'IT', ['it', 'en']], ['Martina', 'ES', ['es', 'en']], ['Chiara', 'IT', ['it']],
  ['Emma', 'FR', ['fr', 'en']], ['Sophie', 'DE', ['de', 'en']], ['Inês', 'PT', ['pt']], ['Olivia', 'GB', ['en']],
  ['Lucía', 'MX', ['es']], ['Camille', 'FR', ['fr']], ['Ana', 'BR', ['pt', 'es']], ['Valentina', 'IT', ['it', 'es']]];
const PEOPLE_M = [['Marco', 'IT', ['it', 'en']], ['Luca', 'IT', ['it']], ['Pablo', 'ES', ['es']], ['Lukas', 'DE', ['de', 'en']],
  ['Hugo', 'FR', ['fr']], ['James', 'US', ['en']], ['João', 'PT', ['pt', 'en']], ['Matteo', 'IT', ['it']],
  ['Diego', 'AR', ['es', 'it']], ['Felix', 'AT', ['de']], ['Thomas', 'GB', ['en', 'fr']], ['Rafael', 'BR', ['pt']]];
const PEOPLE_N = [['Alex', 'IE', ['en']], ['Sam', 'CA', ['en', 'fr']], ['Nico', 'CH', ['de', 'it', 'fr']], ['Robin', 'NL', ['en', 'de']]];
const LANG_OF = { IT: 'it', ES: 'es', MX: 'es', AR: 'es', FR: 'fr', DE: 'de', AT: 'de', CH: 'de', PT: 'pt', BR: 'pt', GB: 'en', US: 'en', IE: 'en', CA: 'en', NL: 'en' };

const BIOS = {
  it: ['Amo le domeniche lente e i caffè lunghi. Cerco qualcuno con cui ridere delle piccole cose.', 'Se mi porti a mangiare una buona carbonara hai già vinto metà della partita.', 'Più montagna che mare, più libri che discoteca. Ma un concerto non lo rifiuto mai.', 'Palestra la mattina, pizza la sera: l\'equilibrio è tutto.'],
  en: ['Coffee first, adventures later. Looking for someone who laughs at their own jokes.', 'Weekend hiker, weekday bookworm. Tell me your favourite travel story.', 'I make a mean pasta and an even better playlist.', 'Dog person, sunset chaser, terrible at board games but I try.'],
  es: ['Me encantan los domingos tranquilos y las cañas con amigos.', 'Viajo siempre que puedo; el resto del tiempo planeo el próximo viaje.', 'Si me invitas a unas tapas, ya tienes medio camino hecho.'],
  fr: ['Amoureuse des marchés du dimanche et des longues balades.', 'Un bon livre, un verre de vin et une belle conversation.', 'Toujours partant pour un concert ou une rando.'],
  de: ['Am Wochenende in den Bergen, unter der Woche im Café.', 'Ich koche gern und suche jemanden, der gern isst.', 'Fahrrad, Kaffee, gute Musik: mehr brauche ich nicht.'],
  pt: ['Adoro praia ao fim da tarde e conversas que duram horas.', 'Viciado em café e em descobrir sítios novos.', 'Procuro alguém para partilhar petiscos e gargalhadas.'],
};
const REPLIES = {
  it: ['Ciao! 😊 Che bello il match!', 'Ehi! Ho visto che abbiamo un po\' di interessi in comune 👀', 'Ahah vero! E tu cosa fai di bello nel tempo libero?', 'Mi piace come la pensi. Raccontami qualcosa di te!', 'Dai, dimmi il tuo posto preferito in città!'],
  en: ['Hi! 😊 Nice to match with you!', 'Hey! I saw we have a few things in common 👀', 'Haha true! What do you do in your free time?', 'I like the way you think. Tell me more about you!', 'Go on, what\'s your favourite spot in town?'],
  es: ['¡Hola! 😊 ¡Qué bien el match!', '¡Ey! He visto que tenemos cosas en común 👀', '¡Jaja, verdad! ¿Y qué haces en tu tiempo libre?', 'Me gusta cómo piensas. ¡Cuéntame algo de ti!', 'Venga, ¿cuál es tu sitio favorito de la ciudad?'],
  fr: ['Salut ! 😊 Trop bien ce match !', 'Hey ! J\'ai vu qu\'on avait des points communs 👀', 'Haha, c\'est vrai ! Tu fais quoi de ton temps libre ?', 'J\'aime ta façon de voir les choses. Parle-moi de toi !', 'Allez, c\'est quoi ton endroit préféré en ville ?'],
  de: ['Hi! 😊 Schön, dass wir gematcht haben!', 'Hey! Wir haben ein paar Gemeinsamkeiten 👀', 'Haha, stimmt! Was machst du so in deiner Freizeit?', 'Mir gefällt, wie du denkst. Erzähl mir mehr von dir!', 'Und, was ist dein Lieblingsort in der Stadt?'],
  pt: ['Olá! 😊 Que bom este match!', 'Ei! Vi que temos coisas em comum 👀', 'Haha, verdade! O que fazes nos tempos livres?', 'Gosto da tua maneira de pensar. Conta-me mais sobre ti!', 'Diz lá, qual é o teu sítio preferido na cidade?'],
};

// Conversazioni di prova nelle stanze: per l'italiano anche per tema, per le altre lingue generiche
const ROOM_LINES = {
  it: {
    default: ['Ciao a tutti! 👋', 'Qualcuno è nuovo qui?', 'Io mi sono iscritta ieri, carina l\'idea delle stanze', 'Che fate di bello stasera?', 'Io divano e serie TV 😅', 'Qualcuno conosce un buon posto per un aperitivo?'],
    chiacchiere: ['Buongiorno gente ☕', 'Caffè numero tre della giornata...', 'Qualcuno ha visto la partita ieri?', 'Io solo il secondo tempo 😂', 'Weekend: mare o montagna?', 'Montagna tutta la vita 🏔️'],
    palestra: ['Oggi gambe, pregate per me 🦵😂', 'Squat o stacchi: cosa preferite?', 'Stacchi, sempre!', 'Qualcuno si allena la sera tardi?', 'Io alle 21, palestra semivuota 👌', 'Consigli per proteine vegetali?'],
    calcio: ['Che partita ieri sera ⚽', 'Arbitraggio da rivedere 😤', 'Qualcuno gioca a calcetto il giovedì?', 'Ci manca sempre il decimo!', 'Fantacalcio: chi schierate?', 'Io ho il portiere infortunato 😭'],
    vegani: ['Ciao! Vegana da 3 anni 🌱', 'Consigli per un ristorante vegan buono?', 'Avete provato il tofu affumicato?', 'Io lo metto ovunque 😄', 'Carbonara vegana: si può fare?', 'Con il tofu e la curcuma viene benissimo!'],
    carte: ['Qualcuno colleziona carte Pokémon?', 'Sì! Sto cercando una Charizard 😍', 'Avete mai fatto gradare una carta?', 'Io sì, ne vale la pena per quelle buone', 'Fiera del fumetto questo mese, chi viene?', 'Ci sarò! 🃏'],
  },
  en: {
    default: ['Hi everyone! 👋', 'Anyone new here?', 'Just joined yesterday, love the idea of rooms', 'What are you all up to tonight?', 'Sofa and a series for me 😅', 'Any tips for a good place for drinks?'],
    palestra: ['Leg day today, pray for me 🦵😂', 'Squats or deadlifts?', 'Deadlifts, always!', 'Anyone train late at night?', '9pm here, gym almost empty 👌', 'Tips for plant-based protein?'],
  },
  es: { default: ['¡Hola a todos! 👋', '¿Alguien nuevo por aquí?', 'Me registré ayer, me encanta lo de las salas', '¿Qué hacéis esta noche?', 'Yo sofá y series 😅', '¿Algún sitio bueno para tomar algo?'] },
  fr: { default: ['Salut tout le monde ! 👋', 'Il y a des nouveaux ici ?', 'Inscrite d\'hier, j\'adore l\'idée des salons', 'Vous faites quoi ce soir ?', 'Canapé et série pour moi 😅', 'Une bonne adresse pour un apéro ?'] },
  de: { default: ['Hallo zusammen! 👋', 'Ist hier jemand neu?', 'Seit gestern dabei, coole Idee mit den Räumen', 'Was macht ihr heute Abend?', 'Bei mir Sofa und Serie 😅', 'Tipp für eine gute Bar?'] },
  pt: { default: ['Olá a todos! 👋', 'Alguém novo por aqui?', 'Registei-me ontem, adoro a ideia das salas', 'O que vão fazer hoje à noite?', 'Eu sofá e séries 😅', 'Alguma dica de um bom sítio para beber um copo?'] },
};
// Esempio di errore + correzione per ogni lingua (mostrato nelle stanze di scambio)
const MISTAKES = {
  it: ['Ieri io sono andato al mare e era molto bello', 'Ieri sono andato al mare ed era molto bello', 'Davanti a vocale si scrive "ed"'],
  en: ['Yesterday I have went to the beach with my friends', 'Yesterday I went to the beach with my friends', 'Simple past: "I went"'],
  es: ['Hoy soy muy cansado por el trabajo', 'Hoy estoy muy cansado por el trabajo', 'Para estados temporales se usa "estar"'],
  fr: ['Ce soir je vais au le cinéma avec ma sœur', 'Ce soir je vais au cinéma avec ma sœur', '« à + le » devient « au »'],
  de: ['Gestern ich habe nach Berlin gefahren', 'Gestern bin ich nach Berlin gefahren', '„fahren" bildet das Perfekt mit „sein"'],
  pt: ['Eu gosto muito de ir na praia no sábado', 'Eu gosto muito de ir à praia ao sábado', 'Em Portugal diz-se "ir à praia"'],
};
const TANDEM_HELLO = {
  it: 'Ciao! Certo, facciamo scambio volentieri 😊 Scrivimi pure, ti correggo se serve!',
  en: 'Hi! Sure, happy to do an exchange 😊 Write to me and I\'ll correct you if needed!',
  es: '¡Hola! Claro, hagamos intercambio 😊 Escríbeme y te corrijo si hace falta.',
  fr: 'Salut ! Avec plaisir pour l\'échange 😊 Écris-moi, je te corrigerai si besoin !',
  de: 'Hi! Gerne machen wir ein Tandem 😊 Schreib mir, ich korrigiere dich, wenn nötig!',
  pt: 'Olá! Claro, vamos fazer intercâmbio 😊 Escreve-me e eu corrijo-te se for preciso!',
};
const ROOM_REPLIES = {
  it: ['Ahah vero!', 'Benvenuto/a! 😊', 'Concordo 👍', 'Interessante, racconta!', 'Ciao! Di dove sei?', 'Anche io!'],
  en: ['Haha true!', 'Welcome! 😊', 'Agreed 👍', 'Interesting, tell us more!', 'Hi! Where are you from?', 'Same here!'],
  es: ['¡Jaja, verdad!', '¡Bienvenido/a! 😊', 'De acuerdo 👍', '¡Interesante, cuenta más!', '¡Hola! ¿De dónde eres?', '¡Yo también!'],
  fr: ['Haha, trop vrai !', 'Bienvenue ! 😊', 'Carrément 👍', 'Intéressant, raconte !', 'Salut ! Tu viens d\'où ?', 'Pareil !'],
  de: ['Haha, stimmt!', 'Willkommen! 😊', 'Sehe ich auch so 👍', 'Spannend, erzähl mehr!', 'Hi! Woher kommst du?', 'Ich auch!'],
  pt: ['Haha, verdade!', 'Bem-vindo/a! 😊', 'Concordo 👍', 'Interessante, conta mais!', 'Olá! De onde és?', 'Eu também!'],
};

// Generatore pseudo-casuale con seme, così i profili finti sono sempre gli stessi
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
function pickMany(r, arr, n) {
  const copy = [...arr], out = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(r() * copy.length), 1)[0]);
  return out;
}

export function avatarSvg(name, hue, emoji = '') {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="hsl(${hue},70%,62%)"/><stop offset="1" stop-color="hsl(${(hue + 50) % 360},65%,42%)"/></linearGradient></defs>
<rect width="600" height="800" fill="url(#g)"/>
<circle cx="480" cy="140" r="170" fill="rgba(255,255,255,.12)"/>
<circle cx="90" cy="690" r="210" fill="rgba(0,0,0,.10)"/>
<text x="300" y="440" font-family="Georgia,serif" font-size="260" fill="rgba(255,255,255,.92)" text-anchor="middle">${initial}</text>
<text x="300" y="560" font-size="70" text-anchor="middle">${emoji}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function birthdateForAge(age, r) {
  const d = new Date();
  d.setFullYear(d.getFullYear() - age);
  d.setDate(d.getDate() - Math.floor(r() * 300) - 1);
  return d.toISOString().slice(0, 10);
}

function buildFakeProfiles() {
  const r = rng(42);
  const emojis = ['🌻', '🎸', '🏔️', '🍕', '📚', '🐶', '🎨', '🌊', '☕', '🎮'];
  const out = [];
  const make = ([name, nat, languages], gender, i) => {
    const age = 20 + Math.floor(r() * 26);
    const lifestyle = {};
    for (const l of LIFESTYLE) if (r() > 0.2) lifestyle[l.key] = pick(r, l.options).id;
    const nPhotos = 1 + Math.floor(r() * 3);
    const hue = Math.floor(r() * 360);
    out.push({
      id: 'demo-' + i,
      name, gender, nationality: nat, languages, native_lang: LANG_OF[nat] || 'en',
      learning: [{ l: pick(r, ROOM_LANGS.filter(x => x !== (LANG_OF[nat] || 'en'))), lv: pick(r, LEVELS) }],
      birthdate: birthdateForAge(age, r),
      interested_in: gender === 'non-binario' ? ['uomo', 'donna', 'non-binario'] : (r() > 0.85 ? ['uomo', 'donna'] : [gender === 'uomo' ? 'donna' : 'uomo']),
      age_min: 18, age_max: 99,
      bio: pick(r, BIOS[LANG_OF[nat]] || BIOS.en),
      photos: Array.from({ length: nPhotos }, (_, k) => avatarSvg(name, (hue + k * 40) % 360, pick(r, emojis))),
      interests: pickMany(r, ALL_INTERESTS, 5 + Math.floor(r() * 7)),
      lifestyle,
      likesYou: r() > 0.45,
    });
  };
  let i = 0;
  PEOPLE_F.forEach(n => make(n, 'donna', i++));
  PEOPLE_M.forEach(n => make(n, 'uomo', i++));
  PEOPLE_N.forEach(n => make(n, 'non-binario', i++));
  // Alcuni account di prova usano foto vere (cartella img/demo), gli altri l'avatar con l'iniziale
  const D = f => 'img/demo/' + f + '.webp';
  const PHOTOS = {
    Giulia: [D('vino-vigna'), D('tramonto-mare')],
    Sara: [D('scogli-mare'), D('festa-amici')],
    Martina: [D('spiaggia-sera'), D('tramonto-mare')],
    Chiara: [D('tramonto-mare'), D('festa-amici')],
    Marco: [D('montagna-ritratto'), D('montagna-cima')],
    Luca: [D('montagna-cima'), D('festa-amici')],
  };
  out.forEach(p => { if (PHOTOS[p.name]) p.photos = PHOTOS[p.name]; });
  return out;
}

export function ageFrom(birthdate) {
  const b = new Date(birthdate), t = new Date();
  let a = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) a--;
  return a;
}


// Vibe di prova: [umore, testo per lingua, foto (facoltativa)]
const VIBE_LINES = [
  ['coffee', { it: 'Primo caffè della giornata e già voglia di mare ☀️', en: 'First coffee of the day and already dreaming of the sea ☀️', es: 'Primer café del día y ya con ganas de playa ☀️', fr: 'Premier café de la journée et déjà envie de mer ☀️', de: 'Erster Kaffee des Tages und schon Lust aufs Meer ☀️', pt: 'Primeiro café do dia e já com vontade de praia ☀️' }, 'img/demo/tramonto-mare.webp'],
  ['sport', { it: 'Cima raggiunta! Le gambe non le sento più 🏔️', en: 'Made it to the top! Can\'t feel my legs 🏔️', es: '¡Cima conseguida! Ya no siento las piernas 🏔️', fr: 'Sommet atteint ! Je ne sens plus mes jambes 🏔️', de: 'Gipfel geschafft! Ich spüre meine Beine nicht mehr 🏔️', pt: 'Cume conquistado! Já não sinto as pernas 🏔️' }, 'img/demo/montagna-cima.webp'],
  ['party', { it: 'Stasera si esce, chi c\'è? 🎉', en: 'Going out tonight, who\'s in? 🎉', es: 'Esta noche salimos, ¿quién se apunta? 🎉', fr: 'Ce soir on sort, qui vient ? 🎉', de: 'Heute Abend geht\'s raus, wer ist dabei? 🎉', pt: 'Hoje à noite vamos sair, quem alinha? 🎉' }, 'img/demo/festa-amici.webp'],
  ['chill', { it: 'Divano, coperta e una serie nuova. Consigli?', en: 'Sofa, blanket and a new series. Recommendations?', es: 'Sofá, manta y una serie nueva. ¿Recomendaciones?', fr: 'Canapé, plaid et une nouvelle série. Des idées ?', de: 'Sofa, Decke und eine neue Serie. Tipps?', pt: 'Sofá, manta e uma série nova. Sugestões?' }, null],
  ['music', { it: 'In cuffia lo stesso album da tre giorni 🎧', en: 'Same album on repeat for three days 🎧', es: 'Llevo tres días con el mismo disco en bucle 🎧', fr: 'Le même album en boucle depuis trois jours 🎧', de: 'Seit drei Tagen dasselbe Album in Dauerschleife 🎧', pt: 'Há três dias com o mesmo álbum em repeat 🎧' }, null],
  ['food', { it: 'Calici e vigne, la domenica perfetta 🍷', en: 'Wine glasses and vineyards, the perfect Sunday 🍷', es: 'Copas y viñedos, el domingo perfecto 🍷', fr: 'Verres de vin et vignes, le dimanche parfait 🍷', de: 'Weingläser und Weinberge, der perfekte Sonntag 🍷', pt: 'Copos e vinhas, o domingo perfeito 🍷' }, 'img/demo/vino-vigna.webp'],
  ['travel', { it: 'Valigia pronta, domani si parte ✈️', en: 'Bag packed, leaving tomorrow ✈️', es: 'Maleta lista, mañana me voy ✈️', fr: 'Valise prête, je pars demain ✈️', de: 'Koffer gepackt, morgen geht\'s los ✈️', pt: 'Mala feita, amanhã parto ✈️' }, null],
  ['work', { it: 'Ultima riunione e poi weekend 💻', en: 'Last meeting and then weekend 💻', es: 'Última reunión y luego fin de semana 💻', fr: 'Dernière réunion et ensuite le week-end 💻', de: 'Letztes Meeting und dann Wochenende 💻', pt: 'Última reunião e depois fim de semana 💻' }, null],
  ['happy', { it: 'Tramonto sugli scogli, non serve altro 🌅', en: 'Sunset on the rocks, nothing else needed 🌅', es: 'Atardecer en las rocas, no hace falta más 🌅', fr: 'Coucher de soleil sur les rochers, rien d\'autre 🌅', de: 'Sonnenuntergang auf den Felsen, mehr braucht\'s nicht 🌅', pt: 'Pôr do sol nas rochas, não é preciso mais nada 🌅' }, 'img/demo/scogli-mare.webp'],
  ['sleepy', { it: 'Lunedì, abbiate pietà di me 😴', en: 'Monday, have mercy on me 😴', es: 'Lunes, tened piedad de mí 😴', fr: 'Lundi, ayez pitié de moi 😴', de: 'Montag, hab Erbarmen mit mir 😴', pt: 'Segunda-feira, tenham pena de mim 😴' }, null],
];

export class DemoBackend {
  constructor() {
    this.isDemo = true;
    this.fakes = buildFakeProfiles();
    this.listeners = { message: [], match: [] };
    this.state = this._load();
  }
  _load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* storage non disponibile */ }
    return { user: null, profile: null, swipes: {}, matches: [], messages: {}, blocked: [], invites: 0 };
  }
  _save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) { /* ignora */ }
  }
  _fake(id) { return this.fakes.find(f => f.id === id); }

  async init() { return this.state.user; }
  async signUp(email) { this.state.user = { id: 'me', email }; this._save(); return this.state.user; }
  async signIn(email) { return this.signUp(email); }
  async resetPassword() { return true; }
  async signOut() { this.state.user = null; this._save(); }

  async getMyProfile() { return this.state.profile; }
  async saveProfile(p) { this.state.profile = { ...p, id: 'me' }; this._save(); return this.state.profile; }

  async uploadPhoto(blob) {
    return await new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.onerror = rej;
      fr.readAsDataURL(blob);
    });
  }
  async removePhoto() { return true; }

  // In demo è "aperta" la città principale di ogni paese (Roma, New York, London, Madrid, Paris, Berlin…):
  // lì puoi provare lo swipe. Le altre città sono in lista d'attesa.
  async waitlistStatus() {
    const me = this.state.profile || {};
    const slug = me.city_slug || 'it-roma';
    const first = (CITY_SUGGESTIONS[me.country] || [])[0];
    const open = !!first && first.toLowerCase() === String(me.city || '').toLowerCase();
    let h = 0; for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) % 997;
    const invites = this.state.invites || 0;
    return {
      city: me.city || 'Roma', city_slug: slug, is_open: open,
      count: open ? 312 : 40 + (h % 220) + invites, threshold: 300,
      early_access: invites >= 3, invites, invite_code: 'demo42',
      likes_waiting: 2 + (h % 5), position: Math.max(1, 1 + (h % 60) - invites * 7),
    };
  }
  async claimInvite() { return false; }
  async simulateInvite() { this.state.invites = (this.state.invites || 0) + 1; this._save(); }

  async getCandidates() {
    const me = this.state.profile;
    if (!me) return [];
    const st = await this.waitlistStatus();
    if (!st.is_open && !st.early_access) return [];
    const myAge = ageFrom(me.birthdate);
    return this.fakes
      .filter(f => !(f.id in this.state.swipes) && !this.state.blocked.includes(f.id))
      .filter(f => me.interested_in.includes(f.gender) && f.interested_in.includes(me.gender))
      .map(f => ({ ...this._public(f), shared: f.interests.filter(i => me.interests.includes(i)).length }))
      .filter(f => f.age >= me.age_min && f.age <= me.age_max && myAge >= f.age_min && myAge <= f.age_max)
      .sort((a, b) => b.shared - a.shared);
  }

  async swipe(targetId, liked) {
    this.state.swipes[targetId] = liked;
    let match = null;
    const f = this._fake(targetId);
    if (liked && f && f.likesYou) {
      match = { id: 'm-' + targetId, other: this._public(f), created_at: new Date().toISOString() };
      this.state.matches.unshift({ id: match.id, otherId: targetId, created_at: match.created_at });
      this.state.messages[match.id] = [];
    }
    this._save();
    return { match };
  }
  // In demo tutti i profili di prova vivono nella tua stessa città
  _public(f) { const me = this.state.profile || {}; return { ...f, city: me.city || 'Roma', country: me.country || 'IT', age: ageFrom(f.birthdate) }; }

  async getMatches() {
    return this.state.matches
      .filter(m => !this.state.blocked.includes(m.otherId))
      .map(m => {
        const msgs = this.state.messages[m.id] || [];
        return { id: m.id, kind: m.kind || 'date', created_at: m.created_at, other: this._public(this._fake(m.otherId)), lastMessage: msgs[msgs.length - 1] || null };
      });
  }
  async getMessages(matchId) { return [...(this.state.messages[matchId] || [])]; }

  // Stessa logica del database: filtro parole, avvisi, sospensioni, limite di velocità
  _moderate(body, inRoom) {
    const st = this.state;
    st.strikes ||= []; st.suspensions ||= [];
    const now = Date.now();
    const ban = st.suspensions.find(x => x.until > now);
    if (ban) return { ok: false, error: 'BANNED', banned_until: new Date(ban.until).toISOString() };
    if (st.lastSent && now - st.lastSent < 2000) return { ok: false, error: 'SLOW' };
    if (inRoom && hasLinkOrPhone(body)) return { ok: false, error: 'LINK' };
    if (inRoom && hasPersonalRequest(body)) return { ok: false, error: 'PERSONAL' };
    const bad = findBadWord(body);
    if (bad) {
      st.strikes.push(now);
      const lastBan = Math.max(0, ...st.suspensions.map(x => x.created));
      const active = st.strikes.filter(t => t > Math.max(lastBan, now - 90 * 864e5)).length;
      if (active >= 5) {
        const days = [7, 30][st.suspensions.length] || 36500;
        const until = now + days * 864e5;
        st.suspensions.push({ created: now, until });
        this._save();
        return { ok: false, error: 'BANNED', strikes: 5, banned_until: new Date(until).toISOString() };
      }
      this._save();
      return { ok: false, error: 'BAD_WORD', strikes: active };
    }
    st.lastSent = now;
    return null;
  }
  async moderationStatus() {
    const st = this.state; st.strikes ||= []; st.suspensions ||= [];
    const now = Date.now();
    const ban = st.suspensions.find(x => x.until > now);
    const lastBan = Math.max(0, ...st.suspensions.map(x => x.created));
    return {
      strikes: st.strikes.filter(t => t > Math.max(lastBan, now - 90 * 864e5)).length,
      banned_until: ban ? new Date(ban.until).toISOString() : null,
    };
  }
  async demoUnban() { this.state.strikes = []; this.state.suspensions = []; this._save(); }

  async sendMessage(matchId, body) {
    const mod = this._moderate(body, false);
    if (mod) return mod;
    const msg = { id: Date.now(), match_id: matchId, sender: 'me', body, created_at: new Date().toISOString() };
    (this.state.messages[matchId] ||= []).push(msg);
    this._save();
    // risposta automatica finta
    const m = this.state.matches.find(x => x.id === matchId);
    if (m) {
      setTimeout(() => {
        const list = this.state.messages[matchId];
        if (!list) return;
        const n = list.filter(x => x.sender !== 'me').length;
        const reply = { id: Date.now() + 1, match_id: matchId, sender: m.otherId, body: m.kind === 'tandem' && n === 0 ? (TANDEM_HELLO[getLang()] || TANDEM_HELLO.en) : (REPLIES[getLang()] || REPLIES.en)[n % 5], created_at: new Date().toISOString() };
        list.push(reply);
        this._save();
        this.listeners.message.forEach(fn => fn(reply));
      }, 1400 + Math.random() * 1200);
    }
    return { ok: true, message: msg };
  }

  // ----- Stanze (demo: conversazioni finte con utenti di prova) -----
  async getRooms() {
    const rooms = [];
    ROOM_LANGS.forEach(lang => ROOM_CATEGORIES.forEach((c, ci) => c.rooms.forEach((r, ri) =>
      rooms.push({ id: lang + '-' + r.id, lang, kind: 'interest', name: r.names[LI[lang]], icon: r.icon,
        category: c.id, category_name: c.names[LI[lang]], sort: ci * 100 + ri }))));
    EXCHANGE_ROOMS.forEach((x, i) => rooms.push({ id: x.id, lang: null, kind: 'exchange', name: '', icon: '🗣️', category: 'scambio', category_name: '', sort: 5000 + i }));
    return rooms;
  }
  _roomPeople(roomId) {
    let h = 0; for (const ch of roomId) h = (h * 31 + ch.charCodeAt(0)) % 9973;
    const r = rng(h + 7);
    const langs = roomId.startsWith('x-') ? exchangePair(roomId) : [roomId.slice(0, 2)];
    const speakers = this.fakes.filter(f => f.languages.some(l => langs.includes(l)));
    return pickMany(r, speakers.length >= 4 ? speakers : this.fakes, 4 + Math.floor(r() * 4));
  }
  _lines(roomId) {
    if (roomId.startsWith('x-')) {
      const [a, b] = exchangePair(roomId);
      const A = (ROOM_LINES[a] || ROOM_LINES.en).default, B = (ROOM_LINES[b] || ROOM_LINES.en).default;
      return [A[0], B[0], A[1], B[3], A[3], B[5]];
    }
    const lang = roomId.slice(0, 2), topic = roomId.slice(3);
    const L = ROOM_LINES[lang] || ROOM_LINES.en;
    return L[topic] || L.default;
  }
  async getRoomMessages(roomId) {
    this.state.rooms ||= {};
    if (!this.state.rooms[roomId]) {
      const people = this._roomPeople(roomId);
      const t0 = Date.now() - 40 * 60000;
      const list = this._lines(roomId).map((body, i) => ({
        id: roomId + '-' + i, room_id: roomId, sender: people[i % people.length].id, body, kind: 'msg',
        created_at: new Date(t0 + i * 4 * 60000).toISOString(),
      }));
      if (roomId.startsWith('x-')) {
        // chi impara la lingua B sbaglia, un madrelingua B corregge
        const [a, b] = exchangePair(roomId);
        const learner = this.fakes.find(f => f.native_lang === a) || people[0];
        const native = this.fakes.find(f => f.native_lang === b) || people[1];
        const [wrong, right, note] = MISTAKES[b];
        const at = k => new Date(t0 + (k * 4 + 2) * 60000).toISOString();
        list.splice(3, 0,
          { id: roomId + '-m', room_id: roomId, sender: learner.id, body: wrong, kind: 'msg', created_at: at(2) },
          { id: roomId + '-c', room_id: roomId, sender: native.id, body: `${right}\n💬 ${note}`, kind: 'correction', reply_to: roomId + '-m', created_at: at(3) });
      }
      this.state.rooms[roomId] = list;
      this._save();
    }
    return this.state.rooms[roomId].map(m => this._roomMsg(m));
  }
  _roomMsg(m, withOrig = true) {
    const mine = m.sender === 'me';
    if (withOrig && m.kind === 'correction') {
      const o = (this.state.rooms[m.room_id] || []).find(x => x.id === m.reply_to);
      return { ...this._roomMsg(m, false), orig: o ? this._roomMsg(o, false) : null };
    }
    const f = mine ? null : this._fake(m.sender);
    return { ...m, mine, author: mine ? { ...this.state.profile, id: 'me' } : (f ? { ...this._public(f), country: f.nationality } : null) };
  }
  async sendRoomMessage(roomId, body, replyTo = null, kind = 'msg') {
    const mod = this._moderate(body, true);
    if (mod) return mod;
    const m = { id: 'm' + Date.now(), room_id: roomId, sender: 'me', body, kind, reply_to: replyTo, created_at: new Date().toISOString() };
    (this.state.rooms[roomId] ||= []).push(m);
    this._save();
    if (this._roomListener && this._roomListener.room === roomId) {
      setTimeout(() => this._botSays(roomId, true), 1500 + Math.random() * 2000);
    }
    return { ok: true, message: this._roomMsg(m) };
  }
  _botSays(roomId, reply) {
    const L = this._roomListener; if (!L || L.room !== roomId) return;
    const people = this._roomPeople(roomId);
    const p = people[Math.floor(Math.random() * people.length)];
    const rl = roomId.startsWith('x-') ? exchangePair(roomId)[Math.floor(Math.random() * 2)] : roomId.slice(0, 2);
    const pool = reply ? (ROOM_REPLIES[rl] || ROOM_REPLIES.en) : this._lines(roomId);
    const m = { id: 'b' + Date.now(), room_id: roomId, sender: p.id, body: pool[Math.floor(Math.random() * pool.length)], kind: 'msg', created_at: new Date().toISOString() };
    (this.state.rooms[roomId] ||= []).push(m);
    this._save();
    L.onMessage(this._roomMsg(m));
  }
  joinRoom(roomId, me, { onMessage, onPresence }) {
    const people = this._roomPeople(roomId);
    this._roomListener = { room: roomId, onMessage };
    onPresence([{ id: 'me', name: me.name, photo: (me.photos || [])[0], age: ageFrom(me.birthdate), country: me.nationality },
      ...people.map(p => ({ id: p.id, name: p.name, photo: p.photos[0], age: ageFrom(p.birthdate), country: p.nationality }))]);
    const timer = setInterval(() => { if (Math.random() < 0.5) this._botSays(roomId, false); }, 9000);
    return () => { clearInterval(timer); this._roomListener = null; };
  }
  // ----- Partner di scambio (demo) -----
  _tandem() { return (this.state.tandem ||= { sent: {}, declined: {}, answered: {} }); }
  _myLangs() {
    const me = this.state.profile || {};
    return { learn: (me.learning || []).map(x => x.l), known: [me.native_lang, ...(me.languages || [])].filter(Boolean) };
  }
  _hasTandem(id) { return this.state.matches.some(m => m.otherId === id && m.kind === 'tandem'); }
  async getTandemPartners() {
    const { learn, known } = this._myLangs(); const T = this._tandem();
    const incoming = new Set((await this.getTandemRequests()).map(p => p.id));
    return this.fakes
      .filter(f => learn.includes(f.native_lang) && !this._hasTandem(f.id) && !T.declined[f.id] && !this.state.blocked.includes(f.id))
      .map(f => ({ ...this._public(f), city: null, country: f.nationality,
        mutual: f.learning.some(x => known.includes(x.l)),
        shared: f.interests.filter(i => (this.state.profile.interests || []).includes(i)).length,
        request: T.sent[f.id] ? 'sent' : incoming.has(f.id) ? 'received' : null }))
      .sort((a, b) => (b.mutual - a.mutual) || (b.shared - a.shared));
  }
  // In demo due persone che studiano la tua lingua ti hanno già scritto
  async getTandemRequests() {
    const { known } = this._myLangs(); const T = this._tandem();
    return this.fakes
      .filter(f => f.learning.some(x => known.includes(x.l)) && !this._hasTandem(f.id) && !T.answered[f.id] && !T.sent[f.id] && !this.state.blocked.includes(f.id))
      .slice(0, 2)
      .map(f => ({ ...this._public(f), city: null, country: f.nationality }));
  }
  _makeTandem(id) {
    const f = this._fake(id);
    const match = { id: 't-' + id, kind: 'tandem', created_at: new Date().toISOString(), other: this._public(f) };
    if (!this._hasTandem(id)) { this.state.matches.unshift({ id: match.id, otherId: id, kind: 'tandem', created_at: match.created_at }); this.state.messages[match.id] = []; }
    this._tandem().answered[id] = true; delete this._tandem().sent[id];
    this._save();
    return match;
  }
  async proposeTandem(id) {
    const incoming = (await this.getTandemRequests()).some(p => p.id === id);
    if (incoming) return { ok: true, match: this._makeTandem(id) };
    this._tandem().sent[id] = true; this._save();
    const f = this._fake(id);
    if (f && f.likesYou) setTimeout(() => { if (this._tandem().sent[id]) { const m = this._makeTandem(id); this.listeners.match.forEach(fn => fn(m)); } }, 2500);
    return { ok: true, pending: true };
  }
  async respondTandem(id, accept) {
    if (!accept) { this._tandem().answered[id] = true; this._tandem().declined[id] = true; this._save(); return { ok: true }; }
    return { ok: true, match: this._makeTandem(id) };
  }

  async getProfile(id) { const f = this._fake(id); return f ? this._public(f) : null; }

  // ----- La mia vibe (demo) -----
  _vibes() {
    if (!this.state.vibes) {
      const now = Date.now();
      this.state.vibes = {};
      this.fakes.slice(0, 14).forEach((f, i) => {
        const [mood, txt, ph] = VIBE_LINES[i % VIBE_LINES.length];
        this.state.vibes[f.id] = { mood, txt, photo: ph, created_at: new Date(now - (i * 47 + 5) * 60000).toISOString(), likes: (i * 7) % 12 };
      });
      this.state.vibeLiked = {};
      this._save();
    }
    return this.state.vibes;
  }
  _vibeOut(id, v) {
    const lang = getLang();
    if (id === 'me') {
      const me = this.state.profile || {};
      return { user_id: 'me', body: v.body, mood: v.mood, photo: v.photo, created_at: v.created_at, name: me.name, age: ageFrom(me.birthdate), photos: me.photos || [], city: me.city, country: me.country, nationality: me.nationality, interests: me.interests || [], shared: 0, likes: v.likes || 0, liked: false, match_id: null, mine: true };
    }
    const f = this._fake(id); const pub = this._public(f);
    const mine = (this.state.profile && this.state.profile.interests) || [];
    const m = this.state.matches.find(x => x.otherId === id);
    const nat = LANG_OF[f.nationality] || 'en';
    const body = v.txt[lang] || v.txt[nat] || v.txt.en;
    return { user_id: id, body, mood: v.mood, photo: v.photo, created_at: v.created_at, name: f.name, age: pub.age, photos: f.photos, city: pub.city, country: pub.country, nationality: f.nationality, interests: f.interests, shared: f.interests.filter(x => mine.includes(x)).length, likes: v.likes + (this.state.vibeLiked[id] ? 1 : 0), liked: !!this.state.vibeLiked[id], match_id: m ? m.id : null, mine: false };
  }
  async getVibes() {
    const all = this._vibes();
    const out = [];
    if (this.state.myVibe) out.push(this._vibeOut('me', this.state.myVibe));
    const others = Object.entries(all).filter(([id]) => !this.state.blocked.includes(id)).map(([id, v]) => this._vibeOut(id, v));
    others.sort((a, b) => (!!b.match_id - !!a.match_id) || (b.created_at > a.created_at ? 1 : -1));
    return out.concat(others);
  }
  async setVibe(body, mood, photo) {
    body = (body || '').trim();
    if (!body && !photo) return { ok: false, error: 'EMPTY' };
    if (body.length > 140) return { ok: false, error: 'LENGTH' };
    if (body) { const res = this._moderate(body, true); if (res) return res; }
    this.state.myVibe = { body, mood: mood || null, photo: photo || null, created_at: new Date().toISOString(), likes: 0 };
    this._save();
    // qualcuno mette un cuore poco dopo
    setTimeout(() => { if (this.state.myVibe) { this.state.myVibe.likes = (this.state.myVibe.likes || 0) + 1 + Math.floor(Math.random() * 3); this._save(); } }, 4000);
    return { ok: true };
  }
  async deleteVibe() { this.state.myVibe = null; this._save(); return { ok: true }; }
  async toggleVibeLike(id) {
    this._vibes();
    this.state.vibeLiked[id] = !this.state.vibeLiked[id];
    this._save();
    const v = this.state.vibes[id];
    return { ok: true, liked: this.state.vibeLiked[id], likes: v.likes + (this.state.vibeLiked[id] ? 1 : 0) };
  }
  watchVibes(onChange) {
    // ogni tanto qualcuno cambia la sua vibe, per vedere il tempo reale
    const tm = setInterval(() => {
      const all = this._vibes();
      const ids = this.fakes.filter(f => !this.state.blocked.includes(f.id)).map(f => f.id);
      const id = ids[Math.floor(Math.random() * ids.length)];
      const [mood, txt, ph] = VIBE_LINES[Math.floor(Math.random() * VIBE_LINES.length)];
      all[id] = { mood, txt, photo: ph, created_at: new Date().toISOString(), likes: 0 };
      this._save();
      onChange && onChange({ user_id: id, name: this._fake(id).name });
    }, 25000);
    return () => clearInterval(tm);
  }

  subscribe({ onMessage, onMatch }) {
    if (onMessage) this.listeners.message.push(onMessage);
    if (onMatch) this.listeners.match.push(onMatch);
    return () => { this.listeners = { message: [], match: [] }; };
  }

  async unmatch(matchId) {
    this.state.matches = this.state.matches.filter(m => m.id !== matchId);
    delete this.state.messages[matchId];
    this._save();
  }
  async block(userId) {
    if (!this.state.blocked.includes(userId)) this.state.blocked.push(userId);
    const m = this.state.matches.find(x => x.otherId === userId);
    if (m) await this.unmatch(m.id);
    this._save();
  }
  async report(userId, reason, details) {
    console.info('[demo] segnalazione', { userId, reason, details });
    return true;
  }
  async deleteAccount() {
    try { localStorage.removeItem(KEY); } catch (e) { /* ignora */ }
    this.state = { user: null, profile: null, swipes: {}, matches: [], messages: {}, blocked: [], invites: 0 };
  }
  async resetSwipes() { this.state.swipes = {}; this._save(); }
}

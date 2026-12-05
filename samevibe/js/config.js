// =====================================================================
//  CONFIGURAZIONE — l'unico file che devi modificare
// =====================================================================
export const CONFIG = {
  // Nome provvisorio: cambialo quando hai deciso
  APP_NAME: 'SameVibe',

  // Supabase > Project Settings > API
  // Se li lasci vuoti l'app gira in MODALITÀ DEMO (profili finti, dati solo sul telefono)
  SUPABASE_URL: 'https://kbcehjsjsxswdhxdedwv.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_aO3nxhjdqxrkwBSaAZvM3g_ZzpW2dQY',

  // Il tuo link Ko-fi per le donazioni (0% di commissione Ko-fi sulle donazioni singole)
  DONATE_URL: 'https://ko-fi.com/IL-TUO-NOME',

  // Indirizzo pubblico del sito: serve per i link di invito (anche dall'app Android)
  SITE_URL: 'https://rottenspace.github.io/samevibe',

  // Mance con la fatturazione di Google Play nell'app dello store: spente.
  // Senza partita IVA su Play si resta "non commerciante", quindi niente acquisti nell'app.
  // Per riattivarle: true qui + "cordova-plugin-purchase" in package.json + prodotti su Play Console.
  STORE_TIPS: false,

  // Pubblicità (AdMob): spenta. Quando ci saranno tanti utenti si accende qui
  // (serve anche il plugin AdMob, il banner del consenso e l'aggiornamento della scheda Play)
  ADS_ENABLED: false,

  // Email a cui gli utenti possono scrivere (privacy, supporto)
  CONTACT_EMAIL: 'rottenspace.games@gmail.com',
};

// Donazioni nell'app del Play Store tramite la fatturazione di Google Play
// (plugin cordova-plugin-purchase). Sul web non viene usato: lì c'è il link Ko-fi.
//
// I tre prodotti vanno creati in Play Console > Monetizza > Prodotti > Prodotti in-app
// con ESATTAMENTE questi ID, tipo "a consumo" (si possono comprare più volte).
export const TIP_PRODUCTS = [
  { id: 'tip_caffe', icon: '☕', label: 'Un caffè' },
  { id: 'tip_dolce', icon: '🍰', label: 'Caffè e dolce' },
  { id: 'tip_regalo', icon: '🎁', label: 'Un bel regalo' },
];

let ready = null;
let onThanks = () => {};

function waitDeviceReady(ms = 4000) {
  return new Promise(res => {
    if (window.CdvPurchase) return res(true);
    const t = setTimeout(() => res(!!window.CdvPurchase), ms);
    document.addEventListener('deviceready', () => { clearTimeout(t); res(!!window.CdvPurchase); }, { once: true });
  });
}

// Prepara il negozio una sola volta; restituisce false se la fatturazione non è disponibile
export function initTips(thanksCallback) {
  if (thanksCallback) onThanks = thanksCallback;
  if (ready) return ready;
  ready = (async () => {
    if (!(await waitDeviceReady())) return false;
    const { store, ProductType, Platform } = window.CdvPurchase;
    store.register(TIP_PRODUCTS.map(p => ({ id: p.id, type: ProductType.CONSUMABLE, platform: Platform.GOOGLE_PLAY })));
    store.when()
      .approved(tx => tx.finish())          // la mancia non sblocca nulla: si conclude subito
      .finished(() => onThanks());
    const errors = await store.initialize([Platform.GOOGLE_PLAY]);
    if (errors && errors.length) console.warn('Fatturazione Google Play:', errors);
    return true;
  })().catch(e => { console.warn(e); return false; });
  return ready;
}

// Prodotti con il prezzo vero (nella valuta dell'utente) preso da Google Play
export async function getTips() {
  if (!(await initTips())) return [];
  const { store } = window.CdvPurchase;
  return TIP_PRODUCTS.map(p => {
    const prod = store.get(p.id);
    return prod && prod.canPurchase ? { ...p, price: prod.pricing?.price || '' } : null;
  }).filter(Boolean);
}

// Avvia il pagamento. Restituisce null se ok/annullato, altrimenti un messaggio d'errore
export async function buyTip(id) {
  const { store, ErrorCode } = window.CdvPurchase;
  const offer = store.get(id)?.getOffer();
  if (!offer) return 'Prodotto non disponibile al momento';
  const err = await offer.order();
  if (err && err.code !== ErrorCode.PAYMENT_CANCELLED) return err.message || 'Pagamento non riuscito';
  return null;
}

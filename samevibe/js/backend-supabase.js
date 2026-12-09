// Backend reale su Supabase (login, profili, foto, swipe, match, chat in tempo reale)
import { createClient } from './vendor/supabase.js';
import { ageFrom } from './backend-demo.js';
import { CONFIG } from './config.js';

export class SupabaseBackend {
  constructor(url, key) {
    this.isDemo = false;
    this.sb = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } });
    this.user = null;
    this.channel = null;
  }

  _check(error) { if (error) throw new Error(translate(error.message)); }

  async init() {
    const { data } = await this.sb.auth.getSession();
    this.user = data.session?.user || null;
    this.sb.auth.onAuthStateChange((_e, session) => { this.user = session?.user || null; });
    return this.user;
  }
  async signUp(email, password) {
    const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    const back = native ? (CONFIG.SITE_URL || '').replace(/\/?$/, '/') : location.origin + location.pathname;
    const { data, error } = await this.sb.auth.signUp({ email, password, options: { emailRedirectTo: back } });
    this._check(error);
    this.user = data.session?.user || null;
    return this.user; // null = serve conferma via email
  }
  async signIn(email, password) {
    const { data, error } = await this.sb.auth.signInWithPassword({ email, password });
    this._check(error);
    this.user = data.user;
    return this.user;
  }
  async resetPassword(email) {
    const { error } = await this.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    this._check(error);
    return true;
  }
  async signOut() {
    if (this.channel) await this.sb.removeChannel(this.channel);
    await this.sb.auth.signOut();
    this.user = null;
  }

  async getMyProfile() {
    const { data, error } = await this.sb.from('profiles').select('*').eq('id', this.user.id).maybeSingle();
    this._check(error);
    return data;
  }
  async saveProfile(p) {
    const row = {
      id: this.user.id, name: p.name, birthdate: p.birthdate, gender: p.gender,
      interested_in: p.interested_in, age_min: p.age_min, age_max: p.age_max,
      city: p.city || '', city_slug: p.city_slug || 'altro', bio: p.bio || '', photos: p.photos || [],
      nationality: p.nationality || null, country: p.country || null, languages: p.languages || [],
      native_lang: p.native_lang || null, learning: p.learning || [], tandem_open: p.tandem_open !== false,
      ui_lang: p.ui_lang || null,
      interests: p.interests || [], lifestyle: p.lifestyle || {},
    };
    const { data, error } = await this.sb.from('profiles').upsert(row).select().single();
    this._check(error);
    return data;
  }

  async uploadPhoto(blob) {
    const path = `${this.user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const { error } = await this.sb.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
    this._check(error);
    return this.sb.storage.from('photos').getPublicUrl(path).data.publicUrl;
  }
  async removePhoto(url) {
    const marker = '/object/public/photos/';
    const i = url.indexOf(marker);
    if (i < 0) return;
    await this.sb.storage.from('photos').remove([url.slice(i + marker.length)]);
  }

  async waitlistStatus() {
    const { data, error } = await this.sb.rpc('waitlist_status');
    this._check(error);
    return data;
  }
  async claimInvite(code) {
    const { data } = await this.sb.rpc('claim_invite', { code });
    return !!data;
  }

  async getCandidates() {
    const { data, error } = await this.sb.rpc('get_candidates', { max_results: 30 });
    this._check(error);
    return data || [];
  }

  async swipe(targetId, liked) {
    const { error } = await this.sb.from('swipes').upsert({ swiper: this.user.id, target: targetId, liked });
    this._check(error);
    if (!liked) return { match: null };
    const [a, b] = [this.user.id, targetId].sort();
    const { data } = await this.sb.from('matches').select('id, created_at').eq('user_a', a).eq('user_b', b).eq('kind', 'date').maybeSingle();
    if (!data) return { match: null };
    const other = await this._profile(targetId);
    return { match: { ...data, other } };
  }

  async _profile(id) {
    const { data } = await this.sb.from('profiles').select('id,name,birthdate,gender,city,country,nationality,languages,native_lang,learning,bio,photos,interests,lifestyle').eq('id', id).maybeSingle();
    return data ? { ...data, age: ageFrom(data.birthdate) } : null;
  }

  async getMatches() {
    const me = this.user.id;
    const { data: ms, error } = await this.sb.from('matches').select('*').order('created_at', { ascending: false });
    this._check(error);
    if (!ms?.length) return [];
    const otherIds = ms.map(m => (m.user_a === me ? m.user_b : m.user_a));
    const { data: profs } = await this.sb.from('profiles')
      .select('id,name,birthdate,gender,city,country,nationality,languages,native_lang,learning,bio,photos,interests,lifestyle').in('id', otherIds);
    const { data: msgs } = await this.sb.from('messages')
      .select('*').in('match_id', ms.map(m => m.id)).order('created_at', { ascending: false }).limit(300);
    const last = {};
    (msgs || []).forEach(x => { if (!last[x.match_id]) last[x.match_id] = x; });
    return ms.map(m => {
      const oid = m.user_a === me ? m.user_b : m.user_a;
      const p = (profs || []).find(x => x.id === oid);
      return p ? { id: m.id, created_at: m.created_at, other: { ...p, age: ageFrom(p.birthdate) }, lastMessage: last[m.id] || null } : null;
    }).filter(Boolean);
  }

  async getMessages(matchId) {
    const { data, error } = await this.sb.from('messages').select('*').eq('match_id', matchId).order('created_at').limit(500);
    this._check(error);
    return (data || []).map(m => ({ ...m, sender: m.sender === this.user.id ? 'me' : m.sender }));
  }
  // Tutti i messaggi passano dal filtro nel database: restituisce {ok, message} oppure {ok:false, error, ...}
  async sendMessage(matchId, body) {
    const { data, error } = await this.sb.rpc('send_private_message', { match: matchId, body });
    this._check(error);
    if (data?.ok) data.message = { ...data.message, sender: 'me' };
    return data;
  }

  async moderationStatus() {
    const { data, error } = await this.sb.rpc('moderation_status');
    this._check(error);
    return data;
  }

  // ----- Stanze -----
  async getRooms() {
    const { data, error } = await this.sb.from('rooms').select('*').order('sort').order('name');
    this._check(error);
    return data || [];
  }
  async _profiles(ids) {
    this._pcache ||= {};
    const missing = [...new Set(ids)].filter(id => !this._pcache[id]);
    if (missing.length) {
      const { data } = await this.sb.from('profiles').select('id,name,birthdate,gender,city,country,nationality,languages,native_lang,learning,bio,photos,interests,lifestyle').in('id', missing);
      (data || []).forEach(p => { this._pcache[p.id] = { ...p, age: ageFrom(p.birthdate) }; });
    }
    return this._pcache;
  }
  _withAuthor(m, cache) {
    const p = cache[m.sender];
    return { ...m, mine: m.sender === this.user.id, author: p ? { ...p, country: p.nationality || p.country } : null };
  }
  async getRoomMessages(roomId) {
    const { data, error } = await this.sb.from('room_messages').select('*').eq('room_id', roomId)
      .order('created_at', { ascending: false }).limit(80);
    this._check(error);
    const list = (data || []).reverse();
    // messaggi originali delle correzioni che non sono già nella lista
    const have = new Set(list.map(m => m.id));
    const missing = [...new Set(list.filter(m => m.kind === 'correction' && m.reply_to && !have.has(m.reply_to)).map(m => m.reply_to))];
    let extra = [];
    if (missing.length) { const r = await this.sb.from('room_messages').select('*').in('id', missing); extra = r.data || []; }
    const cache = await this._profiles([...list, ...extra].map(m => m.sender));
    const byId = new Map([...list, ...extra].map(m => [m.id, this._withAuthor(m, cache)]));
    return list.map(m => { const x = byId.get(m.id); return m.kind === 'correction' ? { ...x, orig: byId.get(m.reply_to) || null } : x; });
  }
  async sendRoomMessage(roomId, body, replyTo = null, kind = 'msg') {
    const { data, error } = await this.sb.rpc('send_room_message', { room: roomId, body, reply_to: replyTo, kind });
    this._check(error);
    if (data?.ok) data.message = { ...data.message, mine: true, author: { ...(this._me || {}), id: this.user.id } };
    return data;
  }
  joinRoom(roomId, me, { onMessage, onPresence }) {
    this._me = me;
    const ch = this.sb.channel('room-' + roomId, { config: { presence: { key: this.user.id } } });
    ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'room_messages', filter: `room_id=eq.${roomId}` }, async payload => {
        const m = payload.new;
        if (m.sender === this.user.id) return;
        let orig = null;
        if (m.kind === 'correction' && m.reply_to) {
          const r = await this.sb.from('room_messages').select('*').eq('id', m.reply_to).maybeSingle();
          if (r.data) { const c0 = await this._profiles([r.data.sender]); orig = this._withAuthor(r.data, c0); }
        }
        const cache = await this._profiles([m.sender]);
        onMessage({ ...this._withAuthor(m, cache), orig });
      })
      .on('presence', { event: 'sync' }, () => {
        const st = ch.presenceState();
        onPresence(Object.values(st).map(arr => arr[0]).filter(Boolean));
      })
      .subscribe(async status => {
        if (status === 'SUBSCRIBED') await ch.track({ id: this.user.id, name: me.name, photo: (me.photos || [])[0] || '', age: ageFrom(me.birthdate), country: me.nationality || me.country });
      });
    return () => this.sb.removeChannel(ch);
  }
  // ----- Partner di scambio -----
  async getTandemPartners() {
    const { data, error } = await this.sb.rpc('get_tandem_partners', { max_results: 40 });
    this._check(error);
    return data || [];
  }
  async getTandemRequests() {
    const { data, error } = await this.sb.rpc('get_tandem_requests');
    this._check(error);
    return data || [];
  }
  async _tandemResult(data, otherId) {
    if (!data?.ok) return data || { ok: false };
    if (!data.match_id) return { ok: true, pending: true };
    return { ok: true, match: { id: data.match_id, created_at: new Date().toISOString(), kind: 'tandem', other: await this._profile(otherId) } };
  }
  async proposeTandem(id) {
    const { data, error } = await this.sb.rpc('propose_tandem', { target_id: id });
    this._check(error);
    return this._tandemResult(data, id);
  }
  async respondTandem(id, accept) {
    const { data, error } = await this.sb.rpc('respond_tandem', { sender_id: id, accept });
    this._check(error);
    return accept ? this._tandemResult(data, id) : data;
  }

  async getProfile(id) { const c = await this._profiles([id]); return c[id] || null; }

  // ----- La mia vibe -----
  async getVibes() {
    const { data, error } = await this.sb.rpc('get_vibes', { max_results: 60 });
    this._check(error);
    return data || [];
  }
  async setVibe(body, mood, photo) {
    const { data, error } = await this.sb.rpc('set_vibe', { body, mood, photo });
    this._check(error);
    if (data && data.ok && data.old_photo) await this.removePhoto(data.old_photo).catch(() => {});
    return data;
  }
  async deleteVibe() {
    const { data, error } = await this.sb.rpc('delete_vibe');
    this._check(error);
    if (data && data.old_photo) await this.removePhoto(data.old_photo).catch(() => {});
    return data;
  }
  async toggleVibeLike(ownerId) {
    const { data, error } = await this.sb.rpc('toggle_vibe_like', { owner_id: ownerId });
    this._check(error);
    return data;
  }
  watchVibes(onChange) {
    const ch = this.sb.channel('vibes-' + this.user.id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vibes' }, payload => {
        const v = payload.new || {};
        if (v.user_id === this.user.id) return;
        onChange && onChange(v);
      })
      .subscribe();
    return () => this.sb.removeChannel(ch);
  }

  subscribe({ onMessage, onMatch }) {
    if (this.channel) this.sb.removeChannel(this.channel);
    this.channel = this.sb.channel('live-' + this.user.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
        const m = payload.new;
        if (m.sender === this.user.id) return; // i miei li ho già mostrati
        onMessage && onMessage(m);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'matches' }, async payload => {
        const m = payload.new;
        const oid = m.user_a === this.user.id ? m.user_b : m.user_a;
        const other = await this._profile(oid);
        onMatch && other && onMatch({ id: m.id, created_at: m.created_at, kind: m.kind || 'date', other });
      })
      .subscribe();
    return () => this.sb.removeChannel(this.channel);
  }

  async unmatch(matchId) {
    const { error } = await this.sb.from('matches').delete().eq('id', matchId);
    this._check(error);
  }
  async block(userId) {
    const { error } = await this.sb.from('blocks').upsert({ blocker: this.user.id, blocked: userId });
    this._check(error);
  }
  async report(userId, reason, details) {
    const { error } = await this.sb.from('reports').insert({ reporter: this.user.id, reported: userId, reason, details });
    this._check(error);
    return true;
  }
  async deleteAccount() {
    // prima tutte le foto della propria cartella (profilo e vibe), poi l'account
    const bucket = this.sb.storage.from('photos');
    for (let i = 0; i < 5; i++) {
      const { data: files } = await bucket.list(this.user.id, { limit: 100 });
      if (!files || !files.length) break;
      await bucket.remove(files.map(f => `${this.user.id}/${f.name}`));
    }
    const { error } = await this.sb.rpc('delete_my_account');
    this._check(error);
    await this.sb.auth.signOut();
    this.user = null;
  }
}

function translate(msg = '') {
  const map = {
    'Invalid login credentials': 'Email o password non corretti',
    'User already registered': 'Esiste già un account con questa email',
    'Email not confirmed': 'Devi prima confermare l\'email: controlla la posta',
    'Password should be at least 6 characters': 'La password deve avere almeno 6 caratteri',
  };
  for (const k in map) if (msg.includes(k)) return map[k];
  return msg;
}

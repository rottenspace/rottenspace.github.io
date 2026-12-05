// Catalogo di interessi, stile di vita, paesi, città e stanze, in 6 lingue.
// Ogni voce: 'id|italiano|english|español|français|deutsch|português'.
// Nel database si salva solo l'id: così persone di lingue diverse risultano affini.
import { pick } from './i18n.js';

const P = s => { const [id, ...names] = s.split('|'); return { id, names }; };
export const label = item => pick(item.names);

export const INTEREST_CATEGORIES = [
  { id: 'musica', icon: '🎵', names: ['Musica', 'Music', 'Música', 'Musique', 'Musik', 'Música'], items: [
    'rock|Rock|Rock|Rock|Rock|Rock|Rock', 'pop|Pop|Pop|Pop|Pop|Pop|Pop', 'rap|Rap e trap|Rap & trap|Rap y trap|Rap et trap|Rap & Trap|Rap e trap',
    'indie|Indie|Indie|Indie|Indie|Indie|Indie', 'jazz|Jazz|Jazz|Jazz|Jazz|Jazz|Jazz', 'classica|Classica|Classical|Clásica|Classique|Klassik|Clássica',
    'elettronica|Elettronica|Electronic|Electrónica|Électro|Elektro|Eletrónica', 'metal|Metal|Metal|Metal|Métal|Metal|Metal',
    'cantautori|Cantautori|Singer-songwriters|Cantautores|Auteurs-compositeurs|Liedermacher|Cantautores',
    'concerti|Concerti|Concerts|Conciertos|Concerts|Konzerte|Concertos', 'strumento|Suono uno strumento|I play an instrument|Toco un instrumento|Je joue d\'un instrument|Ich spiele ein Instrument|Toco um instrumento',
    'canto|Canto|Singing|Cantar|Chant|Singen|Cantar', 'karaoke|Karaoke|Karaoke|Karaoke|Karaoké|Karaoke|Karaoke',
  ].map(P) },
  { id: 'sport', icon: '⚽', names: ['Sport', 'Sports', 'Deporte', 'Sport', 'Sport', 'Desporto'], items: [
    'calcio|Calcio|Football|Fútbol|Football|Fußball|Futebol', 'palestra|Palestra|Gym|Gimnasio|Salle de sport|Fitnessstudio|Ginásio',
    'corsa|Corsa|Running|Correr|Course à pied|Laufen|Corrida', 'ciclismo|Ciclismo|Cycling|Ciclismo|Vélo|Radfahren|Ciclismo',
    'nuoto|Nuoto|Swimming|Natación|Natation|Schwimmen|Natação', 'padel|Padel|Padel|Pádel|Padel|Padel|Padel', 'tennis|Tennis|Tennis|Tenis|Tennis|Tennis|Ténis',
    'yoga|Yoga|Yoga|Yoga|Yoga|Yoga|Ioga', 'arrampicata|Arrampicata|Climbing|Escalada|Escalade|Klettern|Escalada', 'sci|Sci|Skiing|Esquí|Ski|Skifahren|Esqui',
    'surf|Surf|Surfing|Surf|Surf|Surfen|Surf', 'arti-marziali|Arti marziali|Martial arts|Artes marciales|Arts martiaux|Kampfsport|Artes marciais',
    'basket|Basket|Basketball|Baloncesto|Basket|Basketball|Basquetebol', 'pallavolo|Pallavolo|Volleyball|Voleibol|Volley|Volleyball|Voleibol',
    'escursionismo|Escursionismo|Hiking|Senderismo|Randonnée|Wandern|Caminhadas',
  ].map(P) },
  { id: 'schermo', icon: '🎬', names: ['Cinema e serie', 'Film & TV', 'Cine y series', 'Cinéma et séries', 'Film & Serien', 'Cinema e séries'], items: [
    'film-autore|Film d\'autore|Arthouse films|Cine de autor|Films d\'auteur|Arthouse-Filme|Cinema de autor', 'horror|Horror|Horror|Terror|Horreur|Horror|Terror',
    'commedie|Commedie|Comedies|Comedias|Comédies|Komödien|Comédias', 'fantascienza|Fantascienza|Sci-fi|Ciencia ficción|Science-fiction|Science-Fiction|Ficção científica',
    'anime|Anime|Anime|Anime|Animés|Anime|Anime', 'documentari|Documentari|Documentaries|Documentales|Documentaires|Dokus|Documentários',
    'serie-tv|Serie TV|TV series|Series|Séries|Serien|Séries', 'reality|Reality|Reality TV|Reality shows|Téléréalité|Reality-TV|Reality shows',
    'cinema|Cinema al cinema|Going to the cinema|Ir al cine|Aller au cinéma|Ins Kino gehen|Ir ao cinema',
  ].map(P) },
  { id: 'viaggi', icon: '✈️', names: ['Viaggi', 'Travel', 'Viajes', 'Voyages', 'Reisen', 'Viagens'], items: [
    'weekend-citta|Weekend in città|City breaks|Escapadas urbanas|Week-ends en ville|Städtetrips|Escapadinhas urbanas', 'mare|Mare|Beach|Playa|Mer|Strand|Praia',
    'montagna|Montagna|Mountains|Montaña|Montagne|Berge|Montanha', 'zaino|Zaino in spalla|Backpacking|Mochilero|Sac à dos|Backpacking|Mochilão',
    'road-trip|Road trip|Road trips|Viajes en coche|Road trips|Roadtrips|Road trips', 'campeggio|Campeggio|Camping|Camping|Camping|Camping|Campismo',
    'viaggi-lontani|Viaggi lontani|Long-haul travel|Viajes lejanos|Voyages lointains|Fernreisen|Viagens longas', 'borghi|Piccoli borghi|Small villages|Pueblos con encanto|Petits villages|Kleine Dörfer|Aldeias',
  ].map(P) },
  { id: 'cibo', icon: '🍝', names: ['Cibo e bevande', 'Food & drink', 'Comida y bebida', 'Cuisine et boissons', 'Essen & Trinken', 'Comida e bebida'], items: [
    'cucinare|Cucinare|Cooking|Cocinar|Cuisiner|Kochen|Cozinhar', 'pizza|Pizza|Pizza|Pizza|Pizza|Pizza|Pizza', 'sushi|Sushi|Sushi|Sushi|Sushi|Sushi|Sushi',
    'street-food|Street food|Street food|Comida callejera|Street food|Streetfood|Street food', 'vino|Vino|Wine|Vino|Vin|Wein|Vinho',
    'birra|Birra artigianale|Craft beer|Cerveza artesanal|Bière artisanale|Craft Beer|Cerveja artesanal', 'caffe|Caffè|Coffee|Café|Café|Kaffee|Café',
    'dolci|Dolci|Desserts|Dulces|Desserts|Süßes|Doces', 'ristoranti|Ristoranti nuovi|New restaurants|Restaurantes nuevos|Nouveaux restaurants|Neue Restaurants|Restaurantes novos',
    'etnica|Cucina etnica|World cuisine|Cocina internacional|Cuisine du monde|Internationale Küche|Cozinha do mundo', 'aperitivo|Aperitivo|Happy hour|Aperitivo|Apéro|Aperitif|Aperitivo',
  ].map(P) },
  { id: 'cultura', icon: '🎨', names: ['Arte e cultura', 'Arts & culture', 'Arte y cultura', 'Art et culture', 'Kunst & Kultur', 'Arte e cultura'], items: [
    'musei|Musei|Museums|Museos|Musées|Museen|Museus', 'teatro|Teatro|Theatre|Teatro|Théâtre|Theater|Teatro', 'fotografia|Fotografia|Photography|Fotografía|Photographie|Fotografie|Fotografia',
    'lettura|Lettura|Reading|Lectura|Lecture|Lesen|Leitura', 'scrittura|Scrittura|Writing|Escritura|Écriture|Schreiben|Escrita', 'storia|Storia|History|Historia|Histoire|Geschichte|História',
    'pittura|Pittura|Painting|Pintura|Peinture|Malen|Pintura', 'design|Design|Design|Diseño|Design|Design|Design', 'moda|Moda|Fashion|Moda|Mode|Mode|Moda',
    'podcast|Podcast|Podcasts|Pódcasts|Podcasts|Podcasts|Podcasts', 'lingue|Lingue straniere|Languages|Idiomas|Langues étrangères|Fremdsprachen|Línguas',
  ].map(P) },
  { id: 'nerd', icon: '🎮', names: ['Giochi e tecnologia', 'Games & tech', 'Juegos y tecnología', 'Jeux et tech', 'Spiele & Technik', 'Jogos e tecnologia'], items: [
    'videogiochi|Videogiochi|Video games|Videojuegos|Jeux vidéo|Videospiele|Videojogos', 'giochi-tavolo|Giochi da tavolo|Board games|Juegos de mesa|Jeux de société|Brettspiele|Jogos de tabuleiro',
    'carte|Carte collezionabili|Trading cards|Cartas coleccionables|Cartes à collectionner|Sammelkarten|Cartas colecionáveis', 'fumetti|Fumetti|Comics|Cómics|BD et comics|Comics|Banda desenhada',
    'programmazione|Programmazione|Coding|Programación|Programmation|Programmieren|Programação', 'gadget|Gadget|Gadgets|Gadgets|Gadgets|Gadgets|Gadgets',
    'scacchi|Scacchi|Chess|Ajedrez|Échecs|Schach|Xadrez', 'cosplay|Cosplay|Cosplay|Cosplay|Cosplay|Cosplay|Cosplay', 'gdr|Gioco di ruolo|Role-playing games|Juegos de rol|Jeux de rôle|Rollenspiele|RPG',
  ].map(P) },
  { id: 'natura', icon: '🌿', names: ['Natura e animali', 'Nature & animals', 'Naturaleza y animales', 'Nature et animaux', 'Natur & Tiere', 'Natureza e animais'], items: [
    'cani|Cani|Dogs|Perros|Chiens|Hunde|Cães', 'gatti|Gatti|Cats|Gatos|Chats|Katzen|Gatos', 'giardinaggio|Giardinaggio|Gardening|Jardinería|Jardinage|Gärtnern|Jardinagem',
    'animali|Animali|Animals|Animales|Animaux|Tiere|Animais', 'ecologia|Ecologia|Sustainability|Ecología|Écologie|Nachhaltigkeit|Ecologia', 'pesca|Pesca|Fishing|Pesca|Pêche|Angeln|Pesca',
    'birdwatching|Birdwatching|Birdwatching|Observación de aves|Ornithologie|Vogelbeobachtung|Observação de aves', 'picnic|Picnic|Picnics|Pícnics|Pique-niques|Picknicks|Piqueniques',
  ].map(P) },
  { id: 'benessere', icon: '🧘', names: ['Benessere', 'Wellbeing', 'Bienestar', 'Bien-être', 'Wohlbefinden', 'Bem-estar'], items: [
    'meditazione|Meditazione|Meditation|Meditación|Méditation|Meditation|Meditação', 'spa|Spa|Spa|Spa|Spa|Wellness|Spa',
    'crescita|Crescita personale|Personal growth|Crecimiento personal|Développement personnel|Persönliche Entwicklung|Desenvolvimento pessoal',
    'mangiare-sano|Mangiare sano|Healthy eating|Comer sano|Manger sain|Gesunde Ernährung|Alimentação saudável', 'astrologia|Astrologia|Astrology|Astrología|Astrologie|Astrologie|Astrologia',
    'spiritualita|Spiritualità|Spirituality|Espiritualidad|Spiritualité|Spiritualität|Espiritualidade',
  ].map(P) },
  { id: 'serate', icon: '🌙', names: ['Tempo libero', 'Free time', 'Tiempo libre', 'Loisirs', 'Freizeit', 'Tempo livre'], items: [
    'ballare|Ballare|Dancing|Bailar|Danser|Tanzen|Dançar', 'feste|Feste|Parties|Fiestas|Soirées|Partys|Festas', 'serate-tranquille|Serate tranquille|Quiet nights in|Noches tranquilas|Soirées tranquilles|Ruhige Abende|Noites tranquilas',
    'volontariato|Volontariato|Volunteering|Voluntariado|Bénévolat|Ehrenamt|Voluntariado', 'mercatini|Mercatini|Flea markets|Mercadillos|Brocantes|Flohmärkte|Feiras',
    'collezionismo|Collezionismo|Collecting|Coleccionismo|Collection|Sammeln|Colecionismo', 'fai-da-te|Fai da te|DIY|Bricolaje|Bricolage|Heimwerken|Bricolage',
    'motori|Motori|Cars & bikes|Motor|Mécanique|Autos & Motorräder|Motores', 'shopping|Shopping|Shopping|Compras|Shopping|Shopping|Compras',
  ].map(P) },
];
export const INTERESTS = Object.fromEntries(INTEREST_CATEGORIES.flatMap(c => c.items).map(i => [i.id, i]));
// Nome di un interesse: tradotto se è del catalogo, così com'è se l'ha scritto l'utente
export const interestLabel = id => INTERESTS[id] ? label(INTERESTS[id]) : id;

export const LIFESTYLE = [
  { key: 'goal', icon: '💞', names: ['Cosa cerchi', 'Looking for', 'Qué buscas', 'Ce que tu cherches', 'Ich suche', 'O que procuras'], options: [
    'seria|Relazione seria|Serious relationship|Relación seria|Relation sérieuse|Feste Beziehung|Relação séria', 'vediamo|Vediamo come va|Let\'s see how it goes|A ver qué pasa|On verra bien|Mal sehen|Vamos ver',
    'amicizie|Nuove amicizie|New friends|Nuevas amistades|Nouveaux amis|Neue Freunde|Novas amizades', 'non-so|Non lo so ancora|Not sure yet|Aún no lo sé|Je ne sais pas encore|Weiß ich noch nicht|Ainda não sei',
  ].map(P) },
  { key: 'smoke', icon: '🚬', names: ['Fumo', 'Smoking', 'Fumar', 'Tabac', 'Rauchen', 'Fumar'], options: [
    'no|No|No|No|Non|Nein|Não', 'a-volte|Ogni tanto|Sometimes|A veces|Parfois|Manchmal|Às vezes', 'si|Sì|Yes|Sí|Oui|Ja|Sim', 'smettendo|Sto smettendo|Trying to quit|Lo estoy dejando|J\'arrête|Ich höre auf|A deixar',
  ].map(P) },
  { key: 'drink', icon: '🍷', names: ['Alcol', 'Drinking', 'Alcohol', 'Alcool', 'Alkohol', 'Álcool'], options: [
    'mai|Mai|Never|Nunca|Jamais|Nie|Nunca', 'compagnia|In compagnia|Socially|En compañía|En soirée|In Gesellschaft|Socialmente', 'spesso|Spesso|Often|A menudo|Souvent|Oft|Muitas vezes',
  ].map(P) },
  { key: 'sport', icon: '💪', names: ['Attività fisica', 'Exercise', 'Actividad física', 'Activité physique', 'Sport', 'Atividade física'], options: [
    'ogni-giorno|Tutti i giorni|Every day|Todos los días|Tous les jours|Jeden Tag|Todos os dias', 'settimana|Qualche volta a settimana|A few times a week|Varias veces por semana|Quelques fois par semaine|Ein paar Mal pro Woche|Algumas vezes por semana',
    'raramente|Raramente|Rarely|Rara vez|Rarement|Selten|Raramente', 'mai|Mai|Never|Nunca|Jamais|Nie|Nunca',
  ].map(P) },
  { key: 'diet', icon: '🥗', names: ['Alimentazione', 'Diet', 'Alimentación', 'Alimentation', 'Ernährung', 'Alimentação'], options: [
    'tutto|Mangio di tutto|I eat everything|Como de todo|Je mange de tout|Ich esse alles|Como de tudo', 'vegetariana|Vegetariana|Vegetarian|Vegetariana|Végétarienne|Vegetarisch|Vegetariana',
    'vegana|Vegana|Vegan|Vegana|Végane|Vegan|Vegana', 'pescetariana|Pescetariana|Pescatarian|Pescetariana|Pescétarienne|Pescetarisch|Pescetariana', 'altro|Altro|Other|Otra|Autre|Andere|Outra',
  ].map(P) },
  { key: 'pets', icon: '🐾', names: ['Animali', 'Pets', 'Mascotas', 'Animaux', 'Haustiere', 'Animais'], options: [
    'cane|Ho un cane|I have a dog|Tengo perro|J\'ai un chien|Ich habe einen Hund|Tenho um cão', 'gatto|Ho un gatto|I have a cat|Tengo gato|J\'ai un chat|Ich habe eine Katze|Tenho um gato',
    'altri|Ho altri animali|Other pets|Otras mascotas|D\'autres animaux|Andere Tiere|Outros animais', 'piacciono|Mi piacciono|I like them|Me gustan|J\'aime les animaux|Ich mag Tiere|Gosto deles',
    'no|Non fanno per me|Not for me|No son para mí|Pas pour moi|Nichts für mich|Não são para mim',
  ].map(P) },
  { key: 'kids', icon: '👶', names: ['Figli', 'Children', 'Hijos', 'Enfants', 'Kinder', 'Filhos'], options: [
    'ho|Ne ho|I have kids|Tengo hijos|J\'en ai|Ich habe Kinder|Tenho filhos', 'vorrei|Li vorrei|I want kids|Quiero tener|J\'en veux|Ich möchte Kinder|Quero ter',
    'no|Non li voglio|Don\'t want kids|No quiero|Je n\'en veux pas|Ich möchte keine|Não quero', 'non-so|Non so|Not sure|No lo sé|Je ne sais pas|Weiß nicht|Não sei',
  ].map(P) },
  { key: 'rhythm', icon: '⏰', names: ['Ritmo', 'Daily rhythm', 'Ritmo', 'Rythme', 'Tagesrhythmus', 'Ritmo'], options: [
    'mattina|Mattiniero|Early bird|Madrugador|Lève-tôt|Frühaufsteher|Madrugador', 'notte|Nottambulo|Night owl|Noctámbulo|Couche-tard|Nachteule|Noctívago', 'dipende|Dipende|It depends|Depende|Ça dépend|Kommt drauf an|Depende',
  ].map(P) },
  { key: 'social', icon: '🗣️', names: ['Carattere', 'Personality', 'Carácter', 'Caractère', 'Persönlichkeit', 'Personalidade'], options: [
    'estroverso|Estroverso|Extrovert|Extrovertido|Extraverti|Extrovertiert|Extrovertido', 'introverso|Introverso|Introvert|Introvertido|Introverti|Introvertiert|Introvertido',
    'misto|Un po\' e un po\'|A bit of both|Un poco de todo|Un peu des deux|Von beidem etwas|Um pouco de tudo',
  ].map(P) },
  { key: 'work', icon: '💼', names: ['Lavoro', 'Work', 'Trabajo', 'Travail', 'Beruf', 'Trabalho'], options: [
    'studio|Studio|Studying|Estudio|J\'étudie|Studium|Estudo', 'lavoro|Lavoro|Working|Trabajo|Je travaille|Berufstätig|Trabalho', 'entrambi|Studio e lavoro|Study & work|Estudio y trabajo|Études et travail|Studium & Job|Estudo e trabalho',
    'cerco|In cerca|Looking for work|Buscando trabajo|En recherche|Auf Jobsuche|À procura', 'pensione|In pensione|Retired|Jubilado|Retraité|Im Ruhestand|Reformado',
  ].map(P) },
];
export const lifestyleLabel = (key, val) => {
  const l = LIFESTYLE.find(x => x.key === key); const o = l && l.options.find(x => x.id === val);
  return o ? label(o) : val;
};

export const GENDERS = ['uomo|Uomo|Man|Hombre|Homme|Mann|Homem', 'donna|Donna|Woman|Mujer|Femme|Frau|Mulher',
  'non-binario|Non binario|Non-binary|No binario|Non-binaire|Nicht-binär|Não binário'].map(P);

export const REPORT_REASONS = [
  'falso|Profilo falso o truffa|Fake profile or scam|Perfil falso o estafa|Faux profil ou arnaque|Fake-Profil oder Betrug|Perfil falso ou burla',
  'foto|Foto inappropriate|Inappropriate photos|Fotos inapropiadas|Photos inappropriées|Unangemessene Fotos|Fotos impróprias',
  'molestie|Messaggi offensivi o molestie|Offensive messages or harassment|Mensajes ofensivos o acoso|Messages offensants ou harcèlement|Beleidigungen oder Belästigung|Mensagens ofensivas ou assédio',
  'minore|Sembra minorenne|Looks underage|Parece menor de edad|Semble mineur|Wirkt minderjährig|Parece menor de idade',
  'spam|Spam o pubblicità|Spam or advertising|Spam o publicidad|Spam ou publicité|Spam oder Werbung|Spam ou publicidade',
  'altro|Altro|Other|Otro|Autre|Sonstiges|Outro',
].map(P);

// Paesi (codici ISO): il nome viene tradotto dal browser
export const COUNTRIES = ('IT US GB ES FR DE PT BR MX AR CO CL PE VE EC UY PY BO CR PA DO CU GT HN SV NI PR CA AU NZ IE CH AT BE NL LU '
  + 'DK SE NO FI IS PL CZ SK HU RO BG GR HR SI RS BA ME MK AL MT CY UA MD BY LT LV EE RU GE AM AZ TR IL LB JO EG MA DZ TN LY '
  + 'NG GH CI SN CM KE ET TZ UG ZA AO MZ CV AE SA QA KW BH OM IR IQ PK IN BD LK NP CN JP KR TW HK SG MY TH VN PH ID SM VA MC AD LI').split(' ');

// Città suggerite per paese (nomi locali). Si può sempre scrivere un'altra città.
export const CITY_SUGGESTIONS = {
  IT: ['Roma', 'Milano', 'Napoli', 'Torino', 'Palermo', 'Genova', 'Bologna', 'Firenze', 'Bari', 'Catania', 'Venezia', 'Verona', 'Messina', 'Padova', 'Trieste', 'Parma', 'Brescia', 'Prato', 'Taranto', 'Modena', 'Reggio Calabria', 'Reggio Emilia', 'Perugia', 'Ravenna', 'Livorno', 'Cagliari', 'Foggia', 'Rimini', 'Salerno', 'Ferrara', 'Sassari', 'Latina', 'Monza', 'Siracusa', 'Bergamo', 'Pescara', 'Trento', 'Forlì', 'Vicenza', 'Terni', 'Bolzano', 'Novara', 'Piacenza', 'Ancona', 'Udine', 'Arezzo', 'Lecce', 'Pisa', 'Como', 'Varese', 'Frosinone', 'Viterbo', 'Rieti'],
  US: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'Austin', 'San Francisco', 'Seattle', 'Miami', 'Boston', 'Washington', 'Atlanta', 'Denver', 'Las Vegas'],
  GB: ['London', 'Manchester', 'Birmingham', 'Liverpool', 'Leeds', 'Glasgow', 'Edinburgh', 'Bristol', 'Sheffield', 'Newcastle', 'Cardiff', 'Belfast'],
  IE: ['Dublin', 'Cork', 'Galway', 'Limerick'],
  CA: ['Toronto', 'Montréal', 'Vancouver', 'Calgary', 'Ottawa', 'Edmonton', 'Québec'],
  AU: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'],
  ES: ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Zaragoza', 'Málaga', 'Murcia', 'Palma', 'Bilbao', 'Alicante', 'Granada'],
  MX: ['Ciudad de México', 'Guadalajara', 'Monterrey', 'Puebla', 'Tijuana', 'Cancún'],
  AR: ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza'],
  CO: ['Bogotá', 'Medellín', 'Cali', 'Barranquilla'],
  CL: ['Santiago', 'Valparaíso', 'Concepción'],
  FR: ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Strasbourg', 'Montpellier', 'Bordeaux', 'Lille', 'Rennes'],
  BE: ['Bruxelles', 'Antwerpen', 'Gent', 'Liège', 'Charleroi', 'Brugge'],
  CH: ['Zürich', 'Genève', 'Basel', 'Lausanne', 'Bern', 'Lugano'],
  DE: ['Berlin', 'Hamburg', 'München', 'Köln', 'Frankfurt am Main', 'Stuttgart', 'Düsseldorf', 'Leipzig', 'Dortmund', 'Bremen', 'Dresden', 'Hannover', 'Nürnberg'],
  AT: ['Wien', 'Graz', 'Linz', 'Salzburg', 'Innsbruck'],
  NL: ['Amsterdam', 'Rotterdam', 'Den Haag', 'Utrecht', 'Eindhoven'],
  PT: ['Lisboa', 'Porto', 'Braga', 'Coimbra', 'Faro', 'Funchal'],
  BR: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador', 'Fortaleza', 'Belo Horizonte', 'Curitiba', 'Recife', 'Porto Alegre'],
};

// Stanze chat: stessi temi in ogni lingua. Id nel database: "<lingua>-<tema>" (es. "en-palestra")
export const ROOM_LANGS = ['it', 'en', 'es', 'fr', 'de', 'pt'];
export const ROOM_CATEGORIES = [
  { id: 'generale', icon: '☕', names: ['Per tutti', 'For everyone', 'Para todos', 'Pour tous', 'Für alle', 'Para todos'], rooms: [
    'chiacchiere|☕|Chiacchiere|Chit-chat|Charla|Papotage|Plaudern|Conversa', 'nuovi-arrivati|👋|Nuovi arrivati|Newcomers|Recién llegados|Nouveaux venus|Neu hier|Recém-chegados',
    'serate-eventi|🎉|Serate ed eventi|Nights out & events|Salidas y eventos|Sorties et événements|Ausgehen & Events|Saídas e eventos',
  ] },
  { id: 'sport', icon: '💪', names: ['Sport e fitness', 'Sports & fitness', 'Deporte y fitness', 'Sport et fitness', 'Sport & Fitness', 'Desporto e fitness'], rooms: [
    'palestra|🏋️|Amanti della palestra|Gym lovers|Amantes del gimnasio|Fans de muscu|Gym-Fans|Amantes do ginásio', 'calcio|⚽|Calcio|Football & soccer|Fútbol|Football|Fußball|Futebol',
    'corsa|🏃|Corsa e running|Running|Running|Course à pied|Laufen|Corrida', 'padel-tennis|🎾|Padel e tennis|Padel & tennis|Pádel y tenis|Padel et tennis|Padel & Tennis|Padel e ténis',
    'ciclismo|🚴|Ciclismo|Cycling|Ciclismo|Vélo|Radfahren|Ciclismo', 'basket-volley|🏀|Basket e pallavolo|Basketball & volleyball|Baloncesto y vóley|Basket et volley|Basketball & Volleyball|Basquetebol e vólei',
    'arti-marziali|🥊|Arti marziali e boxe|Martial arts & boxing|Artes marciales y boxeo|Arts martiaux et boxe|Kampfsport & Boxen|Artes marciais e boxe',
    'sport-acqua|🏊|Nuoto e sport d\'acqua|Swimming & water sports|Natación y deportes acuáticos|Natation et sports nautiques|Schwimmen & Wassersport|Natação e desportos aquáticos',
    'sci-neve|🎿|Sci e snowboard|Skiing & snowboarding|Esquí y snowboard|Ski et snowboard|Ski & Snowboard|Esqui e snowboard',
  ] },
  { id: 'alimentazione', icon: '🥗', names: ['Alimentazione', 'Food & diet', 'Alimentación', 'Alimentation', 'Ernährung', 'Alimentação'], rooms: [
    'vegani|🌱|Vegani|Vegans|Veganos|Véganes|Veganer|Veganos', 'vegetariani|🥦|Vegetariani|Vegetarians|Vegetarianos|Végétariens|Vegetarier|Vegetarianos',
    'mangiare-sano|🥗|Mangiare sano|Healthy eating|Comer sano|Manger sain|Gesund essen|Comer saudável', 'cucina|👩‍🍳|Cucina e ricette|Cooking & recipes|Cocina y recetas|Cuisine et recettes|Kochen & Rezepte|Cozinha e receitas',
    'buongustai|🍝|Buongustai e ristoranti|Foodies & restaurants|Foodies y restaurantes|Gourmets et restos|Feinschmecker & Restaurants|Foodies e restaurantes',
    'vino-birra|🍷|Vino e birra|Wine & beer|Vino y cerveza|Vin et bière|Wein & Bier|Vinho e cerveja', 'dolci|🧁|Dolci e pasticceria|Desserts & baking|Dulces y repostería|Desserts et pâtisserie|Süßes & Backen|Doces e pastelaria',
  ] },
  { id: 'musica', icon: '🎵', names: ['Musica', 'Music', 'Música', 'Musique', 'Musik', 'Música'], rooms: [
    'rock-metal|🎸|Rock e metal|Rock & metal|Rock y metal|Rock et métal|Rock & Metal|Rock e metal', 'rap-trap|🎤|Rap e trap|Rap & hip-hop|Rap y trap|Rap|Rap & Hip-Hop|Rap e hip-hop',
    'pop|🎶|Pop|Pop|Pop|Pop|Pop|Pop', 'indie|🎧|Indie e cantautori|Indie & singer-songwriters|Indie y cantautores|Indie et chanson|Indie & Liedermacher|Indie e cantautores',
    'elettronica|🪩|Elettronica e clubbing|Electronic & clubbing|Electrónica y clubbing|Électro et clubbing|Elektro & Clubbing|Eletrónica e clubbing',
    'concerti|🎟️|Concerti e festival|Concerts & festivals|Conciertos y festivales|Concerts et festivals|Konzerte & Festivals|Concertos e festivais',
    'suonare|🎹|Chi suona uno strumento|Musicians|Músicos|Musiciens|Musiker|Músicos',
  ] },
  { id: 'schermo', icon: '🎬', names: ['Cinema, serie e libri', 'Film, TV & books', 'Cine, series y libros', 'Cinéma, séries et livres', 'Film, Serien & Bücher', 'Cinema, séries e livros'], rooms: [
    'film|🎬|Film|Movies|Películas|Films|Filme|Filmes', 'serie-tv|📺|Serie TV|TV series|Series|Séries|Serien|Séries', 'anime-manga|🍥|Anime e manga|Anime & manga|Anime y manga|Animés et mangas|Anime & Manga|Anime e manga',
    'libri|📚|Libri e lettura|Books & reading|Libros y lectura|Livres et lecture|Bücher & Lesen|Livros e leitura',
  ] },
  { id: 'giochi', icon: '🎮', names: ['Giochi e tecnologia', 'Games & tech', 'Juegos y tecnología', 'Jeux et tech', 'Spiele & Technik', 'Jogos e tecnologia'], rooms: [
    'videogiochi|🎮|Videogiochi|Video games|Videojuegos|Jeux vidéo|Videospiele|Videojogos', 'giochi-tavolo|🎲|Giochi da tavolo|Board games|Juegos de mesa|Jeux de société|Brettspiele|Jogos de tabuleiro',
    'carte|🃏|Carte collezionabili|Trading cards|Cartas coleccionables|Cartes à collectionner|Sammelkarten|Cartas colecionáveis',
    'tech|💻|Tecnologia e programmazione|Tech & coding|Tecnología y programación|Tech et code|Technik & Coding|Tecnologia e programação',
    'fumetti|🦸|Fumetti e cosplay|Comics & cosplay|Cómics y cosplay|BD et cosplay|Comics & Cosplay|BD e cosplay',
  ] },
  { id: 'viaggi', icon: '✈️', names: ['Viaggi e natura', 'Travel & nature', 'Viajes y naturaleza', 'Voyages et nature', 'Reisen & Natur', 'Viagens e natureza'], rooms: [
    'viaggiatori|✈️|Viaggiatori|Travellers|Viajeros|Voyageurs|Reisende|Viajantes', 'mare|🏖️|Amanti del mare|Beach lovers|Amantes del mar|Amoureux de la mer|Strandliebhaber|Amantes do mar',
    'montagna|🏔️|Montagna e trekking|Mountains & hiking|Montaña y senderismo|Montagne et randonnée|Berge & Wandern|Montanha e trekking',
    'campeggio|🚐|Campeggio e van life|Camping & van life|Camping y van life|Camping et van life|Camping & Vanlife|Campismo e van life',
    'cani|🐶|Amanti dei cani|Dog lovers|Amantes de los perros|Amoureux des chiens|Hundefreunde|Amantes de cães', 'gatti|🐱|Amanti dei gatti|Cat lovers|Amantes de los gatos|Amoureux des chats|Katzenfreunde|Amantes de gatos',
    'giardinaggio|🪴|Piante e giardinaggio|Plants & gardening|Plantas y jardinería|Plantes et jardinage|Pflanzen & Garten|Plantas e jardinagem',
  ] },
  { id: 'cultura', icon: '🎨', names: ['Arte e cultura', 'Arts & culture', 'Arte y cultura', 'Art et culture', 'Kunst & Kultur', 'Arte e cultura'], rooms: [
    'arte-musei|🖼️|Arte e musei|Art & museums|Arte y museos|Art et musées|Kunst & Museen|Arte e museus', 'fotografia|📷|Fotografia|Photography|Fotografía|Photographie|Fotografie|Fotografia',
    'teatro|🎭|Teatro e danza|Theatre & dance|Teatro y danza|Théâtre et danse|Theater & Tanz|Teatro e dança',
    'lingue|🌍|Lingue e scambi culturali|Languages & cultural exchange|Idiomas e intercambio cultural|Langues et échanges|Sprachen & Kulturaustausch|Línguas e intercâmbio',
    'moda|👗|Moda e stile|Fashion & style|Moda y estilo|Mode et style|Mode & Style|Moda e estilo',
  ] },
  { id: 'benessere', icon: '🧘', names: ['Benessere', 'Wellbeing', 'Bienestar', 'Bien-être', 'Wohlbefinden', 'Bem-estar'], rooms: [
    'yoga|🧘|Yoga e meditazione|Yoga & meditation|Yoga y meditación|Yoga et méditation|Yoga & Meditation|Ioga e meditação',
    'crescita|🌱|Crescita personale|Personal growth|Crecimiento personal|Développement personnel|Persönliche Entwicklung|Desenvolvimento pessoal',
    'astrologia|✨|Astrologia|Astrology|Astrología|Astrologie|Astrologie|Astrologia',
  ] },
  { id: 'vita', icon: '💞', names: ['Momenti di vita', 'Life stages', 'Etapas de la vida', 'Étapes de la vie', 'Lebensphasen', 'Fases da vida'], rooms: [
    'genitori-single|👨‍👧|Genitori single|Single parents|Padres y madres solteros|Parents solos|Alleinerziehende|Pais solteiros', 'over-40|🍂|Over 40|Over 40s|Más de 40|Plus de 40 ans|Ü40|Mais de 40',
    'over-50|🌻|Over 50|Over 50s|Más de 50|Plus de 50 ans|Ü50|Mais de 50', 'universitari|🎓|Universitari|University students|Universitarios|Étudiants|Studierende|Universitários',
    'nuovi-in-citta|🧳|Nuovi in città|New in town|Nuevos en la ciudad|Nouveaux en ville|Neu in der Stadt|Novos na cidade',
    'relazione-seria|💍|Cerco una relazione seria|Looking for something serious|Busco algo serio|Je cherche du sérieux|Suche etwas Ernstes|Procuro algo sério',
  ] },
].map(c => ({ ...c, rooms: c.rooms.map(s => { const [id, icon, ...names] = s.split('|'); return { id, icon, names }; }) }));

// ---------------------------------------------------------------------
// SCAMBIO LINGUE
// ---------------------------------------------------------------------
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// Una stanza per ogni coppia di lingue: id "x-<a>-<b>" (es. "x-it-en"), 15 in tutto
export const EXCHANGE_ROOMS = [];
ROOM_LANGS.forEach((a, i) => ROOM_LANGS.slice(i + 1).forEach(b => EXCHANGE_ROOMS.push({ id: `x-${a}-${b}`, a, b })));
export const exchangePair = roomId => { const [, a, b] = roomId.split('-'); return [a, b]; };

// Tema del giorno: cambia ogni giorno, e la lingua in cui scrivere si alterna tra le due della stanza
export const DAILY_TOPICS = [
  ['Racconta il tuo weekend ideale.', 'Describe your ideal weekend.', 'Describe tu fin de semana ideal.', 'Décris ton week-end idéal.', 'Beschreib dein ideales Wochenende.', 'Descreve o teu fim de semana ideal.'],
  ['Qual è il tuo piatto preferito e come si prepara?', 'What\'s your favourite dish and how do you make it?', '¿Cuál es tu plato favorito y cómo se prepara?', 'Quel est ton plat préféré et comment le prépare-t-on ?', 'Was ist dein Lieblingsgericht und wie kocht man es?', 'Qual é o teu prato preferido e como se faz?'],
  ['Racconta un viaggio che non dimenticherai mai.', 'Tell us about a trip you\'ll never forget.', 'Cuenta un viaje que nunca olvidarás.', 'Raconte un voyage que tu n\'oublieras jamais.', 'Erzähl von einer Reise, die du nie vergessen wirst.', 'Conta uma viagem que nunca vais esquecer.'],
  ['Com\'è la tua città? Cosa consiglieresti a un turista?', 'What\'s your city like? What would you recommend to a tourist?', '¿Cómo es tu ciudad? ¿Qué le recomendarías a un turista?', 'Comment est ta ville ? Que conseillerais-tu à un touriste ?', 'Wie ist deine Stadt? Was würdest du Touristen empfehlen?', 'Como é a tua cidade? O que recomendarias a um turista?'],
  ['Qual è l\'ultimo film o serie che ti è piaciuto e perché?', 'What\'s the last film or series you loved, and why?', '¿Cuál es la última película o serie que te gustó y por qué?', 'Quel est le dernier film ou la dernière série que tu as aimé, et pourquoi ?', 'Welcher Film oder welche Serie hat dir zuletzt gefallen und warum?', 'Qual foi o último filme ou série de que gostaste e porquê?'],
  ['Descrivi la tua giornata tipo.', 'Describe a typical day in your life.', 'Describe un día normal en tu vida.', 'Décris une journée type.', 'Beschreib einen typischen Tag.', 'Descreve um dia normal da tua vida.'],
  ['Una tradizione del tuo paese che gli stranieri non conoscono.', 'A tradition from your country that foreigners don\'t know.', 'Una tradición de tu país que los extranjeros no conocen.', 'Une tradition de ton pays que les étrangers ne connaissent pas.', 'Eine Tradition aus deinem Land, die Ausländer nicht kennen.', 'Uma tradição do teu país que os estrangeiros não conhecem.'],
  ['Che musica ascolti in questo periodo?', 'What music are you listening to lately?', '¿Qué música escuchas últimamente?', 'Quelle musique écoutes-tu en ce moment ?', 'Welche Musik hörst du gerade?', 'Que música andas a ouvir?'],
  ['Perché stai imparando questa lingua?', 'Why are you learning this language?', '¿Por qué estás aprendiendo este idioma?', 'Pourquoi apprends-tu cette langue ?', 'Warum lernst du diese Sprache?', 'Porque estás a aprender esta língua?'],
  ['Una parola della tua lingua che ami e cosa significa.', 'A word in your language that you love, and what it means.', 'Una palabra de tu idioma que te encanta y qué significa.', 'Un mot de ta langue que tu adores et ce qu\'il veut dire.', 'Ein Wort aus deiner Sprache, das du liebst, und was es bedeutet.', 'Uma palavra da tua língua de que gostas e o que significa.'],
  ['Cosa fai per rilassarti dopo una giornata pesante?', 'What do you do to relax after a long day?', '¿Qué haces para relajarte después de un día duro?', 'Que fais-tu pour te détendre après une longue journée ?', 'Was machst du, um nach einem langen Tag abzuschalten?', 'O que fazes para relaxar depois de um dia difícil?'],
  ['Il lavoro dei tuoi sogni.', 'Your dream job.', 'El trabajo de tus sueños.', 'Le métier de tes rêves.', 'Dein Traumjob.', 'O emprego dos teus sonhos.'],
  ['Montagna o mare? Città o campagna? Spiega perché.', 'Mountains or sea? City or countryside? Explain why.', '¿Montaña o mar? ¿Ciudad o campo? Explica por qué.', 'Montagne ou mer ? Ville ou campagne ? Explique pourquoi.', 'Berge oder Meer? Stadt oder Land? Erklär warum.', 'Montanha ou mar? Cidade ou campo? Explica porquê.'],
  ['Un modo di dire della tua lingua: traducilo parola per parola!', 'An idiom from your language: translate it word for word!', 'Un dicho de tu idioma: ¡tradúcelo palabra por palabra!', 'Une expression de ta langue : traduis-la mot à mot !', 'Eine Redewendung aus deiner Sprache: Übersetze sie wörtlich!', 'Uma expressão da tua língua: traduz palavra por palavra!'],
];
export function dailyTopic(roomId, date = new Date()) {
  const [a, b] = exchangePair(roomId);
  const day = Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
  return { text: DAILY_TOPICS[day % DAILY_TOPICS.length], lang: day % 2 ? b : a, next: day % 2 ? a : b };
}

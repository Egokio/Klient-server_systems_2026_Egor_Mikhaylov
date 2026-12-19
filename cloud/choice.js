// Harjutuse arvestusühikud, mitte jooksva hinnakirja pakkumine.
exports.COST = {
  firestore_read: 'Loetakse ISE dokument, mitte päring.',
  firestore_write: 'Hinda loetakse dokumendi kaupa: pakktoiming EI ole odavam.',
  firestore_delete: 'Iga dokumendi kustutamine on eraldi toiming.',
  listener: 'Esimene snapshot toob kõik dokumendid ja järgmine muudatuse.',
  storage: 'Hind sõltub mahust ning ALLALAADIMINE lisab liikluskulu.',
  functions: 'Kulud sõltuvad kutsetest, arvutusajast ja võrguliiklusest.',
  hosting: 'Arvestatakse talletatud mahtu ja edastatud faile.'
};

exports.readCost = ({ docCount = 0, timesPerDay = 0, pricePerMillion = 0, days = 30 } = {}) => {
  const perDay = Math.max(1, docCount) * timesPerDay;
  const perMonth = perDay * days;
  return { perDay, perMonth, eurPerMonth: perMonth * pricePerMillion / 1_000_000 };
};

exports.cheaperChoice = ({ docCount, timesPerDay, days = 30 }) => {
  const aggregation = exports.readCost({ docCount, timesPerDay, days }).perMonth;
  const counterInDoc = exports.readCost({ docCount: 1, timesPerDay, days }).perMonth;
  const diff = aggregation - counterInDoc;
  const advice = counterInDoc > 0 && aggregation >= 10 * counterInDoc
    ? 'counter in document' : 'either fits';
  return { aggregation, counterInDoc, diff, advice };
};

exports.BUDGET = {
  does: 'Eelarvehoiatus saadab teate.',
  doesNotDo: 'Hoiatus ei peata teenust.',
  realLimit: 'Päris piir nõuab eraldi reeglit, mis lülitab arvelduse välja.'
};

exports.needsBudget = (plan) => plan === 'Blaze'
  ? { needs: true, reason: 'Tarbitud ressursid võivad tuua lisakulu.' }
  : { needs: false, reason: 'Spark ei luba tasuta kvoodi ületamisel tasuliselt jätkata.' };

exports.FITS = ['Väikesel tiimil on kiirelt vaja ühist andmekihti.', 'Vaade vajab reaalajas uuendusi.'];
exports.BAD_FOR = ['Paljude seostega aruandlus sobib paremini relatsioonilisse mudelisse.'];
exports.LOCK = {
  securityRules: 'Firestore’i reeglid EI PORTEERU otse teise platvormi.',
  listeners: 'Kuulajad tuleb uuesti ehitada.',
  auth: 'Paroolide RÄSID on eraldi üleviimise küsimus, mitte avateksti eksport.'
};

exports.lockLevel = ({ usesRules = false, usesListeners = false, usesAuth = false } = {}) => {
  const points = [usesRules, usesListeners, usesAuth].filter(Boolean).length;
  return { points, level: ['low', 'medium', 'high', 'very high'][points] };
};

exports.COMPARISON = {
  model: { firebase: 'Dokumendid ja kogud.', supabase: 'PostgreSQL-i relatsiooniline andmemudel.' },
  queries: { firebase: 'Firestore ei JOIN-i kogusid.', supabase: 'SQL-is kasutatakse JOIN-i.' },
  rules: { firebase: 'Security Rules piirab ligipääsu dokumendile.', supabase: 'RLS piirab ligipääsu tabeli reale.' },
  realtime: { firebase: 'Firestore snapshot-kuulaja.', supabase: 'Realtime edastab tabeli muudatusi.' },
  functions: { firebase: 'Cloud Functions.', supabase: 'Edge Functions.' },
  hosting: { firebase: 'Hallatud teenus.', supabase: 'Võib olla ka ise majutatud.' }
};

exports.suitableBaaS = ({ needsSelfHosting = false, needsReports = false, needsRealtime = false } = {}) => {
  if (needsSelfHosting || needsReports) return 'Supabase';
  if (needsRealtime) return 'Firebase';
  return 'either fits';
};

exports.EXIT_PATH = [
  'Andmete eksport on võimalik mõlemast süsteemist.',
  'Teisenda dokumendid tabeliteks ja kontrolli seoseid.',
  'Kaardista kontod ja kasutajaõigused.',
  'Ehita õigused ja kuulajad uues süsteemis ning korda teste.',
  'KOOD, mis eeldab vana SDK käitumist, tuleb ümber kirjutada.'
];

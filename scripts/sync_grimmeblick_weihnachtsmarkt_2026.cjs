const { initializeApp } = require('firebase/app');
const { initializeFirestore, doc, setDoc, getDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyCU_-ygCWdyCrGvoNXeyIjmt9YnbZgp0Dk",
  authDomain: "gen-lang-client-0671429103.firebaseapp.com",
  projectId: "gen-lang-client-0671429103",
  storageBucket: "gen-lang-client-0671429103.firebasestorage.app",
  messagingSenderId: "363603639368",
  appId: "1:363603639368:web:665f56c570afba7869ac7d",
  measurementId: "G-77PLYCGN1S"
};

const app = initializeApp(firebaseConfig);
const db = initializeFirestore(app, {
  ignoreUndefinedProperties: true
}, 'ai-studio-winterberguntern-dcab9b4d-c8de-4204-84d9-91f84061f319');

const weihnachtsmarktEvent = {
  id: 'weihnachtsmarkt-landhotel-grimmeblick-elkeringhausen-2026',
  title: 'Weihnachtsmarkt im Landhotel Grimmeblick',
  title_nl: 'Kerstmarkt bij Landhotel Grimmeblick',
  startDate: '2026-12-04',
  endDate: '2026-12-06',
  startTime: '17:00',
  endTime: '20:00',
  category: 'Märkte & Messen',
  location: 'Landhotel Grimmeblick, Am Langen Acker 5, 59955 Winterberg-Elkeringhausen',
  coordinates: { lat: 51.20261, lng: 8.569605 },
  imageUrl: '/landhotel-grimmeblick.jpg',
  organizer: 'Landhotel Grimmeblick',
  externalUrl: 'https://grimmeblick.de',
  description: 'Festlich geschmückt und in adventlicher Atmosphäre lädt das Landhotel Grimmeblick in Winterberg-Elkeringhausen vom 4. bis 6. Dezember 2026 (2. Adventswochenende) wieder zu seinem traditionellen Weihnachtsmarkt ein.\n\nFreuen Sie sich auf eine liebevolle Stimmung, festlichen Genuss und gemütliches Beisammensein. Aussteller bieten tolle Gestecke zum Advent an, und Besucher können außerdem eine Krippe für den Christbaum erwerben. Für ein besonderes Erinnerungsfoto steht eine Fotowand mit riesigen Engelsflügeln bereit.\n\nÖffnungszeiten:\n• Freitag, 04. Dezember 2026: 17:00 – 20:00 Uhr\n• Samstag, 05. Dezember 2026: 11:00 – 20:00 Uhr\n• Sonntag, 06. Dezember 2026: 11:00 – 17:00 Uhr',
  description_nl: 'Feestelijk versierd en in een sfeervolle adventssfeer nodigt Landhotel Grimmeblick in Winterberg-Elkeringhausen van 4 t/m 6 december 2026 (2e adventsweekend) weer uit voor de traditionele kerstmarkt.\n\nGeniet van de warme ambiance, feestelijke lekkernijen en gezellig samenzijn. Exposanten bieden prachtige adventsstukken aan en bezoekers kunnen een kerststalletje voor onder de kerstboom kopen. Voor een bijzondere herinneringsfoto is er een fotowand met grote engelenvleugels.\n\nOpeningstijden:\n• Vrijdag 4 december 2026: 17:00 – 20:00 uur\n• Zaterdag 5 december 2026: 11:00 – 20:00 uur\n• Zondag 6 december 2026: 11:00 – 17:00 uur',
  slug: 'weihnachtsmarkt-landhotel-grimmeblick-elkeringhausen-2026',
  slug_nl: 'kerstmarkt-landhotel-grimmeblick-elkeringhausen-2026'
};

async function main() {
  const businessRef = doc(db, 'businesses', 'landhotel-grimmeblick');
  const snap = await getDoc(businessRef);
  let existingEvents = [];
  if (snap.exists()) {
    existingEvents = snap.data().events || [];
  }

  const mergedEvents = [
    ...existingEvents.filter(e => e.id !== weihnachtsmarktEvent.id),
    weihnachtsmarktEvent
  ];

  await setDoc(businessRef, {
    name: 'Landhotel Grimmeblick',
    category: 'Hotels und Unterkünfte',
    subcategory: 'Hotels',
    address: 'Am Langen Acker 5, 59955 Winterberg-Elkeringhausen',
    district: 'Elkeringhausen',
    status: 'approved',
    events: mergedEvents,
    updatedAt: new Date().toISOString()
  }, { merge: true });

  console.log('Updated Firestore: businesses/landhotel-grimmeblick (' + mergedEvents.length + ' events)');

  const newVersion = Date.now();
  await setDoc(doc(db, 'system', 'metadata'), {
    businessesUpdatedAt: newVersion
  }, { merge: true });
  console.log('Bumped system/metadata businessesUpdatedAt to ' + newVersion);

  process.exit(0);
}

main().catch(err => {
  console.error('Error syncing Weihnachtsmarkt Grimmeblick event:', err);
  process.exit(1);
});

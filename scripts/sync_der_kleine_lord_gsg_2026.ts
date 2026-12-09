import { initializeApp } from 'firebase/app';
import { initializeFirestore, doc, setDoc } from 'firebase/firestore';
import { businesses } from '../src/data';
import { initialNews } from '../src/dataNews';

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

async function run() {
  const article = initialNews.find(n => n.id === 'der-kleine-lord-musical-gsg-winterberg-2026');
  if (!article) {
    console.error('News article der-kleine-lord-musical-gsg-winterberg-2026 not found in src/dataNews.ts');
    process.exit(1);
  }

  await setDoc(doc(db, 'news', article.id), {
    ...article,
    updatedAt: new Date().toISOString()
  }, { merge: true });
  console.log('Synced Firestore: news/' + article.id);

  const business = businesses.find(b => b.id === 'geschwister-scholl-gymnasium-winterberg');
  if (!business) {
    console.error('Business geschwister-scholl-gymnasium-winterberg not found in src/data.ts');
    process.exit(1);
  }

  try {
    await setDoc(doc(db, 'businesses', business.id), {
      ...business,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    console.log('Synced Firestore: businesses/' + business.id + ' (' + (business.events?.length || 0) + ' events)');

    const newVersion = Date.now();
    await setDoc(doc(db, 'system', 'metadata'), {
      businessesUpdatedAt: newVersion
    }, { merge: true });
    console.log('Bumped system/metadata businessesUpdatedAt to ' + newVersion);
  } catch (err: any) {
    console.error('Could not sync businesses/system (requires admin auth):', err?.code || err?.message);
    process.exit(1);
  }

  process.exit(0);
}

run().catch((err) => {
  console.error('Error syncing Der kleine Lord event & news:', err);
  process.exit(1);
});

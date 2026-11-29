import { initializeApp } from 'firebase/app';
import { initializeFirestore, doc, setDoc } from 'firebase/firestore';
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

const TARGET_IDS = [
  "weihnachtsverlosung-siedlinghausen-2026",
  "lebendiger-adventskalender-siedlinghausen-2026"
];

async function run() {
  for (const id of TARGET_IDS) {
    const article = initialNews.find(n => n.id === id);
    if (!article) {
      console.error("Article not found in initialNews:", id);
      process.exit(1);
    }

    const docRef = doc(db, 'news', article.id);
    await setDoc(docRef, {
      ...article,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    console.log("SUCCESS! Synced news to Firestore document: news/" + article.id);
  }
  process.exit(0);
}

run().catch((err) => {
  console.error("Error inserting news into Firestore:", err);
  process.exit(1);
});

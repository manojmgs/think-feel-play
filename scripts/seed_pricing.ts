import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

// Usage: node --loader ts-node/esm scripts/seed_pricing.ts  (or adapt to your setup)
// This script is intentionally tiny: paste your firebase config below or use env-based config.

const firebaseConfig = {
  // TODO: fill from your Firebase project settings.
};

async function main() {
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  // Example: premium yearly
  await setDoc(
    doc(db, 'pricing', 'premium_player_yearly'),
    {
      sku: 'premium_player_yearly',
      active: true,
      default: { amount: 9.99, currency: 'usd', interval: 'year' },
      byCountry: {
        IN: { amount: 199, currency: 'inr' },
        ES: { amount: 9.99, currency: 'eur' },
      }
    },
    { merge: true }
  );

  console.log('Seeded pricing docs.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

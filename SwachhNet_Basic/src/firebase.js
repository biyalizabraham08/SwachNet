import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, set, push, off } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyA0s5YEkPA99GMu3Uo6scOirYXHA922X6k",
  authDomain: "swachhnet-507f8.firebaseapp.com",
  databaseURL: "https://swachhnet-507f8-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "swachhnet-507f8",
  storageBucket: "swachhnet-507f8.firebasestorage.app",
  messagingSenderId: "364500122140",
  appId: "1:364500122140:web:ba817db545b557892a7dd9",
  measurementId: "G-GJVF00TQ9D"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);

// Seed initial data if empty
export async function seedDemoData() {
  const { get } = await import('firebase/database');
  
  const binsRef = ref(db, 'bins');
  const snapshot = await get(binsRef);
  
  if (!snapshot.exists()) {
    const now = Date.now();
    // Seed bins
    await set(ref(db, 'bins/REC001'), {
      fillLevel: 85,
      wasteType: 'PLASTIC',
      status: 'URGENT_PICKUP',
      location: { lat: 13.0827, lng: 80.2707 },
      lastUpdated: now,
      revenuePerKg: 5,
      zone: 'Anna Nagar'
    });
    await set(ref(db, 'bins/REC002'), {
      fillLevel: 42,
      wasteType: 'METAL',
      status: 'NORMAL',
      location: { lat: 13.0600, lng: 80.2500 },
      lastUpdated: now,
      revenuePerKg: 8,
      zone: 'T. Nagar'
    });
    await set(ref(db, 'bins/REC003'), {
      fillLevel: 67,
      wasteType: 'ORGANIC',
      status: 'NORMAL',
      location: { lat: 13.0900, lng: 80.2900 },
      lastUpdated: now,
      revenuePerKg: 2,
      zone: 'Velachery'
    });

    // Seed households
    const households = [
      { id: 'HH001', contributionKg: 52.3, points: 523, rank: 1 },
      { id: 'HH042', contributionKg: 38.7, points: 387, rank: 2 },
      { id: 'HH015', contributionKg: 31.2, points: 312, rank: 3 },
      { id: 'HH088', contributionKg: 28.9, points: 289, rank: 4 },
      { id: 'HH023', contributionKg: 24.5, points: 245, rank: 5 },
      { id: 'HH067', contributionKg: 19.8, points: 198, rank: 6 },
      { id: 'HH034', contributionKg: 15.6, points: 156, rank: 7 },
      { id: 'HH091', contributionKg: 12.3, points: 123, rank: 8 },
      { id: 'HH056', contributionKg: 8.9, points: 89, rank: 9 },
      { id: 'HH078', contributionKg: 6.4, points: 64, rank: 10 },
    ];
    for (const h of households) {
      await set(ref(db, `households/${h.id}`), {
        contributionKg: h.contributionKg,
        points: h.points,
        rank: h.rank,
        lastScan: now - Math.random() * 86400000
      });
    }

    // Seed collections
    const collections = [
      { binID: 'REC001', weightKg: 8.5, revenue: 245, type: 'PLASTIC' },
      { binID: 'REC002', weightKg: 12.3, revenue: 492, type: 'METAL' },
      { binID: 'REC001', weightKg: 6.2, revenue: 178, type: 'PLASTIC' },
      { binID: 'REC003', weightKg: 4.8, revenue: 58, type: 'ORGANIC' },
      { binID: 'REC002', weightKg: 9.1, revenue: 364, type: 'METAL' },
      { binID: 'REC001', weightKg: 11.4, revenue: 327, type: 'PLASTIC' },
    ];
    for (const c of collections) {
      await push(ref(db, 'collections'), {
        ...c,
        timestamp: new Date(now - Math.random() * 7 * 86400000).toISOString()
      });
    }

    console.log('✅ Demo data seeded successfully');
  }
}

export { ref, onValue, off, set };

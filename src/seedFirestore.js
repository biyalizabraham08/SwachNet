/**
 * seedFirestore.js
 * ─────────────────
 * Uploads all demo data to Firestore collections.
 * Call seedAllData() once from the Admin Panel "Seed Demo Data" button.
 * Safe to call multiple times — it checks if data already exists first.
 */

import {
  collection, addDoc, getDocs, query, where,
  serverTimestamp, Timestamp
} from 'firebase/firestore';
import { db } from './firebase';

// ─────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────

const USERS_SEED = [
  { user_id: 'ADMIN',   name: 'Admin GCC',      role: 'admin',      ward: 'All Wards', phone: '9841000000', employee_code: 'ADMIN',   password: 'admin2025', status: 'active', created_by: 'SYSTEM' },
  { user_id: 'OFF_042', name: 'Priya Shankar',  role: 'officer',    ward: 'Ward 42',   phone: '9841000001', employee_code: 'OFF_042', password: 'ward42',    status: 'active', created_by: 'ADMIN' },
  { user_id: 'WKR_007', name: 'Rajan Kumar',    role: 'worker',     ward: 'Ward 42',   phone: '9841000002', employee_code: 'WKR_007', password: 'worker7',   status: 'active', created_by: 'OFF_042' },
  { user_id: 'WKR_003', name: 'Murugan S',      role: 'worker',     ward: 'Ward 42',   phone: '9841000003', employee_code: 'WKR_003', password: 'worker3',   status: 'active', created_by: 'OFF_042' },
  { user_id: 'KAB_001', name: 'Selvam Traders', role: 'kabadiwala', ward: 'Ward 42',   phone: '9841000004', employee_code: 'KAB_001', password: 'selvam1',   status: 'active', created_by: 'OFF_042' },
  { user_id: 'KAB_002', name: 'Kumar Scrap',    role: 'kabadiwala', ward: 'Ward 42',   phone: '9841000005', employee_code: 'KAB_002', password: 'kumar2',    status: 'active', created_by: 'OFF_042' },
];

const tsOf = (dateStr) => Timestamp.fromDate(new Date(dateStr));

const BIN_EVENTS_SEED = [
  // BESANT NAGAR
  { bin_id:"BIN_001", area:"Besant Nagar", location:"Beach Road Entrance", fill_percent:78, timestamp: serverTimestamp(), event_type: 'sensor' },
  { bin_id:"BIN_002", area:"Besant Nagar", location:"4th Avenue Market", fill_percent:55, timestamp: serverTimestamp(), event_type: 'sensor' },
  { bin_id:"BIN_003", area:"Besant Nagar", location:"ECR Signal Junction", fill_percent:91, timestamp: serverTimestamp(), event_type: 'sensor' },
  
  // ANNA NAGAR (WKR_003)
  { bin_id:"BIN_004", area:"Anna Nagar", location:"2nd Avenue Main Road", fill_percent:32, timestamp: serverTimestamp(), event_type: 'sensor' },
  { bin_id:"BIN_005", area:"Anna Nagar", location:"Tower Park Entrance", fill_percent:67, timestamp: serverTimestamp(), event_type: 'sensor' },
  { bin_id:"BIN_006", area:"Anna Nagar", location:"Shanthi Colony Bus Stop", fill_percent:85, timestamp: serverTimestamp(), event_type: 'sensor' },
  
  // T NAGAR
  { bin_id:"BIN_007", area:"T Nagar", location:"Pondy Bazaar East", fill_percent:72, timestamp: serverTimestamp(), event_type: 'sensor' },
  { bin_id:"BIN_008", area:"T Nagar", location:"Usman Road Central", fill_percent:88, timestamp: serverTimestamp(), event_type: 'sensor' },
  { bin_id:"BIN_009", area:"T Nagar", location:"Panagal Park Gate", fill_percent:41, timestamp: serverTimestamp(), event_type: 'sensor' },
  
  // ADYAR (WKR_003)
  { bin_id:"BIN_010", area:"Adyar", location:"Signal Junction", fill_percent:28, timestamp: serverTimestamp(), event_type: 'sensor' },
  { bin_id:"BIN_011", area:"Adyar", location:"Kasturba Nagar Stop", fill_percent:63, timestamp: serverTimestamp(), event_type: 'sensor' },
  { bin_id:"BIN_012", area:"Adyar", location:"LB Road Opposite Titan", fill_percent:44, timestamp: serverTimestamp(), event_type: 'sensor' },
  
  // VELACHERY
  { bin_id:"BIN_013", area:"Velachery", location:"Bus Terminus Platform 3", fill_percent:84, timestamp: serverTimestamp(), event_type: 'sensor' },
  { bin_id:"BIN_014", area:"Velachery", location:"Phoenix Mall Road", fill_percent:38, timestamp: serverTimestamp(), event_type: 'sensor' },
  { bin_id:"BIN_015", area:"Velachery", location:"Vijaya Nagar 1st Street", fill_percent:59, timestamp: serverTimestamp(), event_type: 'sensor' },

  // Historical Data for WKR_003 (from CSV)
  { bin_id:"BIN_004", timestamp: tsOf('2025-03-21 15:00:00'), fill_percent:33, event_type: 'collection', worker_id: 'WKR_003' },
  { bin_id:"BIN_005", timestamp: tsOf('2025-03-21 18:30:00'), fill_percent:15, event_type: 'collection', worker_id: 'WKR_003' },
  { bin_id:"BIN_006", timestamp: tsOf('2025-03-21 18:00:00'), fill_percent:12.4, event_type: 'collection', worker_id: 'WKR_003' },
  { bin_id:"BIN_011", timestamp: tsOf('2025-03-21 21:00:00'), fill_percent:15.8, event_type: 'collection', worker_id: 'WKR_003' },
  
  // Alerts
  { bin_id:"BIN_005", timestamp: tsOf('2025-03-21 18:00:00'), fill_percent:83.2, event_type: 'alert' },
  { bin_id:"BIN_006", timestamp: tsOf('2025-03-21 17:30:00'), fill_percent:85.0, event_type: 'alert' },
  { bin_id:"BIN_011", timestamp: tsOf('2025-03-21 20:00:00'), fill_percent:83.8, event_type: 'alert' }
];

const BIN_ASSIGNMENTS_SEED = [
  { bin_id:"BIN_001", worker_id:"WKR_007", area:"Besant Nagar" },
  { bin_id:"BIN_002", worker_id:"WKR_007", area:"Besant Nagar" },
  { bin_id:"BIN_003", worker_id:"WKR_007", area:"Besant Nagar" },
  { bin_id:"BIN_007", worker_id:"WKR_007", area:"T Nagar" },
  { bin_id:"BIN_008", worker_id:"WKR_007", area:"T Nagar" },
  { bin_id:"BIN_009", worker_id:"WKR_007", area:"T Nagar" },
  { bin_id:"BIN_013", worker_id:"WKR_007", area:"Velachery" },
  { bin_id:"BIN_014", worker_id:"WKR_007", area:"Velachery" },
  { bin_id:"BIN_015", worker_id:"WKR_007", area:"Velachery" },
  { bin_id:"BIN_004", worker_id:"WKR_003", area:"Anna Nagar" },
  { bin_id:"BIN_005", worker_id:"WKR_003", area:"Anna Nagar" },
  { bin_id:"BIN_006", worker_id:"WKR_003", area:"Anna Nagar" },
  { bin_id:"BIN_010", worker_id:"WKR_003", area:"Adyar" },
  { bin_id:"BIN_011", worker_id:"WKR_003", area:"Adyar" },
  { bin_id:"BIN_012", worker_id:"WKR_003", area:"Adyar" }
];

const KABADIWALA_SEED = [
  { date: tsOf('2025-03-21'), kabadiwala_id: 'KAB_002', kabadiwala_name: 'Kumar Scrap', bin_id: 'BIN_005', location: 'Tower Park Entrance', material: 'PET Plastic',  weight_kg: 3.1, rate_per_kg: 12, value_rs: 37, status: 'completed' },
  { date: tsOf('2025-03-21'), kabadiwala_id: 'KAB_001', kabadiwala_name: 'Selvam Traders', bin_id: 'BIN_006', location: 'Shanthi Colony Bus Stop', material: 'Mixed Paper',  weight_kg: 5.4, rate_per_kg: 8,  value_rs: 43, status: 'completed' },
  { date: tsOf('2025-03-19'), kabadiwala_id: 'KAB_002', kabadiwala_name: 'Kumar Scrap', bin_id: 'BIN_011', location: 'Kasturba Nagar Stop', material: 'Aluminum',  weight_kg: 0.9, rate_per_kg: 95, value_rs: 86, status: 'completed' },
];

const COLLECTIONS_LOG_SEED = [
  { timestamp: tsOf('2025-03-21 18:30:00'), bin_id: 'BIN_005', worker_id: 'WKR_003', worker_name: 'Murugan S', fill_before: 83.2, fill_after: 15.0, duration_minutes: 5, status: 'completed' },
  { timestamp: tsOf('2025-03-21 18:00:00'), bin_id: 'BIN_006', worker_id: 'WKR_003', worker_name: 'Murugan S', fill_before: 85.0, fill_after: 12.4, duration_minutes: 4, status: 'completed' },
  { timestamp: tsOf('2025-03-21 21:00:00'), bin_id: 'BIN_011', worker_id: 'WKR_003', worker_name: 'Murugan S', fill_before: 83.8, fill_after: 15.8, duration_minutes: 6, status: 'completed' },
  { timestamp: tsOf('2025-03-21 15:00:00'), bin_id: 'BIN_004', worker_id: 'WKR_003', worker_name: 'Murugan S', fill_before: 41.0, fill_after: 33.0, duration_minutes: 3, status: 'completed' },
  { timestamp: tsOf('2025-03-20 17:30:00'), bin_id: 'BIN_005', worker_id: 'WKR_003', worker_name: 'Murugan S', fill_before: 81.6, fill_after: 13.8, duration_minutes: 5, status: 'completed' },
  { timestamp: tsOf('2025-03-20 18:30:00'), bin_id: 'BIN_006', worker_id: 'WKR_003', worker_name: 'Murugan S', fill_before: 83.8, fill_after: 11.6, duration_minutes: 4, status: 'completed' },
  { timestamp: tsOf('2025-03-21 15:30:00'), bin_id: 'BIN_001', worker_id: 'WKR_007', worker_name: 'Rajan Kumar', fill_before: 82, fill_after: 13, duration_minutes: 4,  status: 'completed' },
];

// ─────────────────────────────────────────────
// SEED FUNCTIONS
// ─────────────────────────────────────────────

async function seedCollection(colName, items, uniqueField) {
  let added = 0;
  for (const item of items) {
    // Check if already exists
    const q = query(collection(db, colName), where(uniqueField, '==', item[uniqueField]));
    const snap = await getDocs(q);
    if (snap.empty) {
      await addDoc(collection(db, colName), { ...item, seeded_at: serverTimestamp() });
      added++;
    }
  }
  return added;
}

export async function seedAllData(onProgress) {
  const report = { users: 0, binEvents: 0, kabadiwalas: 0, collections: 0, binAssignments: 0 };

  onProgress?.('Seeding users...');
  report.users = await seedCollection('users', USERS_SEED, 'employee_code');

  onProgress?.('Seeding bin events...');
  // For bin_events, we use a composite check — just skip if already has data
  const existingEvents = await getDocs(collection(db, 'bin_events'));
  if (existingEvents.size === 0) {
    for (const ev of BIN_EVENTS_SEED) {
      await addDoc(collection(db, 'bin_events'), ev);
      report.binEvents++;
    }
  } else {
    report.binEvents = 0; // Already seeded
  }

  onProgress?.('Seeding kabadiwala pickups...');
  const existingKab = await getDocs(collection(db, 'kabadiwala_pickups'));
  if (existingKab.size === 0) {
    for (const kab of KABADIWALA_SEED) {
      await addDoc(collection(db, 'kabadiwala_pickups'), kab);
      report.kabadiwalas++;
    }
  }

  onProgress?.('Seeding bin assignments...');
  const existingAssign = await getDocs(collection(db, 'bin_assignments'));
  if (existingAssign.size === 0) {
    for (const assign of BIN_ASSIGNMENTS_SEED) {
      await addDoc(collection(db, 'bin_assignments'), assign);
      report.binAssignments = (report.binAssignments || 0) + 1;
    }
  }

  onProgress?.('Seeding collections log...');
  const existingCols = await getDocs(collection(db, 'collections_log'));
  if (existingCols.size === 0) {
    for (const col of COLLECTIONS_LOG_SEED) {
      await addDoc(collection(db, 'collections_log'), col);
      report.collections++;
    }
  }

  return report;
}

export async function isSeeded() {
  try {
    const snap = await getDocs(collection(db, 'users'));
    return snap.size > 0;
  } catch {
    return false;
  }
}

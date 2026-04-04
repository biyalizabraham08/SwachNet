import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get } from 'firebase/database';
import { getAuth, signInAnonymously } from 'firebase/auth';

const SENSOR_CONFIG = {
  apiKey: "AIzaSyB8c97Eq_iblSTLA46H0JNqCl6Jg5gm_kw",
  authDomain: "swatchhnet-data.firebaseapp.com",
  databaseURL: "https://swatchhnet-data-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "swatchhnet-data",
  appId: "1:159215021358:web:d094535f7eebb5d5abdebf",
};

const app = initializeApp(SENSOR_CONFIG, "testapp");
const db = getDatabase(app);
const auth = getAuth(app);

async function testFirebase() {
  try {
    console.log("Trying to sign in anonymously...");
    await signInAnonymously(auth);
    console.log("Signed in. Reading data...");
    const snap = await get(ref(db, 'bins/REC001'));
    console.log("Data:", snap.val());
    process.exit(0);
  } catch (err) {
    console.error("Error!!!", err.message);
    process.exit(1);
  }
}
testFirebase();

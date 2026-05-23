import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyA5b_kxxaxRiS6R4oavMXs1goV7CUu00Ng",
  authDomain: "ntc-12345.firebaseapp.com",
  projectId: "ntc-12345",
  storageBucket: "ntc-12345.firebasestorage.app",
  messagingSenderId: "579149493991",
  appId: "1:579149493991:web:d014e2f532c68c8c371442",
  measurementId: "G-6C16SH2SCN"
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;

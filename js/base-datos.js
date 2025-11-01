// Import the functions you need from the SDKs you need (use CDN module URLs)
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-analytics.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDBHYLeNnlLCYYFoDitgtoKEzQv30IWhq8",
  authDomain: "fir-4e6ca.firebaseapp.com",
  projectId: "fir-4e6ca",
  storageBucket: "fir-4e6ca.appspot.com",
  messagingSenderId: "506891119397",
  appId: "1:506891119397:web:e19e27b2936d123e5688cc",
  measurementId: "G-4MWL5RXYG2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

// Export for other modules
export { app, analytics, db };
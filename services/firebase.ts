import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/database";
import "firebase/compat/storage";
import "firebase/compat/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyAdbhFjHewlnsZOSqmfTc6q_Ha924q_o8o",
  authDomain: "nexus-trading-intitute.firebaseapp.com",
  projectId: "nexus-trading-intitute",
  storageBucket: "nexus-trading-intitute.firebasestorage.app",
  messagingSenderId: "1043820498986",
  appId: "1:1043820498986:web:9cf92c42a82ad70fe0b353",
  measurementId: "G-S1EXV64SSG",
  databaseURL: "https://nexus-trading-intitute-default-rtdb.firebaseio.com"
};

// Initialize Firebase
const app = !firebase.apps.length ? firebase.initializeApp(firebaseConfig) : firebase.app();

// Initialize Services
export const analytics = firebase.analytics();
export const auth = firebase.auth();
export const rtdb = firebase.database();
export const storage = firebase.storage();

export default app;
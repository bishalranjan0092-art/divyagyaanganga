import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyD3OuAiBcvnN81iAoWtw0BRAoVm9h259-A",
  authDomain: "divyagyaanganga.firebaseapp.com",
  projectId: "divyagyaanganga",
  storageBucket: "divyagyaanganga.firebasestorage.app",
  messagingSenderId: "928683982847",
  appId: "1:928683982847:web:9e591c2372aa001281b1ca",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

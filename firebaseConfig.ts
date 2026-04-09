import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyCWwjjcMslm7nbf45gDq_Uaaw8nzfclNDE",
  authDomain: "trader-khata.firebaseapp.com",
  projectId: "trader-khata",
  storageBucket: "trader-khata.firebasestorage.app",
  messagingSenderId: "326720266604",
  appId: "1:326720266604:web:4230225df5712f52fad349",
  measurementId: "G-41BX0RLZYQ"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  ignoreUndefinedProperties: true
});
export const functions = getFunctions(app, "us-central1");

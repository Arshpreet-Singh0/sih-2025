// firebase.ts
import { initializeApp } from 'firebase/app';
import { getMessaging } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "AIzaSyDnbEEpcMsDDdAHASiWQysI9ekD1PTThRI",
  authDomain: "travela-app-d60c3.firebaseapp.com",
  projectId: "travela-app-d60c3",
  storageBucket: "travela-app-d60c3.appspot.com",
  messagingSenderId: "729580002780",
  appId: "1:729580002780:android:b6f6088131ea4c9e90c319",
};

const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);

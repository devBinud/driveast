import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey:            "AIzaSyANuoNujHJVaBluqGUxi84uiHGBPuPzO8k",
  authDomain:        "driveast-9a9ab.firebaseapp.com",
  databaseURL:       "https://driveast-9a9ab-default-rtdb.firebaseio.com",
  projectId:         "driveast-9a9ab",
  storageBucket:     "driveast-9a9ab.firebasestorage.app",
  messagingSenderId: "419273578301",
  appId:             "1:419273578301:web:d3346aa2a9cffa11d79754",
};

const app = initializeApp(firebaseConfig);

export default app;

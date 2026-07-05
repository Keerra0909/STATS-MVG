  const firebaseConfig = {
      apiKey: "AIzaSyBzf_znz3q1cVKhHz7vyALo34lu37tbr48",
      authDomain: "powerline-mvg.firebaseapp.com",
      projectId: "powerline-mvg",
      storageBucket: "powerline-mvg.firebasestorage.app",
      messagingSenderId: "198261500020",
      appId: "1:198261500020:web:3d4086db3c54bf7fbc0921",
      databaseURL: "https://powerline-mvg-default-rtdb.firebaseio.com"
  };
  if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
  }
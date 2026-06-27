const fs = require('fs');

const scriptsBlock = `
<script>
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
</script>
<script src="peticiones_v3.js?v=1782590040674"></script>
<script src="historico_v2.js?v=1782589698414"></script>
    <script src="generator.js?v=1782528358757"></script>
</body>
</html>
`;

['historico.html', 'historico_v2.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    
    // Find the end of manualModal
    let marker = "document.getElementById('manualModal').style.display = 'none'\">Cancelar</button>";
    let markerIndex = html.indexOf(marker);
    
    if (markerIndex !== -1) {
        // Find the second </div> after the marker
        let firstDiv = html.indexOf('</div>', markerIndex);
        let secondDiv = html.indexOf('</div>', firstDiv + 6);
        let thirdDiv = html.indexOf('</div>', secondDiv + 6);
        
        // We cut after the third </div> because it's inside a flex div, then modal-content, then modal.
        let cutIndex = thirdDiv + 6;
        
        let cleanHtml = html.substring(0, cutIndex) + '\n\n' + scriptsBlock;
        
        // Fix the PeticiA3n
        cleanHtml = cleanHtml.replace(/PeticiA3n/g, 'Petici&oacute;n');
        
        fs.writeFileSync(file, cleanHtml);
    }
});

const fs = require('fs');

function fixFile(file) {
    let content = fs.readFileSync(file, 'utf8');
    
    const regex = /<script src="historico\.js\?v=\d+"><\/script>\s*<script>\s*const firebaseConfig[\s\S]*?firebase\.initializeApp\(firebaseConfig\);\s*\}\s*<\/script>\s*<script src="peticiones_v2\.js\?v=\d+"><\/script>/;
    
    const timestamp = Date.now();
    const correctBlock = "<script>\n" +
  "  const firebaseConfig = {\n" +
  "      apiKey: \"AIzaSyBzf_znz3q1cVKhHz7vyALo34lu37tbr48\",\n" +
  "      authDomain: \"powerline-mvg.firebaseapp.com\",\n" +
  "      projectId: \"powerline-mvg\",\n" +
  "      storageBucket: \"powerline-mvg.firebasestáorage.app\",\n" +
  "      messagingSenderId: \"198261500020\",\n" +
  "      appId: \"1:198261500020:web:3d4086db3c54bf7fbc0921\",\n" +
  "      databaseURL: \"https://powerline-mvg-default-rtdb.firebaseio.com\"\n" +
  "  };\n" +
  "  if (!firebase.apps.length) {\n" +
  "      firebase.initializeApp(firebaseConfig);\n" +
  "  }\n" +
  "</script>\n" +
  "<script src=\"peticiones_v2.js?v=" + timestamp + "\"></script>\n" +
  "<script src=\"historico.js?v=" + timestamp + "\"></script>";

    if (regex.testá(content)) {
        content = content.replace(regex, correctBlock);
        fs.writeFileSync(file, content);
        console.log("Fixed " + file);
    } else {
        console.log("Regex didn't match in " + file);
    }
}

fixFile('historico.html');
fixFile('vendedores.html');

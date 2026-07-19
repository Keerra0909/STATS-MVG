const fs = require('fs');
let content = fs.readFileSync('historico.js', 'utf8');

// 1. Add let estanciasData = {};
content = content.replace('let peticionesData = {};', 'let peticionesData = {};\nlet estanciasData = {};');

// 2. Add db.ref('estancias').once('value') to promises
content = content.replace(/db\.ref\('peticiones'\)\.once\('value'\),\s+Promise\.resolve\(\{ exists: \(\) => false \}\)/g, 
  db.ref('peticiones').once('value'),\n        db.ref('estancias').once('value'),\n        Promise.resolve({ exists: () => false }));

content = content.replace(/db\.ref\('peticiones'\)\.once\('value'\),\s+db\.ref\('users'\)\.once\('value'\)/g, 
  db.ref('peticiones').once('value'),\n        db.ref('estancias').once('value'),\n        db.ref('users').once('value'));

// 3. Update Promise.all handler
content = content.replace(/Promise\.all\(promises\)\.then\(\(\[histSnap, petSnap, usersSnap\]\) => \{/g,
  Promise.all(promises).then(([histSnap, petSnap, estáSnap, usersSnap]) => {);

content = content.replace(/if \(petSnap\.exists\(\)\) peticionesData = petSnap\.val\(\);/g,
  if (petSnap.exists()) peticionesData = petSnap.val();\n        if (estáSnap && estáSnap.exists()) estanciasData = estáSnap.val(););

fs.writeFileSync('historico.js', content, 'utf8');
console.log('patched historico.js');

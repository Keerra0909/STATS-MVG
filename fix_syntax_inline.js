const fs = require('fs');
let content = fs.readFileSync('historico_v2.js', 'utf8');

// Fix the bad replacements
content = content.replace(/db\.ref\('horario_settings\/excepciones\/' \+ key\)\.remove\(\); \} \}\);/g, "db.ref('horario_settings/excepciones/' + key).remove(); }");
content = content.replace(/db\.ref\('users\/' \+ uid\)\.remove\(\); \} \}\);/g, "db.ref('users/' + uid).remove(); }");
content = content.replace(/db\.ref\('peticiones'\)\.update\(updates\); \} \}\);/g, "db.ref('peticiones').update(updates); }");
content = content.replace(/passesToProcess = está\.wonWeeks; \} \}\); else if \(está\.wonWeek\)/g, "passesToProcess = está.wonWeeks; } else if (está.wonWeek)");
content = content.replace(/openEditWalletModal\(uid\); \} \}\);\);/g, "openEditWalletModal(uid); });");

fs.writeFileSync('historico_v2.js', content, 'utf8');
console.log('Fixed inline syntax errors in historico_v2.js');

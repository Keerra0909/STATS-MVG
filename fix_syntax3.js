const fs = require('fs');
let content = fs.readFileSync('historico_v2.js', 'utf8');

// Fix deleteExcepcion
content = content.replace(
    /db\.ref\('horario_settings\/excepciones\/' \+ key\)\.remove\(\); \}/g,
    "db.ref('horario_settings/excepciones/' + key).remove(); } });"
);

// Fix deleteUser
content = content.replace(
    /db\.ref\('users\/' \+ uid\)\.remove\(\); \}/g,
    "db.ref('users/' + uid).remove(); } });"
);

// Fix deleteEstancia dangling });
// The block currently is:
// db.ref('peticiones').update(updates); }
//             });
content = content.replace(
    /db\.ref\('peticiones'\)\.update\(updates\); \}\r?\n\s*\}\);\r?\n/g,
    "db.ref('peticiones').update(updates); } });\n"
);

// Fix processPasses
// passesToProcess = está.wonWeeks; } else if (está.wonWeek)
// Wait, processPasses inside updateEstanciaStatus
// if (está.wonWeeks && Array.isArray(está.wonWeeks)) { passesToProcess = está.wonWeeks; } else if
// The previous replace might have missed it or done it wrong. Let's make sure it's correct:
content = content.replace(
    /passesToProcess = está\.wonWeeks; \} else if \(está\.wonWeek\)/g,
    "passesToProcess = está.wonWeeks; } else if (está.wonWeek)" // It was already correct?
);

// Fix openEditWalletModal
content = content.replace(
    /openEditWalletModal\(uid\); \}\);\);/g,
    "openEditWalletModal(uid); });" // It was already correct?
);

fs.writeFileSync('historico_v2.js', content, 'utf8');
console.log('Fixed more syntax errors');

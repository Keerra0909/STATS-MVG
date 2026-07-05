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
// passesToProcess = est.wonWeeks; } else if (est.wonWeek)
// Wait, processPasses inside updateEstanciaStatus
// if (est.wonWeeks && Array.isArray(est.wonWeeks)) { passesToProcess = est.wonWeeks; } else if
// The previous replace might have missed it or done it wrong. Let's make sure it's correct:
content = content.replace(
    /passesToProcess = est\.wonWeeks; \} else if \(est\.wonWeek\)/g,
    "passesToProcess = est.wonWeeks; } else if (est.wonWeek)" // It was already correct?
);

// Fix openEditWalletModal
content = content.replace(
    /openEditWalletModal\(uid\); \}\);\);/g,
    "openEditWalletModal(uid); });" // It was already correct?
);

fs.writeFileSync('historico_v2.js', content, 'utf8');
console.log('Fixed more syntax errors');

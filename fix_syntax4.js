const fs = require('fs');
let content = fs.readFileSync('historico_v2.js', 'utf8');

// Fix deleteDayPass
content = content.replace(
    /openEditWalletModal\(uid\); \}\);\r?\n\s*\}\r?\n\};/g,
    "openEditWalletModal(uid); });\n    } });\n};"
);

fs.writeFileSync('historico_v2.js', content, 'utf8');
console.log('Fixed missing } }); at lines 3845/3853');

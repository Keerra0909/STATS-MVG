const fs = require('fs');
let content = fs.readFileSync('historico_v2.js', 'utf8');

content = content.replace(/\} \}\);\)\.catch\(err => \{/g, '}).catch(err => {');
content = content.replace(/\} \}\);\)\.catch\(function\(err\) \{/g, '}).catch(function(err) {');

// The end of the functions needs } }); instead of }
// We can just find the functions and add });
content = content.replace(
    /if\(loadingOverlay\) loadingOverlay\.style\.display = 'none';\r?\n\s*\}\);\r?\n\s*\}\r?\n\s*\};/g,
    "if(loadingOverlay) loadingOverlay.style.display = 'none';\n        });\n    } });\n};"
);

fs.writeFileSync('historico_v2.js', content, 'utf8');
console.log('Fixed syntax errors in historico_v2.js');

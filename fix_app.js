const fs = require('fs');
let appJs = fs.readFileSync('app.js', 'utf8');

// Fix the extra }
appJs = appJs.replace(/}\r?\n}\r?\n\r?\n\uFEFF?if \(btnNewDay\) {/g, '}\n\nif (btnNewDay) {');
appJs = appJs.replace(/}\r?\n}\r?\n\r?\n\?if \(btnNewDay\) {/g, '}\n\nif (btnNewDay) {');
appJs = appJs.replace(/}\r?\n}\r?\n\r?\nif \(btnNewDay\) {/g, '}\n\nif (btnNewDay) {');

// General BOM cleanup just in case
appJs = appJs.replace(/[\uFEFF\u200B]/g, '');

fs.writeFileSync('app.js', appJs, 'utf8');

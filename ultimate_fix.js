const fs = require('fs');
let text = fs.readFileSync('app.js', 'utf8');

text = text.replace(/dY""/g, '🔓');
text = text.replace(/dY"'/g, '🔒');
text = text.replace(/\?3/g, '🔓');
text = text.replace(/o\?,\?/g, '🔒');
text = text.replace(/A/g, '¿');
text = text.replace(/SA-/g, 'SÍ');
text = text.replace(/dY" FATAL SYNC ERROR/g, '🚨 FATAL SYNC ERROR');
text = text.replace(/envAale/g, 'envíale');
text = text.replace(/CAlculo/g, 'Cálculo');
text = text.replace(/EdiciA3n/g, 'Edición');
text = text.replace(/MAA`ANA/g, 'MAÑANA');
text = text.replace(/estA al dA-a/g, 'está al día');
text = text.replace(/habitaciA3n/g, 'habitación');
text = text.replace(/ExportaciA3n/g, 'Exportación');
text = text.replace(/ConexiA3n/g, 'Conexión');

// Now explicitly ensure btn-lock code in initTables is correct:
text = text.replace(/<button class="btn-lock" data-index="\$\{i\}">\$\{mainData\[i\]\.locked \? '🔒' : '🔓'\}<\/button>/g, '<button class="btn-lock" data-index="${i}">${mainData[i].locked ? \'🔒\' : \'💾\'}</button>');

fs.writeFileSync('app.js', text, 'utf8');
console.log("Ultimate fix completed");

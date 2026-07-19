const fs = require('fs');
let text = fs.readFileSync('app.js', 'utf8');

// Fix specific known corruptions from PowerShell encoding
text = text.replace(/ATE APUNTO\?/g, '¿TE APUNTO?');
text = text.replace(/ADeseas volver/g, '¿Deseas volver');
text = text.replace(/SÁ/g, 'SÍ');
text = text.replace(/A\xef\xbf\xbdAtención!/g, '¡Atención!');
text = text.replace(/A\xef\xbf\xbd,\?\?A\xef\xbf\xbd FATAL SYNC ERROR/g, '🚨 FATAL SYNC ERROR');
text = text.replace(/SALIDA DE MAA\xef\xbf\xbd\?\~ANA/g, 'SALIDA DE MAÑANA');
text = text.replace(/SALIDA DE MAA`ANA/g, 'SALIDA DE MAÑANA');
text = text.replace(/s"/g, '⚓');
text = text.replace(/o\?\,\?/g, '🔒');
text = text.replace(/\?3/g, '🔓');
text = text.replace(/AAñadir cuarto/g, 'Añadir cuarto');
text = text.replace(/z  OTRO VENDEDOR/g, '➕ OTRO VENDEDOR');
text = text.replace(/o. Aprobar/g, '✅ Aprobar');
text = text.replace(/\?3/g, '🔓');

// More aggressive replacements for the icons that might have varying corrupted bytes
text = text.replace(/<button class="btn-arpon" data-index="\$\{i\}" title="Arponear Mesa">[^<]+<\/button>/g, '<button class="btn-arpon" data-index="${i}" title="Arponear Mesa">⚓</button>');
text = text.replace(/<button class="btn-lock" data-index="\$\{i\}">\$\{mainData\[i\]\.locked \? '[^']+' : '[^']+'\}<\/button>/g, '<button class="btn-lock" data-index="${i}">${mainData[i].locked ? \'🔒\' : \'🔓\'}</button>');

// Fix the btnLock textContent assignment in JS
text = text.replace(/btnLock\.textContent = row\.editRequested \? '[^']+' : '[^']+';/g, "btnLock.textContent = row.editRequested ? '🔓' : '🔒';");

fs.writeFileSync('app.js', text, 'utf8');
console.log("Fixed encoding strings");

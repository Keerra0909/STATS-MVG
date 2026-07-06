const fs = require('fs');
let text = fs.readFileSync('app.js', 'utf8');

text = text.replace(/dY""/g, '🔓');
text = text.replace(/dY"'/g, '🔒');
text = text.replace(/\?3/g, '🔓');
text = text.replace(/\?3/g, '🔓');
text = text.replace(/o\?,\?/g, '🔒');
text = text.replace(/o\?,\?/g, '🔒');
text = text.replace(/ATE APUNTO\?/g, '¿TE APUNTO?');
text = text.replace(/ADeseas volver/g, '¿Deseas volver');
text = text.replace(/SA-/g, 'SÍ');
text = text.replace(/dY" FATAL SYNC ERROR/g, '🚨 FATAL SYNC ERROR');
text = text.replace(/envAale/g, 'envíale');
text = text.replace(/CAlculo/g, 'C�lculo');
text = text.replace(/Edici�n/g, 'Edici�n');
text = text.replace(/MAA`ANA/g, 'MAÑANA');
text = text.replace(/est� al d�a/g, 'est� al día');
text = text.replace(/habitaci�n/g, 'habitaci�n');
text = text.replace(/Exportaci�n/g, 'Exportaci�n');
text = text.replace(/Conexi�n/g, 'Conexi�n');
text = text.replace(/�Atenci�n!/g, '¡Atenci�n!');
text = text.replace(/AFUE EXP. C.\?/g, '¿FUE EXP. C.?');
text = text.replace(/ASe guardaron/g, '¡Se guardaron');

// Now explicitly ensure btn-lock code in initTables is correct:
text = text.replace(/<button class="btn-lock" data-index="\$\{i\}">\$\{mainData\[i\]\.locked \? 'dY"'' : 'dY""'\}<\/button>/g, '<button class="btn-lock" data-index="${i}">${mainData[i].locked ? \'🔒\' : \'💾\'}</button>');
text = text.replace(/<button class="btn-lock" data-index="\$\{i\}">\$\{mainData\[i\]\.locked \? '🔒' : '🔓'\}<\/button>/g, '<button class="btn-lock" data-index="${i}">${mainData[i].locked ? \'🔒\' : \'💾\'}</button>');
text = text.replace(/btnLock\.textContent = row\.editRequested \? 'dY""' : 'dY"''/g, "btnLock.textContent = row.editRequested ? '🔓' : '🔒'");
text = text.replace(/btnLock\.textContent = 'dY"''/g, "btnLock.textContent = '🔒'");
text = text.replace(/btnLock\.textContent = _canSeeEditRequest \? '\?3' : 'o\?,\?'/g, "btnLock.textContent = _canSeeEditRequest ? '🔓' : '🔒'");

fs.writeFileSync('app.js', text, 'utf8');
console.log("Ultimate fix completed");

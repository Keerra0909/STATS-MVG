const fs = require('fs');
let content = fs.readFileSync('app.ts', 'utf8');
const repl = fs.readFileSync('replacementApp.txt', 'utf8');

const s1 = "if (btnNewDay) {";
const e1 = "// GUARDAR PROGRESO";
const idxS1 = content.indexOf(s1);
const idxE1 = content.indexOf(e1, idxS1);

if (idxS1 !== -1 && idxE1 !== -1) {
    content = content.substring(0, idxS1) + repl + "\n\n" + content.substring(idxE1);
}

const s2 = "// Hide inputConfirmDone if clicking outside of it and btnNewDay";
const e2 = "// INITIALIZE APP LOGIC";
const idxS2 = content.indexOf(s2);
const idxE2 = content.indexOf(e2, idxS2);

if (idxS2 !== -1 && idxE2 !== -1) {
    content = content.substring(0, idxS2) + "\n\n" + content.substring(idxE2);
}

fs.writeFileSync('app.ts', content, 'utf8');
console.log('App.ts modified safely');

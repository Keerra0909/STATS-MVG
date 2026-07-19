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
text = text.replace(/AAñadir cuarto/g, 'Añadir cuarto');
text = text.replace(/z  OTRO VENDEDOR/g, '➕ OTRO VENDEDOR');
text = text.replace(/o. Aprobar/g, '✅ Aprobar');
text = text.replace(/AFUE EXP/g, '¿FUE EXP');
text = text.replace(/SA-/g, 'SÍ');
text = text.replace(/día/g, 'día');

// Safer icon replacements
text = text.replace(/<button class="btn-arpon" data-index="\$\{i\}" title="Arponear Mesa">[^<]+<\/button>/g, '<button class="btn-arpon" data-index="${i}" title="Arponear Mesa">⚓</button>');
text = text.replace(/<button class="btn-lock" data-index="\$\{i\}">\$\{mainData\[i\]\.locked \? '[^']+' : '[^']+'\}<\/button>/g, '<button class="btn-lock" data-index="${i}">${mainData[i].locked ? \'🔒\' : \'🔓\'}</button>');
text = text.replace(/btnLock\.textContent = row\.editRequested \? '[^']+' : '[^']+';/g, "btnLock.textContent = row.editRequested ? '🔓' : '🔒';");
text = text.replace(/btnLock\.textContent = mainData\[idx\]\.editRequested \? '[^']+' : '[^']+';/g, "btnLock.textContent = mainData[idx].editRequested ? '🔓' : '🔒';");
text = text.replace(/btnLock\.textContent = '[^']+';\s+btnLock\.title = 'Editar';/g, "btnLock.textContent = '🔒';\n                        btnLock.title = 'Editar';");

// Guarding the modals
const replacements = [
    "btnOpenLinkModal", "btnCancelLink", "btnSaveLink",
    "btnOpenReportModal", "btnCancelReport", "btnSaveReport",
    "btnOpenDiamanteModal", "btnCancelDiamante", "btnSaveDiamante"
];
for (let id of replacements) {
    const regex = new RegExp(`^document\\.getElementById\\('${id}'\\)\\.addEventListener`, "m");
    text = text.replace(regex, `var _${id} = document.getElementById('${id}');\nif (_${id}) _${id}.addEventListener`);
}

// Auto-lock feature
const findStr = `                if (mainData[i].name === '' && !mainData[i].locked) {
                    mainData[i].name = repName;
                    found = true;
                    saveRowToFirebase(i);
                    break;
                }`;
const replStr = `                if (mainData[i].name === '' && !mainData[i].locked) {
                    mainData[i].name = repName;
                    mainData[i].locked = true;
                    mainData[i].autoLocked = true;
                    found = true;
                    saveRowToFirebase(i);
                    break;
                }`;
text = text.replace(findStr, replStr);

const findStr2 = `                let newRow = createEmptyRow();
                newRow.name = repName;
                mainData.push(newRow);
                saveRowToFirebase(MAIN_ROWS - 1);`;
const replStr2 = `                let newRow = createEmptyRow();
                newRow.name = repName;
                newRow.locked = true;
                newRow.autoLocked = true;
                mainData.push(newRow);
                saveRowToFirebase(MAIN_ROWS - 1);`;
text = text.replace(findStr2, replStr2);


fs.writeFileSync('app.js', text, 'utf8');
console.log("Fixed encoding strings and applied features safely");

const fs = require('fs');

// 1. Fix text encoding in index.html
let indexHtml = fs.readFileSync('index.html', 'utf8');
indexHtml = indexHtml.replace(/HabitaciA3n/g, 'Habitación');
indexHtml = indexHtml.replace(/HabitaciÃ³n/g, 'Habitación');
indexHtml = indexHtml.replace(/EARLIES DE MAA`ANA/g, 'EARLIES DE MAÑANA');
indexHtml = indexHtml.replace(/EARLIES DE MAÃ‘ANA/g, 'EARLIES DE MAÑANA');
indexHtml = indexHtml.replace(/EARLIES DE MAANA/g, 'EARLIES DE MAÑANA');

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('index.html encoding fixed.');

// 2. Add dynamic dropdown filtering in app.js
let appJs = fs.readFileSync('app.js', 'utf8');

const regexReport = /var _btnOpenReportModal = document\.getElementById\('btnOpenReportModal'\);[\s\S]*?var _btnOpenNoContablesModal = document\.getElementById\('btnOpenNoContablesModal'\);[\s\S]*?inputReportRoom\.focus\(\);\s*\}\);/g;

const newReportLogic = `const reportOptionsHTML = \`
    <option value="" disabled selected>Selecciona un motivo...</option>
    <option value="COLGADOS">COLGADOS</option>
    <option value="EARLIES DE MAÑANA">EARLIES DE MAÑANA</option>
    <option value="CHECKED OUT">CHECKED OUT</option>
    <option value="LATE CHECKOUT">LATE CHECKOUT</option>
\`;

const noContablesOptionsHTML = \`
    <option value="" disabled selected>Selecciona un motivo...</option>
    <option value="BENEFICIARIO">BENEFICIARIO</option>
    <option value="DOBLES">DOBLES</option>
    <option value="EXT/TRANSFER">EXT/TRANSFER</option>
    <option value="NEW MEMBER">NEW MEMBER</option>
    <option value="REPETIDA">REPETIDA</option>
    <option value="SOCIO">SOCIO</option>
\`;

var _btnOpenReportModal = document.getElementById('btnOpenReportModal');
if (_btnOpenReportModal) _btnOpenReportModal.addEventListener('click', () => {
    inputReportRoom.value = '';
    if (inputReportId) inputReportId.value = '';
    selectReportReason.innerHTML = reportOptionsHTML;
    selectReportReason.value = '';
    reportModal.classList.remove('hidden');
    inputReportRoom.focus();
});

var _btnOpenNoContablesModal = document.getElementById('btnOpenNoContablesModal');
if (_btnOpenNoContablesModal) _btnOpenNoContablesModal.addEventListener('click', () => {
    inputReportRoom.value = '';
    if (inputReportId) inputReportId.value = '';
    selectReportReason.innerHTML = noContablesOptionsHTML;
    selectReportReason.value = '';
    reportModal.classList.remove('hidden');
    inputReportRoom.focus();
});`;

if (appJs.match(regexReport)) {
    appJs = appJs.replace(regexReport, newReportLogic);
    fs.writeFileSync('app.js', appJs, 'utf8');
    console.log('app.js modal logic patched.');
} else {
    console.log('Error: Could not match regex in app.js.');
}

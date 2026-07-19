const fs = require('fs');
let appJs = fs.readFileSync('app.js', 'utf8');

const regexReport = /var _btnOpenReportModal = document\.getElementById\('btnOpenReportModal'\);[\s\S]*?inputReportRoom\.focus\(\);\s*\}\);/g;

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
    
    // Force rebuild of custom dropdown wrapper
    if (selectReportReason.nextElementSibling && selectReportReason.nextElementSibling.classList.contains('custom-select-wrapper')) {
        selectReportReason.nextElementSibling.remove();
    }
    
    selectReportReason.innerHTML = reportOptionsHTML;
    selectReportReason.value = '';
    reportModal.classList.remove('hidden');
    inputReportRoom.focus();
});

var _btnOpenNoContablesModal = document.getElementById('btnOpenNoContablesModal');
if (_btnOpenNoContablesModal) _btnOpenNoContablesModal.addEventListener('click', () => {
    inputReportRoom.value = '';
    if (inputReportId) inputReportId.value = '';
    
    // Force rebuild of custom dropdown wrapper
    if (selectReportReason.nextElementSibling && selectReportReason.nextElementSibling.classList.contains('custom-select-wrapper')) {
        selectReportReason.nextElementSibling.remove();
    }
    
    selectReportReason.innerHTML = noContablesOptionsHTML;
    selectReportReason.value = '';
    reportModal.classList.remove('hidden');
    inputReportRoom.focus();
});`;

if (appJs.match(regexReport)) {
    appJs = appJs.replace(regexReport, newReportLogic);
    fs.writeFileSync('app.js', appJs, 'utf8');
    console.log('app.js modal logic patched to destároy old custom-select-wrapper.');
} else {
    console.log('Error: Could not match regex in app.js.');
}

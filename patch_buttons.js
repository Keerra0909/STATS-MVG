const fs = require('fs');

let indexHtml = fs.readFileSync('index.html', 'utf8');

// 1. Remove Reportar and Diamante from top
const oldTopButtons = `<button id="btnOpenReportModal" class="btn-action btn-outline-yellow" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">&#x1F6A9; Reportar</button>
                  <button id="btnOpenDiamanteModal" class="btn-action btn-outline-purple" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">&#x1F48E; Diamante</button>`;
indexHtml = indexHtml.replace(oldTopButtons, '');

const oldTopButtons2 = `<button id="btnOpenReportModal" class="btn-action btn-outline-yellow" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">&#x1F6A9; Reportar</button>\r\n                  <button id="btnOpenDiamanteModal" class="btn-action btn-outline-purple" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">&#x1F48E; Diamante</button>`;
indexHtml = indexHtml.replace(oldTopButtons2, '');

const oldTopButtons3 = `<button id="btnOpenReportModal" class="btn-action btn-outline-yellow" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">\uD83D\uDEA9 Reportar</button>
                  <button id="btnOpenDiamanteModal" class="btn-action btn-outline-purple" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">\uD83D\uDC8E Diamante</button>`;
indexHtml = indexHtml.replace(oldTopButtons3, '');

const oldTopButtons4 = `<button id="btnOpenReportModal" class="btn-action btn-outline-yellow" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">\uD83D\uDEA9 Reportar</button>\r\n                  <button id="btnOpenDiamanteModal" class="btn-action btn-outline-purple" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">\uD83D\uDC8E Diamante</button>`;
indexHtml = indexHtml.replace(oldTopButtons4, '');

// Also try flexible regex
indexHtml = indexHtml.replace(/<button id="btnOpenReportModal"[\s\S]*?<\/button>\s*<button id="btnOpenDiamanteModal"[\s\S]*?<\/button>/g, '');

// 2. Add buttons inside the headers
// NO CONTABLES
const noContablesHeader = `<span style="color: #ef4444; font-size: 1.2rem;">&#9888;&#65039;</span> NO CONTABLES`;
const noContablesHeaderWithBtn = `<span style="color: #ef4444; font-size: 1.2rem;">&#9888;&#65039;</span> NO CONTABLES
                  <button id="btnOpenNoContablesModal" class="btn-action btn-outline-red" style="margin-left: auto; margin-right: 2.5rem; border-radius: 6px; padding: 0.3rem 0.8rem; font-size: 0.85rem; font-weight: 600; border: 1px solid #ef4444; color: #ef4444; background: transparent;">&#10133; Agregar</button>`;
indexHtml = indexHtml.replace(noContablesHeader, noContablesHeaderWithBtn);

// REPORTADAS
const reportadasHeader = `<span style="color: #fbbf24; font-size: 1.2rem;">&#128681;</span> REPORTADAS`;
const reportadasHeaderWithBtn = `<span style="color: #fbbf24; font-size: 1.2rem;">&#128681;</span> REPORTADAS
                  <button id="btnOpenReportModal" class="btn-action btn-outline-yellow" style="margin-left: auto; margin-right: 2.5rem; border-radius: 6px; padding: 0.3rem 0.8rem; font-size: 0.85rem; font-weight: 600; border: 1px solid #fbbf24; color: #fbbf24; background: transparent;">&#10133; Agregar</button>`;
indexHtml = indexHtml.replace(reportadasHeader, reportadasHeaderWithBtn);

// DIAMANTES
const diamantesHeader = `<span style="color: #22d3ee; font-size: 1.2rem;">&#128142;</span> DIAMANTES`;
const diamantesHeaderWithBtn = `<span style="color: #22d3ee; font-size: 1.2rem;">&#128142;</span> DIAMANTES
                  <button id="btnOpenDiamanteModal" class="btn-action btn-outline-cyan" style="margin-left: auto; margin-right: 2.5rem; border-radius: 6px; padding: 0.3rem 0.8rem; font-size: 0.85rem; font-weight: 600; border: 1px solid #22d3ee; color: #22d3ee; background: transparent;">&#10133; Agregar</button>`;
indexHtml = indexHtml.replace(diamantesHeader, diamantesHeaderWithBtn);

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('index.html patched.');

// 3. Update app.js
let appJs = fs.readFileSync('app.js', 'utf8');
const oldReportListener = `var _btnOpenReportModal = document.getElementById('btnOpenReportModal');
if (_btnOpenReportModal) _btnOpenReportModal.addEventListener('click', () => {
    inputReportRoom.value = '';
    if (inputReportId) inputReportId.value = '';
    selectReportReason.value = '';
    reportModal.classList.remove('hidden');
    inputReportRoom.focus();
});`;

const newReportListener = `var _btnOpenReportModal = document.getElementById('btnOpenReportModal');
if (_btnOpenReportModal) _btnOpenReportModal.addEventListener('click', () => {
    inputReportRoom.value = '';
    if (inputReportId) inputReportId.value = '';
    selectReportReason.value = 'COLGADOS';
    reportModal.classList.remove('hidden');
    inputReportRoom.focus();
});

var _btnOpenNoContablesModal = document.getElementById('btnOpenNoContablesModal');
if (_btnOpenNoContablesModal) _btnOpenNoContablesModal.addEventListener('click', () => {
    inputReportRoom.value = '';
    if (inputReportId) inputReportId.value = '';
    selectReportReason.value = 'BENEFICIARIO';
    reportModal.classList.remove('hidden');
    inputReportRoom.focus();
});`;

// Replace using regex for safety
const regexReport = /var _btnOpenReportModal = document\.getElementById\('btnOpenReportModal'\);[\s\S]*?inputReportRoom\.focus\(\);\s*\}\);/g;
if (appJs.match(regexReport)) {
    appJs = appJs.replace(regexReport, newReportListener);
    console.log('app.js patched.');
    fs.writeFileSync('app.js', appJs, 'utf8');
} else {
    console.log('Could not find btnOpenReportModal in app.js!');
}

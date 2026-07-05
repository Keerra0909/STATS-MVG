const fs = require('fs');

const chunk1 = fs.readFileSync('chunk1.js', 'utf8');
const chunk2 = fs.readFileSync('chunk2.js', 'utf8');
const chunk3 = fs.readFileSync('chunk3.js', 'utf8');

let content = fs.readFileSync('peticiones_v3.js', 'utf8');

// Replace submitReq and editPeticion
let startIdx = content.indexOf('// SUBMIT REQUEST (Vendedor)');
let endIdx = content.indexOf('// FIREBASE LISTENER');
if (startIdx !== -1 && endIdx !== -1) {
    content = content.substring(0, startIdx) + chunk1 + "\n" + chunk2 + "\n" + content.substring(endIdx);
} else {
    console.log("Could not find submitReq boundaries.");
}

// Replace renderVendedorPeticiones
let startIdx2 = content.indexOf('function renderVendedorPeticiones() {');
let endIdx2 = content.indexOf('window.deleteReq = function(id) {');
if (startIdx2 !== -1 && endIdx2 !== -1) {
    content = content.substring(0, startIdx2) + chunk3 + "\n" + content.substring(endIdx2);
} else {
    console.log("Could not find renderVendedorPeticiones boundaries.");
}

fs.writeFileSync('peticiones_v3.js', content);
console.log("Replaced successfully!");

const fs = require('fs');
const content = fs.readFileSync('peticiones_v3.js', 'utf8');
const start = content.indexOf('function renderSupervisorPeticiones() {');
const end = content.indexOf('window.approveSelectedRequestás = function() {', start);
console.log(content.substring(start, end));

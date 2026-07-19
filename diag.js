const fs = require('fs');
const content = fs.readFileSync('live_historico.html', 'utf8');
const matches = content.match(/Gestái.{1,4}n|Petici.{1,4}n|Día Libre|ARP.{1,4}N|A.{1,4}ade/g);
console.log([...new Set(matches)]);

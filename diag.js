const fs = require('fs');
const content = fs.readFileSync('live_historico.html', 'utf8');
const matches = content.match(/Gesti.{1,4}n|Petici.{1,4}n|D.{1,4}a Libre|ARP.{1,4}N|A.{1,4}ade/g);
console.log([...new Set(matches)]);

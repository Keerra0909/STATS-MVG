const fs = require('fs');

let indexHtml = fs.readFileSync('index.html', 'utf8');

const regexStats = /<th>#<\/th>\s*<th>NOMBRE<\/th>\s*<th>SHOTS<\/th>\s*<th>VENTAS<\/th>\s*<th>LINK<\/th>\s*<th>ADS<\/th>\s*<th>ARPÓN<\/th>/;
const replStats = `<th>#</th>
                                <th>NOMBRE</th>
                                <th>SHOTS</th>
                                <th title="Ventas">VTS</th>
                                <th>LINK</th>
                                <th>ADS</th>
                                <th title="Arpón">ARP.</th>`;
indexHtml = indexHtml.replace(regexStats, replStats);

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('Fixed lobbyTable headers size');

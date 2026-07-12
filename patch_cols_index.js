const fs = require('fs');

let indexHtml = fs.readFileSync('index.html', 'utf8');

const regexTop = /<th>#<\/th>\s*<th>NOMBRE<\/th>\s*<th>ADS<\/th>\s*<th>LINK<\/th>\s*<th>EXP\.C<\/th>\s*<th>ARP\.<\/th>/;
const replTop = `<th>#</th>
                                <th>NOMBRE</th>
                                <th title="Ventas">VTS</th>
                                <th>ADS</th>
                                <th>LINK</th>
                                <th>EXP.C</th>
                                <th>ARP.</th>`;
indexHtml = indexHtml.replace(regexTop, replTop);

const regexStats = /<th>#<\/th>\s*<th>NOMBRE<\/th>\s*<th>SHOTS<\/th>\s*<th>VENTAS<\/th>\s*<th>ADS<\/th>\s*<th>ARPON<\/th>/;
const replStats = `<th>#</th>
                                <th>NOMBRE</th>
                                <th>SHOTS</th>
                                <th>VENTAS</th>
                                <th>LINK</th>
                                <th>ADS</th>
                                <th>ARPÓN</th>`;
indexHtml = indexHtml.replace(regexStats, replStats);

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('Fixed index.html headers');

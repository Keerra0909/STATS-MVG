const fs = require('fs');

let indexHtml = fs.readFileSync('index.html', 'utf8');

// 1. Update VENTAS DETALLE table headers
const oldTopHeaders = `<tr>
                                <th>#</th>
                                <th>NOMBRE</th>
                                <th>ADS</th>
                                <th>LINK</th>
                                <th>EXP.C</th>
                                <th>ARP.</th>
                            </tr>`;
const newTopHeaders = `<tr>
                                <th>#</th>
                                <th>NOMBRE</th>
                                <th title="Ventas">VTS</th>
                                <th>ADS</th>
                                <th>LINK</th>
                                <th>EXP.C</th>
                                <th>ARP.</th>
                            </tr>`;
indexHtml = indexHtml.replace(oldTopHeaders, newTopHeaders);

// 2. Update VENTAS / STATS table headers
const oldStatsHeaders = `<tr>
                                <th>#</th>
                                <th>NOMBRE</th>
                                <th>SHOTS</th>
                                <th>VENTAS</th>
                                <th>ADS</th>
                                <th>ARPON</th>
                                <th style="border-left: 2px double var(--border-color); color: #a78bfa;">EXP.C</th>
                            </tr>`;
const newStatsHeaders = `<tr>
                                <th>#</th>
                                <th>NOMBRE</th>
                                <th>SHOTS</th>
                                <th>VENTAS</th>
                                <th>LINK</th>
                                <th>ADS</th>
                                <th>ARPÓN</th>
                                <th style="border-left: 2px double var(--border-color); color: #a78bfa;">EXP.C</th>
                            </tr>`;
indexHtml = indexHtml.replace(oldStatsHeaders, newStatsHeaders);

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('Patched index.html for table columns');

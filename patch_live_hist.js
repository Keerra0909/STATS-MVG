const fs = require('fs');

let content = fs.readFileSync('live_historico.js', 'utf8');

// 1. Update Promise.all to include historico_links
const regexPromise = /Promise\.all\(\[\s*db\.ref\('historico'\)\.once\('value'\),\s*db\.ref\('peticiones'\)\.once\('value'\),\s*db\.ref\('users'\)\.once\('value'\)\s*\]\)\.then\(\(\[histSnap, petSnap, usersSnap\]\) => \{/m;

const replPromise = `Promise.all([
    db.ref('historico').once('value'),
    db.ref('peticiones').once('value'),
    db.ref('users').once('value'),
    db.ref('historico_links').once('value')
]).then(([histSnap, petSnap, usersSnap, linksSnap]) => {`;
content = content.replace(regexPromise, replPromise);

// 2. Merge links data into fullHistoryData
const regexMerge = /if \(histSnap\.exists\(\)\) fullHistoryData = histSnap\.val\(\);/;
const replMerge = `if (histSnap.exists()) fullHistoryData = histSnap.val();
        if (!fullHistoryData) fullHistoryData = {};
        if (linksSnap && linksSnap.exists()) {
            const linksDataObj = linksSnap.val();
            for (let lobby in linksDataObj) {
                if (!fullHistoryData[lobby]) fullHistoryData[lobby] = {};
                for (let date in linksDataObj[lobby]) {
                    if (!fullHistoryData[lobby][date]) fullHistoryData[lobby][date] = [];
                    let linkArr = linksDataObj[lobby][date];
                    if (Array.isArray(linkArr)) {
                        linkArr.forEach(l => {
                            fullHistoryData[lobby][date].push({
                                name: l.name,
                                ventas: l.amount,
                                isLink: true,
                                agency: 'VENTA LINK'
                            });
                        });
                    }
                }
            }
        }`;
content = content.replace(regexMerge, replMerge);

// 3. Update countsAsShot
const regexCounts = /const countsAsShot = \(\!isFreeShot && \!isSalto\) \|\| \(isFreeShot && hasSale\);/;
const replCounts = `const countsAsShot = (!row.isLink) && ((!isFreeShot && !isSalto) || (isFreeShot && hasSale));`;
content = content.replace(regexCounts, replCounts);

fs.writeFileSync('live_historico.js', content, 'utf8');
console.log('Patched live_historico.js');

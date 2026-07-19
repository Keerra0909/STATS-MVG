const fs = require('fs');

let content = fs.readFileSync('historico_v2.js', 'utf8');

// 1. Update promises to include historico_links
const regexPromise = /promises = \[\s*db\.ref\('historico'\)\.once\('value'\),\s*db\.ref\('peticiones'\)\.once\('value'\),\s*db\.ref\('estancias'\)\.once\('value'\),\s*db\.ref\('users'\)\.once\('value'\)\s*\];/;
const replPromise = `promises = [
        db.ref('historico').once('value'),
        db.ref('peticiones').once('value'),
        db.ref('estancias').once('value'),
        db.ref('users').once('value'),
        db.ref('historico_links').once('value')
    ];`;
content = content.replace(regexPromise, replPromise);

// 2. Update then to receive 5 elements and merge links
const regexThen = /\.then\(\(\[histSnap, petSnap, estáSnap, usersSnap\]\) => \{/m;
const replThen = `.then(([histSnap, petSnap, estáSnap, usersSnap, linksSnap]) => {`;
content = content.replace(regexThen, replThen);

const regexMerge = /if \(histSnap\.exists\(\)\) \{\s*fullHistoryData = histSnap\.val\(\);\s*_safeSet\('historicoCache', JSON\.stringify\(fullHistoryData\)\);\s*\}/;
const replMerge = `if (histSnap.exists()) {
            fullHistoryData = histSnap.val();
        } else {
            fullHistoryData = {};
        }
        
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
        }
        
        _safeSet('historicoCache', JSON.stringify(fullHistoryData));`;
content = content.replace(regexMerge, replMerge);

// 3. Update countsAsShot
const regexCounts = /const countsAsShot = \(\(\!isFreeShot && \!isSalto && \!isSdmPitchada\) \|\| \(isFreeShot && hasSale\)\) && hasRoom;/;
const replCounts = `const countsAsShot = (!row.isLink) && ((!isFreeShot && !isSalto && !isSdmPitchada) || (isFreeShot && hasSale)) && hasRoom;`;
content = content.replace(regexCounts, replCounts);

fs.writeFileSync('historico_v2.js', content, 'utf8');
console.log('Patched historico_v2.js');

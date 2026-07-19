const fs = require('fs');

function patchPremios(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');

    const regex = /db\.ref\('historico'\)\.once\('value'\)\.then\(snap => \{/;
    const repl = `Promise.all([db.ref('historico').once('value'), db.ref('historico_links').once('value')]).then(([snap, linksSnap]) => {`;
    
    // Add logic to merge linksSnap into hData
    const regexHData = /const hData = snap\.val\(\);/;
    const replHData = `const hData = snap.val();
        if (linksSnap && linksSnap.exists()) {
            const linksDataObj = linksSnap.val();
            for (let lobby in linksDataObj) {
                if (!hData[lobby]) hData[lobby] = {};
                for (let date in linksDataObj[lobby]) {
                    if (!hData[lobby][date]) hData[lobby][date] = [];
                    let linkArr = linksDataObj[lobby][date];
                    if (Array.isArray(linkArr)) {
                        linkArr.forEach(l => {
                            hData[lobby][date].push({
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
    
    if (content.match(regex)) {
        content = content.replace(regex, repl);
        content = content.replace(regexHData, replHData);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Patched premios in ${filePath}`);
    } else {
        console.log(`Could not find premios logic in ${filePath}`);
    }
}

patchPremios('live_historico.js');
patchPremios('historico_v2.js');

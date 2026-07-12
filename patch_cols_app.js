const fs = require('fs');

let appJs = fs.readFileSync('app.js', 'utf8');

// 1. Add link property to lobbyMap initializers
appJs = appJs.replace(
    /\{ shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, exp: 0, isArpon: true \}/g,
    '{ shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, exp: 0, link: 0, isArpon: true }'
);
appJs = appJs.replace(
    /\{ shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, exp: 0, isArpon: false \}/g,
    '{ shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, exp: 0, link: 0, isArpon: false }'
);

// 2. Accumulate link count
appJs = appJs.replace(
    /lobbyMap\[link\.name\]\.ventas \+= link\.amount;/g,
    `lobbyMap[link.name].ventas += link.amount;
        lobbyMap[link.name].link = (lobbyMap[link.name].link || 0) + link.amount;`
);

// 3. Update renderTopRightTable (VENTAS DETALLE)
const oldTopRightRender = `            tr.innerHTML = \`
                <td class="row-index">\${i + 1}</td>
                <td style="font-weight:600; color:var(--primary); line-height:1.2;">\${displayName}</td>
                <td>\${adsCheck}</td>
                <td>\${linkCheck}</td>
                <td>\${expCheck}</td>
                <td>\${arponCheck}</td>
            \`;
        } else {
            tr.innerHTML = \`
                <td class="row-index">\${i + 1}</td>
                <td></td><td></td><td></td><td></td><td></td>
            \`;`;
const newTopRightRender = `            let vtsCheck = (!row.isArpon && !row.isLink) ? checkIcon : "";
            tr.innerHTML = \`
                <td class="row-index">\${i + 1}</td>
                <td style="font-weight:600; color:var(--primary); line-height:1.2;">\${displayName}</td>
                <td>\${vtsCheck}</td>
                <td>\${adsCheck}</td>
                <td>\${linkCheck}</td>
                <td>\${expCheck}</td>
                <td>\${arponCheck}</td>
            \`;
        } else {
            tr.innerHTML = \`
                <td class="row-index">\${i + 1}</td>
                <td></td><td></td><td></td><td></td><td></td><td></td>
            \`;`;
appJs = appJs.replace(oldTopRightRender, newTopRightRender);

// 4. Update renderLobbyTable (VENTAS / STATS)
const oldLobbyRender = `        if (sellerName) {
            const data = lobbyMap[sellerName];
            const arponCount = data.arpon || 0;
            tr.innerHTML = \`
                <td class="row-index">\${i + 1}</td>
                <td style="font-weight:bold">\${sellerName}</td>
                <td>\${data.shots}</td>
                <td>\${data.ventas}</td>
                <td>\${data.ads}</td>
                <td style="font-weight:bold; color:\${arponCount > 0 ? 'var(--primary)' : 'inherit'}">\${arponCount > 0 ? arponCount : '-'}</td>
                <td style="border-left: 2px double var(--border-color); font-weight:bold; color:#a78bfa;">\${data.exp > 0 ? data.exp : '-'}</td>
            \`;
        } else {
            tr.innerHTML = \`
                <td class="row-index">\${i + 1}</td>
                <td></td><td></td><td></td><td></td><td></td><td></td>
            \`;`;
const newLobbyRender = `        if (sellerName) {
            const data = lobbyMap[sellerName];
            const arponCount = data.arpon || 0;
            const linkCount = data.link || 0;
            tr.innerHTML = \`
                <td class="row-index">\${i + 1}</td>
                <td style="font-weight:bold">\${sellerName}</td>
                <td>\${data.shots}</td>
                <td>\${data.ventas}</td>
                <td style="font-weight:bold; color:\${linkCount > 0 ? 'var(--primary)' : 'inherit'}">\${linkCount > 0 ? linkCount : '-'}</td>
                <td>\${data.ads}</td>
                <td style="font-weight:bold; color:\${arponCount > 0 ? 'var(--primary)' : 'inherit'}">\${arponCount > 0 ? arponCount : '-'}</td>
                <td style="border-left: 2px double var(--border-color); font-weight:bold; color:#a78bfa;">\${data.exp > 0 ? data.exp : '-'}</td>
            \`;
        } else {
            tr.innerHTML = \`
                <td class="row-index">\${i + 1}</td>
                <td></td><td></td><td></td><td></td><td></td><td></td><td></td>
            \`;`;
appJs = appJs.replace(oldLobbyRender, newLobbyRender);

fs.writeFileSync('app.js', appJs, 'utf8');
console.log('Patched app.js for table columns');

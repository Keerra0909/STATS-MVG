const fs = require('fs');

let appJs = fs.readFileSync('app.js', 'utf8');

// 1. Add link property to lobbyMap initializers
appJs = appJs.replace(
    /\{\s*shots:\s*0,\s*ventas:\s*0,\s*ads:\s*0,\s*bb:\s*0,\s*arpon:\s*0,\s*exp:\s*0,\s*isArpon:\s*true\s*\}/g,
    '{ shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, exp: 0, link: 0, isArpon: true }'
);
appJs = appJs.replace(
    /\{\s*shots:\s*0,\s*ventas:\s*0,\s*ads:\s*0,\s*bb:\s*0,\s*arpon:\s*0,\s*exp:\s*0,\s*isArpon:\s*false\s*\}/g,
    '{ shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, exp: 0, link: 0, isArpon: false }'
);

// 2. Accumulate link count
appJs = appJs.replace(
    /lobbyMap\[link\.name\]\.ventas\s*\+=\s*link\.amount;/g,
    `lobbyMap[link.name].ventas += link.amount;
        lobbyMap[link.name].link = (lobbyMap[link.name].link || 0) + link.amount;`
);

// 3. Update renderTopRightTable (VENTAS DETALLE)
const regexTopRender = /let displayName = row\.name;[\s\S]*?tr\.innerHTML = `[\s\S]*?<td class="row-index">\$\{i \+ 1\}<\/td>[\s\S]*?<td style="font-weight:600; color:var\(--primary\); line-height:1\.2;">\$\{displayName\}<\/td>[\s\S]*?<td>\$\{adsCheck\}<\/td>[\s\S]*?<td>\$\{linkCheck\}<\/td>[\s\S]*?<td>\$\{expCheck\}<\/td>[\s\S]*?<td>\$\{arponCheck\}<\/td>[\s\S]*?`;\s*\} else \{\s*tr\.innerHTML = `[\s\S]*?<td class="row-index">\$\{i \+ 1\}<\/td>[\s\S]*?<td><\/td><td><\/td><td><\/td><td><\/td><td><\/td>[\s\S]*?`;/m;

const replTopRender = `let displayName = row.name;
            if (row.isArpon && row.arponeado) {
                displayName = \`\${row.name} <span style="font-size:0.45rem; font-weight:400; color: var(--text-muted); margin-left:4px;">(\${row.arponeado})</span>\`;
            }

            let vtsCheck = (!row.isArpon && !row.isLink) ? checkIcon : "";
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
appJs = appJs.replace(regexTopRender, replTopRender);

// 4. Update renderLobbyTable (VENTAS / STATS)
const regexLobbyRender = /const arponCount = data\.arpon \|\| 0;\s*tr\.innerHTML = `[\s\S]*?<td class="row-index">\$\{i \+ 1\}<\/td>[\s\S]*?<td style="font-weight:bold">\$\{sellerName\}<\/td>[\s\S]*?<td>\$\{data\.shots\}<\/td>[\s\S]*?<td>\$\{data\.ventas\}<\/td>[\s\S]*?<td>\$\{data\.ads\}<\/td>[\s\S]*?<td style="font-weight:bold; color:\$\{arponCount > 0 \? 'var\(--primary\)' : 'inherit'\}">\$\{arponCount > 0 \? arponCount : '-'\}.*?<\/td>[\s\S]*?<td style="border-left: 2px double var\(--border-color\); font-weight:bold; color:#a78bfa;">\$\{data\.exp > 0 \? data\.exp : '-'\}.*?<\/td>[\s\S]*?`;\s*\} else \{\s*tr\.innerHTML = `[\s\S]*?<td class="row-index">\$\{i \+ 1\}<\/td>[\s\S]*?<td><\/td><td><\/td><td><\/td><td><\/td><td><\/td><td><\/td>[\s\S]*?`;/m;

const replLobbyRender = `const arponCount = data.arpon || 0;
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
appJs = appJs.replace(regexLobbyRender, replLobbyRender);

fs.writeFileSync('app.js', appJs, 'utf8');
console.log('Fixed app.js table renders');

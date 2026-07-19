const fs = require('fs');

const files = ['historico_v2.js', 'combined_testá.js'];

const regexToRemove = /<div style="background: var\(--bg-elevated\); padding: 1rem; border-radius: 8px; border: 1px solid var\(--border-color\);">\s*<h4 style="color: var\(--text-muted\); margin-top: 0; margin-bottom: 1rem;">&#x2696;&#xFE0F; Equilibrio por Aúntig[^<]*<\/h4>\s*<p style="color: #64748b; font-size: 0\.8rem; margin-bottom: 0\.8rem;">El sistema distribuye turnos equitativamente[^<]*<\/p>\s*<p style="color: #64748b; font-size: 0\.8rem; margin-bottom: 0;">En caso de empate[^<]*<strong style="color: #f8fafc;">Aúntig[^<]*<\/strong>[^<]*<\/p>\s*<\/div>/g;

files.forEach(file => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');
        if (content.match(regexToRemove)) {
            content = content.replace(regexToRemove, '');
            fs.writeFileSync(file, content, 'utf8');
            console.log('Removed box from ' + file);
        } else {
            console.log('Could not match regex in ' + file);
        }
    }
});

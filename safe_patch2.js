const fs = require('fs');

const replacement = `
                <div style="display: flex; flex-direction: column; gap: 0.75rem; width: 100%;">
                    <div style="width: 100%;">
                        <label style="color: #9ca3af; font-size: 0.9rem; font-weight: 600;">Fecha Inicial:</label>
                        <input type="date" id="manDateStart" class="modal-input">
                    </div>
                    <div style="width: 100%;">
                        <label style="color: #9ca3af; font-size: 0.9rem; font-weight: 600;">Fecha Final (Opcional, para rangos):</label>
                        <input type="date" id="manDateEnd" class="modal-input">
                    </div>
                </div>
`;

['historico.html', 'historico_v2.html', 'live_historico.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    
    // Split the html into lines and replace the specific chunk
    const lines = html.split('\n');
    let newLines = [];
    let skip = false;
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes('id="manDates"')) {
            // We need to skip the previous line (label) and the div
            newLines.pop(); // label
            newLines.pop(); // div
            newLines.push(replacement);
            // skip the next line (closing div)
            skip = true;
        } else {
            if (skip) {
                skip = false;
            } else {
                newLines.push(lines[i]);
            }
        }
    }
    html = newLines.join('\n');

    html = html.replace(/&#x1F4DD; Crear Petici\?n Manual/g, '&#x1F4DD; Crear Petici\u00F3n Manual');
    
    fs.writeFileSync(file, html);
});

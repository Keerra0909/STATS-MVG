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
    
    html = html.replace(
        /<div>\s*<label style="color: #9ca3af; font-size: 0\.9rem; font-weight: 600;">Fecha\(s\) SolicitaD[A]as \(separar por comas si son varias o usar un rango ej\. '10 Jul - 15 Jul'\):<\/label>\s*<input type="text" id="manDates" class="modal-input" placeholder="Ej: 15 Jul 2026, 16 Jul 2026">\s*<\/div>/,
        replacement.trim()
    );

    html = html.replace(/&#x1F4DD; Crear Petici\?n Manual/g, '&#x1F4DD; Crear Petici\u00F3n Manual');
    
    fs.writeFileSync(file, html);
});

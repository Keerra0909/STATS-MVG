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

['historico.html', 'historico_v2.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    
    // Replace the old manDates input
    html = html.replace(
        /<label.*?Fecha\(s\).*?<\/label>\s*<input type="text" id="manDates".*?>/s, 
        replacement.trim()
    );
    
    fs.writeFileSync(file, html);
});

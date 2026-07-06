const fs = require('fs');
let html = fs.readFileSync('vendedores.html', 'utf8');

const oldHeader = \<div class="pet-header">
                            <div>
                                <h1>Mis Peticiones</h1>
                                <p>Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>
                            </div>\;
                            
const newHeader = \<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                            <div>
                                <h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>
                                <p style="color: #9ca3af; margin: 0.3rem 0 0 0;">Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>
                            </div>
                        </div>\;

html = html.replace(oldHeader, newHeader);
html = html.replace(/\uFFFD/g, (match, offset, str) => {
    // If it's D?a -> D?a
    if (str.substr(offset - 1, 3) === 'D\uFFFDba' || str.substr(offset - 1, 3) === 'D\uFFFDa' || str.substr(offset - 1, 4) === 'D\uFFFDa ') return '\u00ED';
    // If it's Petici?n -> Petici?n
    if (str.substr(offset - 6, 8) === 'Petici\uFFFDn' || str.substr(offset - 6, 8) === 'Petici\uFFFDn') return '\u00F3';
    
    // Hard replacement just in case
    return '';
});

html = html.replace(/D\uFFFDa Libre/g, 'D\u00EDa Libre');
html = html.replace(/Petici\uFFFDn/g, 'Petici\u00F3n');
html = html.replace(/D.a Libre/g, 'D\u00EDa Libre');
html = html.replace(/Petici.n/g, 'Petici\u00F3n');

fs.writeFileSync('vendedores.html', html);
console.log('Fixed vendedores.html');

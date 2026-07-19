const fs = require('fs');
let html = fs.readFileSync('vendedores.html', 'utf8');

// The replacement string containing the exact broken text:
const broken1 = 'Tipo de Petición';
const broken2 = 'Día Libre';
const broken3 = '<div class="pet-header">';
const broken4 = '<h1>Mis Peticiones</h1>';
const broken5 = '<p>Gestáiona tus solicitudes de Días Libres y Vacaciones de manera rápida.</p>';

html = html.replace(new RegExp(broken1, 'g'), 'Tipo de Petición');
html = html.replace(new RegExp(broken2, 'g'), 'Día Libre');

// Now the header replacement
const headerHtml = '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">' +
'<div>' +
'<h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>' +
'<p style="color: #9ca3af; margin: 0.3rem 0 0 0;">Gestáiona tus solicitudes de Días Libres y Vacaciones de manera rápida.</p>' +
'</div></div>';

let startIdx = html.indexOf(broken3);
if (startIdx !== -1) {
    let endIdx = html.indexOf('</div>', startIdx + broken3.length);
    endIdx = html.indexOf('</div>', endIdx + 6) + 6;
    if (endIdx > startIdx) {
        html = html.substring(0, startIdx) + headerHtml + html.substring(endIdx);
    }
}

fs.writeFileSync('vendedores.html', html);
console.log('Fixed');

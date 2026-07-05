const fs = require('fs');

let vend = fs.readFileSync('vendedores.html', 'utf8');
let startIndex = vend.indexOf('<!-- MODAL SOLICITAR ESTANCIA -->');
let endIndex = vend.indexOf('<script>', startIndex);
let estanciaModal = vend.substring(startIndex, endIndex).trim();

// Strip out the "MODAL CANCELAR ESTANCIA" if it's there
let cancelStart = estanciaModal.indexOf('<!-- MODAL CANCELAR ESTANCIA -->');
if (cancelStart !== -1) {
    estanciaModal = estanciaModal.substring(0, cancelStart).trim();
}

// Convert estName to a <select> for supervisors
estanciaModal = estanciaModal.replace(
    /<input type="text" id="estName".*?>/,
    '<select id="estName" class="modal-input" style="background: #0A0A0A; width: 100%; padding: 0.5rem; border: 1px solid var(--border); color: var(--text-main); border-radius: 4px;"><option value="">Cargando vendedores...</option></select>'
);

// Fix diSabled to disabled
estanciaModal = estanciaModal.replace(/diS[^\x00-\x7F]*bled/g, 'disabled');

// Fix special characters
estanciaModal = estanciaModal.replace(/M[^\x00-\x7F]*todo de Pago/g, 'Método de Pago');
estanciaModal = estanciaModal.replace(/N[^\x00-\x7F]*mero de pax/g, 'Número de pax');
estanciaModal = estanciaModal.replace(/Ocupacin %/g, 'Ocupación %');

['historico.html', 'historico_v2.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    
    // Global fixes on the whole file
    html = html.replace(/diS[^\x00-\x7F]*bled/g, 'disabled');
    html = html.replace(/Nueva Petici[^\x00-\x7F]*n/g, 'Nueva Petición');

    // Inject estanciaModal before descuentosModal
    html = html.replace('<!-- MODAL DESCUENTOS Y COMENTARIOS -->', estanciaModal + '\n\n    <!-- MODAL DESCUENTOS Y COMENTARIOS -->');

    fs.writeFileSync(file, html);
});

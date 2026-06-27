const fs = require('fs');

['historico.html', 'historico_v2.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    
    // Find the start of the injected junk
    let junkStart = html.indexOf('                          <script src="historico.js?v=320"></script>');
    if (junkStart !== -1) {
        let junkEnd = html.indexOf('<script>', junkStart);
        if (junkEnd !== -1) {
            html = html.substring(0, junkStart) + html.substring(junkEnd);
        }
    }

    // Fix corrupted characters
    html = html.replace(/M\?\?todo/g, 'M&eacute;todo');
    html = html.replace(/N\?\?mero/g, 'N&uacute;mero');
    html = html.replace(/Ocupaci\?\?n/g, 'Ocupaci&oacute;n');
    html = html.replace(/x    Descuentos/g, '&#x1F3F7; Descuentos');
    html = html.replace(/x    Nueva/g, '&#x1F3E8; Nueva');
    html = html.replace(/M\?\?todo de Pago/g, 'M&eacute;todo de Pago');
    
    fs.writeFileSync(file, html);
});

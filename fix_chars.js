const fs = require('fs');

['historico.html', 'historico_v2.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    
    // Fix corrupted characters
    html = html.replace(/M\xEF\xBF\xBDtodo/g, 'M&eacute;todo');
    html = html.replace(/N\xEF\xBF\xBDmero/g, 'N&uacute;mero');
    html = html.replace(/Ocupaci\xEF\xBF\xBDn/g, 'Ocupaci&oacute;n');
    html = html.replace(/\xEF\xBF\xBDx   \xEF\xBF\xBD Descuentos/g, '&#x1F3F7; Descuentos');
    html = html.replace(/\xEF\xBF\xBDx   \xEF\xBF\xBD Nueva/g, '&#x1F3E8; Nueva');
    html = html.replace(/M\xEF\xBF\xBDtodo de Pago/g, 'M&eacute;todo de Pago');
    
    // Sometimes it's a generic replacement char
    html = html.replace(/Mtodo/g, 'M&eacute;todo');
    html = html.replace(/Nmero/g, 'N&uacute;mero');
    html = html.replace(/Ocupacin/g, 'Ocupaci&oacute;n');

    // And also for any other stray ones:
    html = html.replace(/M[^\x00-\x7F]+todo/g, 'M&eacute;todo');
    html = html.replace(/N[^\x00-\x7F]+mero/g, 'N&uacute;mero');
    html = html.replace(/Ocupaci[^\x00-\x7F]+n/g, 'Ocupaci&oacute;n');
    html = html.replace(/[^\x00-\x7F]+x\s+[^\x00-\x7F]+\s+Descuentos/g, '&#x1F3F7; Descuentos');
    html = html.replace(/[^\x00-\x7F]+x\s+[^\x00-\x7F]+\s+Nueva/g, '&#x1F3E8; Nueva');
    
    fs.writeFileSync(file, html);
});

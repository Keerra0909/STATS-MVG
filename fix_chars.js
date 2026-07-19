const fs = require('fs');

['historico.html', 'historico_v2.html'].forEach(file => {
    let html = fs.readFileSync(file, 'utf8');
    
    // Fix corrupted characters
    html = html.replace(/M\xEF\xBF\xBDtodo/g, 'Método');
    html = html.replace(/N\xEF\xBF\xBDmero/g, 'Número');
    html = html.replace(/Ocupaci\xEF\xBF\xBDn/g, 'Ocupación');
    html = html.replace(/\xEF\xBF\xBDx   \xEF\xBF\xBD Descuentos/g, '&#x1F3F7; Descuentos');
    html = html.replace(/\xEF\xBF\xBDx   \xEF\xBF\xBD Nueva/g, '&#x1F3E8; Nueva');
    html = html.replace(/M\xEF\xBF\xBDtodo de Pago/g, 'Método de Pago');
    
    // Sometimes it's a generic replacement char
    html = html.replace(/Mtodo/g, 'Método');
    html = html.replace(/Nmero/g, 'Número');
    html = html.replace(/Ocupacin/g, 'Ocupación');

    // Aúnd also for any other stray ones:
    html = html.replace(/M[^\x00-\x7F]+todo/g, 'Método');
    html = html.replace(/N[^\x00-\x7F]+mero/g, 'Número');
    html = html.replace(/Ocupaci[^\x00-\x7F]+n/g, 'Ocupación');
    html = html.replace(/[^\x00-\x7F]+x\s+[^\x00-\x7F]+\s+Descuentos/g, '&#x1F3F7; Descuentos');
    html = html.replace(/[^\x00-\x7F]+x\s+[^\x00-\x7F]+\s+Nueva/g, '&#x1F3E8; Nueva');
    
    fs.writeFileSync(file, html);
});

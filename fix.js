const fs = require('fs');
let c = fs.readFileSync('historico.html', 'utf8');

c = c.replace(/<input type="text" id="estName" class="modal-input" placeholder="Ej\. Nancy" readonly style="background: #1f2937;">/g, '<select id="estName" class="modal-input" style="background: #0f172a; width: 100%; padding: 0.5rem; border: 1px solid var(--border); color: var(--text-main); border-radius: 4px;"><option value="">Cargando vendedores...</option></select>');

c = c.replace(/onchange="window\.updateEstanciaCost\(\)">>/g, 'onchange="window.updateEstanciaCost()">');

c = c.replace(/diS[^\x00-\x7F]*bled/g, 'disabled');
c = c.replace(/M[^\x00-\x7F]*todo de Pago/g, 'M&eacute;todo de Pago');
c = c.replace(/N[^\x00-\x7F]*mero de pax/g, 'N&uacute;mero de pax');
c = c.replace(/Ocupacin %/g, 'Ocupaci&oacute;n %');
c = c.replace(/Nueva Petici[^\x00-\x7F]*n/g, 'Nueva Petici&oacute;n');

fs.writeFileSync('historico.html', c);
fs.writeFileSync('historico_v2.html', c);

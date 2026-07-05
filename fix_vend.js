const fs = require('fs');
let c = fs.readFileSync('vendedores.html', 'utf8');

c = c.replace(/diS[^\x00-\x7F]*bled/g, 'disabled');
c = c.replace(/M[^\x00-\x7F]*todo de Pago/g, 'Método de Pago');
c = c.replace(/N[^\x00-\x7F]*mero de pax/g, 'Número de pax');
c = c.replace(/Ocupacin %/g, 'Ocupación %');
c = c.replace(/Nueva Petici[^\x00-\x7F]*n/g, 'Nueva Petición');

fs.writeFileSync('vendedores.html', c);

const fs = require('fs');
let content = fs.readFileSync('historico.html', 'utf8');
const start = content.indexOf('<!-- VIEW 4: GESTION DE ESTANCIAS              -->');
const end = content.indexOf('<!-- VIEW 5: VENDEDORES                        -->');
if (start !== -1 && end !== -1) {
    console.log(content.substring(start, end));
} else {
    console.log("Could not find blocks");
}

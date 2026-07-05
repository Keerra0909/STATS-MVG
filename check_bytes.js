const fs = require('fs');
let content = fs.readFileSync('historico.html');
const str = content.toString('utf8');
const idx = str.indexOf('de Peticiones');
if (idx !== -1) {
    console.log(str.substring(idx - 20, idx + 20));
    console.log("Buffer bytes: ", content.slice(idx - 20, idx + 20));
}

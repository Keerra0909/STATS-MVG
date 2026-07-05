const fs = require('fs');
const html = fs.readFileSync('historico.html', 'utf8');

const modalMatch = html.match(/id="manualModal"/);
console.log('manualModal exists:', !!modalMatch);

const btnMatch = html.match(/Nueva Petici/);
console.log('Nueva Peticion manual text exists:', !!btnMatch);

// extract the button
const btnRegex = /<button[^>]*>.*?Nueva Petici[^<]*<\/button>/gs;
const buttons = html.match(btnRegex);
if (buttons) {
    buttons.forEach(b => {
        console.log('Button HTML:', b.trim());
    });
}

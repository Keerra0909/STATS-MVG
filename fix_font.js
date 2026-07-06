const fs = require('fs');
let html = fs.readFileSync('vendedores.html', 'utf8');

// Fix encoding errors
html = html.replace(/Tipo de Petici�n/g, 'Tipo de Peticin');
html = html.replace(/Día Libre/g, 'Da Libre');
html = html.replace(/Enviar Petici�n/g, 'Enviar Peticin');

// Improve Font
html = html.replace(
    '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap&display=swap" rel="stylesheet">',
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">'
);

html = html.replace(
    "body { margin: 0; padding: 0; font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg-main); color: var(--text-main); }",
    "body { margin: 0; padding: 0; font-family: 'Outfit', 'Inter', sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; background: var(--bg-main); color: var(--text-main); }"
);

fs.writeFileSync('vendedores.html', html);
console.log('Fixed vendedores.html');

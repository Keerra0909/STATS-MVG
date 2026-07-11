const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

const regexes = [
    { pattern: /Iniciar SesiÃ³n/g, replacement: 'Iniciar Sesión' },
    { pattern: /Iniciar SesiA3n/g, replacement: 'Iniciar Sesión' },
    { pattern: /NÃºMERO/g, replacement: 'NÚMERO' },
    { pattern: /NAMERO/g, replacement: 'NÚMERO' },
    { pattern: /NAmero/g, replacement: 'Número' },
    { pattern: /NÃºmero/g, replacement: 'Número' },
    { pattern: /CONTRASEÃ±A/g, replacement: 'CONTRASEÑA' },
    { pattern: /ContraseAa/g, replacement: 'Contraseña' },
    { pattern: /ContraseÃ±a/g, replacement: 'Contraseña' },
    { pattern: /estÃ¡/g, replacement: 'está' },
    { pattern: /estA/g, replacement: 'está' },
    { pattern: /SELECCIÃ“N/g, replacement: 'SELECCIÓN' },
    { pattern: /SELECCIA"N/g, replacement: 'SELECCIÓN' },
    { pattern: /ACCIÃ“N/g, replacement: 'ACCIÓN' },
    { pattern: /ACCIA"N/g, replacement: 'ACCIÓN' }
];

let changed = false;
regexes.forEach(({pattern, replacement}) => {
    if (pattern.test(content)) {
        content = content.replace(pattern, replacement);
        changed = true;
    }
});

// Since the user image explicitly showed "NÃºMERO DE EMPLEADO" and "CONTRASEÃ±A" and "SesiÃ³n", those literals might exist in the file.
// Node reads it as UTF-8. If the file was saved in ANSI or messed up, it might literally contain those characters.
content = content.replace(/NÃºMERO/g, 'NÚMERO');
content = content.replace(/CONTRASEÃ±A/g, 'CONTRASEÑA');
content = content.replace(/SesiÃ³n/g, 'Sesión');
content = content.replace(/NÃºmero/g, 'Número');
content = content.replace(/ContraseÃ±a/g, 'Contraseña');
content = content.replace(/estÃ¡/g, 'está');
content = content.replace(/SELECCIÃ“N/g, 'SELECCIÓN');
content = content.replace(/ACCIÃ“N/g, 'ACCIÓN');

fs.writeFileSync('index.html', content, 'utf8');
console.log('Done fixing characters in index.html');

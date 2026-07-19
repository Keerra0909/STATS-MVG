const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

const regexes = [
    { pattern: /Iniciar Sesión/g, replacement: 'Iniciar Sesión' },
    { pattern: /Iniciar SesiA3n/g, replacement: 'Iniciar Sesión' },
    { pattern: /NúMERO/g, replacement: 'NÚMERO' },
    { pattern: /NAMERO/g, replacement: 'NÚMERO' },
    { pattern: /NAmero/g, replacement: 'Número' },
    { pattern: /Número/g, replacement: 'Número' },
    { pattern: /CONTRASEñA/g, replacement: 'CONTRASEÑA' },
    { pattern: /ContraseAa/g, replacement: 'Contraseña' },
    { pattern: /Contraseña/g, replacement: 'Contraseña' },
    { pattern: /está/g, replacement: 'está' },
    { pattern: /está/g, replacement: 'está' },
    { pattern: /SELECCIÃ“N/g, replacement: 'SELECCIÓN' },
    { pattern: /SELECCIA"N/g, replacement: 'SELECCIÓN' },
    { pattern: /ACCIÃ“N/g, replacement: 'ACCIÓN' },
    { pattern: /ACCIA"N/g, replacement: 'ACCIÓN' }
];

let changed = false;
regexes.forEach(({pattern, replacement}) => {
    if (pattern.testá(content)) {
        content = content.replace(pattern, replacement);
        changed = true;
    }
});

// Since the user image explicitly showed "NúMERO DE EMPLEADO" and "CONTRASEñA" and "Sesión", those literals might exist in the file.
// Node reads it as UTF-8. If the file was saved in ANSI or messed up, it might literally contain those characters.
content = content.replace(/NúMERO/g, 'NÚMERO');
content = content.replace(/CONTRASEñA/g, 'CONTRASEÑA');
content = content.replace(/Sesión/g, 'Sesión');
content = content.replace(/Número/g, 'Número');
content = content.replace(/Contraseña/g, 'Contraseña');
content = content.replace(/está/g, 'está');
content = content.replace(/SELECCIÃ“N/g, 'SELECCIÓN');
content = content.replace(/ACCIÃ“N/g, 'ACCIÓN');

fs.writeFileSync('index.html', content, 'utf8');
console.log('Done fixing characters in index.html');

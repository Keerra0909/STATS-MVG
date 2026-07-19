const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

// The replacement character in JS is \uFFFD.
// Let's replace any instance of:
// "Sesi" followed by any weird characters and "n" -> "Sesión"
content = content.replace(/SesiA[^n]n/g, 'Sesión');
content = content.replace(/Sesi\uFFFDn/g, 'Sesión');

// "NA" or "N\uFFFD" followed by "mero" -> "Número"
content = content.replace(/N[A\uFFFD\u00C3]mero/gi, (match) => match[0] === 'N' && match[1] && match[1].toLowerCase() === match[1] ? 'Número' : 'NÚMERO');
content = content.replace(/NAmero/g, 'Número');
content = content.replace(/NAMERO/g, 'NÚMERO');

// "Contrase" followed by weird chars followed by "a" -> "Contraseña"
content = content.replace(/Contrase[A\uFFFD\u00C3][^a]a/gi, (match) => match[0] === 'C' ? 'Contraseña' : 'CONTRASEÑA');
content = content.replace(/ContraseAa/gi, (match) => match[0] === 'c' ? 'contraseña' : (match[1] === 'O' ? 'CONTRASEÑA' : 'Contraseña'));

// "está" + A/ -> "está"
content = content.replace(/está/g, 'está');
content = content.replace(/está\uFFFD/g, 'está');

// "SELECCI" + A/ + "N" -> "SELECCIÓN"
content = content.replace(/SELECCI[A\uFFFD\u00C3][^N]N/gi, 'SELECCIÓN');
content = content.replace(/SELECCIAN/gi, 'SELECCIÓN');
content = content.replace(/ACCIAN/gi, 'ACCIÓN');
content = content.replace(/ConfiguraciAún/g, 'Configuración');
content = content.replace(/conexiA3n/g, 'conexión');
content = content.replace(/PAgina/g, 'Página');
content = content.replace(/EdiciA3n/g, 'Edición');

fs.writeFileSync('index.html', content, 'utf8');
console.log('Done deep fixing characters in index.html');

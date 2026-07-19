const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname);

// Fix all remaining \uFFFD instances based on context analysis
// All these are verb conjugations ending in -ó, -á, or special words
const replacements = [
    // Past tense -ó
    { regex: /ingres\uFFFD\b/g, replacement: 'ingresó' },
    { regex: /Ocurri\uFFFD\b/g, replacement: 'Ocurrió' },
    { regex: /ocurri\uFFFD\b/g, replacement: 'ocurrió' },
    { regex: /seleccion\uFFFD\b/g, replacement: 'seleccionó' },
    { regex: /equivoc\uFFFD\b/g, replacement: 'equivocó' },
    { regex: /cambi\uFFFD\b/g, replacement: 'cambió' },
    { regex: /carg\uFFFD\b/g, replacement: 'cargó' },
    { regex: /encontr\uFFFD\b/g, replacement: 'encontró' },
    { regex: /fall\uFFFD\b/g, replacement: 'falló' },
    // Future tense -á/-án
    { regex: /archivar\uFFFD\b/g, replacement: 'archivará' },
    { regex: /limpiar\uFFFD\b/g, replacement: 'limpiará' },
    { regex: /seguir\uFFFD\b/g, replacement: 'seguirá' },
    { regex: /dictar\uFFFD\b/g, replacement: 'dictará' },
    { regex: /dar\uFFFD\b/g, replacement: 'dará' },
    { regex: /Volver\uFFFD\b/g, replacement: 'Volverá' },
    { regex: /anular\uFFFD\b/g, replacement: 'anulará' },
    { regex: /Ser\uFFFD\b/g, replacement: 'Será' },
    { regex: /ser\uFFFD\b/g, replacement: 'será' },
    { regex: /buscar\uFFFD\b/g, replacement: 'buscará' },
    { regex: /asignar\uFFFD\b/g, replacement: 'asignará' },
    { regex: /encontrar\uFFFD\b/g, replacement: 'encontrará' },
    { regex: /inyectar\uFFFD\b/g, replacement: 'inyectará' },
    { regex: /registrar\uFFFD\b/g, replacement: 'registrará' },
    // qu? -> qué
    { regex: /\bqu\uFFFD\b/g, replacement: 'qué' },
    { regex: /\bQu\uFFFD\b/g, replacement: 'Qué' },
    // Day abbreviations
    { regex: /\bMi\uFFFD\b/g, replacement: 'Mié' },
    // Pronoun él
    { regex: /\b\uFFFDl\b/g, replacement: 'él' },
    // Short words
    { regex: /\bAqu\uFFFD\b/g, replacement: 'Aquí' },
    { regex: /\baqu\uFFFD\b/g, replacement: 'aquí' },
    { regex: /\bAs\uFFFD\b/g, replacement: 'Así' },
    { regex: /\bas\uFFFD\b/g, replacement: 'así' },
    { regex: /\bT\uFFFD\b/g, replacement: 'Tú' },
    { regex: /\bS\uFFFD\b/g, replacement: 'Sé' },
    // replace fix_encoding script's own leftover replacements (the regex sources in that file)
    { regex: /\/\uFFFDrcoles\/g/g, replacement: '/ércoles/g' },
    { regex: /'\uFFFDrcoles'/g, replacement: "'ércoles'" },
    { regex: /\/\uFFFD\/g/g, replacement: '/é/g' },
    { regex: /'\uFFFD'/g, replacement: "'é'" },
    // ARPON, GESTIÓN in uppercase
    { regex: /ARP\uFFFDN/g, replacement: 'ARPÓN' },
    { regex: /GESTI\uFFFDN/g, replacement: 'GESTIÓN' }
];

const SKIP_FILES = new Set(['fix_mojibake.js', 'fix_mojibake_bulk.js', 'fix_mojibake_bulk2.js', 'fix_mojibake_bulk3.js', 'fix_mojibake_final.js', 'fix_encoding_global.js', 'fix_encoding_global_3.js', 'fix_encoding_global_4.js', 'remaining_bad.json', 'bad_words.json']);

let totalFilesChanged = 0;

function processDirectory(directory) {
    fs.readdirSync(directory).forEach(file => {
        const fullPath = path.join(directory, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (file !== 'node_modules' && file !== '.git') {
                processDirectory(fullPath);
            }
        } else {
            if ((fullPath.endsWith('.html') || fullPath.endsWith('.js') || fullPath.endsWith('.css')) && !SKIP_FILES.has(file)) {
                let content = fs.readFileSync(fullPath, 'utf8');
                let original = content;
                for (let r of replacements) {
                    if (r.regex.testá(content)) {
                        content = content.replace(r.regex, r.replacement);
                    }
                }
                if (content !== original) {
                    fs.writeFileSync(fullPath, content, 'utf8');
                    totalFilesChanged++;
                }
            }
        }
    });
}

processDirectory(directoryPath);
console.log('Total files changed:', totalFilesChanged);

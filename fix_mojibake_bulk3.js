const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname);

const replacements = [
    // Verb past tense -ó
    { regex: /ingres\uFFFD\b/g, replacement: 'ingresó' },
    { regex: /archivar\uFFFD\b/g, replacement: 'archivará' },
    { regex: /limpiar\uFFFD\b/g, replacement: 'limpiará' },
    { regex: /Ocurri\uFFFD\b/g, replacement: 'Ocurrió' },
    { regex: /ocurri\uFFFD\b/g, replacement: 'ocurrió' },
    { regex: /seleccion\uFFFD\b/g, replacement: 'seleccionó' },
    { regex: /seguir\uFFFD\b/g, replacement: 'seguirá' },
    { regex: /equivoc\uFFFD\b/g, replacement: 'equivocó' },
    { regex: /dictar\uFFFD\b/g, replacement: 'dictará' },
    { regex: /dar\uFFFD\b/g, replacement: 'dará' },
    { regex: /carg\uFFFD\b/g, replacement: 'cargó' },
    { regex: /Volver\uFFFD\b/g, replacement: 'Volverá' },
    { regex: /encontr\uFFFD\b/g, replacement: 'encontró' },
    { regex: /encontrar\uFFFD\b/g, replacement: 'encontrará' },
    { regex: /fall\uFFFD\b/g, replacement: 'falló' },
    { regex: /anular\uFFFD\b/g, replacement: 'anulará' },
    { regex: /Ser\uFFFD\b/g, replacement: 'Será' },
    { regex: /buscar\uFFFD\b/g, replacement: 'buscará' },
    { regex: /asignar\uFFFD\b/g, replacement: 'asignará' },
    { regex: /cambi\uFFFD\b/g, replacement: 'cambió' },
    { regex: /inyectar\uFFFD\b/g, replacement: 'inyectará' },
    // Day abbreviations
    { regex: /Mi\uFFFD\b/g, replacement: 'Mié' },
    { regex: /\uFFFDrcoles/g, replacement: 'ércoles' },
    { regex: /\uFFFDb\b/g, replacement: 'áb' },
    // Interrogative openers
    { regex: /\uFFFDAtenci/g, replacement: '¡Atenci' },
    { regex: /\uFFFDEst\uFFFDs/g, replacement: '¿Estás' },
    { regex: /\uFFFDEst/g, replacement: '¿Est' },
    { regex: /\uFFFDEn/g, replacement: '¿En' },
    { regex: /\uFFFDTu/g, replacement: '¡Tu' },
    { regex: /\uFFFDías\b/g, replacement: 'ías' },
    // Short pronoun
    { regex: /\b\uFFFDl\b/g, replacement: 'él' },
    // qu? -> qué
    { regex: /qu\uFFFD\b/g, replacement: 'qué' },
    { regex: /Qu\uFFFD\b/g, replacement: 'Qué' },
    // More words
    { regex: /ARP\uFFFD/g, replacement: 'ARPÓ' },
    { regex: /GESTI\uFFFD/g, replacement: 'GESTIÓ' },
    { regex: /Gestái\uFFFD/g, replacement: 'Gestáió' },
    { regex: /gestái\uFFFD/g, replacement: 'gestáió' },
    { regex: /Aqu\uFFFD\b/g, replacement: 'Aquí' },
    { regex: /aqu\uFFFD\b/g, replacement: 'aquí' },
    { regex: /inyectar\uFFFD/g, replacement: 'inyectará' },
    { regex: /T\uFFFD\b/g, replacement: 'Tú' },
    { regex: /As\uFFFD\b/g, replacement: 'Así' },
    { regex: /as\uFFFD\b/g, replacement: 'así' },
    { regex: /S\uFFFD\b/g, replacement: 'Sé' },
    { regex: /Din\uFFFD/g, replacement: 'Diná' },
    { regex: /\uFFFDmico/g, replacement: 'ámico' }
];

let totalFilesChanged = 0;

function processDirectory(directory) {
    fs.readdirSync(directory).forEach(file => {
        const fullPath = path.join(directory, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (file !== 'node_modules' && file !== '.git') {
                processDirectory(fullPath);
            }
        } else {
            if (fullPath.endsWith('.html') || fullPath.endsWith('.js') || fullPath.endsWith('.css')) {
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

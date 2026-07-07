const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname);

// SAFE Dictionary of bad patterns to fix using literal \uFFFD without any ? quantifiers
const replacements = [
    { regex: /Gesti\uFFFDn/g, replacement: 'Gestión' },
    { regex: /gesti\uFFFDn/g, replacement: 'gestión' },
    { regex: /Petici\uFFFDn/g, replacement: 'Petición' },
    { regex: /petici\uFFFDn/g, replacement: 'petición' },
    { regex: /Men\uFFFD/g, replacement: 'Menú' },
    { regex: /men\uFFFD/g, replacement: 'menú' },
    { regex: /ARP\uFFFDN/g, replacement: 'ARPÓN' },
    { regex: /Arp\uFFFDn/g, replacement: 'Arpón' },
    { regex: /arp\uFFFDn/g, replacement: 'arpón' },
    { regex: /cronol\uFFFDgicamente/g, replacement: 'cronológicamente' },
    { regex: /Atenci\uFFFDn/g, replacement: 'Atención' },
    { regex: /atenci\uFFFDn/g, replacement: 'atención' },
    { regex: /Edici\uFFFDn/g, replacement: 'Edición' },
    { regex: /habitaci\uFFFDn/g, replacement: 'habitación' },
    { regex: /Exportaci\uFFFDn/g, replacement: 'Exportación' },
    { regex: /Conexi\uFFFDn/g, replacement: 'Conexión' },
    { regex: /d\uFFFDa/g, replacement: 'día' },
    { regex: /D\uFFFDas/g, replacement: 'Días' },
    { regex: /D\uFFFDa/g, replacement: 'Día' },
    { regex: /a\uFFFDos/g, replacement: 'años' },
    { regex: /a\uFFFDo/g, replacement: 'año' },
    { regex: /Categor\uFFFDa/g, replacement: 'Categoría' },
    { regex: /versi\uFFFDn/g, replacement: 'versión' },
    { regex: /Descripci\uFFFDn/g, replacement: 'Descripción' },
    { regex: /S\uFFFDbado/g, replacement: 'Sábado' },
    { regex: /Mi\uFFFDrcoles/g, replacement: 'Miércoles' },
    { regex: /\uFFFDxito/g, replacement: 'éxito' },
    { regex: /autom\uFFFDticamente/g, replacement: 'automáticamente' },
    { regex: /\uFFFDltimo/g, replacement: 'último' },
    { regex: /M\uFFFDnimo/g, replacement: 'Mínimo' },
    { regex: /M\uFFFDximo/g, replacement: 'Máximo' },
    { regex: /c\uFFFDdigo/g, replacement: 'código' },
    { regex: /est\uFFFD/g, replacement: 'está' },
    { regex: /est\uFFFDn/g, replacement: 'están' },
    { regex: /Raz\uFFFDn/g, replacement: 'Razón' },
    { regex: /acci\uFFFDn/g, replacement: 'acción' },
    { regex: /selecci\uFFFDn/g, replacement: 'selección' },
    { regex: /A\uFFFDn/g, replacement: 'Aún' },
    { regex: /\uFFFDDeseas/g, replacement: '¿Deseas' },
    { regex: /\uFFFDEstas/g, replacement: '¿Estás' },
    { regex: /\uFFFDEst\uFFFDas/g, replacement: '¿Estás' },
    { regex: /Est\uFFFDs/g, replacement: 'Estás' },
    { regex: /\uFFFDQu\uFFFD/g, replacement: '¿Qué' },
    { regex: /Qu\uFFFD/g, replacement: 'Qué' },
    { regex: /A\uFFFDan/g, replacement: 'Aún' }, 
    { regex: /AA\uFFFDn/g, replacement: 'Aún' },
    { regex: /Opci\uFFFDn/g, replacement: 'Opción' },
    { regex: /opci\uFFFDn/g, replacement: 'opción' },
    { regex: /Pr\uFFFDxima/g, replacement: 'Próxima' },
    { regex: /pr\uFFFDxima/g, replacement: 'próxima' },
    { regex: /B\uFFFDsqueda/g, replacement: 'Búsqueda' }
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
                    if (r.regex.test(content)) {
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

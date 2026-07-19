const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname);

const replacements = [
    { regex: /ACu\uFFFDntos/g, replacement: '¿Cuántos' },
    { regex: /ACu\uFFFDl/g, replacement: '¿Cuál' },
    { regex: /A\uFFFDíade/g, replacement: 'Añade' },
    { regex: /a\uFFFDíade/g, replacement: 'añade' },
    { regex: /S\uFFFDlo/g, replacement: 'Sólo' },
    { regex: /s\uFFFDlo/g, replacement: 'sólo' },
    { regex: /desempe\uFFFDo/g, replacement: 'desempeño' },
    { regex: /Dise\uFFFDo/g, replacement: 'Diseño' },
    { regex: /dise\uFFFDo/g, replacement: 'diseño' },
    { regex: /m\uFFFDxima/g, replacement: 'máxima' },
    { regex: /N\uFFFDmero/g, replacement: 'Número' },
    { regex: /n\uFFFDmero/g, replacement: 'número' },
    { regex: /SELECCI\uFFFDN/g, replacement: 'SELECCIÓN' },
    { regex: /ACCI\uFFFDN/g, replacement: 'ACCIÓN' },
    { regex: /t\uFFFDtulo/g, replacement: 'título' },
    { regex: /T\uFFFDtulo/g, replacement: 'Título' },
    { regex: /MA\uFFFDANA/g, replacement: 'MAÑANA' },
    { regex: /ADMINISTRACI\uFFFDN/g, replacement: 'ADMINISTRACIÓN' },
    { regex: /fotograf\uFFFDía/g, replacement: 'fotografía' },
    { regex: /EST\uFFFDS/g, replacement: 'ESTÁS' },
    { regex: /D\uFFFDA\b/g, replacement: 'DÍA' },
    { regex: /m\uFFFDgicamente/g, replacement: 'mágicamente' },
    { regex: /Desc\uFFFDrgalo/g, replacement: 'Descárgalo' },
    { regex: /m\uFFFDquina/g, replacement: 'máquina' },
    { regex: /ver\uFFFDía/g, replacement: 'vería' },
    { regex: /f\uFFFDjate/g, replacement: 'fíjate' },
    { regex: /podr\uFFFDía/g, replacement: 'podría' },
    { regex: /Cl\uFFFDsico/g, replacement: 'Clásico' },
    { regex: /cl\uFFFDsico/g, replacement: 'clásico' },
    { regex: /p\uFFFDdio/g, replacement: 'pódio' }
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

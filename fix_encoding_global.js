const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname);

// Dictionary of bad patterns to fix
const replacements = [
    { regex: /Gestión/g, replacement: 'Gestión' },
    { regex: /petición/g, replacement: 'petición' },
    { regex: /Petición/g, replacement: 'Petición' },
    { regex: /Razón/g, replacement: 'Razón' },
    { regex: /RazA\.ón/g, replacement: 'Razón' },
    { regex: /ércoles/g, replacement: 'ércoles' },
    { regex: /Miércoles/g, replacement: 'Miércoles' },
    { regex: /día/g, replacement: 'día' },
    { regex: /d\\u00eda/g, replacement: 'día' },
    { regex: /A\\u00fan/g, replacement: 'Aún' },
    { regex: /Aún/g, replacement: 'Aún' },
    { regex: /a\\u00f1o/g, replacement: 'año' },
    { regex: /�/g, replacement: '�' },
    { regex: /�/g, replacement: '�' },
    { regex: /�/g, replacement: '�' },
    { regex: /�\u00ad/g, replacement: '�' },
    { regex: /�/g, replacement: '�' },
    { regex: /Petici\?n/g, replacement: 'Petición' },
    { regex: /cronol\?gicamente/g, replacement: 'cronológicamente' },
    { regex: /cronológicamente/g, replacement: 'cronológicamente' },
    { regex: /Razón/g, replacement: 'Razón' },
    { regex: /acción/g, replacement: 'acción' },
    { regex: /selección/g, replacement: 'selección' },
    { regex: /Edición/g, replacement: 'Edición' },
    { regex: /Edición/g, replacement: 'Edición' },
    { regex: /Exportación/g, replacement: 'Exportación' },
    { regex: /Exportación/g, replacement: 'Exportación' },
    { regex: /Conexión/g, replacement: 'Conexión' },
    { regex: /Conexión/g, replacement: 'Conexión' },
    { regex: /¡Atención/g, replacement: '¡Atención' },
    { regex: /Atención/g, replacement: 'Atención' },
    { regex: /habitación/g, replacement: 'habitación' },
    { regex: /Sábado/g, replacement: 'Sábado' },
    { regex: /Días/g, replacement: 'Días' },
    { regex: /Días/g, replacement: 'Días' },
    { regex: /d\?a/g, replacement: 'día' },
    { regex: /Categor\?a/g, replacement: 'Categoría' },
    { regex: /Categoría/g, replacement: 'Categoría' },
    { regex: /ías/g, replacement: 'ías' },
    { regex: /versión/g, replacement: 'versión' },
    { regex: /Configuración/g, replacement: 'Configuración' },
    { regex: /Configuración/g, replacement: 'Configuración' },
    { regex: /Descripción/g, replacement: 'Descripción' },
    { regex: /está al día/g, replacement: 'está al día' },
    { regex: /A\xef\xbf\xbdAtención!/g, replacement: '¡Atención!' }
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
                    console.log('File changed on 3rd pass:', file);
                    fs.writeFileSync(fullPath, content, 'utf8');
                    totalFilesChanged++;
                }
            }
        }
    });
}

processDirectory(directoryPath);
console.log('Total files changed:', totalFilesChanged);

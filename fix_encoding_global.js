const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname);

// Dictionary of bad patterns to fix
const replacements = [
    { regex: /Gesti�n/g, replacement: 'Gesti�n' },
    { regex: /petici�n/g, replacement: 'petici�n' },
    { regex: /Petici�n/g, replacement: 'Petici�n' },
    { regex: /Raz�n/g, replacement: 'Raz�n' },
    { regex: /RazA\.A3n/g, replacement: 'Raz�n' },
    { regex: /�rcoles/g, replacement: '�rcoles' },
    { regex: /Mi�rcoles/g, replacement: 'Mi�rcoles' },
    { regex: /d�a/g, replacement: 'd�a' },
    { regex: /d\\u00eda/g, replacement: 'd�a' },
    { regex: /A\\u00fan/g, replacement: 'A�n' },
    { regex: /A�n/g, replacement: 'A�n' },
    { regex: /a\\u00f1o/g, replacement: 'a�o' },
    { regex: /�/g, replacement: '�' },
    { regex: /�/g, replacement: '�' },
    { regex: /�/g, replacement: '�' },
    { regex: /�\u00ad/g, replacement: '�' },
    { regex: /�/g, replacement: '�' },
    { regex: /Petici\?n/g, replacement: 'Petici�n' },
    { regex: /cronol\?gicamente/g, replacement: 'cronol�gicamente' },
    { regex: /cronol�gicamente/g, replacement: 'cronol�gicamente' },
    { regex: /Raz�n/g, replacement: 'Raz�n' },
    { regex: /acci�n/g, replacement: 'acci�n' },
    { regex: /selecci�n/g, replacement: 'selecci�n' },
    { regex: /Edici�n/g, replacement: 'Edici�n' },
    { regex: /Edici�n/g, replacement: 'Edici�n' },
    { regex: /Exportaci�n/g, replacement: 'Exportaci�n' },
    { regex: /Exportaci�n/g, replacement: 'Exportaci�n' },
    { regex: /Conexi�n/g, replacement: 'Conexi�n' },
    { regex: /Conexi�n/g, replacement: 'Conexi�n' },
    { regex: /�Atenci�n/g, replacement: '�Atenci�n' },
    { regex: /Atenci�n/g, replacement: 'Atenci�n' },
    { regex: /habitaci�n/g, replacement: 'habitaci�n' },
    { regex: /S�bado/g, replacement: 'S�bado' },
    { regex: /D�as/g, replacement: 'D�as' },
    { regex: /D�as/g, replacement: 'D�as' },
    { regex: /d\?a/g, replacement: 'd�a' },
    { regex: /Categor\?a/g, replacement: 'Categor�a' },
    { regex: /Categor�a/g, replacement: 'Categor�a' },
    { regex: /�as/g, replacement: '�as' },
    { regex: /versi�n/g, replacement: 'versi�n' },
    { regex: /Configuraci�n/g, replacement: 'Configuraci�n' },
    { regex: /Configuraci�n/g, replacement: 'Configuraci�n' },
    { regex: /Descripci�n/g, replacement: 'Descripci�n' },
    { regex: /estA al d�a/g, replacement: 'est� al d�a' },
    { regex: /A\xef\xbf\xbdAtenci�n!/g, replacement: '�Atenci�n!' }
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

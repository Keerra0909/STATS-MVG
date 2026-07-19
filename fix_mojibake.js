const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname);

// Comprehensive dictionary of Mojibake to correct Spanish characters
const replacements = [
    // Double-encoded UTF-8 interpreted as Latin-1
    { regex: /á/g, replacement: 'á' },
    { regex: /é/g, replacement: 'é' },
    { regex: /Ã\xAD/g, replacement: 'í' },
    { regex: /ó/g, replacement: 'ó' },
    { regex: /ú/g, replacement: 'ú' },
    { regex: /ñ/g, replacement: 'ñ' },
    { regex: /Ã\x81/g, replacement: 'Á' },
    { regex: /Ã\x89/g, replacement: 'É' },
    { regex: /Ã\x8D/g, replacement: 'Í' },
    { regex: /Ã\x93/g, replacement: 'Ó' },
    { regex: /Ã\x9A/g, replacement: 'Ú' },
    { regex: /Ã\x91/g, replacement: 'Ñ' },
    
    // Literal ón, ércoles, etc. from older corruptions
    { regex: /ón/g, replacement: 'ón' },
    { regex: /ércoles/g, replacement: 'ércoles' },
    { regex: /A\u00fan/g, replacement: 'Aún' }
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

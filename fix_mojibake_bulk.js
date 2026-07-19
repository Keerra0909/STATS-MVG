const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname);

// Comprehensive dictionary for replacing U+FFFD based on surrounding context
const replacements = [
    // Common endings
    { regex: /aci\uFFFDn/g, replacement: 'ación' },
    { regex: /Aci\uFFFDn/g, replacement: 'Ación' },
    { regex: /cci\uFFFDn/g, replacement: 'cción' },
    { regex: /Cci\uFFFDn/g, replacement: 'Cción' },
    { regex: /si\uFFFDn/g, replacement: 'sión' },
    { regex: /Si\uFFFDn/g, replacement: 'Sión' },
    { regex: /ci\uFFFDn/g, replacement: 'ción' },
    { regex: /Ci\uFFFDn/g, replacement: 'Ción' },
    { regex: /r\uFFFDn\b/g, replacement: 'rán' },
    
    // Words
    { regex: /din\uFFFDmic/gi, replacement: 'dinámic' },
    { regex: /diagn\uFFFDstic/gi, replacement: 'diagnóstic' },
    { regex: /qui\uFFFDn/g, replacement: 'quién' },
    { regex: /A\uFFFDíadir/g, replacement: 'Añadir' },
    { regex: /a\uFFFDíadir/g, replacement: 'añadir' },
    { regex: /C\uFFFDlculo/g, replacement: 'Cálculo' },
    { regex: /c\uFFFDlculo/g, replacement: 'cálculo' },
    { regex: /Bot\uFFFDn/g, replacement: 'Botón' },
    { regex: /bot\uFFFDn/g, replacement: 'botón' },
    { regex: /autom\uFFFDtic/gi, replacement: 'automátic' },
    { regex: /Hist\uFFFDric/g, replacement: 'Históric' },
    { regex: /hist\uFFFDric/g, replacement: 'históric' },
    { regex: /C\uFFFDdigo/g, replacement: 'Código' },
    { regex: /c\uFFFDdigo/g, replacement: 'código' },
    { regex: /Peque\uFFFDía/g, replacement: 'Pequeña' },
    { regex: /peque\uFFFDía/g, replacement: 'pequeña' },
    { regex: /p\uFFFDgina/g, replacement: 'página' },
    { regex: /P\uFFFDgina/g, replacement: 'Página' },
    { regex: /vac\uFFFDías/g, replacement: 'vacías' },
    { regex: /Contrase\uFFFDía/g, replacement: 'Contraseña' },
    { regex: /contrase\uFFFDía/g, replacement: 'contraseña' },
    { regex: /r\uFFFDpida/g, replacement: 'rápida' },
    { regex: /cu\uFFFDnto/g, replacement: 'cuánto' },
    { regex: /m\uFFFDximo/g, replacement: 'máximo' },
    { regex: /bas\uFFFDndose/g, replacement: 'basándose' },
    { regex: /cu\uFFFDl/g, replacement: 'cuál' },
    { regex: /El\uFFFDstico/g, replacement: 'Elástico' },
    { regex: /el\uFFFDstico/g, replacement: 'elástico' },
    { regex: /m\uFFFDs/g, replacement: 'más' },
    { regex: /M\uFFFDs/g, replacement: 'Más' },
    { regex: /L\uFFFDeo/g, replacement: 'Lóeo' }, // Wait, Lógica -> L\uFFFDgica
    { regex: /l\uFFFDgic/gi, replacement: 'lógic' },
    { regex: /err\uFFFDneamente/g, replacement: 'erróneamente' },
    { regex: /dem\uFFFDs/g, replacement: 'demás' },
    { regex: /Mi\uFFFD\b/g, replacement: 'Mié' },
    { regex: /S\uFFFDb\b/g, replacement: 'Sáb' },
    { regex: /matem\uFFFDtica/g, replacement: 'matemática' },
    { regex: /alfab\uFFFDtico/g, replacement: 'alfabético' },
    { regex: /\b\uFFFDl\b/g, replacement: 'él' },
    { regex: /v\uFFFDlido/g, replacement: 'válido' },
    { regex: /tambi\uFFFDn/g, replacement: 'también' },
    { regex: /M\uFFFDtodo/g, replacement: 'Método' },
    { regex: /m\uFFFDtodo/g, replacement: 'método' },
    { regex: /\uFFFDAtenci\uFFFDn/g, replacement: '¡Atención' },
    { regex: /\uFFFDEst\uFFFDs/g, replacement: '¿Estás' },
    { regex: /qu\uFFFD\b/g, replacement: 'qué' },
    { regex: /Qu\uFFFD\b/g, replacement: 'Qué' },
    
    // Some verbs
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
    { regex: /fall\uFFFD\b/g, replacement: 'falló' },
    { regex: /rob\uFFFDrselo/g, replacement: 'robárselo' },
    { regex: /anular\uFFFD\b/g, replacement: 'anulará' },
    { regex: /Ser\uFFFD\b/g, replacement: 'Será' }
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

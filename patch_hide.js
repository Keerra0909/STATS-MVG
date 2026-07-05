const fs = require('fs');
let content = fs.readFileSync('historico_v2.js', 'utf8');
content = content.replace(
    'Object.keys(data).forEach(key => {\n            const exc = data[key];',
    'Object.keys(data).forEach(key => {\n            const exc = data[key];\n\n            // Ocultar excepciones automticas de vacaciones/dia libre del panel visual\n            if (exc && exc.type && exc.type.startsWith(''Aprobado:'')) return;'
);
fs.writeFileSync('historico_v2.js', content);

const fs = require('fs');

const htmlFiles = ['index.html','historico.html','historico_v2.html','live_historico.html','live_historico_check.html','old_historico.html','peticiones.html','preview_express.html'];

const replacements = [
    // "qu? lobby" -> "qué lobby"
    [/qu\uFFFD /g, 'qué '],
    [/qu\uFFFD\b/g, 'qué'],
    // "aqu?" -> "aquí"
    [/aqu\uFFFD\b/g, 'aquí'],
    [/Aqu\uFFFD\b/g, 'Aquí'],
    // "T?" -> "Tú"
    [/\(T\uFFFD\)/g, '(Tú)'],
    // Future tense verbs
    [/buscar\uFFFD\b/g, 'buscará'],
    [/encontrar\uFFFD\b/g, 'encontrará'],
    [/encontr\uFFFD\b/g, 'encontró'],
    [/asignar\uFFFD\b/g, 'asignará'],
    [/cambi\uFFFD\b/g, 'cambió'],
    [/dar\uFFFD\b/g, 'dará'],
    [/Ser\uFFFD\b/g, 'Será'],
    [/seguir\uFFFD\b/g, 'seguirá'],
    [/anular\uFFFD\b/g, 'anulará'],
    [/registrar\uFFFD\b/g, 'registrará'],
    // Other
    [/\b\uFFFDl\b/g, 'él'],
    [/GestáiA3n/g, 'Gestión'],
];

for (const f of htmlFiles) {
    let c = fs.readFileSync(f, 'utf8');
    const before = (c.match(/\uFFFD/g)||[]).length;
    for (const [regex, replacement] of replacements) {
        c = c.replace(regex, replacement);
    }
    const after = (c.match(/\uFFFD/g)||[]).length;
    fs.writeFileSync(f, c, 'utf8');
    if (before > 0 || after > 0) console.log(f, before, '->', after);
}

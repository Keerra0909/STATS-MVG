const fs = require('fs');

function patchFile(file) {
    let content = fs.readFileSync(file, 'utf8');

    // 1. Add NO SHOW to the dropdowns in HTML and JS
    if (content.includes('<option value="NEW MEMBER">NEW MEMBER</option>')) {
        content = content.replace(
            '<option value="NEW MEMBER">NEW MEMBER</option>',
            '<option value="NEW MEMBER">NEW MEMBER</option>\n                            <option value="NO SHOW">NO SHOW</option>'
        );
        content = content.replace(
            '<option value="NEW MEMBER">NEW MEMBER</option>\n    <option value="REPETIDA">REPETIDA</option>',
            '<option value="NEW MEMBER">NEW MEMBER</option>\n    <option value="NO SHOW">NO SHOW</option>\n    <option value="REPETIDA">REPETIDA</option>'
        );
    }
    
    // 2. Add NO SHOW to LEFT_ORDER in app.js
    if (content.includes("['BENEFICIARIO', 'EXTENSIONS', 'NEW MEMBER', 'REPETIDA', 'SOCIO']")) {
        content = content.replace(
            /\['BENEFICIARIO', 'EXTENSIONS', 'NEW MEMBER', 'REPETIDA', 'SOCIO'\]/g,
            "['BENEFICIARIO', 'EXTENSIONS', 'NEW MEMBER', 'NO SHOW', 'REPETIDA', 'SOCIO']"
        );
    }

    fs.writeFileSync(file, content, 'utf8');
    console.log('Patched ' + file);
}

['index.html', 'app.js', 'peticiones.js', 'peticiones.html'].forEach(file => {
    if (fs.existsSync(file)) {
        patchFile(file);
    }
});

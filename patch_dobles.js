const fs = require('fs');

function patchFile(file) {
    let content = fs.readFileSync(file, 'utf8');

    // 1. Remove DOBLES from dropdowns
    if (content.includes('<option value="DOBLES">DOBLES</option>')) {
        content = content.replace(/.*<option value="DOBLES">DOBLES<\/option>.*\n/g, '');
    }
    
    // 2. Remove DOBLES from any JS arrays if it was there
    // We didn't add it to LEFT_ORDER, wait, was it in there? No.
    // Let's check if it exists in any other place.
    // In our previous search, DOBLES was only in dropdowns.

    fs.writeFileSync(file, content, 'utf8');
    console.log('Patched ' + file);
}

['index.html', 'app.js', 'peticiones.js', 'peticiones.html'].forEach(file => {
    if (fs.existsSync(file)) {
        patchFile(file);
    }
});

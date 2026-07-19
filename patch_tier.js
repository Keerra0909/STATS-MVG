const fs = require('fs');

const files = ['historico_v2.js', 'combined_testá.js'];

files.forEach(file => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');
        const oldText = /<b>Prioridad:<\/b> En la asignacin de descansos extra, los <b>Novatos<\/b> siempre tienen preferencia sobre los veteranos\.<\/p>/g;
        const newText = '<b>Prioridad:</b> En la asignacin de descansos extra, la preferencia se basa en el <b>Tier</b> del usuario.</p>';
        
        // Let's use a simpler match to avoid encoding issues
        const regex = /<b>Prioridad:<\/b> En la asignaci[^<]*n de descansos extra, los <b>Novatos<\/b> siempre tienen preferencia sobre los veteranos\.<\/p>/g;
        
        if (content.match(regex)) {
            content = content.replace(regex, newText);
            fs.writeFileSync(file, content, 'utf8');
            console.log('Updated tier text in ' + file);
        } else {
            console.log('Could not match regex in ' + file);
        }
    }
});

const fs = require('fs');
const glob = require('glob');

const files = ['app.js', 'live_historico.js', 'historico_v2.js', 'peticiones_v3.js', 'app_restáored.js', 'combined_testá.js'];

// The safe local date generator
const safeLocalDate = "((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(new Date())";

files.forEach(file => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');
        
        // Replace `new Date().toISOString().split('T')[0]`
        const regex1 = /new Date\(\)\.toISOString\(\)\.split\('T'\)\[0\]/g;
        // Replace `today.toISOString().slice(0,10)`
        const regex2 = /today\.toISOString\(\)\.slice\(0,\s*10\)/g;
        // Replace `d.toISOString().split('T')[0]`
        const regex3 = /d\.toISOString\(\)\.split\('T'\)\[0\]/g;

        content = content.replace(regex1, safeLocalDate);
        content = content.replace(regex2, "((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(today)");
        content = content.replace(regex3, "((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(d)");

        fs.writeFileSync(file, content, 'utf8');
        console.log('Patched dates in ' + file);
    }
});

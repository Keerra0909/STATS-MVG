const fs = require('fs');
let html = fs.readFileSync('vendors_main.html', 'utf8');
const lines = html.split('\n');
let scriptIndex = -1;
for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('firebaseConfig')) {
        console.log("Found logic starting near line:", i);
        let start = i;
        while (start > 0 && !lines[start].includes('<script')) start--;
        let end = i;
        while (end < lines.length && !lines[end].includes('</script>')) end++;
        fs.writeFileSync('temp_vendors_script.js', lines.slice(start + 1, end).join('\n'), 'utf8');
        break;
    }
}

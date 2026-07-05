const fs = require('fs');
const content = fs.readFileSync('historico.html', 'utf8');
const start = content.indexOf('<div class="glass-panel" style="max-height: 85vh; display: flex; flex-direction: column;">');
const end = content.indexOf('</div>', content.indexOf('</tbody>', start));
console.log(content.substring(start, end + 6));

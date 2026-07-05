const fs = require('fs');
let html = fs.readFileSync('historico.html', 'utf8');
html = html.replace(/id=.D\ufffdashTbody./g, 'id="dashTbody"');
html = html.replace(/id=.D\xef\xbf\xbdashTbody./g, 'id="dashTbody"');
html = html.replace(/id=.D.ashTbody./g, 'id="dashTbody"');
fs.writeFileSync('historico.html', html, 'utf8');


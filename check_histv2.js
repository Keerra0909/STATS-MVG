const fs = require('fs');
let content = fs.readFileSync('historico_v2.js', 'utf8');
if (content.includes('history_sessions')) {
    console.log("YES, it has history_sessions");
} else {
    console.log("NO history_sessions");
}

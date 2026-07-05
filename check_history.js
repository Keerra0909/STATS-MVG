const fs = require('fs');
let content = fs.readFileSync('app_backup.js', 'utf8');
const start = content.indexOf('db.ref(\'history_sessions/\'');
if (start !== -1) {
    console.log(content.substring(start - 800, start + 800));
} else {
    const start2 = content.indexOf('history_sessions');
    console.log(content.substring(start2 - 800, start2 + 800));
}

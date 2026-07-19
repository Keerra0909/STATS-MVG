const fs = require('fs');
let content = fs.readFileSync('historico.js', 'utf8');
content = content.replace('let currentUser = currentUserData && currentUserData.firstName ? currentUserData.firstName.toUpperCase() : \'\';', 'let currentUser = currentUserData && currentUserData.firstName ? currentUserData.firstName.toUpperCase() : \'\';\nwindow.currentUser = currentUser;');
content = content.replace('let currentUserUid = currentUserData && currentUserData.employeeId ? currentUserData.employeeId : null;', 'let currentUserUid = currentUserData && currentUserData.employeeId ? currentUserData.employeeId : null;\nwindow.currentUserUid = currentUserUid;');
fs.writeFileSync('historico.js', content, 'utf8');
console.log('patched window.currentUser');

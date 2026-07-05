const fs = require('fs');
let js = fs.readFileSync('historico_v2.js', 'utf8');

js = js.replace(
    /if \(isVendedoresPage && currentUser && req\.name\.trim\(\)\.toUpperCase\(\) !== currentUser\) \{\s*return;\s*\}/g,
    if (isVendedoresPage) {
            if (req.employeeId && window.currentUserUid) {
                if (req.employeeId !== window.currentUserUid) return;
            } else if (currentUser && req.name.trim().toUpperCase() !== currentUser) {
                return;
            }
        }
);

fs.writeFileSync('historico_v2.js', js, 'utf8');

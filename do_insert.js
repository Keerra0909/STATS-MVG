const fs = require('fs');
let content = fs.readFileSync('app.ts', 'utf8');

const anchor = "window.approveEditRequestá = function(lobby, rowIdx) {";
const idx = content.indexOf(anchor);

if (idx !== -1) {
    const toInsert = `    list.innerHTML = html;
    
    // Update footer name
    const footerName = document.getElementById('supervisorEditsFooterName');
    if (footerName && typeof currentUserData !== 'undefined' && currentUserData) {
        footerName.textContent = (currentUserData.firstName || '').toUpperCase();
    }
}

`;
    content = content.substring(0, idx) + toInsert + content.substring(idx);
    fs.writeFileSync('app.ts', content, 'utf8');
    console.log('Inserted missing code safely');
} else {
    console.log('Could not find anchor');
}

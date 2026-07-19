const fs = require('fs');
let appJs = fs.readFileSync('app.js', 'utf8');

const helperCode = `
window.getCurrentUserInitials = function() {
    try {
        let userData = JSON.parse(localStorage.getItem('powerline_current_user'));
        if (userData && userData.firstName) {
            let first = userData.firstName.trim().charAt(0).toUpperCase();
            let last = (userData.lastName || '').trim().charAt(0).toUpperCase();
            return (first + last) || '';
        }
    } catch (e) {}
    return '';
};
`;

if (!appJs.includes('getCurrentUserInitials')) {
    appJs = helperCode + appJs;
}

// 1. btnSaveReport
appJs = appJs.replace(
    /reportsData\.push\({ room: '', id: repId, reason: reason }\);/g,
    `reportsData.push({ room: '', id: repId, reason: reason, addedBy: window.getCurrentUserInitials() });`
);
appJs = appJs.replace(
    /reportsData\.push\({ room: room, id: repId, reason: reason }\);/g,
    `reportsData.push({ room: room, id: repId, reason: reason, addedBy: window.getCurrentUserInitials() });`
);

// 2. btnSaveDiamante
appJs = appJs.replace(
    /diamantesData\.push\({ room: room, time: time, reminded: false }\);/g,
    `diamantesData.push({ room: room, time: time, reminded: false, addedBy: window.getCurrentUserInitials() });`
);

// 3. renderReports action cells
// For general reasons
appJs = appJs.replace(
    /actionCell = `<div style="display:flex;align-items:center;gap:4px;justify-content:center;">\$\{editBtn\}\$\{delBtn\}<\/div>`;/g,
    `let authorBadge = rep.addedBy ? \`<span style="font-size:0.65rem; color:var(--text-muted); border:1px solid rgba(255,255,255,0.1); padding:1px 3px; border-radius:4px; margin-right:4px;" title="Agregado por">\${rep.addedBy}</span>\` : '';\n                    actionCell = \`<div style="display:flex;align-items:center;gap:4px;justify-content:center;">\${authorBadge}\${editBtn}\${delBtn}</div>\`;`
);

// For LATE CHECKOUT
appJs = appJs.replace(
    /<div style="display:flex;align-items:center;gap:4px;justify-content:center;">\s*<select onchange="saveCheckoutTime\(\$\{rep\.originalIdx\}/g,
    `<div style="display:flex;align-items:center;gap:4px;justify-content:center;">
                            \${rep.addedBy ? \`<span style="font-size:0.65rem; color:var(--text-muted); border:1px solid rgba(255,255,255,0.1); padding:1px 3px; border-radius:4px; margin-right:4px;" title="Agregado por">\${rep.addedBy}</span>\` : ''}
                            <select onchange="saveCheckoutTime(\${rep.originalIdx}`
);

// For EARLIES DE MAÑANA
appJs = appJs.replace(
    /<div style="display:flex; align-items:center; gap:6px;">\s*\$\{contactInfo\}/g,
    `<div style="display:flex; align-items:center; gap:6px;">
                                \${rep.addedBy ? \`<span style="font-size:0.65rem; color:var(--text-muted); border:1px solid rgba(255,255,255,0.1); padding:1px 3px; border-radius:4px; margin-right:4px;" title="Agregado por">\${rep.addedBy}</span>\` : ''}
                                \${contactInfo}`
);

// 4. renderDiamantes action cell
appJs = appJs.replace(
    /<td><button class="btn-delete" onclick="deleteDiamante/g,
    `<td>
                \${d.addedBy ? \`<span style="font-size:0.65rem; color:var(--text-muted); border:1px solid rgba(255,255,255,0.1); padding:1px 3px; border-radius:4px; margin-right:4px;" title="Agregado por">\${d.addedBy}</span>\` : ''}
                <button class="btn-delete" onclick="deleteDiamante`
);

fs.writeFileSync('app.js', appJs, 'utf8');
console.log('Author initials patched successfully.');

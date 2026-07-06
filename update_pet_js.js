const fs = require('fs');
let content = fs.readFileSync('peticiones_v3.js', 'utf8');

// Replace Empty State Supervisor
content = content.replace(
    /tbody\.innerHTML = `<tr.*No hay peticiones.*<\/tr>`;/g,
    'tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state-premium"><div class="empty-state-icon-wrapper"><i class="fa-solid fa-inbox"></i></div><h3>No hay peticiones ${currentTabSupervisor}</h3><p>Todo al día. Las nuevas solicitudes aparecerán aquí en tiempo real.</p></div></td></tr>`;'
);

// Replace Badge Classes & Structure in Supervisor Render
content = content.replace(
    /const typeBadge = .*/g,
    'const typeBadge = "type-pill";'
);
content = content.replace(
    /let statusBadge = 'badge-pending';/g,
    "let statusBadge = 'status-pill pendiente';"
);
content = content.replace(
    /if \(req\.status === 'APROBADA'\) { statusBadge = 'badge-approved'; statusIcon = 'fa-check'; }/g,
    "if (req.status === 'APROBADA') { statusBadge = 'status-pill aprobada'; statusIcon = 'fa-check'; }"
);
content = content.replace(
    /if \(req\.status === 'RECHAZADA'\) { statusBadge = 'badge-rejected'; statusIcon = 'fa-xmark'; }/g,
    "if (req.status === 'RECHAZADA') { statusBadge = 'status-pill rechazada'; statusIcon = 'fa-xmark'; }"
);
content = content.replace(
    /<div class="rep-info">/g,
    '<div class="vendor-name-cell">'
);
content = content.replace(
    /<div class="rep-avatar" style="background: #f8fafc;">\$\{init\}<\/div>/g,
    '<div class="avatar-bubble">${init}</div>'
);
content = content.replace(
    /<span class="badge \$\{typeBadge\}"><i class="fa-solid \$\{typeIcon\}"><\/i> \$\{typeStr\}<\/span>/g,
    '<span class="${typeBadge}">${typeStr}</span>'
);
content = content.replace(
    /<span class="badge \$\{statusBadge\}"><i class="fa-solid \$\{statusIcon\}"><\/i> \$\{req\.status\}<\/span>/g,
    '<span class="${statusBadge}">${req.status}</span>'
);
content = content.replace(
    /class="btn btn-primary" title="Editar".*?>/g,
    'class="action-btn-sm edit" title="Editar">'
);
content = content.replace(
    /class="btn btn-primary" title="Aprobar".*?>/g,
    'class="action-btn-sm edit" style="background: #10b981;" title="Aprobar">'
);
content = content.replace(
    /class="btn btn-danger" title="Rechazar".*?>/g,
    'class="action-btn-sm delete" title="Rechazar">'
);
content = content.replace(
    /class="btn btn-danger" title="Borrar".*?>/g,
    'class="action-btn-sm delete" title="Borrar">'
);
content = content.replace(
    /class="btn btn-secondary".*?Revertir<\/button>/g,
    'class="action-btn-sm revert"><i class="fa-solid fa-rotate-left"></i> Revertir</button>'
);

fs.writeFileSync('peticiones_v3.js', content, 'utf8');
console.log('Updated peticiones_v3.js rendering for supervisor');

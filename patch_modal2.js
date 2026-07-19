const fs = require('fs');
const glob = require('fs').readdirSync('.');

const htmlFiles = glob.filter(f => f.endsWith('.html') || f === 'components.js');

htmlFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;

    // 1. Fix the Aúntiguedad label
    // It looks like: >Aúntig...edad (Meses)<
    const antigRegex = />Aúntig[^<]+edad \(Meses\)<\/label>/g;
    if (content.match(antigRegex)) {
        content = content.replace(antigRegex, '>Aúntig\u00FCedad (Meses)</label>');
        changed = true;
    }

    // 2. Fix the buttons layout and color
    // Find the whole footer div
    // Unescaped (HTML files)
    const oldFooterHtml = /<div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem;">[\s\S]*?id="userModalDeleteSection"[\s\S]*?<\/div>\s*<\/div>/;
    if (content.match(oldFooterHtml) && file !== 'components.js') {
        const newFooter = `<div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;">
                                    <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                                        <button onclick="closeUserModal()" class="btn" style="background: #64748b; border: none; color: white; padding: 0.6rem 1.2rem; border-radius: 6px;">Cancelar</button>
                                        <button onclick="saveUserModal()" class="btn btn-primary" style="background: #10b981; border: none; color: white; padding: 0.6rem 1.2rem; border-radius: 6px;">Guardar</button>
                                    </div>
                                    <div style="display: none; align-items: center; justify-content: flex-end; gap: 0.5rem;" id="userModalDeleteSection">
                                        <button type="button" id="btnUnlockDeleteUser" onclick="toggleDeleteUserLock()" style="background: transparent; border: 1px solid #475569; border-radius: 6px; padding: 0.5rem; cursor: pointer; color: var(--text-muted);" title="Desbloquear Borrado">&#x1F512;</button>
                                        <button type="button" id="btnDeleteUser" onclick="deleteUserFromModal()" disabled style="background: #ef4444; border: none; color: white; padding: 0.6rem 1.2rem; border-radius: 6px; cursor: not-allowed; transition: opacity 0.3s; opacity: 0.5;">Eliminar Usuario</button>
                                    </div>
                                </div>`;
        content = content.replace(oldFooterHtml, newFooter);
        changed = true;
    }

    // Escaped (components.js)
    if (file === 'components.js') {
        const pieces = content.split('<div style=\\"display: flex; justify-content: space-between; align-items: center; margin-top: 1rem;\\">');
        if (pieces.length === 2) {
            const footerAndRestá = pieces[1];
            const endOfFooterIndex = footerAndRestá.indexOf('</div>\\n                            </div>\\n                        </div>"');
            
            if (endOfFooterIndex !== -1) {
                const restá = footerAndRestá.substring(endOfFooterIndex);
                const newFooterJs = `<div style=\\"display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;\\">\\n                                    <div style=\\"display: flex; gap: 1rem; justify-content: flex-end;\\">\\n                                        <button onclick=\\"closeUserModal()\\" class=\\"btn\\" style=\\"background: #64748b; border: none; color: white; padding: 0.6rem 1.2rem; border-radius: 6px;\\">Cancelar</button>\\n                                        <button onclick=\\"saveUserModal()\\" class=\\"btn btn-primary\\" style=\\"background: #10b981; border: none; color: white; padding: 0.6rem 1.2rem; border-radius: 6px;\\">Guardar</button>\\n                                    </div>\\n                                    <div style=\\"display: none; align-items: center; justify-content: flex-end; gap: 0.5rem;\\" id=\\"userModalDeleteSection\\">\\n                                        <button type=\\"button\\" id=\\"btnUnlockDeleteUser\\" onclick=\\"toggleDeleteUserLock()\\" style=\\"background: transparent; border: 1px solid #475569; border-radius: 6px; padding: 0.5rem; cursor: pointer; color: var(--text-muted);\\" title=\\"Desbloquear Borrado\\">&#x1F512;</button>\\n                                        <button type=\\"button\\" id=\\"btnDeleteUser\\" onclick=\\"deleteUserFromModal()\\" disabled style=\\"background: #ef4444; border: none; color: white; padding: 0.6rem 1.2rem; border-radius: 6px; cursor: not-allowed; transition: opacity 0.3s; opacity: 0.5;\\">Eliminar Usuario</button>\\n                                    </div>\\n                                </div>`;
                content = pieces[0] + newFooterJs + restá;
                changed = true;
            }
        }
    }

    if (changed) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Patched ' + file);
    }
});

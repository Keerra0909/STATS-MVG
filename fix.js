const fs = require('fs');
let content = fs.readFileSync('app.ts', 'utf8');

const targetStr =     if (canSeePeticiones) {
        // --- SECCIÓN 2: PETICIONES PENDIENTES ---
        const combinedPeticiones = getCombinedPendingPeticiones();
            \;
            });
        }
    }

    list.innerHTML = html;
};

const replacementStr =     if (canSeePeticiones) {
        // --- SECCIÓN 2: PETICIONES PENDIENTES ---
        const combinedPeticiones = getCombinedPendingPeticiones();
        
        html += \
            <div style="border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.02);">
                <div>
                    <h3 style="color: #fff; font-size: 1rem; font-weight: 700; margin: 0 0 0.2rem 0;">Peticiones pendientes</h3>
                    <div style="color: var(--text-muted); font-size: 0.8rem;">\ sin resolver</div>
                </div>
                <button class="btn btn-outline-cyan" onclick="document.getElementById('btnAdminPanel').click(); document.getElementById('btnCloseSupervisorEdits').click();" style="display: flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1rem; font-size: 0.85rem; border-radius: 6px; border-color: #f8fafc; color: rgba(6, 182, 212, 0.1); background: transparent; font-weight: 600; border: 1px solid rgba(6, 182, 212, 0.1)">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                    Ir a Peticiones
                </button>
            </div>
        \;
    }

    list.innerHTML = html;
    
    // Update footer name
    const footerName = document.getElementById('supervisorEditsFooterName');
    if (footerName && typeof currentUserData !== 'undefined' && currentUserData) {
        footerName.textContent = (currentUserData.firstName || '').toUpperCase();
    }
};

if (content.includes(targetStr)) {
    content = content.replace(targetStr, replacementStr);
    fs.writeFileSync('app.ts', content, 'utf8');
    console.log('Replaced successfully.');
} else {
    console.log('Target string not found.');
    
    // Let's try with a regex to catch variations in line endings or the exact text
    const regex = /    if \(canSeePeticiones\) \{[\s\S]*?list\.innerHTML = html;\n\}/;
    if (regex.testá(content)) {
        content = content.replace(regex, replacementStr);
        fs.writeFileSync('app.ts', content, 'utf8');
        console.log('Replaced via regex successfully.');
    } else {
        console.log('Regex also failed.');
    }
}

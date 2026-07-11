const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

// The original right group content:
const searchString = `<div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
            <button id="themeToggleBtn" class="btn btn-outline-yellow" title="Modo Oscuro/Claro" style="font-size: 1rem; padding: 0.3rem; border-radius: 50%; width: 35px; height: 35px; display:flex; align-items:center; justify-content:center;">&#x1F319;</button>
            <button id="btnSettings" class="btn btn-outline-purple" style="display: none !important;" title="Configuraci&#xF3;n" style="font-size: 1rem; padding: 0.3rem; border-radius: 50%; width: 35px; height: 35px; display:flex; align-items:center; justify-content:center;">&#x2699;&#xFE0F;</button>
            <button id="btnLogout" class="btn btn-outline-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; font-weight: bold;">&#x1F6AA; Salir</button>
            <button id="btnSupervisorBell" class="btn btn-outline-orange" title="Peticiones de Edici&#xF3;n" style="position: relative; border-radius: 50%; font-size: 1rem; width: 35px; height: 35px; display: flex; align-items: center; justify-content: center; padding: 0; display: none;">
                &#x1F514;
                <span id="supervisorBellBadge" style="position: absolute; top: -5px; right: -5px; background: #ef4444; color: white; border-radius: 50%; font-size: 0.8rem; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; font-weight: bold; display: none;">0</span>
            </button>
            <button id="btnAdminPanel" class="btn btn-outline-yellow" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; font-weight: bold;">&#x1F4C2; Paneles</button>
            <button id="btnGuardarProgreso" class="btn btn-outline-cyan" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem;"><svg width="14" height="14" style="margin-right:5px;vertical-align:middle;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>Guardar</button>
            <input type="text" id="inputConfirmDone" placeholder="Escribe DONE..." style="display: none; padding: 0.4rem; border-radius: 6px; border: 1px solid var(--border-color); text-align: center; width: 100px; font-weight: bold; font-size: 0.8rem;">
            <button id="btnNewDay" class="btn btn-solid-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem;"><svg width="14" height="14" style="margin-right:5px;vertical-align:middle;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="M9 16l2 2 4-4"></path></svg>Finalizar D&#xED;a</button>
        </div>`;

const newString = `<div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
            <button id="btnAdminPanel" class="btn btn-outline-yellow" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; font-weight: bold;">&#x1F4C2; Paneles</button>
            <button id="themeToggleBtn" class="btn btn-outline-yellow" title="Modo Oscuro/Claro" style="font-size: 1rem; padding: 0.3rem; border-radius: 50%; width: 35px; height: 35px; display:flex; align-items:center; justify-content:center;">&#x1F319;</button>
            <button id="btnSettings" class="btn btn-outline-purple" style="display: none !important;" title="Configuraci&#xF3;n" style="font-size: 1rem; padding: 0.3rem; border-radius: 50%; width: 35px; height: 35px; display:flex; align-items:center; justify-content:center;">&#x2699;&#xFE0F;</button>
            <button id="btnSupervisorBell" class="btn btn-outline-orange" title="Peticiones de Edici&#xF3;n" style="position: relative; border-radius: 50%; font-size: 1rem; width: 35px; height: 35px; display: flex; align-items: center; justify-content: center; padding: 0; display: none; margin-right: 1.5rem;">
                &#x1F514;
                <span id="supervisorBellBadge" style="position: absolute; top: -5px; right: -5px; background: #ef4444; color: white; border-radius: 50%; font-size: 0.8rem; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; font-weight: bold; display: none;">0</span>
            </button>
            
            <button id="btnGuardarProgreso" class="btn btn-outline-cyan" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem;"><svg width="14" height="14" style="margin-right:5px;vertical-align:middle;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>Guardar</button>
            <input type="text" id="inputConfirmDone" placeholder="Escribe DONE..." style="display: none; padding: 0.4rem; border-radius: 6px; border: 1px solid var(--border-color); text-align: center; width: 100px; font-weight: bold; font-size: 0.8rem;">
            <button id="btnNewDay" class="btn btn-solid-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; margin-right: 1.5rem;"><svg width="14" height="14" style="margin-right:5px;vertical-align:middle;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="M9 16l2 2 4-4"></path></svg>Finalizar D&#xED;a</button>
            
            <button id="btnLogout" class="btn btn-outline-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; font-weight: bold;">&#x1F6AA; Salir</button>
        </div>`;

if (content.includes(searchString)) {
    content = content.replace(searchString, newString);
    fs.writeFileSync('index.html', content, 'utf8');
    console.log('Successfully patched index.html');
} else {
    console.log('Could not find the exact target string to patch.');
}

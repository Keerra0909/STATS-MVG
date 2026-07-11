const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

// The original logout button in the second flex div
const logoutBtnStr = '            <button id="btnLogout" class="btn btn-outline-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; font-weight: bold;">&#x1F6AA; Salir</button>';

// Remove it from the second div
content = content.replace(logoutBtnStr, '');

// The target to append to in the first flex div
const currentUserStr = '<span id="currentUserDisplay" title="Haz clic para cambiar de vendedor" style="color: #60a5fa; font-size: 0.85rem; font-weight: 700; border-left: 1px solid #2D2D2D; padding-left: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 4px;">&#x1F464; <span id="currentUserName">Vendedor</span></span>';

// The new logout button (added right next to it)
const newLogoutBtn = `            <button id="btnLogout" class="btn btn-outline-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; font-weight: bold; margin-left: 0.5rem;">&#x1F6AA; Salir</button>`;

if (content.includes(currentUserStr)) {
    content = content.replace(currentUserStr, currentUserStr + '\n' + newLogoutBtn);
    fs.writeFileSync('index.html', content, 'utf8');
    console.log('Successfully patched index.html');
} else {
    console.log('Could not find currentUserStr');
}

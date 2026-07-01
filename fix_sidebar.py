import codecs

with codecs.open('auth.js', 'r', encoding='utf-8') as f:
    content = f.read()

profile_func = """
function updateSidebarProfile() {
    if (!currentUserData) return;
    const avatarEl = document.getElementById('sidebarAvatar');
    const nameEl = document.getElementById('sidebarUserName');
    const roleEl = document.getElementById('sidebarUserRole');
    if (!nameEl) return;
    
    let displayName = currentUserData.firstName || 'Usuario';
    let initial = displayName.charAt(0).toUpperCase();
    
    let displayRole = 'VENDEDOR';
    let role = (currentUserData.role || '').toLowerCase();
    
    if (role === 'supervisor' || role === 'gerente') {
        displayRole = 'ADMIN';
    } else if (role === 'mod') {
        displayRole = 'VENDEDOR ⭐';
    } else {
        displayRole = role.toUpperCase();
    }
    
    if (avatarEl) avatarEl.textContent = initial;
    if (nameEl) nameEl.textContent = displayName;
    if (roleEl) roleEl.textContent = displayRole;
}
"""

if "function updateSidebarProfile()" not in content:
    content = content.replace("// ---- State ----", profile_func + "\n// ---- State ----")
    content = content.replace("const btnSelectSupervisores = document.getElementById('btnSelectSupervisores');", "updateSidebarProfile();\n              const btnSelectSupervisores = document.getElementById('btnSelectSupervisores');")
    content = content.replace("const savedLobby = localStorage.getItem('powerline_current_lobby');", "updateSidebarProfile();\n                          const savedLobby = localStorage.getItem('powerline_current_lobby');")

    with codecs.open('auth.js', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Sidebar profile logic added.")
else:
    print("Sidebar profile logic already exists.")


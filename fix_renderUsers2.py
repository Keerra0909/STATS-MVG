import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

target_str = '''const sortedKeys = Object.keys(currentUsersManagementData).sort((a, b) => {
            const userA = currentUsersManagementData[a];
            const userB = currentUsersManagementData[b];
            
            const activeA = userA.isActive === false ? 0 : 1;
            const activeB = userB.isActive === false ? 0 : 1;
            
            if (activeA !== activeB) {
                return activeB - activeA; // Activos primero (1 > 0)
            }
            
            const nameA = (userA.fullName || userA.firstName || '').toUpperCase();
            const nameB = (userB.fullName || userB.firstName || '').toUpperCase();
            return nameA.localeCompare(nameB);
        });

        sortedKeys.forEach(uid => {
            const u = currentUsersManagementData[uid];
            
            // Si no tiene fullName, mostramos una etiqueta de "Pendiente" o su viejo firstName
            let fullName = u.fullName || <span style="color: #ef4444; font-size: 0.85rem; font-style: italic;">(Actualizar) </span>;'''

replacement = '''const sortedKeys = Object.keys(currentUsersManagementData).sort((a, b) => {
            const userA = currentUsersManagementData[a];
            const userB = currentUsersManagementData[b];
            
            const activeA = userA.isActive === false ? 0 : 1;
            const activeB = userB.isActive === false ? 0 : 1;
            
            if (activeA !== activeB) {
                return activeB - activeA; // Activos primero (1 > 0)
            }
            
            const isSupA = userA.role === 'supervisor' ? 1 : 0;
            const isSupB = userB.role === 'supervisor' ? 1 : 0;
            if (isSupA !== isSupB) {
                return isSupB - isSupA;
            }
            
            const nameA = (userA.fullName || userA.firstName || '').toUpperCase();
            const nameB = (userB.fullName || userB.firstName || '').toUpperCase();
            return nameA.localeCompare(nameB);
        });

        let vendorCount = 1;
        sortedKeys.forEach(uid => {
            const u = currentUsersManagementData[uid];
            
            let numPrefix = '';
            if (u.role !== 'supervisor') {
                numPrefix = <span style="color: #9ca3af; margin-right: 8px;">#</span>;
                vendorCount++;
            }
            
            // Si no tiene fullName, mostramos una etiqueta de "Pendiente" o su viejo firstName
            let fullName = numPrefix + (u.fullName || <span style="color: #ef4444; font-size: 0.85rem; font-style: italic;">(Actualizar) </span>);'''

if target_str in text:
    new_text = text.replace(target_str, replacement)
    with open('historico.js', 'w', encoding='utf-8') as f:
        f.write(new_text)
    print('Successfully updated renderUsers sorting and numbering.')
else:
    print('String not found.')

with open('app.ts', 'r', encoding='utf-8') as f:
    ts = f.read()

# 1. Inject permission logic into initTables
old_loop = """    for(let i = 0; i < MAIN_ROWS; i++) {
        const tr = document.createElement('tr');
        tr.innerHTML = `"""

new_loop = """    for(let i = 0; i < MAIN_ROWS; i++) {
        const rowName = (mainData[i].name || '').toUpperCase();
        const _cRole = (typeof currentUserData !== 'undefined' && currentUserData) ? (currentUserData.role || '').toLowerCase() : '';
        const _cName = (typeof currentUserData !== 'undefined' && currentUserData) ? (currentUserData.firstName || '').toUpperCase() : '';
        const isPrivileged = (_cRole === 'admin' || _cRole === 'gerente' || _cRole === 'supervisor' || _cRole === 'mod');
        const isNameLocked = (!isPrivileged && rowName !== '' && rowName !== _cName);
        const disabledNameAttr = isNameLocked ? `disabled title="Solo ${rowName} o un moderador puede modificar este campo" style="opacity:0.8; cursor:not-allowed;"` : '';

        const tr = document.createElement('tr');
        tr.innerHTML = `"""
ts = ts.replace(old_loop, new_loop)

# 2. Inject disabledNameAttr into the select
old_select = """<select class="input-name" data-index="${i}">${typeof buildNameOptions === 'function' ? buildNameOptions(mainData[i].name) : '<option value="">-</option>'}</select>"""
new_select = """<select class="input-name" data-index="${i}" ${disabledNameAttr}>${typeof buildNameOptions === 'function' ? buildNameOptions(mainData[i].name) : '<option value="">-</option>'}</select>"""
ts = ts.replace(old_select, new_select)

# 3. Fix the renderMainTable bug in askTeApunto
ts = ts.replace("renderMainTable();", "initTables();")

with open('app.ts', 'w', encoding='utf-8') as f:
    f.write(ts)

import os
import re

APP_JS = "app.js"
AUTH_JS = "auth.js"

# --- AUTH.JS ---
with open(AUTH_JS, "r", encoding="utf-8") as f:
    auth_content = f.read()

# 1. Update _appStart to fetch users
app_start_search = """function _appStart() {"""
app_start_replace = """window.allActiveUsers = [];

function _appStart() {
    // Fetch all active users
    if (typeof firebase !== 'undefined' && firebase.database) {
        firebase.database().ref('users').once('value').then(snap => {
            const users = snap.val();
            if (users) {
                Object.values(users).forEach(u => {
                    if (u.isActive !== false && u.firstName) {
                        const n = u.firstName.toUpperCase().trim();
                        if (!window.allActiveUsers.includes(n)) {
                            window.allActiveUsers.push(n);
                        }
                    }
                });
                window.allActiveUsers.sort((a,b) => a.localeCompare(b));
            }
        }).catch(err => console.error("Error fetching users:", err)).finally(() => {
            _continueAppStart();
        });
    } else {
        _continueAppStart();
    }
}

function _continueAppStart() {"""
auth_content = auth_content.replace(app_start_search, app_start_replace)

# 2. Update buildNameOptions
build_name_search = """function buildNameOptions(selectedValue) {
    if (!currentUserData) return '<option value="">-</option>';
    const myName = (currentUserData.firstName || '').toUpperCase();
    let html = '<option value="">-</option>';

    // Always show the logged-in rep's own name first
    html += `<option value="${myName}" ${selectedValue === myName ? 'selected' : ''}>${myName}</option>`;

    // If the saved value is someone else (not the logged-in rep), show them as selected so it renders correctly
    if (selectedValue && selectedValue !== '' && selectedValue !== myName && selectedValue !== '__OTHER__') {
        html += `<option value="${selectedValue}" selected>${selectedValue}</option>`;
    }

    // Separator + Otro option
    html += '<option disabled>----------</option>';
    html += `<option value="__OTHER__">&#128101; Otro...</option>`;
    return html;
}"""
build_name_replace = """function buildNameOptions(selectedValue) {
    if (!currentUserData) return '<option value="">-</option>';
    let html = '<option value="">-</option>';

    if (window.allActiveUsers && window.allActiveUsers.length > 0) {
        window.allActiveUsers.forEach(name => {
            html += `<option value="${name}" ${selectedValue === name ? 'selected' : ''}>${name}</option>`;
        });
        
        // Ensure selected value exists even if it's inactive/missing
        if (selectedValue && selectedValue !== '' && !window.allActiveUsers.includes(selectedValue)) {
            html += `<option value="${selectedValue}" selected>${selectedValue}</option>`;
        }
    } else {
        const myName = (currentUserData.firstName || '').toUpperCase();
        html += `<option value="${myName}" ${selectedValue === myName ? 'selected' : ''}>${myName}</option>`;
        if (selectedValue && selectedValue !== '' && selectedValue !== myName) {
            html += `<option value="${selectedValue}" selected>${selectedValue}</option>`;
        }
    }
    
    return html;
}"""
auth_content = auth_content.replace(build_name_search, build_name_replace)

with open(AUTH_JS, "w", encoding="utf-8") as f:
    f.write(auth_content)


# --- APP.JS ---
with open(APP_JS, "r", encoding="utf-8") as f:
    app_content = f.read()

# 1. Update initTables Select2 initialization
init_select2_search = """        jQuery('.input-agency').select2({
            width: '100%',
            dropdownAutoWidth: true,
            minimumResultsForSearch: 0
        });"""
init_select2_replace = """        jQuery('.input-agency').select2({
            width: '100%',
            dropdownAutoWidth: true,
            minimumResultsForSearch: 0
        });
        jQuery('.input-name').select2({
            width: '100%',
            dropdownAutoWidth: true,
            minimumResultsForSearch: 0
        });"""
app_content = app_content.replace(init_select2_search, init_select2_replace)

# 2. Update .input-name event listener
name_listener_search = """    document.querySelectorAll('.input-name').forEach(select => {
        let previousValue = select.value;
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            const val = e.target.value;
            
            if (val === '__OTHER__') {
                // Open Firebase user picker — revert the select immediately
                e.target.value = previousValue;
                openUserPickerModal(idx, 'name');
                return;
            } else {
                mainData[idx].name = val;
                trackEnteredBy(idx, 'name');
            }
            
            const cell = e.target.closest('td');
            if (cell) {
                const lbl = cell.querySelector('.entered-by-label-name');
                if (lbl) {
                    lbl.textContent = mainData[idx].nameEnteredBy ? `(por ${mainData[idx].nameEnteredBy})` : '';
                }
            }
            
            previousValue = mainData[idx].name;
            saveRowToFirebase(idx);
            calculateAll();
        });
    });"""
name_listener_replace = """    if (typeof jQuery !== 'undefined') {
        jQuery('.input-name').on('select2:select', function(e) {
            const select = this;
            const idx = select.getAttribute('data-index');
            const val = select.value;
            
            mainData[idx].name = val;
            trackEnteredBy(idx, 'name');
            
            const cell = select.closest('td');
            if (cell) {
                const lbl = cell.querySelector('.entered-by-label-name');
                if (lbl) {
                    lbl.textContent = mainData[idx].nameEnteredBy ? `(por ${mainData[idx].nameEnteredBy})` : '';
                }
            }
            
            saveRowToFirebase(idx);
            calculateAll();
        });
    }"""
app_content = app_content.replace(name_listener_search, name_listener_replace)

# 3. Update patchRow logic for input-name
patch_row_search = """        const selName = tr.querySelector('.input-name');
        if (selName && active !== selName) {
            mainData[i].name = row.name;
            mainData[i].nameEnteredBy = row.nameEnteredBy;
            if (typeof buildNameOptions === 'function') {
                selName.innerHTML = buildNameOptions(row.name);
                selName.title = row.nameEnteredBy ? `Capturado por: ${row.nameEnteredBy}` : '';
            }
        }"""
patch_row_replace = """        const selName = tr.querySelector('.input-name');
        if (selName && active !== selName) {
            mainData[i].name = row.name;
            mainData[i].nameEnteredBy = row.nameEnteredBy;
            if (typeof buildNameOptions === 'function') {
                if (typeof jQuery !== 'undefined') {
                    jQuery(selName).empty().html(buildNameOptions(row.name)).val(row.name).trigger('change.select2');
                } else {
                    selName.innerHTML = buildNameOptions(row.name);
                }
                selName.title = row.nameEnteredBy ? `Capturado por: ${row.nameEnteredBy}` : '';
            }
        }"""
app_content = app_content.replace(patch_row_search, patch_row_replace)

with open(APP_JS, "w", encoding="utf-8") as f:
    f.write(app_content)

print("Done refactoring auth.js and app.js")

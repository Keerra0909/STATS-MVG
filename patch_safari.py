import os

APP_JS = "app.js"

with open(APP_JS, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update .input-name change listener
search_1 = """        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            const val = e.target.value;"""
replace_1 = """        select.addEventListener('change', (e) => {
            if (window._isProgrammaticNameUpdate) return;
            const idx = e.target.getAttribute('data-index');
            const val = e.target.value;"""
content = content.replace(search_1, replace_1)

# 2. Update patchRow
search_2 = """            if (typeof buildNameOptions === 'function') {
                selName.innerHTML = buildNameOptions(row.name);
                selName.title = row.nameEnteredBy ? `Capturado por: ${row.nameEnteredBy}` : '';
            }"""
replace_2 = """            if (typeof buildNameOptions === 'function') {
                window._isProgrammaticNameUpdate = true;
                selName.innerHTML = buildNameOptions(row.name);
                selName.title = row.nameEnteredBy ? `Capturado por: ${row.nameEnteredBy}` : '';
                setTimeout(() => { window._isProgrammaticNameUpdate = false; }, 50);
            }"""
content = content.replace(search_2, replace_2)

# 3. Update openUserPickerModal
search_3 = """                        if (sel && typeof buildNameOptions === 'function') {
                            sel.innerHTML = buildNameOptions(name);
                            sel.value = name;
                            sel.blur(); // Quitar foco para no interferir con patchRow"""
replace_3 = """                        if (sel && typeof buildNameOptions === 'function') {
                            window._isProgrammaticNameUpdate = true;
                            sel.innerHTML = buildNameOptions(name);
                            sel.value = name;
                            setTimeout(() => { sel.blur(); window._isProgrammaticNameUpdate = false; }, 50);"""
content = content.replace(search_3, replace_3)


with open(APP_JS, "w", encoding="utf-8") as f:
    f.write(content)

print("Done patching app.js")

import sys

with open('app.js', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Find function _attachFirebaseListeners() {
start_idx = text.find('function _attachFirebaseListeners() {')
if start_idx == -1:
    print("Could not find _attachFirebaseListeners")
    sys.exit(1)

# 2. Find function patchRow(i, row) { inside it
patch_start = text.find('    function patchRow(i, row) {', start_idx)
if patch_start == -1:
    print("Could not find patchRow")
    sys.exit(1)

# 3. Find the end of patchRow
# We know it ends at line 321, which is followed by:
#     // ── Render the table immediately
end_marker = '    // \u2500\u2500 Render the table immediately (fast) then fill with Firebase data \u2500\u2500'
patch_end = text.find(end_marker, patch_start)
if patch_end == -1:
    print("Could not find end of patchRow")
    # try another marker
    end_marker = '    // \u2500'
    patch_end = text.find('    initTables();', patch_start)
    if patch_end == -1:
        sys.exit(1)
    
    # backtrack to the end of the patchRow block
    patch_end = text.rfind('    }', patch_start, patch_end) + 5

patch_func = text[patch_start:patch_end].strip()

# Now remove it from _attachFirebaseListeners
text = text[:patch_start] + text[patch_end:]

# And insert it before _attachFirebaseListeners
insert_pos = text.find('function _attachFirebaseListeners() {')
text = text[:insert_pos] + patch_func + '\n\n' + text[insert_pos:]

# Now modify initTables
init_end = text.find('function initTables() {')
if init_end != -1:
    end_init = text.find('}', text.find('jQuery(\'.input-agency\').select2', init_end))
    if end_init != -1:
        # We find the closing brace of initTables
        # Actually it's better to just replace the last part
        target = "    if (typeof jQuery !== 'undefined') {\n        jQuery('.input-agency').select2({\n            width: '100%',\n            dropdownAutoWidth: true,\n            minimumResultsForSearch: 0\n        });\n        \n        // Listen to Select2 change event and trigger native change\n        // However, we already have a native change listener on .input-agency. \n        // We just need to make sure Select2 triggers it. Select2 does this automatically!\n    }\n}"
        replacement = "    if (typeof jQuery !== 'undefined') {\n        jQuery('.input-agency').select2({\n            width: '100%',\n            dropdownAutoWidth: true,\n            minimumResultsForSearch: 0\n        });\n    }\n\n    if (typeof patchRow === 'function') {\n        for(let i = 0; i < MAIN_ROWS; i++) {\n            patchRow(i, mainData[i]);\n        }\n    }\n}"
        text = text.replace(target, replacement)

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(text)
print("Success")

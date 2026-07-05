import re

with open('app.ts', 'r', encoding='utf-8') as f:
    ts = f.read()

# 1. Insert askTeApunto right before checkAutoLock
ask_fn = """
function askTeApunto(repName, callback) {
    if (!repName || repName.trim() === '') {
        if (callback) callback();
        return;
    }
    Swal.fire({
        title: '¿TE APUNTO?',
        text: '¿Deseas volver a anotarte en la lista?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí',
        cancelButtonText: 'No',
        background: '#0A0A0A',
        color: '#f8fafc',
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#ef4444'
    }).then((res) => {
        if (res.isConfirmed) {
            let found = false;
            for (let i = 0; i < MAIN_ROWS; i++) {
                if (mainData[i].name === '' && !mainData[i].locked) {
                    mainData[i].name = repName;
                    found = true;
                    saveRowToFirebase(i);
                    break;
                }
            }
            if (!found) {
                MAIN_ROWS++;
                let newRow = createEmptyRow();
                newRow.name = repName;
                mainData.push(newRow);
                saveRowToFirebase(mainData.length - 1);
            }
            renderMainTable();
        }
        if (callback) callback();
    });
}

function checkAutoLock(idx) {"""

if "function askTeApunto" not in ts:
    ts = ts.replace("function checkAutoLock(idx) {", ask_fn)


# 2. Patch checkAutoLock:
# It looks something like:
#        if (!row.exp) {
#            Swal.fire({
#                title: 'AFUE EXP. C.?', ...
#            }).then((result) => {
#                if (result.isConfirmed) { ... }
#                finalizeAutoLock();
#            });
#        } else {
#            finalizeAutoLock();
#        }
# We use regex to carefully find finalizeAutoLock() and replace it with askTeApunto(row.name, finalizeAutoLock);

# First fix the title and style of the modal for AutoLock (around line 525)
auto_modal_pattern = r"Swal\.fire\(\{\s*title:\s*['\"].*?FUE EXP.*?['\"],\s*icon:\s*'question',\s*showCancelButton:\s*true,.*?cancelButtonColor:\s*'#ef4444'\s*\}\)"
new_modal = """Swal.fire({
                title: '¿FUE EXP. C.?',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí',
                cancelButtonText: 'No',
                background: '#0A0A0A',
                color: '#f8fafc',
                confirmButtonColor: '#10b981',
                cancelButtonColor: '#ef4444'
            })"""
ts = re.sub(auto_modal_pattern, new_modal, ts, flags=re.DOTALL)

# Now, we need to find where finalizeAutoLock() and finalizeLock() are called inside those blocks.
# Let's just do a specific string replace for the callbacks.
ts = ts.replace("finalizeAutoLock();\n            });\n        } else {\n            finalizeAutoLock();", "askTeApunto(row.name, finalizeAutoLock);\n            });\n        } else {\n            askTeApunto(row.name, finalizeAutoLock);")

ts = ts.replace("finalizeLock();\n                });\n            } else {\n                finalizeLock();", "askTeApunto(mainData[idx].name, finalizeLock);\n                });\n            } else {\n                askTeApunto(mainData[idx].name, finalizeLock);")


with open('app.ts', 'w', encoding='utf-8') as f:
    f.write(ts)

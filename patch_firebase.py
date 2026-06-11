import re

with open('app.js', 'r', encoding='utf-8') as f:
    code = f.read()

firebase_setup = """// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyBzf_znz3q1cVKhHz7vyALo34lu37tbr48",
  authDomain: "powerline-mvg.firebaseapp.com",
  projectId: "powerline-mvg",
  storageBucket: "powerline-mvg.firebasestorage.app",
  messagingSenderId: "198261500020",
  appId: "1:198261500020:web:3d4086db3c54bf7fbc0921",
  databaseURL: "https://powerline-mvg-default-rtdb.firebaseio.com"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.database();
const dbRef = db.ref('sessions/' + GLOBAL_LOBBY + '/rows');

let windowIsApplyingRemote = false;

// Create empty array
let mainData = Array(MAIN_ROWS).fill(null).map(() => ({
    name: '',
    rooms: [''],
    agency: '',
    arpon: '',
    arponVentas: 0,
    ventas: 0,
    exp: false,
    locked: false,
    bb: false
}));

// Listen for remote changes
dbRef.on('value', (snapshot) => {
    const data = snapshot.val();
    if (data) {
        windowIsApplyingRemote = true;
        let needsCalculate = false;
        
        for (let i = 0; i < MAIN_ROWS; i++) {
            if (data[i] && JSON.stringify(data[i]) !== JSON.stringify(mainData[i])) {
                // If user is actively focused on an input in this row, skip it to prevent cursor jumping
                const activeEl = document.activeElement;
                const activeIdx = activeEl ? activeEl.getAttribute('data-index') : null;
                if (String(activeIdx) === String(i)) {
                    continue;
                }
                
                mainData[i] = data[i];
                needsCalculate = true;
                
                // Update DOM for this row safely
                const tr = document.querySelector("#mainTableBody tr:nth-child(" + (i + 1) + ")");
                if (tr) {
                    const inpName = tr.querySelector('.input-name');
                    if (inpName && document.activeElement !== inpName) inpName.value = data[i].name;
                    
                    const selAgency = tr.querySelector('.input-agency');
                    if (selAgency && document.activeElement !== selAgency) selAgency.value = data[i].agency;
                    
                    const selVentas = tr.querySelector('.input-ventas');
                    if (selVentas && document.activeElement !== selVentas) selVentas.value = data[i].ventas;
                    
                    const chkExp = tr.querySelector('.input-exp');
                    if (chkExp && document.activeElement !== chkExp) chkExp.checked = data[i].exp;
                    
                    const chkBb = tr.querySelector('.input-bb');
                    if (chkBb && document.activeElement !== chkBb) chkBb.checked = data[i].bb;
                    
                    const inpArpon = tr.querySelector('.input-arpon');
                    if (inpArpon && document.activeElement !== inpArpon) inpArpon.value = data[i].arpon;
                    
                    const arponVal = tr.querySelector('.arpon-stepper-val');
                    if (arponVal) arponVal.textContent = data[i].arponVentas || 1;
                    
                    // Re-render rooms for this row safely
                    const roomContainer = tr.querySelector('.room-inputs-container');
                    // Check if any room input is currently focused
                    let isRoomFocused = false;
                    if (roomContainer) {
                        roomContainer.querySelectorAll('.input-room').forEach(r => {
                            if (document.activeElement === r) isRoomFocused = true;
                        });
                        
                        if (!isRoomFocused) {
                            roomContainer.innerHTML = data[i].rooms.length > 0 ? 
                                data[i].rooms.map(r => "<input type='text' inputmode='numeric' pattern='[0-9]*' class='input-room' data-index='" + i + "' value='" + r + "'>").join('') : 
                                "<input type='text' inputmode='numeric' pattern='[0-9]*' class='input-room' data-index='" + i + "' value=''>";
                            
                            roomContainer.querySelectorAll('.input-room').forEach(input => {
                                input.addEventListener('input', (e) => {
                                    const idx = e.target.getAttribute('data-index');
                                    const container = e.target.closest('.room-inputs-container');
                                    updateRoomData(idx, container);
                                    saveRowToFirebase(idx);
                                    calculateAll();
                                });
                            });
                        }
                    }
                    
                    // Lock state
                    if (data[i].locked) {
                        tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {
                            el.disabled = true;
                            if(el.tagName === 'INPUT' || el.tagName === 'SELECT') {
                                el.style.background = 'rgba(255,255,255,0.05)';
                                el.style.border = '1px solid transparent';
                                el.style.color = '#9ca3af';
                            }
                        });
                        tr.style.opacity = '0.6';
                        tr.querySelector('.btn-lock').textContent = '✏️';
                    } else {
                        tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {
                            el.disabled = false;
                            el.style.background = '';
                            el.style.border = '';
                            el.style.color = '';
                        });
                        tr.style.opacity = '1';
                        tr.querySelector('.btn-lock').textContent = '💾';
                    }
                }
            }
        }
        
        if (needsCalculate) {
            calculateAll();
        }
        windowIsApplyingRemote = false;
    } else {
        // If Firebase is completely empty, initialize it with the local fallback OR the default empty data
        let savedSession = localStorage.getItem('powerline_current_session_' + GLOBAL_LOBBY);
        if (savedSession) {
            mainData = JSON.parse(savedSession);
        }
        dbRef.set(mainData);
    }
});

function saveRowToFirebase(idx) {
    if (windowIsApplyingRemote) return;
    db.ref('sessions/' + GLOBAL_LOBBY + '/rows/' + idx).set(mainData[idx]);
}
"""

# Replace the initial localStorage loading
pattern = r"let savedSession = localStorage\.getItem\('powerline_current_session_' \+ GLOBAL_LOBBY\);.*?bb: false\n\}\)\);"
code = re.sub(pattern, firebase_setup, code, flags=re.DOTALL)

# Insert saveRowToFirebase(idx) wherever mainData is modified inside event listeners that have idx
# We look for mainData[idx].property = ... followed by calculateAll()
code = re.sub(r"(mainData\[idx\][^;]+;)\s*(calculateAll\(\);)", r"\1\n            saveRowToFirebase(idx);\n            \2", code)

# For updateRoomData, it modifies mainData[idx].rooms. We intercept that in the input event:
# Wait, my regex above caught the input event? No, updateRoomData is a function call.
code = re.sub(r"(updateRoomData\(idx, container\);)\s*(calculateAll\(\);)", r"\1\n            saveRowToFirebase(idx);\n            \2", code)

# For arponVentas (steppers):
code = re.sub(r"(mainData\[idx\]\.arponVentas[^;]+;[^\n]+\n)\s*(calculateAll\(\);)", r"\1            saveRowToFirebase(idx);\n            \2", code)

# For toggleRowLock:
code = re.sub(r"(mainData\[idx\]\.locked = !mainData\[idx\]\.locked;[^\n]*\n(?:[^\n]*\n){0,15}?)\s*(calculateAll\(\);)", r"\1            saveRowToFirebase(idx);\n            \2", code)


with open('app.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Patch applied.")

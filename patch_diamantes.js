const fs = require('fs');



// --- 1. Fix app.js Diamante Logic ---

let appJs = fs.readFileSync('app.js', 'utf8');



// Fix open modal

const oldOpenDiamante = `var _btnOpenDiamanteModal = document.getElementById('btnOpenDiamanteModal');

if (_btnOpenDiamanteModal) _btnOpenDiamanteModal.addEventListener('click', () => {

    diamanteRoom.value = '';

    diamanteTime.value = '';

    diamanteModal.classList.remove('hidden');

    diamanteRoom.focus();

});`;



const newOpenDiamante = `var _btnOpenDiamanteModal = document.getElementById('btnOpenDiamanteModal');

if (_btnOpenDiamanteModal) _btnOpenDiamanteModal.addEventListener('click', () => {

    diamanteRoom.value = '';

    diamanteTime.value = '';

    if(diamanteTime.dispatchEvent) diamanteTime.dispatchEvent(new Event('change'));

    diamanteModal.classList.remove('hidden');

    diamanteRoom.focus();

});`;

appJs = appJs.replace(oldOpenDiamante, newOpenDiamante);



// Fix save modal (multiple rooms)

const oldSaveDiamante = `var _btnSaveDiamante = document.getElementById('btnSaveDiamante');

if (_btnSaveDiamante) _btnSaveDiamante.addEventListener('click', () => {

    let room = diamanteRoom.value.trim();

    let time = diamanteTime.value;

    if (room && time) {

        diamantesData.push({ room: room, time: time, reminded: false });

        renderDiamantes(); // Render immediately for instant local feedback

        saveDiamantesToFirebase(); // Persist to Firebase (all other clients update via listener)

        diamanteModal.classList.add('hidden');

    }

});`;



const newSaveDiamante = `var _btnSaveDiamante = document.getElementById('btnSaveDiamante');

if (_btnSaveDiamante) _btnSaveDiamante.addEventListener('click', () => {

    let roomStr = diamanteRoom.value.trim().toUpperCase();

    let time = diamanteTime.value;

    if (roomStr && time) {

        let rooms = roomStr.split(',').map(r => r.trim()).filter(r => r !== '');

        rooms.forEach(room => {

            diamantesData.push({ room: room, time: time, reminded: false });

        });

        renderDiamantes();

        saveDiamantesToFirebase();

        diamanteModal.classList.add('hidden');

    }

});`;

appJs = appJs.replace(oldSaveDiamante, newSaveDiamante);



fs.writeFileSync('app.js', appJs, 'utf8');

console.log('Fixed app.js');



// --- 2. Fix index.html ---

let indexHtml = fs.readFileSync('index.html', 'utf8');



// Change input type to text

indexHtml = indexHtml.replace(

    '<input type="number" inputmode="numeric" pattern="[0-9]*" id="diamanteRoom" class="premium-input" placeholder="Ej. 0812">',

    '<input type="text" id="diamanteRoom" class="premium-input" placeholder="Ej. 0812, 101, 102">'

);



// Fix Quote of the Day styling

const oldQuoteHTML = `<div style="grid-column: 1 / -1; text-align: center; margin-bottom: 1rem; padding: 1rem; background: rgba(0,0,0,0.2); border-radius: 12px; border: 1px dashed rgba(251, 191, 36, 0.3);">

            <div style="color:#fcd34d; font-size: 0.9rem; font-weight:bold; letter-spacing:2px; margin-bottom:0.5rem; display:flex; justify-content:center; align-items:center; gap:0.5rem;">

                <span>&#x1F4A1;</span> QUOTE OF THE DAY <span>&#x1F4A1;</span>

            </div>

            <div style="position: relative; display: inline-block; width: 80%; max-width: 800px;">

                <span style="position: absolute; left: -30px; top: -10px; font-size: 3rem; color: rgba(251, 191, 36, 0.2); font-family: serif;">"</span>

                <input type="text" id="inputQuote" placeholder="ESCRIBE AQUI LA FRASE DEL DIA..." style="background:transparent; border:none; color:#fbbf24; font-size:1.8rem; font-weight:bold; font-style:italic; text-align:center; width:100%; outline:none; text-shadow: 0 0 10px rgba(251, 191, 36, 0.4);">

                <span style="position: absolute; right: -30px; bottom: -20px; font-size: 3rem; color: rgba(251, 191, 36, 0.2); font-family: serif;">"</span>

            </div>

            <div id="quoteAuthorDisplay" style="color: var(--text-muted); font-size: 0.8rem; font-weight: normal; margin-top: 0.5rem; font-style: italic;"></div>

        </div>`;



const newQuoteHTML = `<div class="quote-container" style="grid-column: 1 / -1; text-align: center; margin-bottom: 1rem; padding: 1rem; background: var(--bg-elevated); border-radius: 12px; border: 1px dashed var(--border-color);">

            <div class="quote-header" style="font-size: 0.9rem; font-weight:bold; letter-spacing:2px; margin-bottom:0.5rem; display:flex; justify-content:center; align-items:center; gap:0.5rem;">

                <span>&#x1F4A1;</span> QUOTE OF THE DAY <span>&#x1F4A1;</span>

            </div>

            <div style="position: relative; display: inline-block; width: 80%; max-width: 800px;">

                <span class="quote-quotes" style="position: absolute; left: -30px; top: -10px; font-size: 3rem; font-family: serif;">"</span>

                <input type="text" id="inputQuote" class="quote-input" placeholder="ESCRIBE AQUI LA FRASE DEL DIA..." style="background:transparent; border:none; font-size:1.8rem; font-weight:bold; font-style:italic; text-align:center; width:100%; outline:none;">

                <span class="quote-quotes" style="position: absolute; right: -30px; bottom: -20px; font-size: 3rem; font-family: serif;">"</span>

            </div>

            <div id="quoteAuthorDisplay" style="color: var(--text-muted); font-size: 0.8rem; font-weight: normal; margin-top: 0.5rem; font-style: italic;"></div>

        </div>`;

indexHtml = indexHtml.replace(oldQuoteHTML, newQuoteHTML);



fs.writeFileSync('index.html', indexHtml, 'utf8');

console.log('Fixed index.html');



// --- 3. Update CSS ---

const cssAdditions = `



/* QUOTE OF THE DAY LIGHT/DARK MODE FIX */

.quote-container {

    box-shadow: inset 0 0 20px rgba(0,0,0,0.05);

}

.quote-header {

    color: var(--text-main);

}

.quote-quotes {

    color: var(--text-muted);

    opacity: 0.3;

}

.quote-input {

    color: var(--text-main) !important;

}

.quote-input::placeholder {

    color: var(--text-muted) !important;

    opacity: 0.5;

}

body.light-mode .quote-input {

    text-shadow: none !important;

}

body:not(.light-mode) .quote-input {

    text-shadow: 0 0 10px rgba(255, 255, 255, 0.1);

}

`;



['style-crm.css', 'style-crm-v2.css'].forEach(file => {

    let css = fs.readFileSync(file, 'utf8');

    if (!css.includes('.quote-input::placeholder')) {

        fs.appendFileSync(file, cssAdditions);

        console.log('Added CSS to ' + file);

    }

});


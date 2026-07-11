const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

// The line with Guardar has margin-left: auto added.
// It currently looks like:
// <button id="btnGuardarProgreso" class="btn btn-outline-cyan" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem;"><svg...

// Let's replace the Guardar button to have margin-left: auto
content = content.replace(
    '<button id="btnGuardarProgreso" class="btn btn-outline-cyan" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem;">',
    '<button id="btnGuardarProgreso" class="btn btn-outline-cyan" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; margin-left: auto;">'
);

// The line with Finalizar has margin-right: 1.5rem; added previously.
// <button id="btnNewDay" class="btn btn-solid-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; margin-right: 1.5rem;"><svg...

content = content.replace(
    '<button id="btnNewDay" class="btn btn-solid-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem; margin-right: 1.5rem;">',
    '<button id="btnNewDay" class="btn btn-solid-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem;">'
);

fs.writeFileSync('index.html', content, 'utf8');
console.log('Fixed button alignment');

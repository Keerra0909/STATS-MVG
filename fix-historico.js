const fs = require('fs');
let html = fs.readFileSync('historico.html', 'utf8');
const oldModals = fs.readFileSync('old_modals.txt', 'utf8');

// Insert the old modals right before <script src="historico.js
html = html.replace('<script src=\"historico.js', oldModals + '\n<script src=\"historico.js');
fs.writeFileSync('historico.html', html);
console.log('Restáored modals to historico.html');


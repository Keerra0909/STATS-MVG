const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

const btnStr = '<button id="btnOpenLinkModal" class="btn-action btn-outline-cyan" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">&#x1F517; Venta Link</button>';
content = content.replace(btnStr, ''); // remove from top

const oldTitle = '<h3 class="section-title text-center" style="margin-top: 0;">VENTAS DETALLE</h3>';
const newTitle = `<h3 class="section-title text-center" style="margin-top: 0; display: flex; justify-content: center; align-items: center; position: relative;">
    VENTAS DETALLE
    <button id="btnOpenLinkModal" class="btn-action btn-outline-cyan" style="position: absolute; right: 0; border-radius: 50%; padding: 0; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; font-size: 1rem;" title="Agregar Venta Link">
        &#x1F517;
    </button>
</h3>`;

content = content.replace(oldTitle, newTitle);

fs.writeFileSync('index.html', content, 'utf8');
console.log('Patched index.html for Venta Link button');

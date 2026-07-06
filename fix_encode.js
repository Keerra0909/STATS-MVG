const fs = require('fs');
let html = fs.readFileSync('vendedores.html', 'utf8');

// Encoding fixes
html = html.replace(/Días/g, 'Das');
html = html.replace(/Día/g, 'Da');
html = html.replace(/RazA.A3n/g, 'Razn');
html = html.replace(/Gestión/g, 'Gestin');
html = html.replace(/rApida/g, 'rpida');
html = html.replace(/A\u00fan/g, 'An');
html = html.replace(/¿Estás/g, 'Ests');
html = html.replace(/selecciA3n/g, 'seleccin');
html = html.replace(/acciA3n/g, 'accin');
html = html.replace(/Petición/g, 'Peticin');

// Tab Styling
const tabStyles = "\n" +
"        /* Pet Tabs Styling */\n" +
"        .pet-tabs {\n" +
"            display: flex;\n" +
"            background: rgba(0,0,0,0.2);\n" +
"            border-radius: 8px;\n" +
"            padding: 0.25rem;\n" +
"            gap: 0.25rem;\n" +
"            border: 1px solid rgba(255,255,255,0.05);\n" +
"        }\n" +
"        .pet-tab {\n" +
"            background: transparent;\n" +
"            color: #94a3b8;\n" +
"            border: none;\n" +
"            padding: 0.5rem 1rem;\n" +
"            border-radius: 6px;\n" +
"            cursor: pointer;\n" +
"            font-size: 0.85rem;\n" +
"            font-weight: 500;\n" +
"            transition: all 0.2s;\n" +
"            font-family: inherit;\n" +
"        }\n" +
"        .pet-tab:hover {\n" +
"            color: white;\n" +
"            background: rgba(255,255,255,0.05);\n" +
"        }\n" +
"        .pet-tab.active {\n" +
"            background: #f8fafc;\n" +
"            color: white;\n" +
"            box-shadow: 0 2px 4px rgba(0,0,0,0.2);\n" +
"        }\n";

if (!html.includes('.pet-tabs {')) {
    html = html.replace('</style>', tabStyles + '    </style>');
}

fs.writeFileSync('vendedores.html', html);
console.log('Fixed everything');

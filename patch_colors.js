const fs = require('fs');

const file = 'historico_v2.html';



if (fs.existsSync(file)) {

    let content = fs.readFileSync(file, 'utf8');

    

    content = content.replace(

        /<button id="btnDescargarHorario" onclick="exportarHorarioImagen\(\)" class="btn" style="[^"]*">[^<]+<\/button>/g,

        '<button id="btnDescargarHorario" onclick="exportarHorarioImagen()" class="btn" style="background: #10b981; border: none; color: white; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x1F4F8; Exportar a WhatsApp</button>'

    );

    

    content = content.replace(

        /<button id="btnGenerarHorario" class="btn" style="[^"]*">[^<]+<\/button>/g,

        '<button id="btnGenerarHorario" class="btn" style="background: #eab308; border: none; color: #111; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x26A1; Generar Horario</button>'

    );

    

    content = content.replace(

        /<button id="btnGuardarBorrador" onclick="saveDraftHorario\(\)" class="btn" style="[^"]*">[^<]+<\/button>/g,

        '<button id="btnGuardarBorrador" onclick="saveDraftHorario()" class="btn" style="background: #64748b; border: none; color: white; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x1F4BE; Guardar Borrador</button>'

    );

    

    content = content.replace(

        /<button id="btnPublicarHorario" onclick="saveAndPublishHorario\(\)" class="btn" style="[^"]*">[^<]+<\/button>/g,

        '<button id="btnPublicarHorario" onclick="saveAndPublishHorario()" class="btn" style="background: #8b5cf6; border: none; color: white; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px;">&#x1F4E2; Publicar Horario</button>'

    );

    

    fs.writeFileSync(file, content, 'utf8');

    console.log('Patched colors in ' + file);

}


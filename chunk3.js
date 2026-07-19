function renderVendedorPeticiones() {

    const tbody = document.getElementById('vendedorPeticionesBody');

    if (!tbody) return;

    tbody.innerHTML = '';

    

    if (!window.currentUser) return;

    

    const todayStr = new Date().toISOString().split('T')[0];

    

    // Filter for current user

    let myReqs = peticionesList.filter(r => {

        if (r.uid && window.currentUserUid) return r.uid === window.currentUserUid;

        if (r.name && window.currentUser) {

            const rName = r.name.toUpperCase();

            const cName = window.currentUser.toUpperCase();

            return rName === cName || rName.startsWith(cName + ' ');

        }

        return false;

    });

    

    // Filter active/archived

    myReqs = myReqs.filter(r => {

        const allDatesPast = r.dates.every(d => d < todayStr);

        return currentTabVendedor === 'activas' ? !allDatesPast : allDatesPast;

    });



    if (myReqs.length === 0) {

        tbody.innerHTML = '<tr><td colspan=\"5\" style=\"text-align: center; color: #9ca3af; padding: 2rem;\">No hay peticiones ' + currentTabVendedor + '</td></tr>';

        return;

    }



    myReqs.forEach(req => {

        const isVac = req.type === 'vacaciones';

        const typeHtml = isVac 

            ? '<span style=\"background:rgba(139, 92, 246, 0.15); color:#a78bfa; padding:6px 12px; border-radius:20px; font-size:0.8rem; font-weight:600;\"><i class=\"fa-solid fa-plane\"></i> Vacaciones</span>'

            : '<span style=\"background:rgba(59, 130, 246, 0.15); color:#60a5fa; padding:6px 12px; border-radius:20px; font-size:0.8rem; font-weight:600;\"><i class=\"fa-solid fa-umbrella-beach\"></i> Día Libre</span>';

            

        let statusHtml = '';

        if (req.status === 'APROBADA') {

            statusHtml = '<span style=\"background:rgba(16, 185, 129, 0.1); color:#10b981; border:1px solid rgba(16, 185, 129, 0.3); padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:bold; letter-spacing:1px;\">APROBADA</span>';

        } else if (req.status === 'RECHAZADA') {

            statusHtml = '<span style=\"background:rgba(239, 68, 68, 0.1); color:#ef4444; border:1px solid rgba(239, 68, 68, 0.3); padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:bold; letter-spacing:1px;\">RECHAZADA</span>';

        } else {

            statusHtml = '<span style=\"background:rgba(245, 158, 11, 0.1); color:#f59e0b; border:1px solid rgba(245, 158, 11, 0.3); padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:bold; letter-spacing:1px;\">PENDIENTE</span>';

        }

        

        let datesStr = '';

        if (req.dates.length === 1) {

            datesStr = req.dates[0];

        } else if (req.dates.length > 1) {

            datesStr = req.dates[0] + ' al ' + req.dates[req.dates.length - 1];

        }

        

        const tr = document.createElement('tr');

        tr.style = \"border-bottom:1px solid #252525; transition: background 0.2s;\";

        

        let actionsHtml = '<span style=\"color:#475569; font-size:0.8rem; font-style:italic;\">Inmodificable</span>';

        if (req.status === 'PENDIENTE') {

            actionsHtml = '<button style=\"background:#f8fafc; color:white; border:none; padding:6px 10px; border-radius:6px; cursor:pointer; font-size:0.9rem; margin-right:5px; transition:0.2s;\" onmouseover=\"this.style.background=\'#2563eb\'\" onmouseout=\"this.style.background=\'#f8fafc\'\" title=\"Editar\" onclick=\"editPeticion(\'' + req.id + '\')\">&#x270F;&#xFE0F;</button>' +

                          '<button style=\"background:#ef4444; color:white; border:none; padding:6px 10px; border-radius:6px; cursor:pointer; font-size:0.9rem; transition:0.2s;\" onmouseover=\"this.style.background=\'#dc2626\'\" onmouseout=\"this.style.background=\'#ef4444\'\" title=\"Eliminar\" onclick=\"deleteReq(\'' + req.id + '\')\">&#x274C;</button>';

        }

        

        tr.innerHTML = '<td style=\"padding:1rem 0.5rem;\">' + typeHtml + '</td>' +

                       '<td style=\"padding:1rem 0.5rem; font-weight:600; color:#e2e8f0;\">' + datesStr + '</td>' +

                       '<td style=\"padding:1rem 0.5rem; color:#94a3b8;\">' + (req.reason || req.comment || '-') + '</td>' +

                       '<td style=\"padding:1rem 0.5rem; text-align:center;\">' + statusHtml + '</td>' +

                       '<td style=\"padding:1rem 0.5rem; text-align:right;\">' + actionsHtml + '</td>';

        tbody.appendChild(tr);

    });

}


function renderReports() {
    const tbody = document.getElementById('reportsTableBody');
    tbody.innerHTML = '';

    if (reportsData.length === 0) return;

    const ORDER = ['BENEFICIARIO', 'EXTENSIONS', 'NEW MEMBER', 'REPETIDA', 'SOCIO', 'COLGADOS', 'EARLIES DE MAÑANA', 'EARLIES HOY', 'LATE CHECKOUT'];
    const groups = {};
    ORDER.forEach(r => groups[r] = []);

    reportsData.forEach((rep, idx) => {
        const key = ORDER.includes(rep.reason) ? rep.reason : rep.reason;
        if (!groups[key]) groups[key] = [];
        groups[key].push({ ...rep, originalIdx: idx });
    });

    let rowNum = 1;
    ORDER.forEach(reason => {
        const items = groups[reason];
        if (!items || items.length === 0) return;

        // Group header
        const headerTr = document.createElement('tr');
        headerTr.innerHTML = `<td colspan="4" style="background:rgba(59,130,246,0.12); color:var(--primary); font-weight:bold; font-size:0.75rem; letter-spacing:1px; padding:0.3rem 0.5rem; border-top:1px solid rgba(59,130,246,0.3);">${reason} (${items.length})</td>`;
        tbody.appendChild(headerTr);

        items.forEach(rep => {
            const tr = document.createElement('tr');
            const delBtn = `<button class="btn-remove-room" onclick="deleteReport(${rep.originalIdx})" title="Eliminar" style="width:24px;height:24px;font-size:1rem;font-weight:bold;">–</button>`;

            let actionCell = '';

            if (reason === 'EARLIES DE MAÑANA') {
                let contactInfo = '';
                if (rep.contactedBy) {
                    contactInfo = `<span style="color:#10b981;font-size:0.75rem;font-weight:bold;">✓ ${rep.contactedBy}</span>`;
                } else {
                    contactInfo = `<button class="user-picker-btn" onclick="openUserPickerForReport(${rep.originalIdx})" style="padding:2px 8px;font-size:0.75rem;width:auto;border-radius:4px;" title="Seleccionar vendedor">✓ Vendedor</button>`;
                }

                actionCell = `
                    <div style="display:flex; flex-direction:column; gap:4px; align-items:center;">
                        <div style="display:flex; align-items:center; gap:6px;">
                            ${contactInfo}
                            ${delBtn}
                        </div>
                        <select onchange="updateReportField(${rep.originalIdx}, 'respuesta', this.value)" style="background:transparent;border:1px solid rgba(59,130,246,0.3);border-radius:4px;color:var(--primary);font-size:0.75rem;padding:2px;">
                            <option value="">- Contestá? -</option>
                            <option value="SI" ${rep.respuesta === 'SI' ? 'selected' : ''}>Sí contestá</option>
                            <option value="NO" ${rep.respuesta === 'NO' ? 'selected' : ''}>No contestá</option>
                        </select>
                        ${rep.respuesta === 'SI' ? `
                            <div style="display:flex; gap:4px; align-items:center;">
                                <select onchange="updateReportField(${rep.originalIdx}, 'horaBajar', this.value)" style="background:transparent;border:1px solid rgba(59,130,246,0.3);border-radius:4px;color:var(--primary);font-weight:bold;padding:2px 4px;font-size:0.75rem;cursor:pointer;" title="Hora en que bajarán">
                                    <option value="" ${!rep.horaBajar ? 'selected' : ''}>--:--</option>
                                    <option value="7:00 AM" ${rep.horaBajar === '7:00 AM' ? 'selected' : ''}>7:00 AM</option>
                                    <option value="7:30 AM" ${rep.horaBajar === '7:30 AM' ? 'selected' : ''}>7:30 AM</option>
                                    <option value="8:00 AM" ${rep.horaBajar === '8:00 AM' ? 'selected' : ''}>8:00 AM</option>
                                    <option value="8:30 AM" ${rep.horaBajar === '8:30 AM' ? 'selected' : ''}>8:30 AM</option>
                                    <option value="9:00 AM" ${rep.horaBajar === '9:00 AM' ? 'selected' : ''}>9:00 AM</option>
                                    <option value="9:30 AM" ${rep.horaBajar === '9:30 AM' ? 'selected' : ''}>9:30 AM</option>
                                    <option value="10:00 AM" ${rep.horaBajar === '10:00 AM' ? 'selected' : ''}>10:00 AM</option>
                                    <option value="10:30 AM" ${rep.horaBajar === '10:30 AM' ? 'selected' : ''}>10:30 AM</option>
                                    <option value="11:00 AM" ${rep.horaBajar === '11:00 AM' ? 'selected' : ''}>11:00 AM</option>
                                    <option value="11:30 AM" ${rep.horaBajar === '11:30 AM' ? 'selected' : ''}>11:30 AM</option>
                                    <option value="12:00 PM" ${rep.horaBajar === '12:00 PM' ? 'selected' : ''}>12:00 PM</option>
                                    <option value="12:30 PM" ${rep.horaBajar === '12:30 PM' ? 'selected' : ''}>12:30 PM</option>
                                    <option value="1:00 PM" ${rep.horaBajar === '1:00 PM' ? 'selected' : ''}>1:00 PM</option>
                                    <option value="1:30 PM" ${rep.horaBajar === '1:30 PM' ? 'selected' : ''}>1:30 PM</option>
                                    <option value="2:00 PM" ${rep.horaBajar === '2:00 PM' ? 'selected' : ''}>2:00 PM</option>
                                </select>
                                <label style="font-size:0.7rem; display:flex; align-items:center; gap:2px; color:#9ca3af; cursor:pointer;" title="Bajaron y fueron Pitchadas">
                                    <input type="checkbox" ${rep.pitchada ? 'checked' : ''} onchange="updateReportField(${rep.originalIdx}, 'pitchada', this.checked)"> Pitch
                                </label>
                            </div>
                        ` : ''}
                    </div>
                `;
            } else if (reason === 'LATE CHECKOUT') {
                const timeVal = rep.checkoutTime || '';
                actionCell = `
                    <div style="display:flex;align-items:center;gap:4px;justify-content:center;">
                        <select onchange="saveCheckoutTime(${rep.originalIdx}, this.value)"
                            style="background:transparent;border:1px solid rgba(59,130,246,0.3);border-radius:4px;color:var(--primary);font-weight:bold;padding:2px 4px;font-size:0.8rem;cursor:pointer;"
                            title="Hora de salida del cliente">
                            <option value="" ${timeVal === '' ? 'selected' : ''}>-</option>
                            <option value="3:00 PM" ${timeVal === '3:00 PM' ? 'selected' : ''}>3:00 PM</option>
                            <option value="3:30 PM" ${timeVal === '3:30 PM' ? 'selected' : ''}>3:30 PM</option>
                            <option value="4:00 PM" ${timeVal === '4:00 PM' ? 'selected' : ''}>4:00 PM</option>
                            <option value="4:30 PM" ${timeVal === '4:30 PM' ? 'selected' : ''}>4:30 PM</option>
                            <option value="5:00 PM" ${timeVal === '5:00 PM' ? 'selected' : ''}>5:00 PM</option>
                            <option value="5:30 PM" ${timeVal === '5:30 PM' ? 'selected' : ''}>5:30 PM</option>
                            <option value="6:00 PM" ${timeVal === '6:00 PM' ? 'selected' : ''}>6:00 PM</option>
                            <option value="6:30 PM" ${timeVal === '6:30 PM' ? 'selected' : ''}>6:30 PM</option>
                            <option value="7:00 PM" ${timeVal === '7:00 PM' ? 'selected' : ''}>7:00 PM</option>
                            <option value="7:30 PM" ${timeVal === '7:30 PM' ? 'selected' : ''}>7:30 PM</option>
                            <option value="8:00 PM" ${timeVal === '8:00 PM' ? 'selected' : ''}>8:00 PM</option>
                        </select>
                        ${delBtn}
                    </div>`;
            } else {
                actionCell = delBtn;
            }

            tr.innerHTML = `
                <td class="row-index">${rowNum++}</td>
                <td style="font-weight:bold; color:var(--primary)">${rep.room}</td>
                <td>${rep.reason}</td>
                <td>${actionCell}</td>
            `;
            tbody.appendChild(tr);
        });
    });
}

window.deleteReport = function(idx) {
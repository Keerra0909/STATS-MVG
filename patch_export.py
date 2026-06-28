import sys
import re

with open('historico_v2.js', 'r', encoding='utf-8') as f:
    code = f.read()

new_block = '''const btnExportExcel = document.getElementById('btnExportExcel');
if (btnExportExcel) {
    btnExportExcel.addEventListener('click', async () => {
        if (typeof ExcelJS === 'undefined') {
            alert('ExcelJS no cargó todavía, intenta en unos segundos.');
            return;
        }

        const rows = window.currentExportData || [];
        if (rows.length === 0) {
            alert('No hay datos para exportar.');
            return;
        }

        const workbook = new ExcelJS.Workbook();
        const ws = workbook.addWorksheet('Resultados');

        let displayTitle = document.getElementById('resultsTitle').textContent;
        const today = new Date();
        const exportDateStr = today.toISOString().slice(0,10);

        const dates = window.exportDatesList || [];

        ws.addRow(['POWERLINE MVG — RESULTADOS GENERALES']).font = { bold: true, size: 14 };
        ws.addRow([displayTitle]).font = { bold: true, size: 12 };
        ws.addRow([]); 

        let headerRow1 = ['NOMBRE']; 
        let headerRow2 = ['']; 
        let headerRow3 = ['']; 

        const daysOfWeek = ['DOMINGO', 'LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO'];

        let colIndex = 2; 
        let dateMergeRanges = [];

        dates.forEach(d => {
            const dateObj = new Date(d + 'T12:00:00Z');
            const dayName = daysOfWeek[dateObj.getUTCDay()];
            
            headerRow1.push(dayName, ''); 
            headerRow2.push(d, '');       
            headerRow3.push('SHOTS', 'VENTAS');

            dateMergeRanges.push({ s: colIndex, e: colIndex + 1 });
            colIndex += 2;
        });

        headerRow1.push('SHOTS', 'VENTAS', '% CIERRE', 'SHOTS +', 'CXL', 'ADS', '% ADS');
        headerRow2.push('', '', '', '', '', '', '');
        headerRow3.push('', '', '', '', '', '', '');

        const r4 = ws.addRow(headerRow1);
        const r5 = ws.addRow(headerRow2);
        const r6 = ws.addRow(headerRow3);

        dateMergeRanges.forEach(range => {
            ws.mergeCells(4, range.s, 4, range.e); 
            ws.mergeCells(5, range.s, 5, range.e); 
        });

        let totalColsStart = colIndex;
        for (let i = 0; i < 7; i++) {
            ws.mergeCells(4, totalColsStart + i, 6, totalColsStart + i);
            r4.getCell(totalColsStart + i).value = headerRow1[totalColsStart + i]; 
        }
        
        ws.mergeCells(4, 1, 6, 1);
        r4.getCell(1).value = 'NOMBRE';

        [r4, r5, r6].forEach(row => {
            row.eachCell({ includeEmpty: true }, cell => {
                cell.font = { bold: true };
                cell.alignment = { vertical: 'middle', horizontal: 'center' };
                cell.border = {
                    top: { style: 'thin' }, left: { style: 'thin' },
                    bottom: { style: 'thin' }, right: { style: 'thin' }
                };
            });
        });

        dateMergeRanges.forEach(range => {
            for(let c = range.s; c <= range.e; c++) {
                r4.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF9BC2E6' } };
                r5.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFBDD7EE' } };
            }
            r6.getCell(range.s).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAEAEA' } };
            r6.getCell(range.e).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD0D0D0' } };
        });

        const totalHeadersColors = ['FFBDD7EE', 'FFBDD7EE', 'FFBDD7EE', 'FF9BC2E6', 'FF9BC2E6', 'FF9BC2E6', 'FF9BC2E6'];
        for (let i = 0; i < 7; i++) {
            r4.getCell(totalColsStart + i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: totalHeadersColors[i] } };
        }

        let totalShots = 0, totalVentas = 0, totalAds = 0;
        let dayTotals = {};
        dates.forEach(d => dayTotals[d] = { shots: 0, ventas: 0 });

        rows.forEach((r, idx) => {
            let rowData = [r.name.toUpperCase()];
            
            dates.forEach(d => {
                const dayData = window.dailyExportData[r.name.toUpperCase()]?.[d] || { shots: 0, ventas: 0 };
                rowData.push(dayData.shots || 0, dayData.ventas || 0);
                dayTotals[d].shots += (dayData.shots || 0);
                dayTotals[d].ventas += (dayData.ventas || 0);
            });

            const cierre = r.shots > 0 ? (r.ventas / r.shots) : (r.ventas > 0 ? 1 : 0);
            const ads = r.ads || 0;
            const pctAds = r.ventas > 0 ? (ads / r.ventas) : 0;

            rowData.push(r.shots, r.ventas, cierre, '', '', ads, pctAds);
            
            totalShots += r.shots;
            totalVentas += r.ventas;
            totalAds += ads;

            const dataRow = ws.addRow(rowData);
            
            let colIdx = 2;
            dates.forEach(() => {
                dataRow.getCell(colIdx).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAEAEA' } };
                dataRow.getCell(colIdx+1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD0D0D0' } };
                colIdx += 2;
            });

            dataRow.getCell(colIdx + 2).numFmt = '0.00%'; 
            dataRow.getCell(colIdx + 6).numFmt = '0%'; 

            const vCell = dataRow.getCell(colIdx + 1);
            vCell.font = { bold: true };
            if (r.ventas >= 10) vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92D050' } }; 
            else if (r.ventas >= 7) vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC000' } }; 
            else vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF0000' } }; 

            dataRow.eachCell({ includeEmpty: true }, cell => {
                cell.border = {
                    top: { style: 'thin' }, left: { style: 'thin' },
                    bottom: { style: 'thin' }, right: { style: 'thin' }
                };
                cell.alignment = { vertical: 'middle', horizontal: 'center' };
            });
        });

        let footerRowData = ['TOTALES'];
        dates.forEach(d => {
            footerRowData.push(dayTotals[d].shots, dayTotals[d].ventas);
        });
        const totalCierre = totalShots > 0 ? (totalVentas / totalShots) : 0;
        const totalPctAds = totalVentas > 0 ? (totalAds / totalVentas) : 0;

        footerRowData.push(totalShots, totalVentas, totalCierre, '', '', totalAds, totalPctAds);
        
        const footerRow = ws.addRow(footerRowData);
        footerRow.eachCell({ includeEmpty: true }, cell => {
            cell.font = { bold: true };
            cell.border = {
                top: { style: 'medium' }, left: { style: 'thin' },
                bottom: { style: 'thin' }, right: { style: 'thin' }
            };
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAEAEA' } };
        });

        footerRow.getCell(totalColsStart + 2).numFmt = '0.00%';
        footerRow.getCell(totalColsStart + 6).numFmt = '0%';
        
        let pctFooterData = ['% CIERRE'];
        dates.forEach(d => {
            const pct = dayTotals[d].shots > 0 ? (dayTotals[d].ventas / dayTotals[d].shots) : 0;
            pctFooterData.push(pct);
            pctFooterData.push('');
        });
        const pctFooterRow = ws.addRow(pctFooterData);
        
        let cIdx = 2;
        dates.forEach(d => {
            ws.mergeCells(pctFooterRow.number, cIdx, pctFooterRow.number, cIdx + 1);
            pctFooterRow.getCell(cIdx).numFmt = '0%';
            pctFooterRow.getCell(cIdx).font = { bold: true };
            pctFooterRow.getCell(cIdx).alignment = { horizontal: 'center' };
            
            const pct = dayTotals[d].shots > 0 ? (dayTotals[d].ventas / dayTotals[d].shots) : 0;
            let color = 'FFD0D0D0';
            if (pct >= 0.3) color = 'FF92D050'; 
            else if (pct >= 0.2) color = 'FFFFC000'; 
            else color = 'FFFF0000'; 
            
            pctFooterRow.getCell(cIdx).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } };
            
            cIdx += 2;
        });

        ws.getColumn(1).width = 15; 
        for (let i = 2; i < colIndex; i++) ws.getColumn(i).width = 8; 
        ws.getColumn(colIndex).width = 10; 
        ws.getColumn(colIndex + 1).width = 10; 
        ws.getColumn(colIndex + 2).width = 12; 
        ws.getColumn(colIndex + 3).width = 10; 
        ws.getColumn(colIndex + 4).width = 8;  
        ws.getColumn(colIndex + 5).width = 8;  
        ws.getColumn(colIndex + 6).width = 10; 

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = Resultados_.xlsx;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }, 100);
    });
}'''

code = re.sub(r'const btnExportExcel = document.getElementById\(\'btnExportExcel\'\);\nif \(btnExportExcel\) \{[\s\S]+?\}\);[\s\S]*?\}', new_block, code)

with open('historico_v2.js', 'w', encoding='utf-8') as f:
    f.write(code)

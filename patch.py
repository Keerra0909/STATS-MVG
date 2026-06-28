import sys

with open('historico_v2.js', 'r', encoding='utf-8') as f:
    code = f.read()

# 1
orig_1 = '    const aggregatedData = {};'
new_1 = '''    const aggregatedData = {};
    window.dailyExportData = {};
    window.exportDatesList = validDates;'''
code = code.replace(orig_1, new_1)

# 2
orig_2 = 'if (!aggregatedData[key]) aggregatedData[key] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };'
new_2 = '''if (!aggregatedData[key]) aggregatedData[key] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };
                    if (!window.dailyExportData[key]) window.dailyExportData[key] = {};
                    if (!window.dailyExportData[key][date]) window.dailyExportData[key][date] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };'''
code = code.replace(orig_2, new_2)

# 3
orig_3 = '''                    if (countsAsShot) {
                        let multiplier = (row.rooms && row.rooms.length > 0) ? row.rooms.length : 1;
                        if (row.rooms && row.rooms.length === 1 && row.rooms[0].trim() === '') multiplier = 1;
                        aggregatedData[key].shots += multiplier;
                    }

                    if (row.ventas > 0) {
                        aggregatedData[key].ventas += row.ventas;
                        if (row.exp === true) aggregatedData[key].exp += row.ventas;
                        if (row.ventas > 1) aggregatedData[key].ads += (row.ventas - 1);
                    }'''
new_3 = '''                    if (countsAsShot) {
                        let multiplier = (row.rooms && row.rooms.length > 0) ? row.rooms.length : 1;
                        if (row.rooms && row.rooms.length === 1 && row.rooms[0].trim() === '') multiplier = 1;
                        aggregatedData[key].shots += multiplier;
                        window.dailyExportData[key][date].shots += multiplier;
                    }

                    if (row.ventas > 0) {
                        aggregatedData[key].ventas += row.ventas;
                        window.dailyExportData[key][date].ventas += row.ventas;
                        if (row.exp === true) {
                            aggregatedData[key].exp += row.ventas;
                            window.dailyExportData[key][date].exp += row.ventas;
                        }
                        if (row.ventas > 1) {
                            aggregatedData[key].ads += (row.ventas - 1);
                            window.dailyExportData[key][date].ads += (row.ventas - 1);
                        }
                    }'''
code = code.replace(orig_3, new_3)

# 4
orig_4 = '''                    if (!aggregatedData[arponKey]) aggregatedData[arponKey] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };
                    
                    if (row.arponVentas > 0) {
                        aggregatedData[arponKey].arpon += row.arponVentas;
                        aggregatedData[arponKey].ventas += row.arponVentas;
                        if (row.exp === true) aggregatedData[arponKey].exp += row.arponVentas;
                        if (row.arponVentas > 1) aggregatedData[arponKey].ads += (row.arponVentas - 1);
                    }'''
new_4 = '''                    if (!aggregatedData[arponKey]) aggregatedData[arponKey] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };
                    if (!window.dailyExportData[arponKey]) window.dailyExportData[arponKey] = {};
                    if (!window.dailyExportData[arponKey][date]) window.dailyExportData[arponKey][date] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };
                    
                    if (row.arponVentas > 0) {
                        aggregatedData[arponKey].arpon += row.arponVentas;
                        aggregatedData[arponKey].ventas += row.arponVentas;
                        window.dailyExportData[arponKey][date].arpon += row.arponVentas;
                        window.dailyExportData[arponKey][date].ventas += row.arponVentas;
                        if (row.exp === true) {
                            aggregatedData[arponKey].exp += row.arponVentas;
                            window.dailyExportData[arponKey][date].exp += row.arponVentas;
                        }
                        if (row.arponVentas > 1) {
                            aggregatedData[arponKey].ads += (row.arponVentas - 1);
                            window.dailyExportData[arponKey][date].ads += (row.arponVentas - 1);
                        }
                    }'''
code = code.replace(orig_4, new_4)

with open('historico_v2.js', 'w', encoding='utf-8') as f:
    f.write(code)

const fs = require('fs');

let code = fs.readFileSync('historico_v2.js', 'utf8');



// 1. Add window.dailyExportData

code = code.replace(

    'const aggregatedData = {};',

    \const aggregatedData = {};

    window.dailyExportData = {};

    window.exportDatesList = validDates;\

);



// 2. Add daily tracking for regular rows

const origRegular = \

                      if (!aggregatedData[key]) aggregatedData[key] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };

\;

const newRegular = \

                      if (!aggregatedData[key]) aggregatedData[key] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };

                      if (!window.dailyExportData[key]) window.dailyExportData[key] = {};

                      if (!window.dailyExportData[key][date]) window.dailyExportData[key][date] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };

\;

code = code.replace(origRegular, newRegular);



const origCountsAsShot = \

                      if (countsAsShot) {

                          let multiplier = (row.rooms && row.rooms.length > 0) ? row.rooms.length : 1;

                          if (row.rooms && row.rooms.length === 1 && row.rooms[0].trim() === '') multiplier = 1;

                          aggregatedData[key].shots += multiplier;

                      }



                      if (row.ventas > 0) {

                          aggregatedData[key].ventas += row.ventas;

                          if (row.exp === true) aggregatedData[key].exp += row.ventas;

                          if (row.ventas > 1) aggregatedData[key].ads += (row.ventas - 1);

                      }

\;



const newCountsAsShot = \

                      if (countsAsShot) {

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

                      }

\;

code = code.replace(origCountsAsShot, newCountsAsShot);



const origArpon = \

                      if (!aggregatedData[arponKey]) aggregatedData[arponKey] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };

                      

                      if (row.arponVentas > 0) {

                          aggregatedData[arponKey].arpon += row.arponVentas;

                          aggregatedData[arponKey].ventas += row.arponVentas;

                          if (row.exp === true) aggregatedData[arponKey].exp += row.arponVentas;

                          if (row.arponVentas > 1) aggregatedData[arponKey].ads += (row.arponVentas - 1);

                      }

\;



const newArpon = \

                      if (!aggregatedData[arponKey]) aggregatedData[arponKey] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };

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

                      }

\;

code = code.replace(origArpon, newArpon);



fs.writeFileSync('historico_v2.js', code);


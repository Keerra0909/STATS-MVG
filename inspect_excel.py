import openpyxl
wb = openpyxl.load_workbook('formato_day_pass.xlsx')
ws = wb.active
for rng in ws.merged_cells.ranges:
    if 'B10' in str(rng) or 'B11' in str(rng) or 'B12' in str(rng):
        print(f'Merged: {rng}')

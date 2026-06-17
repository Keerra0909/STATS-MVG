import openpyxl

try:
    wb = openpyxl.load_workbook('formato_day_pass.xlsx')
    ws = wb.active
    # Read row 8 to map headers
    for col in range(1, 26):
        cell_header = ws.cell(row=8, column=col).value
        print(f"Col {openpyxl.utils.get_column_letter(col)}: {cell_header}")
except Exception as e:
    print("Error:", e)
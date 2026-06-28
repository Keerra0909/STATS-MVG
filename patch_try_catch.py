import sys

with open('historico_v2.js', 'r', encoding='utf-8') as f:
    code = f.read()

orig = '''    btnExportExcel.addEventListener('click', async () => {
        if (typeof ExcelJS === 'undefined') {'''

new_code = '''    btnExportExcel.addEventListener('click', async () => {
        try {
        if (typeof ExcelJS === 'undefined') {'''

code = code.replace(orig, new_code)

orig2 = '''            window.URL.revokeObjectURL(url);
        }, 100);
    });
}'''

new_code2 = '''            window.URL.revokeObjectURL(url);
        }, 100);
        } catch (error) {
            alert("Error Exportando Excel: " + error.message + "\\nLine: " + error.lineNumber + "\\nStack: " + error.stack);
            console.error("EXCEL ERROR:", error);
        }
    });
}'''

code = code.replace(orig2, new_code2)

with open('historico_v2.js', 'w', encoding='utf-8') as f:
    f.write(code)


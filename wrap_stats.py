import sys

with open("generator.js", "r", encoding="utf-8") as f:
    c = f.read()

start_marker = "// Lista debug de todos los vendedores incluidos para confirmacin visual"
end_marker = "html += `</tbody></table></div>`;"

idx_start = c.find(start_marker)
idx_end = c.rfind(end_marker)

if idx_start != -1 and idx_end != -1 and idx_end > idx_start:
    block = c[idx_start : idx_end + len(end_marker)]
    
    new_block = "if (!isReadonly) {\n    " + block.replace("\n", "\n    ") + "\n    }"
    
    c = c[:idx_start] + new_block + c[idx_end + len(end_marker):]
    
    with open("generator.js", "w", encoding="utf-8") as f:
        f.write(c)
else:
    print("Could not find markers")

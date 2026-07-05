import re

with open("app.ts", "r", encoding="utf-8") as f:
    content = f.read()

pattern = re.compile(r'(img\.src = canvas\.toDataURL\("image/png"\);\s+img\.style\.display = \'block\';\s+if \(btnDownload\) btnDownload\.style\.display = \'flex\';)', re.DOTALL)

replacement = r"""\1
                    if (btnDownload) {
                        btnDownload.onclick = () => {
                            let a = document.createElement('a');
                            a.href = canvas.toDataURL("image/png");
                            a.download = `Reporte_${GLOBAL_LOBBY}_${todayStr}.png`;
                            a.click();
                        };
                    }"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    with open("app.ts", "w", encoding="utf-8") as f:
        f.write(content)
    print("Injected onclick correctly")
else:
    print("Could not find pattern")

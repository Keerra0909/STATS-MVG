import sys
import glob
import os

html_files = glob.glob("*.html")
for file in html_files:
    try:
        with open(file, "r", encoding="windows-1252") as f:
            content = f.read()
        with open(file, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Converted {file} to UTF-8")
    except Exception as e:
        print(f"Failed to convert {file}: {e}")

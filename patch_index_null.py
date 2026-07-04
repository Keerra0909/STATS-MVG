import sys

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

cleanup_script = """
    <!-- Fix for bad lobby state -->
    <script>
        if (localStorage.getItem('powerline_current_lobby') === 'null') {
            localStorage.removeItem('powerline_current_lobby');
        }
    </script>
</head>
"""

content = content.replace('</head>', cleanup_script)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated successfully.")

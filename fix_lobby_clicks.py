import sys

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Add pointer-events: none to the children of the button to ensure the button itself registers the exact click
content = content.replace('.lobby-card-icon {', '.lobby-card-icon {\n            pointer-events: none;')
content = content.replace('.lobby-card-text {', '.lobby-card-text {\n            pointer-events: none;')

# Add type="button" to the lobby buttons to prevent any default form behaviors just in case
content = content.replace('<button class="lobby-card nizuc', '<button type="button" class="lobby-card nizuc')
content = content.replace('<button class="lobby-card sunrise', '<button type="button" class="lobby-card sunrise')
content = content.replace('<button class="lobby-card grand', '<button type="button" class="lobby-card grand')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated successfully.")

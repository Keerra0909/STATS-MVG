import codecs

with codecs.open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace tempRole to include tempIsRequest
content = content.replace("let tempRole = targetCell.role;", "let tempRole = targetCell.role;\n            let tempIsRequest = targetCell.isRequest;")

# Target replacement 1
content = content.replace("targetCell.isException = true;\n        } else {", "targetCell.isException = true;\n            targetCell.isRequest = originalCell.isRequest;\n        } else {")

# Target replacement 2
content = content.replace("originalCell.role = tempRole;\n            originalCell.isException = true;\n        }\n        \n        window.recalcOrderIndex", "originalCell.role = tempRole;\n            originalCell.isException = true;\n            originalCell.isRequest = tempIsRequest;\n            targetCell.isRequest = originalCell.isRequest;\n        }\n        \n        window.recalcOrderIndex")

# Above replacement 2 might have a bug because `targetCell.isRequest = originalCell.isRequest` will override the originalCell.isRequest which was just set!
# Actually, I should just use regex.

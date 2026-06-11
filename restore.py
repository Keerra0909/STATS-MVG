import json
import sys

transcript_path = r"C:\Users\nzakh\.gemini\antigravity\brain\3bfdbbc9-4737-465b-897a-369d67d912b9\.system_generated\logs\transcript.jsonl"
try:
    with open(transcript_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    for i, line in enumerate(lines):
        if "z-index: 10;" in line and "paper-sheet" in line and "horizontal-stats" in line:
            # this line contains the cat output!
            # The cat output might be inside "content"
            data = json.loads(line)
            output = data.get("output", "")
            if not output:
                output = data.get("content", "")
            
            # Write it out
            with open(r"C:\Users\nzakh\.gemini\antigravity\scratch\powerline-app\style_recovered.css", "w", encoding="utf-8") as out:
                out.write(output)
            print("Recovered style.css!")
            sys.exit(0)
except Exception as e:
    print(e)

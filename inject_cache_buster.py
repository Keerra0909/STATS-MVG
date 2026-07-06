import os
import glob
import re

cache_buster_script = """
<!-- BEGIN CACHE BUSTER -->
<script>
  fetch('version.txt?t=' + Date.now())
    .then(response => response.text())
    .then(version => {
      var currentVersion = "VERSION_TIMESTAMP";
      version = version.trim();
      if (version && version !== currentVersion) {
        if (!window.location.search.includes('v=' + version)) {
          console.log("New version detected: " + version + ", reloading...");
          window.location.search = '?v=' + version;
        }
      }
    }).catch(e => console.error("Cache buster error:", e));
</script>
<!-- END CACHE BUSTER -->
"""

html_files = glob.glob('*.html')
for file in html_files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if "<!-- BEGIN CACHE BUSTER -->" not in content:
        # Inject right after <head>
        content = re.sub(r'(<head[^>]*>)', r'\1\n' + cache_buster_script, content, flags=re.IGNORECASE)
        with open(file, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Injected into {file}")
    else:
        print(f"Already injected in {file}")

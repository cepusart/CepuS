"""Rehash this web distribution after editing the unlock UI or its runtime extensions."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib
import json
import re
import subprocess
from urllib.parse import urlsplit

root = Path(__file__).resolve().parents[1]
index_path = root / 'index.html'
index = index_path.read_text()
paths = re.findall(r'<script src="(assets/[^"?]+\.js)', index)
runtime = next(root / p for p in paths if (root / p).stat().st_size > 1_000_000)
content = runtime.read_bytes()
digest = hashlib.sha256(content).hexdigest()
new_runtime = runtime.with_name(digest[:24] + '.js')
if new_runtime != runtime:
    tracked = subprocess.run(['git','ls-files','--error-unmatch',str(runtime.relative_to(root))], cwd=root, capture_output=True).returncode == 0
    if tracked:
        new_runtime.write_bytes(content)
    else:
        runtime.rename(new_runtime)
    index = index.replace(str(runtime.relative_to(root)),str(new_runtime.relative_to(root)))

parts = [content]
for file in ['scripts/unlock-sketches.js','scripts/unlock-notices.js','scripts/unlock-notices.css']:
    source = (root / file).read_bytes()
    parts.append(source)
    tag = hashlib.sha256(source).hexdigest()[:12]
    index = re.sub(re.escape(file) + r'(?:\?v=[a-f0-9]+)?', file + '?v=' + tag, index)
source_hash = hashlib.sha256(b'\n'.join(parts)).hexdigest()
version = source_hash[:20]
index = re.sub(r'(<meta name="moho-release" content=")[^"]+',r'\g<1>'+version,index)
for file in re.findall(r'(?:src|href)="([^"#]+)"',index):
    parsed = urlsplit(file)
    if not parsed.scheme and not parsed.netloc:
        assert (root / parsed.path).is_file(), file
index_path.write_text(index)
release_path = root / 'release.json'
release = json.loads(release_path.read_text())
release.setdefault('baseVersion',release['version'])
release.update(version=version,builtAt=datetime.now(timezone.utc).isoformat(),sourceSha256=source_hash,runtimeSha256=digest)
release_path.write_text(json.dumps(release,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'version':version,'runtime':str(new_runtime.relative_to(root))},indent=2))

"""Bundle the exported artwork, gallery and silent entry-animation sample."""
from pathlib import Path
import zipfile

root = Path(__file__).resolve().parents[1]
folder = root / 'ilustraciones'
archive = root / 'ilustraciones-desbloqueos.zip'
assert len(list(folder.glob('*.svg'))) == 16
assert len([p for p in folder.glob('*.png') if p.name != 'todas-las-ilustraciones.png']) == 16
assert (folder / 'aparicion-del-cartel.webm').is_file()
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED, compresslevel=8) as bundle:
    for file in sorted(folder.iterdir()):
        if file.is_file():
            bundle.write(file, file.relative_to(root))
    poster = root / 'captures/desbloqueo-capsula.png'
    bundle.write(poster, poster.relative_to(root))
with zipfile.ZipFile(archive) as bundle:
    assert bundle.testzip() is None
print(f'{archive.name}: {archive.stat().st_size} bytes; 16 SVG + 16 PNG, galería, lámina y vídeo sin audio')

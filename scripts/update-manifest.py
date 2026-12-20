"""Create Zotero update metadata for a release package matching this checkout."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import zipfile


ROOT = Path(__file__).resolve().parent.parent
REPOSITORY = 'panhh0804/folio-zotero'
UPDATE_URL = f'https://github.com/{REPOSITORY}/releases/latest/download/updates.json'
PACKAGE_FILES = {
    'manifest.json', 'bootstrap.js', 'src/core.js', 'src/translation.js',
    'src/panel.js', 'src/plugin.js', 'src/style.css', 'LICENSE', 'NOTICE',
}


def create_update_manifest(package, tag):
    manifest = json.loads((ROOT / 'manifest.json').read_text())
    project = json.loads((ROOT / 'package.json').read_text())
    version = manifest['version']
    application = manifest['applications']['zotero']
    if not re.fullmatch(r'\d+\.\d+\.\d+', version):
        raise ValueError('Stable release versions must use three numeric components.')
    if tag != f'v{version}' or project['version'] != version:
        raise ValueError('Release tag, package.json and manifest.json versions must match.')
    if application['id'] != 'folio@folio.local' or application['update_url'] != UPDATE_URL:
        raise ValueError('Unexpected plugin ID or update URL.')

    with zipfile.ZipFile(package) as archive:
        entries = archive.namelist()
        if len(entries) != len(PACKAGE_FILES) or set(entries) != PACKAGE_FILES:
            raise ValueError('The release XPI must contain exactly the production files.')
        for name in sorted(PACKAGE_FILES):
            if archive.read(name) != (ROOT / name).read_bytes():
                raise ValueError(f'The release XPI does not match this checkout: {name}')

    digest = hashlib.sha256(Path(package).read_bytes()).hexdigest()
    update = {
        'version': version,
        'update_link': f'https://github.com/{REPOSITORY}/releases/download/{tag}/Folio-{version}.xpi',
        'update_hash': 'sha256:' + digest,
        'update_info_url': f'https://github.com/{REPOSITORY}/releases/tag/{tag}',
        'applications': {'zotero': {
            'strict_min_version': application['strict_min_version'],
            'strict_max_version': application['strict_max_version'],
        }},
    }
    return {'addons': {application['id']: {'updates': [update]}}}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tag', required=True)
    parser.add_argument('--xpi', type=Path)
    parser.add_argument('--output', type=Path, default=ROOT / 'dist' / 'updates.json')
    args = parser.parse_args()
    version = json.loads((ROOT / 'manifest.json').read_text())['version']
    package = args.xpi or ROOT / 'dist' / f'Folio-{version}.xpi'
    result = create_update_manifest(package, args.tag)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=2) + '\n')
    print(args.output)


if __name__ == '__main__':
    main()

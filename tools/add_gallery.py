#!/usr/bin/env python3
"""Add a photography gallery to the site.

Usage:
    python3 tools/add_gallery.py <folder of exported JPEGs> "<Title>" <year> ["<note>"] [--slug <slug>]

Example:
    python3 tools/add_gallery.py ~/Pictures/export/heavy-bloom "Heavy Bloom" 2023 "EP release show at Substation"

- Photos are used in filename order; the first one becomes the cover.
- The page address comes from the title unless --slug is given (imports from
  Adobe Portfolio pass the Adobe slug so later imports can tell what is on the site).
- Each photo is saved at 2000px (full-screen view) and 900px (grid), with
  camera metadata (including location) removed.
- The new gallery is added to the top of _data/photography.json and gets a
  page at photography/<slug>.html.
Needs Pillow:  python3 -m pip install pillow
"""
import json, os, re, sys
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def save(im, path, edge, q):
    im = im.copy(); im.thumbnail((edge, edge), Image.LANCZOS)
    im.save(path, 'JPEG', quality=q, optimize=True, progressive=True)
    return im.size

def main():
    args = sys.argv[1:]
    want_slug = None
    if '--slug' in args:
        i = args.index('--slug'); want_slug = args[i + 1]; del args[i:i + 2]
    if len(args) < 3:
        sys.exit(__doc__)
    src, title, year = args[0], args[1], int(args[2])
    note = args[3] if len(args) > 3 else ''
    files = sorted(f for f in os.listdir(src) if f.lower().endswith(('.jpg', '.jpeg', '.png')))
    if not files:
        sys.exit('No JPEG or PNG files in ' + src)
    data_path = os.path.join(ROOT, '_data', 'photography.json')
    gals = json.load(open(data_path))
    slug = base = want_slug or re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
    if want_slug and any(g['slug'] == slug for g in gals):
        sys.exit('A gallery with slug %s is already on the site.' % slug)
    n = 1
    while any(g['slug'] == slug for g in gals):
        slug = '%s-%d' % (base, n); n += 1
    out = os.path.join(ROOT, 'img', 'photography', slug)
    os.makedirs(out)
    photos = []
    for i, f in enumerate(files, 1):
        im = ImageOps.exif_transpose(Image.open(os.path.join(src, f))).convert('RGB')
        w, h = save(im, os.path.join(out, '%02d.jpg' % i), 2000, 82)
        save(im, os.path.join(out, '%02d-sm.jpg' % i), 900, 78)
        if i == 1:  # square cover, centre crop
            s = min(im.size); l, t = (im.width - s) // 2, (im.height - s) // 2
            save(im.crop((l, t, l + s, t + s)), os.path.join(out, 'cover.jpg'), 900, 80)
        photos.append({'f': '%02d' % i, 'w': w, 'h': h})
    gals.insert(0, {'slug': slug, 'title': title, 'year': year, 'photos': photos, 'note': note})
    gals.sort(key=lambda g: -g['year'])  # newest year first, stable within a year
    json.dump(gals, open(data_path, 'w'), indent=1, ensure_ascii=False)
    t = title.replace('"', '\\"')
    with open(os.path.join(ROOT, 'photography', slug + '.html'), 'w') as fh:
        fh.write('---\nlayout: gallery\nworld: music\ngallery: %s\ntitle: "%s"\n'
                 'description: "Live stage photography by Ragav Venkatesan: %s, %d."\n---\n' % (slug, t, t, year))
    print('Added %s: %d photos -> /photography/%s.html' % (title, len(photos), slug))

if __name__ == '__main__':
    main()

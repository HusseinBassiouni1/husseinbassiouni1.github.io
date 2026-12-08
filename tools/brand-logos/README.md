How the brand logos in img/brands/ were made (colour `<name>.svg` + black `<name>-mono.svg`):

- Real vector files (OBD, Raneen, Rush Brush, Wasatah, Home Run, Heaven Beach brand guidelines): `pdf2svg.py`
  rebuilds the paths straight out of the .ai/.pdf with PyMuPDF (no page background).
- Kia: Simple Icons (CC0). innovaDigits: the SVG from innovadigits.com.
- Image-only logos (Elbatt, Rawabt from their sites; Mohrek, Daad, The Akma, Fkretk, devailo, woodiex from your own
  videos; Trident from Wikimedia Commons): `trace.py` upscales, removes the background, snaps to the brand's flat
  colours and traces with vtracer.
- Black versions: every colour becomes ink #0f110e and white stays white (Elbatt: yellow -> white;
  Wasatah: the gold bars -> steps of grey).

To add a brand: put `<name>.svg` and `<name>-mono.svg` in img/brands/ and add `[name, "Name", width/height]`
to SITE.brands in js/projects.js. A real SVG/AI from the client is always better than a trace.

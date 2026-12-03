# Vendored reading fonts

The WOFF2 files in this directory are checked into the repository so builds do
not download fonts at build time.

- Atkinson Hyperlegible: Google Fonts, version v12. Its license is in
  `atkinson/OFL.txt`.
- Lexend: Google Fonts, version v26. Its license is in `lexend/OFL.txt`.
- OpenDyslexic: `antijingoist/opendyslexic`, `compiled` WOFF2 files. Its
  license is in `opendyslexic/OFL.txt`.

The external-font widget build continues to request fonts from its existing
providers at runtime. The self-hosted and embedded-font builds use these local
copies instead.

# Adding a topo

1. Put the PDF in `topos/files/`.
2. Add an entry to `topos/topos.json`:

```json
{ "name": "Kutla", "sector": "Corvo", "date": "2026-11-27", "file": "kutla.pdf", "size": "4 MB" }
```

`sector`, `date` (YYYY-MM-DD) and `size` are optional. Topos are grouped by sector.

`thumb` (an image in `topos/files/`, for example the first page of the PDF) is also optional and shows a preview in the list.

# Adding a topo

1. Put the PDF in `topos/files/`.
2. Add an entry to `topos/topos.json`:

```json
{ "name": "Kutla", "sector": "Corvo", "date": "2026-11-27", "file": "kutla.pdf", "size": "4 MB" }
```

`name_en` is the name shown on the English pages (falls back to `name`). Likewise `file_en`, `size_en` and `thumb_en` give the English pages their own PDF, size and preview, for a topo translated to English. `sector`, `date` (YYYY-MM-DD) and `size` are optional. Topos are grouped by sector.

`file` can also be a full link (`"file": "https://drive.google.com/file/d/FILE_ID/view"`) to host the PDF on Google Drive (share it as "anyone with the link"). It opens in a new tab. Keep the `thumb` image in `topos/files/` so the preview stays reliable.

`thumb` (an image in `topos/files/`, for example the first page of the PDF) is also optional and shows a preview in the list.

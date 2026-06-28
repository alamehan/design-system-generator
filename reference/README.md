# reference/ — sumber mentah (provenance), read-only

> **BACA, JANGAN di-build di atasnya, JANGAN di-import.** Folder ini menyimpan **satu** artefak:
> ekspor token E-Systems yang mentah — *asal-usul* (provenance) dari sistem desain yang dipakai plugin.

## Isi
```
reference/
└─ e-systems-tokens.json   · ekspor token E-Systems mentah dari Figma (~4.4k baris)
```

## Apa ini & kenapa disimpan
`e-systems-tokens.json` adalah **dump mentah** koleksi token E-Systems langsung dari Figma
(63 warna, 13 angka, 5 text, 2 efek + katalog komponen sebagai *deskripsi*). Ini **bukan input plugin**
dan **tidak** dibaca oleh kode mana pun (sudah dicek: tak ada `import`/`readFile` yang menyentuhnya).

Yang **benar-benar dipakai** plugin adalah subset terkurasi yang sudah ditulis ulang secara modular di
**`../design/`** (foundations + components + pages). File ini disimpan murni sebagai **jejak kebenaran**:
kalau perlu menambah token baru ke `design/foundations`, di sinilah nama & nilai aslinya dirujuk.

## Riwayat
Versi sebelumnya folder ini berisi kode plugin DSG **lama** (helper layout, token-build, renderer,
chaos-rig) sebagai "tambang" untuk di-lift. Semua bagian emasnya **sudah** ditulis ulang ke `src/`
(lihat `../docs/01-architecture.md`), jadi file-file lama itu dihapus agar repo bersih — riwayat
lengkapnya tetap ada di `git log` bila suatu saat dibutuhkan.

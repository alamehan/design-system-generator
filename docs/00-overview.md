# 00 — Overview: mission, prinsip, post-mortem

## Mission (1 paragraf)
Bangun **Figma plugin baru dari nol** yang memperlakukan **design system sebagai satu dokumen JSON**
dan me-render-nya ke Figma dalam 3 pass berurutan:
1. **Tokens → variables/styles** Figma.
2. **Components** — tiap komponen dibangun *dari* variable itu (tiap fill/stroke/size/text **bound** ke variable; ganti token → komponen ikut).
3. **Sample pages** — disusun dari *instance* komponen tadi, masih nempel ke variable yang sama.

Harus **universal**: JSON design system apa pun jalan; E-Systems cuma satu contoh file, **tidak pernah
hard-coded**. Nanti ada **Auditor (DSA)** yang baca desain Figma + JSON yang sama lalu flag & fix
deviasi; dan **chaos generator** yang nanam pelanggaran terhitung untuk benchmark Auditor.

## Prinsip inti (jangan dilanggar)
> **Design system = pure data. Plugin = interpreter tipis, deterministik, declarative yang me-render
> data itu ke Figma. TIDAK ADA design system spesifik di dalam kode.**

Universality, goal "AI belajar pattern lalu bikin komponen baru", dan Auditor — semuanya lahir gratis
dari prinsip ini.

## Post-mortem DSG lama (5 dosa — JANGAN diulang)
1. **Baked-in "universal default" + overlay.** DSG punya ~61 komponen + token default hard-coded, dan
   design system yang di-import diperlakukan sebagai *overlay di atasnya* → default ikut ter-generate
   bareng E-Systems. **Model benar = kebalikannya: plugin tidak memiliki design system apa pun.**
2. **Tidak ada headless verification.** Satu-satunya jaring pengaman cuma byte-identity check (golden
   hash) — useless untuk membuktikan komponen *baru* benar render/bind. Karena tak ada yang bisa
   diverifikasi tanpa buka Figma, bug (komponen kosong, warna unbound, page ke-skip) berulang kali
   lolos. **Ini biang kerok terbesar.**
3. **Dua renderer** (imperative + declarative) hidup berdampingan → dobel permukaan, dobel bug.
   Rebuild: **tepat satu** renderer (data → Figma).
4. **Build over-engineered.** `code.ts` di-reassembly dari `src/core/*` + "primitives prelude", dikunci
   golden byte-hash, compile tsc-only. Rapuh & bikin tiap edit jadi ritual. Rebuild: **esbuild satu
   command, tanpa golden**.
5. **Source format ≠ render format.** Komponen E-Systems ditulis sebagai *deskripsi* (props +
   tokens.base/anatomy), butuh converter; saat converter cuma baca `tokens.base`, organism keluar
   kosong. Rebuild: **komponen ditulis langsung sebagai render format (SpecNode)** — what you write is
   what renders.

Plus dua pola buruk: **sprawl/coupling** (61 komponen + UI configure + chaos + toolchain entangled)
dan **"polishing over proving"** (poles benda salah-bentuk, bukan buktiin benda kecil yang benar dulu).
Rebuild: **satu core tipis + layer terpisah (UI/chaos/auditor) + phased prove-as-you-go.**

## Konteks data E-Systems (ringkas)
Sumber lengkap (ekspor token mentah, provenance): `reference/e-systems-tokens.json` (~4.4k baris).
Subset terkurasi yang dipakai plugin ada modular di `design/foundations/`.
- **Warna:** palet Tailwind penuh (slate, gray, zinc, neutral, stone, red…rose) + extend (brown,
  blue-gray, dst) + company (elabram-blue `#252461`, elabram-orange `#F15A29`, elabram-yellow
  `#FFF100`) + illustration skins.
- **Scales:** spacing (0..96 → 0..384px), font-size, line-height, corner-radius (0..32 + full=9999),
  stroke, letter-spacing.
- **Fonts:** sans = Fustat, mono = DM Mono. **Theme modes:** Light/Dark. **Density:** Standard/Compact.
- **Komponen** di source = *deskripsi* (`elabram-component-v1`: props + tokens.base/overrides) → harus
  **di-RE-AUTHOR sebagai SpecNode** di schema baru (atau converter kecil deskripsi→SpecNode, opsional).

# TODO — 3d-print-quote

## Implementat (commit bb85861)

- Import STL (binar și ASCII): volum cm³, dimensiuni bounding box mm, estimare grame și timp. PRO.
- Import STEP (.stp/.step): occt-import-js 0.0.23, încărcat lazy, cu SRI. PRO.
- Selector infill 15/20/50/100% pentru STL/STEP. Estimare: pereți = arie × 0.12 cm, restul × infill, densitate material, 15 cm³/h pentru timp.
- Previzualizare 3D: Three.js 0.160.0 + OrbitControls, lazy prin import map. PRO.
- Licență: o verificare la pornire. Re-validare la Worker după 7 zile fără verificare reușită. `valid:false` dezactivează PRO. Erori de rețea dezactivează PRO doar după 7 zile. Cheia afișată mascată (ultimele 4 caractere). Comunicarea cu Worker neschimbată.
- Calcul: TVA 0% și kWh 0 respectate, totaluri rotunjite la bani, material fără preț semnalat, culoare inexistentă nu mai aruncă eroare.
- Parser: densitate filament per material (nu 3.2 g/m fix), format Prusa minute, PrusaSlicer, G-code citit integral, confirmare înainte de suprascriere.
- WhatsApp deschide wa.me cu textul ofertei.
- JSZip cu SRI; eroare clară dacă biblioteca lipsește.
- Android: numele fișierului la salvare este sanitizat.
- `assets/index.html` sincronizat cu `index.html`.

## De verificat

- STEP: nu am testat cu un fișier real. Verifică import, unități (presupus mm) și timpul de încărcare.
- Previzualizare 3D: nu am randat în browser sau WebView.
- Export PDF / print: `#printSheet` e copil direct al `body`, dar nu am verificat PDF-ul pe hârtie.
- Parser 3MF multi-placă: ia doar prima placă. Testează cu fișier real.
- Estimarea de timp și grame: orientativă, necalibrată. Compară cu slicer-ul pe 2–3 piese.
- Utilizatorii PRO existenți fără `calc3d_last_check` trebuie să se reconecteze o dată după update.
- APK: build CI a trecut, dar aplicația nu a fost testată pe dispozitiv.

## De îmbunătățit

- Licență: validarea rămâne doar în client (`localStorage calc3d_is_pro`). Un utilizator poate seta `"true"`. Necesită schimbare în Worker, deci decizie separată.
- Worker: `/api/check` nu cere dovadă; activarea are race condition la `maxDevices`; lipsește rate limit; secretul admin e în query string; activarea rescrie numele.
- Cheia PRO e în clar în `localStorage`.
- Offline grace: PRO se oprește după 7 zile fără reconectare. Decide dacă e prea strict pentru atelier.
- STL gratuit sau doar PRO: acum doar PRO. De confirmat.
- Estimare: ignoră straturile de sus/jos, deplasările și accelerațiile. Se poate calibra pe date reale.
- Istoric: `loadQuote` restaurează straturile doar pentru oferte noi (cu `formSnapshot`).
- Funcții profesionale lipsă: numerotare oferte/facturi cu serie, inventar filament, coadă de printare, raport marjă, backup/restore JSON.

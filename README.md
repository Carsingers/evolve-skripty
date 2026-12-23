# EVOLVE · skripty webu

Veřejné skripty nového webu EVOLVE (Webflow, Client-First). Zdroj pravdy je projektová složka `EVOLVE/webflow/skripty`; sem se publikuje při vydání verze.

| Soubor | Co dělá |
|---|---|
| `evolve.js` | čitelný zdroj interakcí |
| `evolve.min.js` | totéž zmenšené, načítá ho web |
| `evolve.css` / `evolve.min.css` | styly k interakcím; ve Webflow jsou vložené v komponentě Global Styles, aby platily od prvního vykreslení |
| `cookies.js` | cookie lišta a Google Tag Manager až po souhlasu (na ostré doméně spí, dokud není `ostre: true`) |
| `hlavicka.js` | načítá se v hlavičce stránky: ikony webu a GTM hned při uloženém souhlasu |
| `doplnky.css` | styly panelu případových studií, portrétů týmu a cookie lišty; ve Webflow komponenta „Global Styles · doplňky“ |

Co skript dělá: světelné sloupce na tmavých sekcích, kreslení mřížek a osnovy, střídání situací, rozbalovací sled kroků, záložky Tří rovin, rolety a posun fotek, náběh bloků, čítače, rozsvícení žárovky a dlaždice v heru, animované FAQ, odhalení patičky, aktivní položka navigace video v popupu, detail případové studie v panelu zprava a česká sazba (pevné mezery za předložkami).

Načítání přes jsDelivr s pevnou verzí (tag), např. `https://cdn.jsdelivr.net/gh/Carsingers/evolve-skripty@v1.0.0/evolve.min.js`, ve Webflow jako registrovaný skript s SRI otiskem. Nová verze = nový tag; starý tag se nemění.

Sestavení: `./build.sh` (esbuild 0.24.0).

Pozor při vydání: po pushnutí tagu počkat, až https://data.jsdelivr.com/v1/packages/gh/Carsingers/evolve-skripty@<tag> uvede `evolve.min.js`; dřívější dotaz na `.min.js` nechá jsDelivr vyrobit vlastní minifikaci a SRI pak nesedí. Proto vynechané v1.0.1.

# Djävulens Spel

En fan-sida med egna minnes- och hjärnspel i stil med koreanska strategi-gameshows. Du spelar exilmatcher mot datorstyrda motståndare.

## Spel (20 st)
| Spel | Färdighet | Förebild | Fil |
|---|---|---|---|
| Flaggorna | Minne | Devil's Plan S3, exilen | js/flaggor.js |
| Fem förändringar | Observation | Devil's Plan S3, exilen | js/skillnad.js |
| Minnespoker | Minne | Devil's Plan S3 | js/poker.js |
| Sekvensen | Minne | Prize match-minne | js/sekvens.js |
| Räkna rektanglarna | Matte | Devil's Plan S3 | js/rektanglar.js |
| Blixträkning | Matte | Prize match-räkning | js/blixt.js |
| Magiska kvadraten | Matte | Guds prov, S3 | js/magisk.js |
| Djävulens 21 | Matte | Hit, Stay, S3 | js/tjugoett.js |
| Ekvationsljuset | Logik | Equation Traffic Light, S3-finalen | js/ekvation.js |
| Formvridaren | Logik | Pusselbitarna, exilen | js/rotation.js |
| Färglänk | Logik | Color Link, S3-finalen | js/farglank.js |
| IQ-testet | Logik | Mensa-liknande (genererat) | js/iqtest.js |
| Kodknäckaren | Logik | Deduktionsspel, The Genius | js/kod.js |
| Hap! Gyul! | Observation | The Genius | js/hapgyul.js |
| Fem i rad mot Djävulen | Strategi | Omok, Devil's Plan | js/omok.js |
| Tretton | Strategi | Heavy 13, S3 | js/tretton.js |
| Auktionen | Strategi | Auktioner i alla säsonger | js/auktion.js |
| Svart & Vitt | Bluff | The Genius | js/svartvitt.js |
| Indiansk poker | Bluff | The Genius, final S1 | js/indianpoker.js |
| Lögnartärning | Bluff | Klassiskt bluffspel | js/liarsdice.js |

Lika poäng i botten avgörs med förlängning. Pieces, svårighetsgrad, statistik och träningslogg sparas i webbläsaren (localStorage).

## Startsidan
1. Välj svårighetsgrad (Lätt, Normal, Djävulsk).
2. Välj ett spel bland rutorna. Reglerna förklaras innan matchen startar och finns under "Regler" medan man spelar.

"Din utveckling" visar hur ofta man klarar sig per färdighet och de senaste matcherna. Reglerna finns i `js/regler.js`.

## Uppdatera på GitHub
Ladda alltid upp alla filer samtidigt (index.html, style.css och hela mappen js). Filerna har versionsnummer (`?v=...`) i index.html så att webbläsaren inte blandar gamla och nya filer.

## Kvalitetskontroll
Alla spel är testade automatiskt: logik och slumpgeneratorer (tusentals fall), genomspelning med bot på alla svårighetsgrader, perfekt spel med facit (ska alltid ge full pott), en revisor som räknar om varje utfall i spelen med motståndare, och stresstest med hopp mellan spel mitt i rundor.

Flaggspelet använder 234 flaggor (alla länder och de flesta territorier) från [flag-icons](https://github.com/lipis/flag-icons) (MIT-licens). De ligger i `js/flagdata.js`.

## Lägg upp på GitHub Pages
1. Skapa ett nytt repo på GitHub, till exempel `games`.
2. Ladda upp alla filer i den här mappen (`index.html`, `style.css`, mappen `js/`) via **Add file → Upload files**.
3. Gå till **Settings → Pages**, välj **Deploy from a branch**, välj branchen `main` och mappen `/ (root)`, och spara.
4. Efter någon minut ligger sidan på `https://DITT-NAMN.github.io/games/`.

## Lägga till fler spel
Skapa `js/nyttspel.js` och registrera spelet med `GAMES.nyttspel = { title, skill, desc, preview, rounds, opponents, eliminate, rule, round(ctx) }` (lägg till `duel: true` för en match mot Djävulen). Kortet på startsidan skapas automatiskt. Titta på `flaggor.js` som mall. Lägg sedan till en `<script>`-rad i `index.html`.

## Testläge
Öppna sidan med `?test` i adressen (t.ex. `index.html?test#flaggor`) så lägger spelen ut facit i `window.__ans`. Det används bara av automatiska tester.

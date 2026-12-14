# Djävulens Spel

En fan-sida med egna minnes- och hjärnspel i stil med koreanska strategi-gameshows. Du spelar exilmatcher mot datorstyrda motståndare.

## Spel
- **Flaggorna** – 10 flaggor visas, en per sekund, tre varv. Efter 10 s visas 25 flaggor och du markerar upp till 5. Tre rundor, och lägst totalpoäng åker ut.
- **Fem förändringar** – memorera hyllan i 2 min, vänta 10 s och hitta upp till 5 förändringar på 1 min. Tre rundor, och de två sämsta åker ut.

Lika poäng i botten avgörs med förlängning. Pieces, svårighetsgrad och statistik sparas i webbläsaren (localStorage).

## Lägg upp på GitHub Pages
1. Skapa ett nytt repo på GitHub, till exempel `games`.
2. Ladda upp alla filer i den här mappen (`index.html`, `style.css`, mappen `js/`) via **Add file → Upload files**.
3. Gå till **Settings → Pages**, välj **Deploy from a branch**, välj branchen `main` och mappen `/ (root)`, och spara.
4. Efter någon minut ligger sidan på `https://DITT-NAMN.github.io/games/`.

## Lägga till fler spel
Skapa `js/nyttspel.js` och registrera spelet med `GAMES.nyttspel = { title, rounds, opponents, eliminate, rule, round(ctx) }`. Titta på `flaggor.js` som mall. Lägg sedan till en `<script>`-rad och ett kort i `index.html`.

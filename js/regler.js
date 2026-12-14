// Regler för alla spel: steg (how) och tips (tip). Visas före matchen, under matchen och på startsidan.
const REGLER = {
  flaggor: {
    how: [
      'Tio flaggor visas en i taget, en sekund var. Hela serien visas tre gånger (30 sekunder).',
      'Efter 10 sekunders paus visas 25 flaggor. Fem av dem fanns med bland de tio. Resten är lockflaggor med liknande färger.',
      'Markera högst fem flaggor på 60 sekunder. Klicka igen för att ta bort en markering. Tryck "Lås svar" när du är klar.',
      '1 poäng per rätt flagga, max 5 per runda. Efter rundan visas namnen och vilka som var rätt.'
    ],
    tip: 'Hitta mönster medan de visas, till exempel "tre trefärgade, två med kors, en med stjärna".'
  },
  skillnad: {
    how: [
      'En bild visas i 60 sekunder. Memorera vad som står var, färger och detaljer. "Jag är redo" går vidare direkt.',
      'Bilden försvinner i 10 sekunder och kommer tillbaka med 4–5 förändringar.',
      'Klicka där du ser en förändring, högst 5 kryss. Klicka på ett kryss för att ta bort det. Du har 60 sekunder.',
      'En förändring kan vara: ny färg, borta, ny sak, utbytt sak, flyttad sak, ny storlek, speglad eller en ändrad detalj (släckt ljus, annan tid, andra prickar).',
      '1 poäng per hittad förändring. En flyttad sak räknas oavsett om du kryssar där den stod eller där den står nu.'
    ],
    tip: 'Gå igenom bilden rad för rad, från vänster till höger, och säg sakerna tyst för dig själv.'
  },
  poker: {
    how: [
      '16 spelkort visas i 20 sekunder och vänds sedan upp och ner.',
      'Tre gemensamma kort läggs fram. Välj två av de dolda korten så att de tillsammans med de gemensamma korten ger bästa möjliga pokerhand.',
      'Tre händer per runda med samma 16 kort men nya gemensamma kort. 20 sekunder per hand.',
      '1 poäng om din hand är lika bra som den bästa möjliga. Den bästa handen visas med grön ram efteråt.',
      'Handordning, från lägst: högt kort, par, två par, triss, stege, färg, kåk, fyrtal, färgstege.'
    ],
    tip: 'Memorera i grupper: "tre hjärter uppe till vänster", "två kungar i nedre raden".'
  },
  sekvens: {
    how: [
      'Siffror visas en i taget, en per sekund.',
      'Skriv tillbaka hela raden i rätt ordning och tryck Svara eller Enter. Du har 20 sekunder.',
      'Den tredje uppgiften i varje runda ska skrivas baklänges.',
      'Raderna blir längre för varje runda. 1 poäng per helt rätt rad, max 3 per runda.'
    ],
    tip: 'Dela upp siffrorna i grupper om tre, som ett telefonnummer.'
  },
  rektanglar: {
    how: [
      'Ett rutnät med siffror och en målsumma visas. Tomma rutor räknas som 0.',
      'Räkna hur många rektanglar (raka block av rutor) som har summan lika med målet. En enda ruta räknas också som en rektangel.',
      'Skriv antalet och tryck Svara eller Enter. 40 sekunder per pussel och tre pussel per runda. Det sista är 5×5.',
      '1 poäng per rätt antal. Efter varje pussel markeras alla rektanglar som fanns.'
    ],
    tip: 'Gå systematiskt: först enskilda rutor, sedan 1×2 och 2×1, sedan större.'
  },
  blixt: {
    how: [
      'Tal med plus eller minus blinkar förbi ett i taget.',
      'Räkna ihop alla i huvudet och skriv summan. Du har 15 sekunder att svara.',
      'Tre uppgifter per runda. Det blir fler tal och högre tempo för varje uppgift och varje runda.',
      '1 poäng per rätt summa. Efteråt visas alla tal.'
    ],
    tip: 'Håll bara en löpande summa i huvudet. Släpp varje tal så fort det är adderat.'
  },
  magisk: {
    how: [
      'Fyll i talen som saknas så att varje rad, kolumn och båda diagonalerna blir 34. Talen 1–16 används en gång var.',
      'Klicka på en tom ruta och sedan på ett tal nedanför. "Töm" rensar rutan. Ett tal som redan används flyttas om du väljer det igen.',
      'Du har 2 minuter. Tryck "Lås svar" när du är klar. Det blir fler tomma rutor för varje runda.',
      'Poäng: antalet linjer (av 10) som blir 34, delat med två och avrundat nedåt. En hel magisk kvadrat ger 5. Alla korrekta lösningar godkänns.'
    ],
    tip: 'Börja med den rad eller kolumn som har flest ifyllda tal. Där finns ofta bara en möjlighet.'
  },
  ekvation: {
    how: [
      'Gissa en dold ekvation på 8 tecken, till exempel 12+35=47. Varje gissning måste vara en korrekt ekvation.',
      'Varje ruta färgas. Grönt: rätt tecken på rätt plats. Gult: tecknet finns, men på en annan plats. Rött: tecknet finns inte (eller inte fler gånger).',
      'Gånger och delat räknas före plus och minus. Bara heltal. Skriv med knapparna eller tangentbordet (x eller * för gånger).',
      'Du har 6 gissningar och 3 minuter. Poäng: 7 minus antal gissningar, så rätt på första ger 6.',
      'Det måste vara exakt den dolda ekvationen. 35+12=47 räknas inte om svaret är 12+35=47.'
    ],
    tip: 'Använd första gissningen till att testa så många olika siffror som möjligt.'
  },
  rotation: {
    how: [
      'En figur visas överst och fyra alternativ under.',
      'Exakt ett alternativ är samma figur, bara vriden. De andra är spegelvända eller har en ruta flyttad.',
      '10 sekunder per figur, fem figurer per runda. Figurerna blir större för varje runda.',
      '1 poäng per rätt. Det rätta alternativet visas med grön ram.'
    ],
    tip: 'Välj en tydlig detalj, till exempel en utstickande ruta, och följ den när du vrider i huvudet.'
  },
  omok: {
    how: [
      'Du är svart och Djävulen är vit. Ni turas om att lägga en sten på en korsning.',
      'Först till fem i rad (eller fler) vinner partiet, vågrätt, lodrätt eller diagonalt.',
      'Ni turas om att börja. Bäst av tre partier.',
      'Hur skarp Djävulen är beror på svårighetsgraden.'
    ],
    tip: 'En öppen trea (tre i rad med fria ändar) måste blockeras direkt. Annars blir den en öppen fyra som inte går att stoppa.'
  },
  svartvitt: {
    how: [
      'Båda har brickorna 0–8. Jämna (0, 2, 4, 6, 8) är svarta och udda (1, 3, 5, 7) är vita.',
      'Den som börjar lägger en bricka dolt. Motspelaren ser bara färgen och lägger sedan sin.',
      'Högst bricka vinner rundan. Lika ger ingen poäng. Vinnaren av en runda börjar nästa.',
      'Nio rundor, och varje bricka används en gång. Värdena visas inte under partiet, bara vem som vann. Flest vunna rundor vinner partiet (lika ger nytt parti).',
      'Bäst av tre partier. Efter partiet visas Djävulens brickor.'
    ],
    tip: 'Håll koll på vilka färger Djävulen har kvar. Har han bara svarta kvar är nästa bricka jämn.'
  },
  hapgyul: {
    how: [
      'Nio brickor har varsin form (cirkel, fyrkant, triangel), formfärg (röd, blå, gul) och bakgrund (svart, grå, vit).',
      'Ett Hap är tre brickor där varje egenskap för sig antingen är lika på alla tre eller olika på alla tre.',
      'Markera tre brickor och tryck på knappen Hap! Rätt och ny ger +1. Fel eller redan taget ger −1.',
      'När du tror att alla Hap är tagna trycker du på Gyul! Rätt ger +3 och rundan slutar. Fel ger −1.',
      'Datorspelarna letar samtidigt. Max 2 minuter per runda.'
    ],
    tip: 'Utgå från två brickor, för den tredje är då helt bestämd. Kolla sedan om den finns på bordet.'
  },
  indianpoker: {
    how: [
      'Leken har korten 1–10, två av varje. I varje hand får båda ett kort. Du ser Djävulens kort men inte ditt eget.',
      'Båda lägger 1 marker i potten. Sedan satsar ni om vartannat: checka, syna, höja (+1 till +5, högst tre höjningar per hand) eller lägga er.',
      'Högst kort vinner potten. Lika kort gör att potten går vidare till nästa hand.',
      'Lägger du dig med en 10:a betalar du 10 marker i straff. Det gäller Djävulen också.',
      '20 marker var och 10 händer per parti. Flest marker vinner (lika räknas som förlust). Bäst av tre partier.'
    ],
    tip: 'Räkna korten som har spelats, de visas under bordet. Är Djävulens kort lågt är chansen stor att ditt är högre.'
  },
  liarsdice: {
    how: [
      'Alla har fem dolda tärningar. Du ser bara dina egna.',
      'I tur och ordning bjuder man på hur många tärningar med ett visst tal som finns på hela bordet, till exempel "4 st femmor".',
      'Varje bud måste vara högre: fler tärningar, eller lika många av ett högre tal. Det finns inga jokrar.',
      'I stället för att bjuda kan du ropa Lögn! Då visas alla tärningar. Finns minst så många som budet sa förlorar den som ropade en tärning, annars förlorar den som bjöd.',
      'Den som förlorar en tärning börjar nästa omgång, och den som saknar tärningar är ute. Poäng: först ut får 0, sist kvar får 3.'
    ],
    tip: 'Varje okänd tärning visar ett visst tal i en sjättedel av fallen. Med 12 okända tärningar väntas alltså två av varje.'
  },
  tretton: {
    how: [
      'Tre ställ (rött, grönt och blått) börjar på 0. Alla har vikterna 1–5, som används en gång var under rundan.',
      'Varje drag väljer alla i hemlighet ett ställ och en vikt.',
      'Vikterna läggs på i den turordning som visas. Den vars vikt gör att ett ställ når 13 eller mer får −1, och stället töms.',
      'Fem drag per runda, och turordningen roterar. 0 är bästa resultat. Lägst totalt åker ut.'
    ],
    tip: 'Den som lägger sist tar störst risk. Spara de små vikterna till de drag där du ligger sent i ordningen.'
  },
  tjugoett: {
    how: [
      'En åttasidig tärning slås, och gränsen blir 16 plus tärningen (17–24).',
      'Satsa 1–3 marker. Alla får två kort (1–10). Ditt första kort ser bara du, och de andras första kort är dolda.',
      'I tur och ordning drar man fler kort eller stannar. Går du över gränsen har du spruckit.',
      'Närmast gränsen utan att spricka vinner hela potten (den delas vid lika). Poäng = vinster minus insatser.',
      'Fyra händer per runda. Efter varje beslut visas hur stor risken att spricka faktiskt var.'
    ],
    tip: 'Räkna hur många av de okända korten som skulle få dig att gå över. Under 40 % risk är det ofta värt att dra.'
  },
  auktion: {
    how: [
      'Sex föremål auktioneras ut, ett i taget. Alla ser vad varje föremål är värt.',
      'Alla har 100 mynt per runda och lägger ett hemligt bud, från 0 till det man har kvar. 30 sekunder per bud.',
      'Högst bud vinner föremålet och betalar sitt bud. Lika högsta bud betyder att ingen får föremålet och att ingen betalar.',
      'Mynt som blir över är värdelösa. Poäng = summan av värdena du vann.'
    ],
    tip: 'Titta på motståndarnas pengar. Den som har mest kvar har övertaget på de sista föremålen.'
  },
  farglank: {
    how: [
      'Rutnätet har par av färgade punkter. Dra en linje mellan punkterna med samma färg.',
      'Linjen går från ruta till ruta (inte diagonalt) och får inte korsa en annan linje. Drar du över en annan linje klipps den av.',
      'Börja från en punkt eller från slutet av en linje. Backa genom att dra tillbaka.',
      'Du har 2 minuter. Poäng = andelen förbundna par × 5, avrundat nedåt. Alla par förbundna ger 5. Pusslen går alltid att lösa.'
    ],
    tip: 'Börja med paren längs kanterna och i hörnen, för de har minst valmöjligheter.'
  },
  iqtest: {
    how: [
      'Sex uppgifter per runda: tre matriser, två talserier och en logisk slutsats, i slumpad ordning.',
      'Matris: 3×3 rutor där raderna följer regler för form, antal, fyllning, färg och vridning. Välj rutan som ska stå där frågetecknet är.',
      'Talserie: skriv nästa tal.',
      'Logisk slutsats: avgör om påståendet följer med säkerhet av de två premisserna. Orden är påhittade med flit, så bara logiken räknas.',
      '1 poäng per rätt. Efter rundan visas regeln bakom varje uppgift. Det här är träning och inget riktigt IQ-mått.'
    ],
    tip: 'Matris: titta på en egenskap i taget. Slutsats: rita cirklar i huvudet och leta efter ett motexempel.'
  },
  kod: {
    how: [
      'Du och Djävulen har varsin hemlig kod med fyra olika siffror (0–9). Din kod visas överst.',
      'Ni gissar om vartannat. Svaret anger antal träff (rätt siffra på rätt plats) och nära (rätt siffra på fel plats).',
      'Båda får lika många gissningar. Den som knäcker koden först vinner partiet. Knäcker båda på samma gissning blir det nytt parti.',
      'Bäst av tre partier.'
    ],
    tip: 'Gissa 0123 och 4567 först. Då vet du också hur många av siffrorna 8 och 9 som finns i koden.'
  }
};
for (const k of Object.keys(REGLER)) if (GAMES[k]) Object.assign(GAMES[k], REGLER[k]);

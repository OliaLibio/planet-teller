// Planet Plate – kurze Rezepte zu den Gerichten, die die App vorschlägt.
// -----------------------------------------------------------------------------
// Schlüssel = Name des Gerichts in foods.js.
// zutaten: [Name in foods.js, Menge in g/ml für das ganze Rezept, Anzeige (optional)]
// Die Werte pro Portion rechnet die App aus den Zutaten selbst aus.
// Salz, Pfeffer und ähnliches stecken in „Gewürze, getrocknet“.

const RECIPES = {
  "Nudelsalat mit Essig-Öl": {
    portionen: 2, gekocht: 957, zeit: "25 Min.", art: "leichte Variante mit Essig-Öl-Dressing statt Mayonnaise",
    zutaten: [
      ["Pasta (trocken)", 150, "Nudeln, z. B. Fusilli"], ["Paprika", 150, "1 rote Paprika"], ["Gurke", 150, "½ Gurke"],
      ["Mais (Dose)", 100], ["Erbsen", 100, "Erbsen (TK)"], ["Zwiebeln", 40, "½ rote Zwiebel"],
      ["Rapsöl", 20, "2 EL Öl"], ["Essig", 20, "2 EL Essig"], ["Senf", 5, "1 TL Senf"],
      ["Kräuter, frisch", 10, "Petersilie oder Schnittlauch"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer, Prise Zucker"]
    ],
    schritte: [
      "Nudeln bissfest kochen, in den letzten 2 Minuten die Erbsen mitgaren. Abgießen, dabei 3 EL Nudelwasser auffangen, kalt abschrecken.",
      "Paprika, Gurke und Zwiebel klein würfeln, Mais abtropfen lassen.",
      "Essig, Öl, Senf, Nudelwasser, Salz, Pfeffer und eine Prise Zucker verrühren.",
      "Alles mischen, mindestens 20 Minuten ziehen lassen, Kräuter darüber."
    ],
    tipp: "Cremiger wird es mit 3 EL Naturjoghurt im Dressing. Hält sich gekühlt 2 Tage – gut fürs Mittagessen unterwegs."
  },
  "Spaghetti mit Linsen-Bolognese": {
    portionen: 2, gekocht: 1160, zeit: "30 Min.",
    zutaten: [
      ["Pasta (trocken)", 160, "Spaghetti"], ["Linsen (trocken)", 80, "rote Linsen"], ["Tomaten (Dose) / Passata", 400, "1 Dose gehackte Tomaten"],
      ["Zwiebeln", 80, "1 Zwiebel"], ["Karotten", 80, "1 Karotte"], ["Knoblauch", 4, "1 Zehe"],
      ["Olivenöl", 10, "1 EL"], ["Gewürze, getrocknet", 4, "Oregano, Salz, Pfeffer"]
    ],
    schritte: [
      "Zwiebel, Karotte und Knoblauch fein würfeln und im Öl 5 Minuten anbraten.",
      "Linsen, Tomaten und 200 ml Wasser dazu, 15 Minuten köcheln lassen, bis die Linsen weich sind.",
      "Inzwischen die Spaghetti kochen.",
      "Sauce mit Oregano, Salz und Pfeffer abschmecken und zu den Nudeln servieren."
    ],
    tipp: "Rote Linsen zerfallen und machen die Sauce wie Hackfleisch – ohne Einweichen."
  },
  "Spaghetti mit Tomatensauce": {
    portionen: 2, gekocht: 815, zeit: "20 Min.",
    zutaten: [
      ["Pasta (trocken)", 160, "Spaghetti"], ["Tomaten (Dose) / Passata", 400, "1 Dose Tomaten"], ["Zwiebeln", 60, "1 kleine Zwiebel"],
      ["Knoblauch", 4, "1 Zehe"], ["Olivenöl", 15, "1½ EL"], ["Kräuter, frisch", 10, "Basilikum"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Zwiebel und Knoblauch fein hacken und im Öl glasig dünsten.",
      "Tomaten dazugeben und 10 Minuten offen köcheln lassen.",
      "Spaghetti kochen, Sauce abschmecken, mit Basilikum servieren."
    ],
    tipp: "Mit einer Dose Kichererbsen oder weißen Bohnen in der Sauce wird daraus ein Gericht mit viel mehr Protein."
  },
  "Pasta mit Cherrytomaten und Knoblauchöl": {
    portionen: 2, gekocht: 780, zeit: "20 Min.", kalt: false, art: "Cherrytomaten in Knoblauch-Olivenöl geschmort",
    zutaten: [
      ["Pasta (trocken)", 200, "Nudeln, z. B. Spaghetti"], ["Olivenöl", 60, "6 EL Olivenöl"],
      ["Tomaten", 250, "250 g Cherrytomaten"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Nudeln in Salzwasser bissfest kochen.",
      "2–3 Knoblauchzehen andrücken und im Olivenöl langsam goldgelb braten, dann herausnehmen – das Öl behält das Aroma.",
      "Cherrytomaten ins Knoblauchöl geben und bei mittlerer Hitze 5–8 Minuten schmoren, bis sie aufplatzen. Salzen und pfeffern.",
      "Nudeln mit etwas Nudelwasser in die Pfanne geben und gut durchschwenken."
    ],
    tipp: "Mit 3 EL Öl statt 6 hat ein Teller etwa 100 kcal weniger. Basilikum oder ein paar weiße Bohnen dazu machen es frischer und satter."
  },
  "Pasta mit Pesto": {
    portionen: 2, gekocht: 680, zeit: "15 Min.",
    zutaten: [
      ["Pasta (trocken)", 160, "Nudeln"], ["Pesto", 60, "4 EL Pesto"], ["Tomaten", 150, "Kirschtomaten"],
      ["Rucola", 30, "1 Handvoll Rucola"], ["Parmesan", 10, "etwas Parmesan (optional)"]
    ],
    schritte: [
      "Nudeln kochen, 3 EL Nudelwasser aufheben.",
      "Pesto mit dem Nudelwasser verrühren und unter die Nudeln mischen.",
      "Mit halbierten Tomaten und Rucola anrichten, Parmesan darüber."
    ],
    tipp: "Ohne Parmesan und mit veganem Pesto ist das Gericht rein pflanzlich."
  },
  "Falafel im Brot": {
    portionen: 2, gekocht: 640, zeit: "20 Min.",
    zutaten: [
      ["Falafel", 140, "8 Falafel (fertig oder TK)"], ["Fladenbrot / Pita", 160, "2 Fladenbrote"], ["Salat (Blattsalat)", 60],
      ["Tomaten", 100], ["Gurke", 100], ["Tahin (Sesammus)", 30, "2 EL Tahin"], ["Zitronensaft", 10, "1 EL Zitronensaft"]
    ],
    schritte: [
      "Falafel im Ofen oder in der Pfanne erwärmen.",
      "Tahin mit Zitronensaft, Salz und 2–3 EL Wasser zu einer Sauce rühren.",
      "Brot aufbacken, aufschneiden, mit Salat, Gemüse, Falafel und Sauce füllen."
    ]
  },
  "Chili sin Carne": {
    portionen: 3, gekocht: 1450, zeit: "35 Min.", art: "mit roten Linsen als „Hack“ – die Linsen zerfallen und machen das Chili sämig",
    zutaten: [
      ["Linsen (trocken)", 100, "100 g rote Linsen"], ["Kidneybohnen (Dose)", 250, "1 Dose Kidneybohnen"], ["Mais (Dose)", 140, "1 kleine Dose Mais"],
      ["Tomaten (Dose) / Passata", 600, "1 Dose stückige Tomaten + 200 ml Passata"], ["Paprika", 200, "1 große rote Paprika"],
      ["Zwiebeln", 80, "1 Zwiebel"], ["Knoblauch", 6, "2 Zehen"], ["Rapsöl", 10, "1 EL"], ["Gemüsebrühe", 250, "250 ml Gemüsebrühe"],
      ["Gewürze, getrocknet", 6, "Kreuzkümmel, Paprikapulver (geräuchert), Chili, Oregano, Salz, Pfeffer"]
    ],
    schritte: [
      "Zwiebel, Knoblauch und Paprika würfeln und im Öl 5 Minuten anbraten.",
      "Gewürze kurz mitrösten. Rote Linsen abspülen und mit Tomaten, Passata und Brühe dazugeben.",
      "15 Minuten köcheln lassen, bis die Linsen weich sind – ab und zu umrühren, bei Bedarf einen Schluck Wasser dazu.",
      "Bohnen abspülen, mit dem Mais dazugeben, 5 Minuten weiterköcheln und abschmecken."
    ],
    tipp: "Dazu passen Reis, Brot oder ein Klecks Joghurt. Schmeckt aufgewärmt am nächsten Tag noch besser. Lieber mit Tofu? Siehe „Chili sin Carne mit Tofu“."
  },
  "Chili sin Carne mit Tofu": {
    portionen: 3, gekocht: 1600, zeit: "35 Min.", art: "mit krümelig gebratenem Tofu als „Hack“",
    zutaten: [
      ["Tofu, natur", 400, "400 g fester Tofu (2 Packungen)"], ["Kidneybohnen (Dose)", 250, "1 Dose Kidneybohnen"], ["Mais (Dose)", 140, "1 kleine Dose Mais"],
      ["Tomaten (Dose) / Passata", 600, "1 Dose stückige Tomaten + 200 ml Passata"], ["Paprika", 200, "1 große rote Paprika"],
      ["Zwiebeln", 80, "1 Zwiebel"], ["Knoblauch", 6, "2 Zehen"], ["Rapsöl", 20, "2 EL"], ["Sojasauce", 15, "1 EL Sojasauce"],
      ["Gewürze, getrocknet", 6, "Kreuzkümmel, Paprikapulver (geräuchert), Chili, Oregano, Salz, Pfeffer"]
    ],
    schritte: [
      "Tofu gut ausdrücken und mit den Fingern fein zerbröseln.",
      "In 1 EL Öl bei starker Hitze 8–10 Minuten krümelig und goldbraun braten, mit Sojasauce ablöschen, herausnehmen.",
      "Zwiebel, Knoblauch und Paprika würfeln und im restlichen Öl anbraten, Gewürze kurz mitrösten.",
      "Tomaten, Passata, abgespülte Bohnen und Mais dazugeben und 10 Minuten köcheln.",
      "Tofu unterrühren, noch 5 Minuten ziehen lassen und abschmecken."
    ],
    tipp: "Je trockener der Tofu ausgedrückt ist, desto krümeliger wird er – wie Hack. Dazu Reis, Brot oder ein Klecks Joghurt."
  },
  "Linsensuppe": {
    portionen: 2, gekocht: 1370, zeit: "35 Min.",
    zutaten: [
      ["Linsen (trocken)", 120, "Tellerlinsen"], ["Kartoffeln, gekocht", 200, "2 Kartoffeln"], ["Karotten", 150, "2 Karotten"],
      ["Lauch", 100, "1 Stück Lauch"], ["Zwiebeln", 80, "1 Zwiebel"], ["Gemüsebrühe", 800],
      ["Rapsöl", 10, "1 EL"], ["Essig", 10, "1 EL Essig zum Schluss"], ["Gewürze, getrocknet", 3, "Majoran, Salz, Pfeffer"]
    ],
    schritte: [
      "Zwiebel, Karotten, Lauch und Kartoffeln würfeln und im Öl kurz anbraten.",
      "Linsen und Brühe dazugeben, 25–30 Minuten köcheln, bis alles weich ist.",
      "Mit Majoran, Salz, Pfeffer und einem Schuss Essig abschmecken."
    ]
  },
  "Linsen-Dal mit Reis": {
    portionen: 2, gekocht: 1190, zeit: "30 Min.",
    zutaten: [
      ["Linsen (trocken)", 120, "rote Linsen"], ["Kokosmilch (Dose)", 200, "½ Dose Kokosmilch"], ["Tomaten (Dose) / Passata", 200],
      ["Zwiebeln", 80, "1 Zwiebel"], ["Knoblauch", 8, "2 Zehen"], ["Ingwer", 10, "1 Stück Ingwer"],
      ["Gewürze, getrocknet", 6, "Curry, Kurkuma, Kreuzkümmel, Salz"], ["Rapsöl", 10, "1 EL"], ["Reis (trocken)", 120, "Basmatireis"]
    ],
    schritte: [
      "Reis nach Packung kochen.",
      "Zwiebel, Knoblauch und Ingwer fein hacken, im Öl anbraten, Gewürze kurz mitrösten.",
      "Linsen, Tomaten, Kokosmilch und 300 ml Wasser dazu, 15–20 Minuten sämig köcheln.",
      "Mit Salz und etwas Zitrone abschmecken, mit dem Reis servieren."
    ]
  },
  "Gemüsecurry mit Reis": {
    portionen: 2, gekocht: 1075, zeit: "30 Min.",
    zutaten: [
      ["Reis (trocken)", 120, "Reis"], ["Kokosmilch (Dose)", 200, "½ Dose Kokosmilch"], ["Brokkoli, gegart", 150, "Brokkoli"],
      ["Karotten", 150, "2 Karotten"], ["Paprika", 150, "1 Paprika"], ["Currypaste", 30, "2 EL Currypaste"], ["Rapsöl", 10, "1 EL"]
    ],
    schritte: [
      "Reis kochen.",
      "Currypaste im Öl kurz anrösten, Kokosmilch und 100 ml Wasser dazugeben.",
      "Gemüse klein schneiden, hineingeben und 10 Minuten garen.",
      "Abschmecken und mit dem Reis servieren."
    ],
    tipp: "Mit 150 g Tofu oder Kichererbsen kommt deutlich mehr Protein dazu."
  },
  "Bananenblüten-Curry (ohne Reis)": {
    portionen: 4, gekocht: 1040, zeit: "35 Min.",
    zutaten: [
      ["Bananenblüte (Dose)", 460, "2 Dosen Bananenblüte, abgetropft"], ["Kokosmilch (Dose)", 400, "1 Dose Kokosmilch"],
      ["Zwiebeln", 160, "2 Zwiebeln"], ["Currypaste", 30, "2 EL Currypaste"], ["Knoblauch", 8, "2 Zehen"],
      ["Kokosöl", 15, "1 EL Kokosöl"], ["Gewürze, getrocknet", 6, "Kurkuma, Kreuzkümmel, Salz"]
    ],
    schritte: [
      "Bananenblüte abspülen, abtropfen lassen und in Streifen zupfen.",
      "Zwiebeln und Knoblauch im Kokosöl anbraten, Currypaste und Gewürze kurz mitrösten.",
      "Bananenblüte und Kokosmilch dazugeben, 20 Minuten sanft köcheln.",
      "Abschmecken, dazu Reis."
    ],
    tipp: "Mit Kichererbsen oder Tofu im Curry kommt mehr Protein auf den Teller."
  },
  "Kichererbsen-Curry mit Reis": {
    portionen: 2, gekocht: 1225, zeit: "30 Min.",
    zutaten: [
      ["Kichererbsen, gekocht", 240, "1 Dose Kichererbsen"], ["Tomaten (Dose) / Passata", 400, "1 Dose Tomaten"], ["Kokosmilch (Dose)", 100],
      ["Spinat, roh", 100, "2 Handvoll Spinat"], ["Zwiebeln", 80, "1 Zwiebel"], ["Knoblauch", 4, "1 Zehe"], ["Ingwer", 10],
      ["Gewürze, getrocknet", 6, "Garam Masala oder Curry, Salz"], ["Rapsöl", 10, "1 EL"], ["Reis (trocken)", 120, "Reis"]
    ],
    schritte: [
      "Reis kochen.",
      "Zwiebel, Knoblauch und Ingwer im Öl anbraten, Gewürze kurz mitrösten.",
      "Tomaten, Kokosmilch und abgetropfte Kichererbsen dazu, 15 Minuten köcheln.",
      "Spinat unterrühren, bis er zusammenfällt. Mit dem Reis servieren."
    ]
  },
  "Gebratener Reis mit Gemüse": {
    portionen: 2, gekocht: 745, zeit: "20 Min.",
    zutaten: [
      ["Reis (trocken)", 150, "Reis, am besten am Vortag gekocht"], ["Erbsen", 100, "Erbsen (TK)"], ["Karotten", 100, "1 Karotte"],
      ["Mais (Dose)", 70], ["Zwiebeln", 50, "Frühlingszwiebeln"], ["Sojasauce", 30, "2 EL Sojasauce"], ["Rapsöl", 15, "1½ EL"]
    ],
    schritte: [
      "Gekochten Reis gut abkühlen lassen (vom Vortag ist ideal).",
      "Karotte und Zwiebeln klein schneiden, im heißen Öl anbraten, Erbsen und Mais dazu.",
      "Reis zugeben und unter Rühren knusprig braten, mit Sojasauce abschmecken."
    ],
    tipp: "Ein Rührei oder Tofuwürfel untermischen – das bringt Protein."
  },
  "Gebratene Nudeln mit Gemüse": {
    portionen: 2, gekocht: 730, zeit: "20 Min.",
    zutaten: [
      ["Pasta (trocken)", 150, "Mie- oder Udon-Nudeln"], ["Karotten", 100, "1 Karotte"], ["Paprika", 100, "½ Paprika"],
      ["Pak Choi / Chinakohl", 150, "1 Pak Choi"], ["Sojasauce", 30, "2 EL Sojasauce"], ["Ingwer", 10], ["Knoblauch", 4, "1 Zehe"], ["Rapsöl", 15, "1½ EL"]
    ],
    schritte: [
      "Nudeln nach Packung garen und abtropfen lassen.",
      "Gemüse in Streifen schneiden, mit Ingwer und Knoblauch im heißen Öl 4 Minuten braten.",
      "Nudeln und Sojasauce dazugeben und alles kurz durchschwenken."
    ]
  },
  "Gemüsesuppe": {
    portionen: 2, gekocht: 1440, zeit: "30 Min.",
    zutaten: [
      ["Kartoffeln, gekocht", 200, "2 Kartoffeln"], ["Karotten", 150, "2 Karotten"], ["Lauch", 100], ["Zucchini", 150, "½ Zucchini"],
      ["Erbsen", 100, "Erbsen (TK)"], ["Gemüsebrühe", 800], ["Rapsöl", 10, "1 EL"], ["Kräuter, frisch", 10, "Petersilie"]
    ],
    schritte: [
      "Kartoffeln, Karotten und Lauch würfeln und im Öl kurz anschwitzen.",
      "Brühe dazu und 15 Minuten köcheln, dann Zucchini und Erbsen 5 Minuten mitgaren.",
      "Abschmecken, mit Petersilie servieren."
    ],
    tipp: "Mit einer Dose weißer Bohnen wird die Suppe zur sättigenden Hauptmahlzeit."
  },
  "Tomatensuppe": {
    portionen: 2, gekocht: 1095, zeit: "25 Min.",
    zutaten: [
      ["Tomaten (Dose) / Passata", 800, "2 Dosen Tomaten"], ["Zwiebeln", 80, "1 Zwiebel"], ["Knoblauch", 4, "1 Zehe"],
      ["Gemüsebrühe", 200], ["Olivenöl", 10, "1 EL"], ["Hafer-Kochcreme", 50, "3 EL Hafer- oder Sahnecreme"], ["Kräuter, frisch", 10, "Basilikum"]
    ],
    schritte: [
      "Zwiebel und Knoblauch im Öl glasig dünsten.",
      "Tomaten und Brühe dazugeben, 15 Minuten köcheln.",
      "Fein pürieren, Creme einrühren, mit Basilikum servieren."
    ]
  },
  "Kartoffelsuppe": {
    portionen: 2, gekocht: 1345, zeit: "30 Min.",
    zutaten: [
      ["Kartoffeln, gekocht", 500, "5 mittlere Kartoffeln"], ["Karotten", 100], ["Lauch", 100], ["Zwiebeln", 60],
      ["Gemüsebrühe", 600], ["Hafer-Kochcreme", 50, "3 EL Creme"], ["Rapsöl", 10, "1 EL"], ["Gewürze, getrocknet", 3, "Majoran, Muskat, Salz"]
    ],
    schritte: [
      "Gemüse würfeln und im Öl anschwitzen.",
      "Brühe dazu, 20 Minuten weich kochen.",
      "Teilweise pürieren, Creme einrühren, mit Majoran und Muskat abschmecken."
    ]
  },
  "Kürbissuppe": {
    portionen: 4, gekocht: 1900, zeit: "35 Min.", art: "ohne Milch und Sahne – nur Gemüse, cremig durchs Pürieren",
    zutaten: [
      ["Kürbis", 800, "1 kleiner Hokkaido (mit Schale)"], ["Kartoffeln, gekocht", 200, "2 Kartoffeln"], ["Karotten", 200, "2 Karotten"],
      ["Zwiebeln", 80, "1 Zwiebel"], ["Olivenöl", 15, "1½ EL Olivenöl"], ["Gemüsebrühe", 700, "700 ml Gemüsebrühe"],
      ["Gewürze, getrocknet", 3, "Salz, Pfeffer, Muskat"]
    ],
    schritte: [
      "Kürbis entkernen und mit Schale würfeln, Kartoffeln, Karotten und Zwiebel schälen und würfeln.",
      "Zwiebel im Olivenöl glasig dünsten, das übrige Gemüse kurz mitbraten.",
      "Brühe dazu und 20–25 Minuten weich kochen.",
      "Fein pürieren und abschmecken."
    ],
    tipp: "Ein Stück Ingwer oder ein paar geröstete Kürbiskerne obendrauf geben extra Geschmack."
  },
  "Hühnersuppe mit Kartoffeln und Karotten": {
    portionen: 7, gekocht: 2800, zeit: "50 Min.", art: "klare Suppe mit Hähnchenbrust, ohne Nudeln",
    zutaten: [
      ["Hähnchenbrust, roh", 350, "350 g Hähnchenbrust"], ["Kartoffeln, gekocht", 575, "575 g Kartoffeln"], ["Karotten", 200, "200 g Karotten"],
      ["Wasser (Leitung)", 1900, "1900 ml Wasser"], ["Gemüsebrühe-Pulver (Bio, vegan)", 8, "2 TL Gemüsebrühe-Pulver"]
    ],
    schritte: [
      "Hähnchenbrust in 1,5 l kaltem Wasser aufsetzen, langsam aufkochen und den Schaum abschöpfen.",
      "Brühpulver einrühren und 20 Minuten leise köcheln lassen.",
      "Kartoffeln und Karotten schälen, würfeln bzw. in Scheiben schneiden und dazugeben.",
      "Weitere 20 Minuten köcheln, bis alles weich ist. Fleisch herausnehmen, zerzupfen, zurück in die Suppe geben, mit rund 400 ml Wasser auffüllen und abschmecken."
    ],
    tipp: "Wie viel Wasser verkocht, hängt vom Topf ab: gerechnet ist mit rund 2,8 kg fertiger Suppe."
  },
  "Kürbissuppe (mit Sahne)": {
    portionen: 2, gekocht: 1370, zeit: "30 Min.",
    zutaten: [
      ["Kürbis", 600, "½ Hokkaido (mit Schale)"], ["Kartoffeln, gekocht", 150, "1 Kartoffel"], ["Zwiebeln", 60], ["Ingwer", 10],
      ["Gemüsebrühe", 500], ["Sahne", 100, "100 ml Sahne"], ["Kürbiskerne", 20, "2 EL Kürbiskerne"]
    ],
    schritte: [
      "Kürbis, Kartoffel, Zwiebel und Ingwer würfeln.",
      "Mit der Brühe 20 Minuten weich kochen.",
      "Sahne dazu, fein pürieren, mit gerösteten Kürbiskernen servieren."
    ],
    tipp: "Mit Kokosmilch oder Hafer-Kochcreme statt Sahne wird die Suppe vegan und hat weniger CO₂."
  },
  "Ratatouille": {
    portionen: 2, gekocht: 800, zeit: "40 Min.",
    zutaten: [
      ["Aubergine", 200, "1 kleine Aubergine"], ["Zucchini", 200, "1 Zucchini"], ["Paprika", 200, "1 Paprika"], ["Tomaten", 200, "2 Tomaten"],
      ["Zwiebeln", 80], ["Knoblauch", 8, "2 Zehen"], ["Olivenöl", 20, "2 EL"], ["Kräuter, frisch", 10, "Thymian, Rosmarin"]
    ],
    schritte: [
      "Gemüse in Würfel schneiden.",
      "Zwiebel und Knoblauch im Öl anbraten, Aubergine dazu und 5 Minuten braten.",
      "Restliches Gemüse und Kräuter dazugeben, 20 Minuten schmoren."
    ],
    tipp: "Dazu Brot, Reis oder Couscous – oder Kichererbsen untermischen."
  },
  "Kartoffeln mit Kräuterquark": {
    portionen: 2, gekocht: 1130, zeit: "25 Min.",
    zutaten: [
      ["Kartoffeln, gekocht", 600, "6 mittlere Kartoffeln"], ["Magerquark", 250, "1 Becher Quark"], ["Naturjoghurt 1,5 %", 100],
      ["Kräuter, frisch", 20, "Schnittlauch, Petersilie"], ["Rapsöl", 10, "1 EL Lein- oder Rapsöl"], ["Gurke", 150, "Gurke als Beilage"]
    ],
    schritte: [
      "Kartoffeln mit Schale 20 Minuten kochen.",
      "Quark, Joghurt, Öl und gehackte Kräuter verrühren, salzen.",
      "Mit den Kartoffeln und Gurkenscheiben servieren."
    ],
    tipp: "Viel Protein bei kleinem Fußabdruck. Vegan: Sojajoghurt statt Quark."
  },
  "Kartoffelpuffer": {
    portionen: 2, zeit: "35 Min.",
    zutaten: [
      ["Kartoffeln, gekocht", 600, "600 g rohe Kartoffeln"], ["Zwiebeln", 60, "1 kleine Zwiebel"], ["Ei, gekocht (1 Stück, ~60 g)", 60, "1 Ei"],
      ["Weizenmehl", 30, "2 EL Mehl"], ["Rapsöl", 30, "Öl zum Braten"], ["Apfelmus", 200]
    ],
    schritte: [
      "Kartoffeln und Zwiebel fein reiben und gut ausdrücken.",
      "Mit Ei, Mehl und Salz vermengen.",
      "Kleine Puffer im heißen Öl von beiden Seiten goldbraun braten, mit Apfelmus servieren."
    ]
  },
  "Sushi vegetarisch": {
    portionen: 2, gekocht: 730, zeit: "45 Min.",
    zutaten: [
      ["Reis (trocken)", 150, "Sushireis"], ["Noriblätter", 9, "3 Noriblätter"], ["Gurke", 100], ["Avocado", 100, "½ Avocado"],
      ["Karotten", 60, "1 kleine Karotte"], ["Essig", 20, "2 EL Reisessig"], ["Sojasauce", 20, "zum Dippen"]
    ],
    schritte: [
      "Reis kochen, mit Reisessig, etwas Zucker und Salz würzen und abkühlen lassen.",
      "Gemüse in dünne Stifte schneiden.",
      "Reis dünn auf die Noriblätter streichen, Gemüse darauf, fest aufrollen.",
      "Mit nassem Messer in Stücke schneiden, mit Sojasauce servieren."
    ]
  },
  "Wrap mit Gemüse und Hummus": {
    portionen: 2, gekocht: 570, zeit: "10 Min.",
    zutaten: [
      ["Tortilla-Wrap (Weizen)", 120, "2 Wraps"], ["Hummus", 100], ["Salat (Blattsalat)", 50],
      ["Karotten", 100, "1 Karotte, geraspelt"], ["Paprika", 100, "½ Paprika"], ["Gurke", 100]
    ],
    schritte: [
      "Wraps kurz in der Pfanne erwärmen.",
      "Mit Hummus bestreichen, Salat und Gemüsestreifen darauflegen.",
      "Fest einrollen und halbieren."
    ]
  },
  "Gemischter Salat mit Dressing": {
    portionen: 2, gekocht: 565, zeit: "10 Min.",
    zutaten: [
      ["Salat (Blattsalat)", 150], ["Tomaten", 150], ["Gurke", 150], ["Karotten", 80, "1 Karotte, geraspelt"],
      ["Rapsöl", 15, "1½ EL Öl"], ["Essig", 15, "1½ EL Essig"], ["Senf", 5, "1 TL Senf"]
    ],
    schritte: [
      "Salat waschen und zupfen, Gemüse schneiden.",
      "Öl, Essig, Senf, Salz und Pfeffer verrühren.",
      "Kurz vor dem Essen mischen."
    ],
    tipp: "Mit Kichererbsen, Linsen oder Kernen wird daraus eine ganze Mahlzeit."
  },
  "Couscous-Salat / Taboulé": {
    portionen: 2, gekocht: 785, zeit: "15 Min.",
    zutaten: [
      ["Couscous, gekocht", 300, "100 g Couscous, mit Wasser übergossen"], ["Kichererbsen, gekocht", 120, "½ Dose Kichererbsen"],
      ["Tomaten", 150], ["Gurke", 150], ["Kräuter, frisch", 30, "viel Petersilie und Minze"],
      ["Zitronensaft", 20, "Saft ½ Zitrone"], ["Olivenöl", 15, "1½ EL"]
    ],
    schritte: [
      "Couscous mit der gleichen Menge kochendem Salzwasser übergießen, 5 Minuten quellen lassen, auflockern.",
      "Tomaten, Gurke und Kräuter fein hacken.",
      "Alles mit Kichererbsen, Zitronensaft und Öl mischen, abschmecken."
    ]
  },
  "Linsensalat": {
    portionen: 2, gekocht: 540, zeit: "30 Min.",
    zutaten: [
      ["Linsen (trocken)", 120, "Berg- oder Belugalinsen"], ["Paprika", 100], ["Zwiebeln", 40, "½ rote Zwiebel"], ["Rucola", 40],
      ["Walnüsse", 20], ["Essig", 20, "2 EL Essig"], ["Olivenöl", 15, "1½ EL"], ["Senf", 5, "1 TL Senf"]
    ],
    schritte: [
      "Linsen 20–25 Minuten bissfest kochen, abgießen.",
      "Paprika und Zwiebel klein würfeln, Walnüsse grob hacken.",
      "Essig, Öl, Senf, Salz und Pfeffer verrühren, mit den noch warmen Linsen mischen.",
      "Gemüse, Rucola und Walnüsse unterheben."
    ],
    tipp: "Hält gekühlt 2–3 Tage – gut zum Vorkochen."
  },
  "Brot mit Hummus und Gemüse": {
    portionen: 2, gekocht: 285, zeit: "5 Min.",
    zutaten: [
      ["Vollkornbrot", 100, "2 Scheiben Vollkornbrot"], ["Hummus", 60], ["Gurke", 60], ["Tomaten", 60], ["Kräuter, frisch", 5, "Kresse oder Kräuter"]
    ],
    schritte: [
      "Brot mit Hummus bestreichen.",
      "Mit Gurken- und Tomatenscheiben belegen, Kräuter darüber."
    ]
  },
  "Müsli mit Mandeldrink und Obst": {
    portionen: 2, gekocht: 870, zeit: "5 Min.",
    zutaten: [
      ["Haferflocken", 120], ["Mandeldrink", 400, "400 ml Mandeldrink (ungesüßt) oder Haferdrink"], ["Apfel", 180, "1 Apfel"],
      ["Beeren (gemischt)", 150, "Beeren (frisch oder TK)"], ["Walnüsse", 20]
    ],
    schritte: [
      "Haferflocken mit Mandeldrink übergießen (über Nacht im Kühlschrank wird es cremig).",
      "Apfel reiben oder würfeln, mit Beeren und gehackten Walnüssen darübergeben."
    ],
    tipp: "Mit einem Löffel Mandelmus oder ein paar Kürbiskernen kommt mehr Protein dazu."
  },

  // ---- Aus den Bootcamp-Rezeptbüchern (#SEKTA Bootcamp 2025, Woche 1–3) ----
  // Frei übersetzt, für 2 Portionen (wo nicht anders angegeben) und ohne Vorkochen umgeschrieben.
  // kalt: true/false sagt „Warm & gemütlich“, ob das Gericht warm ist (sonst rät die App am Namen).
  "Herzhaftes Porridge mit Pilzen, Spinat und Ei": {
    portionen: 2, zeit: "20 Min.", kalt: false,
    zutaten: [
      ["Haferflocken", 100, "Haferflocken (kernig)"], ["Champignons", 160, "8–10 Champignons"], ["Spinat, roh", 80, "2 Handvoll Spinat"],
      ["Zwiebeln", 60, "1 kleine rote Zwiebel"], ["Knoblauch", 4, "1 Zehe"], ["Mozzarella", 60, "60 g Mozzarella"], ["Ei, roh", 120, "2 Eier"],
      ["Olivenöl", 10, "1 EL"], ["Kräuter, frisch", 2, "1 Zweig Thymian"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Zwiebel und Knoblauch fein hacken und in wenig Öl glasig dünsten.",
      "Pilze schneiden, mit Spinat und Thymian dazugeben und braten, bis die Pilze goldbraun sind. Salzen, pfeffern, Thymian herausnehmen.",
      "Haferflocken mit 250 ml Wasser und einer Prise Salz 10 Minuten köcheln.",
      "Eier pochieren: Wasser leicht sieden lassen, mit dem Löffel einen Strudel rühren, Ei hineingleiten lassen, 3–4 Minuten garen.",
      "Porridge mit dem Gemüse mischen, Mozzarella darüberreiben und das Ei obenauf setzen."
    ],
    tipp: "Am Vorabend Pilze und Spinat schon anbraten – morgens sind es dann nur 10 Minuten."
  },
  "Hähnchenschenkel mit Bulgur und Rote-Bete-Apfel-Salat": {
    portionen: 2, zeit: "45 Min.", kalt: false,
    zutaten: [
      ["Hähnchenschenkel ohne Haut, roh", 300, "300 g Hähnchenoberschenkel ohne Knochen"], ["Sojasauce", 15, "1 EL Sojasauce"],
      ["Senf", 8, "1 TL Dijon-Senf"], ["Olivenöl", 25, "2½ EL Olivenöl"], ["Kräuter, frisch", 2, "einige Zweige Thymian"],
      ["Bulgur (trocken)", 100, "Bulgur"], ["Rote Bete", 200, "2 gegarte Rote Beten"], ["Gurke", 150, "½ Gurke"], ["Apfel", 150, "1 grüner Apfel"],
      ["Feta", 30, "2 EL Feta"], ["Walnüsse", 25, "1 Handvoll Walnüsse"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 200 °C vorheizen. 1 EL Öl mit Sojasauce und Senf verrühren, das Hähnchen in Stücken damit einstreichen.",
      "Hähnchen mit Thymian in eine Form legen, mit Folie abdecken und 30–35 Minuten garen.",
      "Bulgur mit Salz in eine Schüssel geben, mit der doppelten Menge kochendem Wasser übergießen und abgedeckt 15 Minuten quellen lassen.",
      "Rote Bete und Gurke in Streifen schneiden, Apfel grob raspeln. Mischen, salzen, pfeffern, Feta darüberbröseln, mit Öl beträufeln und gehackte Walnüsse darüberstreuen.",
      "Hähnchen mit Bulgur und Salat servieren."
    ],
    tipp: "Gleich die doppelte Menge Hähnchen garen: Am nächsten Tag kommt es in den Quinoa-Salat mit Ofengemüse."
  },
  "Thunfisch-Mozzarella-Salat mit Joghurt": {
    portionen: 2, zeit: "10 Min.", kalt: true,
    zutaten: [
      ["Thunfisch (Dose)", 260, "2 Dosen Thunfisch im eigenen Saft"], ["Mozzarella", 100, "100 g Mozzarella"], ["Gurke", 200, "1 Gurke"],
      ["Mais (Dose)", 140, "⅔ Dose Mais"], ["Tomaten", 120, "6–8 Kirschtomaten"], ["Griechischer Joghurt", 200, "200 g griechischer Joghurt"],
      ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Tomaten und Mozzarella klein schneiden, Gurke würfeln.",
      "Mit Mais und abgetropftem Thunfisch mischen, salzen und pfeffern.",
      "Joghurt mit Zitronensaft verrühren und unterheben."
    ],
    tipp: "Passt auch eingerollt in einen Vollkorn-Wrap fürs Mittagessen unterwegs."
  },
  "Overnight Oats mit Chia und Goji": {
    portionen: 1, gekocht: 270, zeit: "5 Min. + über Nacht", kalt: true, art: "vegan, ohne Zucker – nur Hafer, Chia, Goji und Mandeldrink",
    zutaten: [
      ["Haferflocken", 30, "30 g Bio-Haferflocken"], ["Chia-Samen", 20, "20 g Chia-Samen"], ["Goji-Beeren, getrocknet", 10, "10 g Goji-Beeren"],
      ["Mandeldrink ohne Zucker, mit Calcium", 210, "210 ml Mandeldrink ohne Zucker"]
    ],
    schritte: [
      "Haferflocken, Chia-Samen und Goji-Beeren in ein Glas geben.",
      "Mit dem Mandeldrink übergießen und gut umrühren, damit die Chia-Samen nicht klumpen.",
      "Nach 5 Minuten noch einmal umrühren, abdecken und über Nacht in den Kühlschrank stellen."
    ],
    tipp: "Morgens nach Wunsch mit frischem Obst oder einem Schluck Mandeldrink lockern."
  },
  "Overnight Oats mit Himbeeren, Banane und Mandeln": {
    portionen: 2, zeit: "10 Min. + über Nacht", kalt: true,
    zutaten: [
      ["Haferflocken", 100, "Haferflocken (kernig)"], ["Banane", 120, "1 Banane"], ["Mandeldrink", 100, "100 ml Mandeldrink (ungesüßt) oder Haferdrink"],
      ["Griechischer Joghurt", 250, "250 g griechischer Joghurt"], ["Zimt", 2, "1 TL Zimt"], ["Honig", 10, "2 TL Honig oder Ahornsirup"],
      ["Chia-Samen", 20, "2 EL Chiasamen"], ["Himbeeren", 60, "Himbeeren, frisch, TK oder gefriergetrocknet"], ["Mandeln", 15, "2 EL Mandelblättchen"]
    ],
    schritte: [
      "Haferflocken in zwei Gläser verteilen und mit dem Mandeldrink übergießen.",
      "Banane in Scheiben schneiden und darauflegen.",
      "Joghurt mit Zimt, Honig und Chia verrühren und als dritte Schicht daraufgeben.",
      "Himbeeren und Mandeln darüberstreuen, abdecken und über Nacht in den Kühlschrank stellen."
    ],
    tipp: "Hält sich 2 Tage im Kühlschrank – also gleich für zwei Morgen vorbereiten."
  },
  "Quinoa-Salat mit Ofenhähnchen und Ofengemüse": {
    tofu: "Quinoa-Salat mit Ofentofu und Ofengemüse",
    portionen: 2, zeit: "40 Min.",
    zutaten: [
      ["Hähnchenschenkel ohne Haut, roh", 250, "250 g Hähnchenoberschenkel ohne Knochen"], ["Sojasauce", 10, "2 TL Sojasauce"], ["Senf", 5, "1 TL Senf"],
      ["Quinoa (trocken)", 120, "Quinoa"], ["Brokkoli, gegart", 100, "100 g Brokkoli"], ["Blumenkohl", 100, "100 g Blumenkohl"],
      ["Tomaten", 120, "8 Kirschtomaten"], ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Olivenöl", 20, "2 EL Olivenöl"],
      ["Gewürze, getrocknet", 2, "Salz, Pfeffer, Paprika"]
    ],
    schritte: [
      "Ofen auf 200 °C vorheizen. Hähnchen in Stücken mit Sojasauce, Senf und 1 TL Öl mischen.",
      "Brokkoli und Blumenkohl in kleine Röschen teilen, mit 1 EL Öl, Salz und Paprika aufs Blech geben. Hähnchen dazulegen, alles 25 Minuten backen.",
      "Quinoa waschen und in der doppelten Menge Salzwasser 15 Minuten köcheln.",
      "Quinoa mit dem Gemüse und halbierten Tomaten mischen, mit Zitronensaft und restlichem Öl anmachen, mit dem Hähnchen servieren."
    ],
    tipp: "Quinoa lässt sich gut in Portionen einfrieren – dann ist der Salat in 10 Minuten fertig."
  },
  "Omelett mit Ofengemüse und Mozzarella": {
    portionen: 2, zeit: "35 Min.", kalt: false,
    zutaten: [
      ["Paprika", 150, "1 Paprika"], ["Karotten", 100, "1 Karotte"], ["Champignons", 150, "150 g Champignons"], ["Olivenöl", 10, "1 EL Olivenöl"],
      ["Ei, roh", 240, "4 Eier"], ["Mozzarella", 80, "80 g Mozzarella"], ["Kräuter, frisch", 10, "Dill und Koriander"],
      ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 200 °C vorheizen. Paprika und Karotte in Streifen, Pilze halbieren, mit Öl und Salz 15 Minuten backen.",
      "Temperatur auf 180 °C senken. Eier verquirlen, salzen, pfeffern und über das Gemüse gießen.",
      "Mozzarella in Scheiben darauflegen und 15–20 Minuten stocken lassen.",
      "Mit gehackten Kräutern bestreuen."
    ],
    tipp: "Mit Ofengemüse vom Vortag dauert es nur noch 20 Minuten."
  },
  "Syrniki (Quarktaler) mit Himbeeren und Banane": {
    portionen: 2, zeit: "30 Min.", kalt: false,
    zutaten: [
      ["Magerquark", 300, "300 g Quark (oder Twarog)"], ["Ei, roh", 60, "1 Ei"], ["Weizenvollkornmehl", 40, "4 EL Vollkornmehl"],
      ["Vanillezucker", 5, "etwas Vanille"], ["Rapsöl", 5, "1 TL Öl zum Braten"], ["Griechischer Joghurt", 70, "70 g griechischer Joghurt"],
      ["Banane", 60, "½ Banane"], ["Himbeeren", 40, "Himbeeren"], ["Mandeln", 5, "1 TL Mandelblättchen"]
    ],
    schritte: [
      "Quark mit dem Ei glatt pürieren, Mehl und Vanille unterrühren.",
      "Mit nassen Händen 6 Bällchen formen und flach drücken.",
      "In einer Pfanne mit einem Hauch Öl bei mittlerer Hitze je Seite 5–7 Minuten goldbraun braten.",
      "Mit Joghurt, Bananenscheiben, Himbeeren und Mandeln servieren."
    ],
    tipp: "Gebratene Syrniki lassen sich einfrieren. Herzhafte Variante: mit geriebenem Mozzarella aufwärmen und mit Erdbeeren servieren."
  },
  "Lachs mit Bulgur und Rote-Bete-Rucola-Salat": {
    portionen: 2, zeit: "30 Min.", kalt: false,
    zutaten: [
      ["Lachsfilet, roh", 250, "2 Lachsfilets à 125 g"], ["Zitronensaft", 10, "Saft und Schale von ½ Zitrone"], ["Rapsöl", 10, "1 EL Öl"],
      ["Bulgur (trocken)", 100, "Bulgur"], ["Rote Bete", 160, "2 kleine gegarte Rote Beten"], ["Karotten", 120, "1 Karotte"],
      ["Rucola", 40, "2 Handvoll Rucola"], ["Knoblauch", 3, "½ Zehe"], ["Olivenöl", 10, "2 TL Olivenöl"], ["Sesam", 6, "2 TL Sesam"],
      ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 200 °C vorheizen. Lachs mit Salz, Pfeffer, Zitronenschale und Öl einreiben und 12–15 Minuten backen – innen darf er noch rosa sein.",
      "Bulgur mit Salz und der doppelten Menge kochendem Wasser übergießen, 15 Minuten quellen lassen.",
      "Rote Bete und Karotte in feine Streifen schneiden, mit Rucola und gehacktem Knoblauch mischen, mit Olivenöl und Zitronensaft anmachen, Sesam darüber.",
      "Lachs mit Bulgur und Salat servieren."
    ],
    tipp: "Statt Lachs passen Forelle oder Seelachs – das spart Geld und CO₂."
  },
  "Protein-Salat mit Tintenfisch und Ei": {
    portionen: 2, zeit: "20 Min.", kalt: true,
    zutaten: [
      ["Tintenfisch (Kalmar), roh", 200, "200 g Kalmar-Tuben"], ["Ei, gekocht (1 Stück, ~60 g)", 240, "4 hart gekochte Eier"], ["Gurke", 200, "1 Gurke"],
      ["Mais (Dose)", 140, "⅔ Dose Mais"], ["Zwiebeln", 60, "1 rote Zwiebel"], ["Griechischer Joghurt", 140, "140 g griechischer Joghurt"],
      ["Senf", 5, "1 TL Dijon-Senf"], ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Kalmar in kochendes Salzwasser geben und genau 3 Minuten garen – länger wird er zäh. Abschrecken und in Streifen schneiden.",
      "Eier und Zwiebel hacken, Gurke in Streifen schneiden, Mais abtropfen lassen.",
      "Joghurt mit Senf, Zitronensaft, Salz und Pfeffer verrühren.",
      "Alles mischen und kalt servieren."
    ],
    tipp: "Tiefgekühlte Kalmar-Tuben über Nacht im Kühlschrank auftauen lassen."
  },
  "Hafer-Pfannkuchen mit Thunfisch und Spinat": {
    portionen: 2, zeit: "20 Min.", kalt: false,
    zutaten: [
      ["Haferflocken", 100, "100 g Haferflocken"], ["Ei, roh", 120, "2 Eier"], ["Rapsöl", 10, "2 TL Öl"], ["Spinat, roh", 200, "200 g Spinat"],
      ["Thunfisch (Dose)", 200, "1½ Dosen Thunfisch"], ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Sesam", 4, "1 TL Sesam"],
      ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Haferflocken mit 200 ml Wasser kurz quellen lassen, fein pürieren, dann die Eier untermixen. Der Teig soll wie Trinkjoghurt vom Löffel laufen.",
      "Pfanne mit einem Hauch Öl erhitzen und zwei dünne Pfannkuchen von beiden Seiten backen.",
      "Spinat in der Pfanne kurz zusammenfallen lassen, salzen.",
      "Pfannkuchen mit Spinat und Thunfisch belegen, mit Zitronensaft beträufeln, Sesam darüber und zusammenklappen."
    ],
    tipp: "Ist der Teig zu dick, einen Schluck Wasser dazu; ist er zu dünn, einen Löffel Haferflocken."
  },
  "Zucchini-Nudeln mit Tintenfisch und Tomaten": {
    portionen: 2, zeit: "20 Min.", kalt: false,
    zutaten: [
      ["Zucchini", 300, "2 kleine Zucchini"], ["Tintenfisch (Kalmar), roh", 400, "400 g Kalmar-Tuben"], ["Tomaten", 300, "4 Tomaten"],
      ["Knoblauch", 3, "1 kleine Zehe"], ["Mozzarella", 100, "100 g Mozzarella"], ["Olivenöl", 8, "2 TL Öl"],
      ["Gewürze, getrocknet", 3, "Chiliflocken, Kräuter der Provence, Salz, Pfeffer"]
    ],
    schritte: [
      "Kalmar trocken tupfen und in Ringe schneiden. Tomaten würfeln, Knoblauch hacken.",
      "Zucchini mit dem Spiralschneider oder Sparschäler in Nudeln schneiden.",
      "Kalmar in heißem Öl 3–4 Minuten braten und herausnehmen.",
      "Tomaten, Knoblauch, Chili und Kräuter 5 Minuten einköcheln, Zucchini-Nudeln 2 Minuten mitschwenken.",
      "Kalmar wieder dazugeben, mit zerzupftem Mozzarella servieren."
    ],
    tipp: "Wer es sättigender mag, mischt 100 g gekochte Vollkornspaghetti unter."
  },
  "Ofenlachs mit buntem Ofengemüse": {
    portionen: 2, zeit: "35 Min.", kalt: false,
    zutaten: [
      ["Lachsfilet, roh", 300, "2 Lachsfilets à 150 g"], ["Zitronensaft", 10, "Saft und Schale von ½ Zitrone"], ["Rapsöl", 10, "1 EL Öl"],
      ["Paprika", 150, "1 Paprika"], ["Karotten", 100, "1 Karotte"], ["Brokkoli, gegart", 100, "100 g Brokkoli"], ["Blumenkohl", 100, "100 g Blumenkohl"],
      ["Grüne Bohnen", 100, "100 g grüne Bohnen"], ["Champignons", 100, "100 g Champignons"], ["Knoblauch", 10, "3 Zehen"],
      ["Olivenöl", 20, "2 EL Olivenöl"], ["Gewürze, getrocknet", 3, "Paprikapulver, Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 200 °C vorheizen. Gemüse in gleich große Stücke schneiden, Knoblauch halbieren.",
      "Gemüse aufs Blech geben, mit Olivenöl, Paprikapulver und Salz mischen und 15 Minuten backen.",
      "Lachs mit Salz, Pfeffer, Zitronenschale und Öl einreiben, aufs Blech legen und weitere 12–15 Minuten backen.",
      "Mit Zitronensaft beträufeln."
    ],
    tipp: "Gemüse ist gar, wenn es sich leicht mit der Gabel einstechen lässt; der Lachs bleibt innen saftig und rosa."
  },
  "Grüne Shakshuka mit Spinat und Fladenbrot": {
    portionen: 2, zeit: "20 Min.", kalt: false,
    zutaten: [
      ["Spinat, roh", 250, "250 g Spinat"], ["Kräuter, frisch", 30, "je ½ Bund Dill und Koriander"], ["Ei, roh", 240, "4 Eier"], ["Feta", 80, "80 g Feta"],
      ["Champignons", 150, "8–10 Champignons"], ["Knoblauch", 4, "1 Zehe"], ["Olivenöl", 10, "1 EL Öl"],
      ["Fladenbrot / Pita", 120, "2 kleine Fladen oder Tortillas"], ["Gewürze, getrocknet", 2, "Chiliflocken, Salz, Pfeffer"]
    ],
    schritte: [
      "Pilze in Scheiben schneiden und im Öl anbraten.",
      "Spinat grob zupfen, Kräuter hacken, mit Chili dazugeben und zusammenfallen lassen, zum Schluss den Knoblauch.",
      "Vier Mulden formen, die Eier hineinschlagen, Feta darüberbröseln, Deckel drauf und 5–6 Minuten stocken lassen.",
      "Fladen in einer trockenen Pfanne aufwärmen und dazu servieren."
    ],
    tipp: "Die Eigelbe bleiben flüssig, wenn du den Deckel nach 5 Minuten abnimmst."
  },
  "Quinoa-Salat mit Lachs, Gurke und Mais": {
    portionen: 2, zeit: "30 Min.",
    zutaten: [
      ["Quinoa (trocken)", 120, "Quinoa"], ["Lachsfilet, roh", 250, "2 Lachsfilets à 125 g"], ["Rapsöl", 5, "1 TL Öl"], ["Gurke", 200, "1 Gurke"],
      ["Mais (Dose)", 140, "⅔ Dose Mais"], ["Tomaten", 120, "8 Kirschtomaten"], ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Olivenöl", 10, "2 TL Olivenöl"],
      ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Quinoa in der doppelten Menge Salzwasser 15 Minuten köcheln, abkühlen lassen.",
      "Lachs salzen, pfeffern, mit Öl einreiben und bei 200 °C 12–15 Minuten backen.",
      "Gurke würfeln, Tomaten halbieren, mit Quinoa und Mais mischen, mit Zitronensaft und Olivenöl anmachen.",
      "Lachs in Stücken darauflegen."
    ]
  },
  "Gemüse-Ei-Auflauf mit Rote-Bete-Erbsen-Salat": {
    portionen: 2, zeit: "40 Min.", kalt: false,
    zutaten: [
      ["Brokkoli, gegart", 150, "150 g Brokkoli"], ["Blumenkohl", 150, "150 g Blumenkohl"], ["Grüne Bohnen", 150, "150 g grüne Bohnen"],
      ["Olivenöl", 15, "1½ EL Olivenöl"], ["Ei, roh", 240, "4 Eier"], ["Erbsen", 150, "1 kleine Dose Erbsen"],
      ["Rote Bete", 160, "2 kleine gegarte Rote Beten"], ["Feta", 80, "80 g Feta"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 200 °C vorheizen. Gemüse in kleine Stücke teilen, mit Öl und Salz in einer Form 15 Minuten vorbacken.",
      "Eier verquirlen, salzen, pfeffern und über das Gemüse gießen. Bei 180 °C 20 Minuten stocken lassen.",
      "Erbsen abtropfen lassen, Rote Bete würfeln, mit zerbröseltem Feta mischen.",
      "Auflauf mit dem Salat servieren."
    ]
  },
  "Süßes Omelett mit Erdbeeren und Frischkäse": {
    portionen: 2, zeit: "15 Min.", kalt: false,
    zutaten: [
      ["Ei, roh", 240, "4 Eier"], ["Mandeldrink", 150, "150 ml Mandeldrink (ungesüßt) oder Haferdrink"], ["Frischkäse", 120, "120 g Frischkäse"], ["Erdbeeren", 100, "6–8 Erdbeeren"],
      ["Honig", 10, "2 TL Honig oder Ahornsirup"]
    ],
    schritte: [
      "Eier mit Mandeldrink und Honig verquirlen.",
      "In einer beschichteten Pfanne bei mittlerer Hitze zwei dünne Omeletts stocken lassen.",
      "Erdbeeren in feine Scheiben schneiden.",
      "Omeletts mit Frischkäse bestreichen, Erdbeeren darauflegen und einrollen."
    ],
    tipp: "Gefrorene Erdbeeren lassen sich angetaut besonders dünn schneiden."
  },
  "Bulgur-Plov mit Hähnchen und Kichererbsen": {
    portionen: 2, zeit: "35 Min.", kalt: false,
    zutaten: [
      ["Hähnchenschenkel ohne Haut, roh", 200, "200 g Puten- oder Hähnchenoberschenkel"], ["Bulgur (trocken)", 100, "Bulgur"],
      ["Karotten", 150, "1 große Karotte"], ["Knoblauch", 4, "1 Zehe"], ["Kichererbsen, gekocht", 240, "1 Dose Kichererbsen"], ["Rapsöl", 10, "1 EL Öl"],
      ["Gewürze, getrocknet", 4, "1 TL Paprika, 1 TL Kreuzkümmel, Salz, Pfeffer"]
    ],
    schritte: [
      "Fleisch in Streifen schneiden, mit Paprika und Salz würzen und in Öl 5–10 Minuten anbraten.",
      "Karotte in Stifte schneiden und dazugeben, sobald das Fleisch Farbe nimmt. Knoblauch und Kreuzkümmel kurz mitrösten.",
      "Bulgur und abgespülte Kichererbsen dazugeben, 200 ml Wasser angießen, salzen.",
      "Zugedeckt bei kleiner Hitze 15 Minuten garen, bis das Wasser aufgesogen ist. Kurz ruhen lassen, dann auflockern."
    ]
  },
  "Hähnchen in Pilz-Sahne-Sauce": {
    tofu: "Tofu in Pilz-Sahne-Sauce",
    portionen: 4, zeit: "30 Min.", kalt: false,
    zutaten: [
      ["Hähnchenbrust, roh", 600, "600 g Hähnchenbrust"], ["Champignons", 300, "300 g Champignons"], ["Zwiebeln", 80, "1 kleine Zwiebel"],
      ["Kochsahne 10 %", 300, "300 ml Kochsahne (10 %)"], ["Erbsen", 120, "½ Dose Erbsen"], ["Olivenöl", 10, "1 EL Olivenöl"],
      ["Sojasauce", 30, "2 EL Sojasauce"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Hähnchen in mittlere Stücke schneiden, leicht flach klopfen, mit Öl und Sojasauce mischen und kurz ziehen lassen.",
      "Zwiebel fein hacken und glasig dünsten, halbierte Pilze dazugeben und rundum anbraten.",
      "Alles an den Rand schieben, das Hähnchen in die Mitte legen und von allen Seiten anbraten.",
      "Sahne und Erbsen dazugeben, 8–10 Minuten sanft köcheln, salzen und pfeffern."
    ],
    tipp: "Dazu passen Buchweizen, Bulgur oder Reis."
  },
  "Warmer Quinoa-Brei mit Apfel, Walnuss und Zimt": {
    portionen: 2, zeit: "20 Min.", kalt: false,
    zutaten: [
      ["Quinoa (trocken)", 80, "Quinoa (oder Reste vom Vortag)"], ["Apfel", 300, "2 Äpfel"], ["Walnüsse", 30, "1 Handvoll Walnüsse"],
      ["Griechischer Joghurt", 150, "150 g griechischer Joghurt"], ["Chia-Samen", 10, "1 EL Chiasamen"], ["Zimt", 2, "1 TL Zimt"],
      ["Honig", 10, "2 TL Honig"]
    ],
    schritte: [
      "Quinoa waschen und in der doppelten Menge Wasser 15 Minuten köcheln. Gekochte Quinoa vom Vortag nur mit einem Schluck Wasser erwärmen.",
      "Äpfel würfeln oder raspeln, Walnüsse hacken, beides mit dem Zimt unterrühren.",
      "Joghurt mit Chia und Honig verrühren und daraufgeben."
    ],
    tipp: "Mit Quinoa vom Vortag geht es in 10 Minuten – einfach mehr kochen."
  },
  "Vollkornpasta mit Tintenfisch und Garnelen": {
    portionen: 2, zeit: "25 Min.", kalt: false,
    zutaten: [
      ["Vollkornpasta (trocken)", 160, "Vollkornnudeln"], ["Tintenfisch (Kalmar), roh", 200, "200 g Kalmar"], ["Garnelen", 200, "200 g Garnelen"],
      ["Knoblauch", 6, "2 Zehen"], ["Spinat, roh", 60, "2 Handvoll Spinat"], ["Mozzarella", 80, "80 g Mozzarella, gerieben"],
      ["Kochsahne 10 %", 200, "200 ml Kochsahne (10 %)"], ["Olivenöl", 5, "1 TL Öl"], ["Gewürze, getrocknet", 2, "Chiliflocken, Salz, Pfeffer"]
    ],
    schritte: [
      "Nudeln in Salzwasser bissfest kochen.",
      "Knoblauch hacken und in Öl kurz anschwitzen. Geschälte Garnelen und Kalmarringe dazu, 3 Minuten braten.",
      "Spinat und Chili dazu, dann Sahne angießen und kurz aufkochen.",
      "Mozzarella einrühren, bis die Sauce sämig ist, Nudeln unterheben."
    ],
    tipp: "Kalmar und Garnelen nur kurz braten – dann bleiben sie zart."
  },
  "Linsen-Bratlinge mit Gurken-Radieschen-Salat": {
    portionen: 2, zeit: "35 Min.", kalt: false,
    zutaten: [
      ["Linsen (trocken)", 100, "100 g rote Linsen"], ["Karotten", 60, "½ Karotte"], ["Zwiebeln", 50, "½ Zwiebel"],
      ["Kräuter, frisch", 25, "1 Bund Kräuter, 1 Frühlingszwiebel"], ["Weizenvollkornmehl", 30, "4 EL Vollkornmehl"], ["Rapsöl", 10, "1 EL Öl"],
      ["Gurke", 200, "1 Gurke"], ["Radieschen", 100, "1 Bund Radieschen"], ["Griechischer Joghurt", 140, "140 g griechischer Joghurt"],
      ["Gewürze, getrocknet", 3, "½ TL Paprika, ½ TL Kreuzkümmel, Salz, Pfeffer"]
    ],
    schritte: [
      "Linsen waschen, mit 250 ml Wasser aufkochen und 10 Minuten leise köcheln, bis das Wasser aufgesogen ist.",
      "Zwiebel fein hacken, Karotte fein reiben, Kräuter hacken. Mit Linsen, Mehl und Gewürzen verkneten.",
      "6 Bratlinge formen und in wenig Öl je Seite 4–5 Minuten braten (oder bei 200 °C 20 Minuten backen).",
      "Gurke und Radieschen schneiden, mit Frühlingszwiebel, Joghurt, Salz und Pfeffer mischen."
    ],
    tipp: "Am nächsten Morgen schmecken zwei Bratlinge mit Rührei, Spinat und Avocado."
  },
  "Hähnchen-Pilz-Auflauf mit Ofen-Süßkartoffeln": {
    portionen: 4, zeit: "60 Min.", kalt: false,
    zutaten: [
      ["Hähnchenbrust, roh", 400, "400 g Hähnchenbrust"], ["Champignons", 250, "250 g Champignons"], ["Zwiebeln", 60, "1 kleine Zwiebel"],
      ["Zucchini", 200, "1 Zucchini"], ["Tomaten", 150, "1 große Tomate"], ["Griechischer Joghurt", 140, "140 g griechischer Joghurt"],
      ["Smetana 20 %", 100, "100 g Schmand oder Smetana"], ["Ei, roh", 60, "1 Ei"], ["Mozzarella", 60, "60 g Mozzarella, gerieben"],
      ["Süßkartoffel", 400, "2 Süßkartoffeln"], ["Paprika", 150, "1 Paprika"], ["Karotten", 100, "1 Karotte"], ["Olivenöl", 25, "2½ EL Olivenöl"],
      ["Gewürze, getrocknet", 4, "Oregano, Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 200 °C vorheizen. Süßkartoffeln, Paprika und Karotte in Spalten schneiden, mit 2 EL Öl, Oregano und Salz aufs Blech geben.",
      "Hähnchen würfeln, Zwiebel hacken, Pilze vierteln und alles in 1 TL Öl kräftig anbraten, in eine Auflaufform geben.",
      "Joghurt, Schmand und Ei verrühren, salzen, über das Hähnchen gießen. Zucchini und Tomate in Scheiben darauflegen, Mozzarella darüber.",
      "Auflauf und Gemüseblech zusammen 30 Minuten backen."
    ],
    tipp: "Ergibt 4 Portionen – die Hälfte hält sich gut 2 Tage im Kühlschrank."
  },
  "Kichererbsen-Pilz-Salat mit Feta und Minze": {
    portionen: 2, zeit: "15 Min.", kalt: true,
    zutaten: [
      ["Champignons", 150, "10 Champignons"], ["Zwiebeln", 40, "½ Zwiebel"], ["Kichererbsen, gekocht", 200, "200 g Kichererbsen (Dose)"],
      ["Feta", 40, "40 g Feta"], ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Olivenöl", 10, "2 TL Olivenöl"],
      ["Kräuter, frisch", 5, "einige Blätter Minze"], ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Zwiebel hacken und anbraten, geschnittene Pilze dazu und goldbraun braten.",
      "Kichererbsen abspülen und mit den Pilzen und zerbröseltem Feta mischen.",
      "Mit Zitronensaft und Öl anmachen, salzen, pfeffern, Minze darüberzupfen."
    ]
  },
  "Croissant mit pochiertem Ei, Spinat und Garnelen": {
    portionen: 2, zeit: "20 Min.", kalt: false,
    zutaten: [
      ["Croissant", 120, "2 Croissants ohne Füllung"], ["Garnelen", 200, "200 g Garnelen"], ["Feta", 60, "60 g Feta"], ["Ei, roh", 120, "2 Eier"],
      ["Spinat, roh", 60, "2 Handvoll Spinat"], ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Croissants bei 180 °C 5 Minuten aufbacken (tiefgekühlte etwa 15 Minuten).",
      "Garnelen schälen und 3–5 Minuten in siedendem Salzwasser garen.",
      "Eier pochieren: Wasser leicht sieden lassen, Strudel rühren, Ei hineingleiten lassen, 3–4 Minuten garen.",
      "Croissants aufschneiden, mit Spinat, Feta, Garnelen und dem Ei füllen."
    ],
    tipp: "Fürs Wochenende: mit Räucherlachs statt Garnelen wird es noch schneller."
  },
  "Rote-Linsen-Suppe mit Zitrone und Minze": {
    portionen: 2, zeit: "30 Min.", kalt: false,
    zutaten: [
      ["Linsen (trocken)", 100, "100 g rote Linsen"], ["Zwiebeln", 50, "½ Zwiebel"], ["Karotten", 80, "1 Karotte"],
      ["Gemüsebrühe", 600, "600 ml Gemüsebrühe"], ["Zitronensaft", 30, "Saft von 1 Zitrone"], ["Olivenöl", 10, "2 TL Olivenöl"],
      ["Griechischer Joghurt", 70, "70 g griechischer Joghurt"], ["Kräuter, frisch", 5, "einige Blätter Minze"],
      ["Tortilla-Wrap (Weizen)", 60, "1 Fladen oder Tortilla"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Zwiebel und Karotte fein würfeln und im Öl andünsten.",
      "Gewaschene Linsen und Brühe dazugeben und 15–20 Minuten köcheln, bis die Linsen zerfallen.",
      "Fein pürieren, mit Zitronensaft, Salz und Pfeffer abschmecken.",
      "Mit einem Klecks Joghurt und Minze servieren, dazu den Fladen in der Pfanne rösten."
    ]
  },
  "Hackbällchen mit Buchweizen und Tomaten-Gurken-Salat": {
    tofu: "Tofu-Bällchen mit Buchweizen und Tomaten-Gurken-Salat",
    portionen: 2, zeit: "35 Min.", kalt: false,
    zutaten: [
      ["Hähnchenhack, roh", 300, "300 g Hähnchen- oder Putenhack"], ["Ei, roh", 60, "1 Ei"], ["Zwiebeln", 50, "½ Zwiebel"], ["Knoblauch", 6, "2 Zehen"],
      ["Rapsöl", 5, "1 TL Öl"], ["Buchweizen (trocken)", 120, "Buchweizen"], ["Gurke", 200, "1 Gurke"], ["Tomaten", 150, "1 große Tomate"],
      ["Kräuter, frisch", 10, "Dill oder Petersilie"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Zwiebel und Knoblauch fein hacken, mit Hack, Ei, Salz und Pfeffer verkneten, kurz kalt stellen.",
      "Buchweizen waschen und in der doppelten Menge Salzwasser 15 Minuten köcheln.",
      "Aus dem Hack kleine Bällchen formen und in wenig Öl rundum braten (oder bei 200 °C 15 Minuten backen).",
      "Gurke und Tomate schneiden, mit Kräutern, Salz und einem Spritzer Öl mischen."
    ],
    tipp: "Im Original mit Rinderhack – das hätte etwa fünfmal so viel CO₂. Andere Beilage: Salat aus Orange, roter Zwiebel, Blattsalat und Feta."
  },
  "Lobio – georgischer Bohnentopf": {
    portionen: 2, zeit: "25 Min.", kalt: false,
    zutaten: [
      ["Kidneybohnen (Dose)", 480, "2 Dosen rote Bohnen"], ["Zwiebeln", 60, "½ Zwiebel"], ["Karotten", 120, "1 Karotte"], ["Tomaten", 200, "2 Tomaten"],
      ["Kräuter, frisch", 15, "Koriander und Petersilie"], ["Rapsöl", 10, "1 EL Öl"],
      ["Gewürze, getrocknet", 4, "Gewürz für Plov (Kreuzkümmel, Koriander, Paprika), Salz, Pfeffer"]
    ],
    schritte: [
      "Zwiebel und Karotte fein schneiden und im Öl unter Rühren anbraten.",
      "Tomaten würfeln, Bohnen abspülen, beides dazugeben und mit den Gewürzen 10–15 Minuten schmoren.",
      "Ein Drittel der Bohnen mit der Gabel zerdrücken, damit es sämig wird.",
      "Mit gehackten Kräutern servieren."
    ],
    tipp: "Ganz klassisch kommen noch 2 EL gehackte Walnüsse und ein Spritzer Essig dazu."
  },
  "Buchweizen-Risotto mit Spinat, Avocado und Kichererbsen": {
    portionen: 2, zeit: "20 Min.", kalt: false,
    zutaten: [
      ["Buchweizen (trocken)", 120, "Buchweizen"], ["Spinat, roh", 80, "2 Handvoll Spinat"], ["Mozzarella", 30, "30 g Mozzarella, gerieben"],
      ["Avocado", 140, "1 Avocado"], ["Kichererbsen, gekocht", 180, "180 g Kichererbsen (Dose)"], ["Olivenöl", 15, "1 EL Sesam- oder Olivenöl"],
      ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Gewürze, getrocknet", 1, "Salz"]
    ],
    schritte: [
      "Buchweizen über Nacht in der doppelten Menge Wasser einweichen (oder 15 Minuten kochen).",
      "In der Pfanne erhitzen, salzen, den Spinat unterrühren, bis alles Wasser verdampft ist.",
      "Mozzarella unterrühren und die Hitze ausschalten.",
      "Kichererbsen mit Öl und Zitronensaft mischen, mit Avocadoscheiben auf dem Risotto anrichten."
    ]
  },
  "Quarkauflauf mit Zitrone und Himbeeren": {
    portionen: 3, zeit: "45 Min.", kalt: false,
    zutaten: [
      ["Magerquark", 400, "400 g Quark (oder Twarog)"], ["Ei, roh", 120, "2 Eier"], ["Hartweizengrieß", 50, "5 EL Hartweizengrieß"],
      ["Zitronensaft", 5, "abgeriebene Schale von 1 Zitrone"], ["Honig", 15, "1 EL Honig"], ["Himbeeren", 40, "Himbeeren"],
      ["Mandeln", 15, "2 EL Mandelblättchen"]
    ],
    schritte: [
      "Ofen auf 180 °C vorheizen. Eier verquirlen, Quark untermischen und glatt rühren.",
      "Grieß, Honig und Zitronenschale einrühren, 5 Minuten quellen lassen.",
      "In eine gefettete Form streichen, Himbeeren und Mandeln darauf verteilen.",
      "30–35 Minuten goldgelb backen und etwas abkühlen lassen."
    ],
    tipp: "Schmeckt auch kalt – gut fürs Frühstück zum Mitnehmen."
  },
  "Zucchini-Lasagne mit Hähnchenhack": {
    tofu: "Zucchini-Lasagne mit Tofu-Hack",
    portionen: 4, zeit: "60 Min.", kalt: false,
    zutaten: [
      ["Zucchini", 700, "3 Zucchini"], ["Hähnchenhack, roh", 400, "400 g Hähnchenhack"], ["Mozzarella", 150, "150 g Mozzarella, gerieben"],
      ["Tomaten (Dose) / Passata", 200, "200 g stückige Tomaten"], ["Griechischer Joghurt", 280, "280 g griechischer Joghurt"], ["Knoblauch", 6, "2 Zehen"],
      ["Rapsöl", 5, "1 TL Öl"], ["Gewürze, getrocknet", 3, "Oregano, Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 180 °C vorheizen. Zucchini längs in dünne Scheiben schneiden.",
      "Hack in Öl krümelig braten, Tomaten, Salz, Pfeffer und Oregano dazugeben, 5 Minuten köcheln.",
      "Joghurt mit gehacktem Knoblauch, Salz und Pfeffer verrühren.",
      "In die Form schichten: Sauce, Zucchini, Hack, Mozzarella – wiederholen. Mit Mozzarella abschließen und 35–40 Minuten backen."
    ],
    tipp: "Die Zucchinischeiben vorher salzen und 10 Minuten ziehen lassen, dann trocken tupfen – so wird die Lasagne nicht wässrig."
  },
  "Salade Niçoise mit Süßkartoffel": {
    portionen: 2, zeit: "35 Min.", kalt: true,
    zutaten: [
      ["Ei, gekocht (1 Stück, ~60 g)", 120, "2 Eier"], ["Thunfisch (Dose)", 200, "1½ Dosen Thunfisch"], ["Süßkartoffel", 300, "1 große Süßkartoffel"],
      ["Grüne Bohnen", 150, "150 g grüne Bohnen"], ["Oliven", 50, "50 g Oliven"], ["Tomaten", 120, "8 Kirschtomaten"],
      ["Salat (Blattsalat)", 50, "2 Handvoll Blattsalat"], ["Zwiebeln", 60, "1 rote Zwiebel"], ["Olivenöl", 20, "2 EL Olivenöl"],
      ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Süßkartoffel in Spalten bei 200 °C 25 Minuten backen.",
      "Eier 8 Minuten kochen, in Eiswasser abschrecken. Bohnen 5 Minuten in Salzwasser garen.",
      "Zwiebel in Ringe schneiden, Tomaten halbieren.",
      "Alles mit Salat, Thunfisch und Oliven anrichten, mit Öl, Zitronensaft, Salz und Pfeffer beträufeln."
    ]
  },
  "Hähnchenröllchen mit Gemüsefüllung und Radieschensalat": {
    portionen: 3, zeit: "45 Min.", kalt: false,
    zutaten: [
      ["Hähnchenbrust, roh", 500, "4 kleine Hähnchenbrustfilets"], ["Karotten", 100, "1 Karotte"], ["Spargel", 100, "4 Stangen grüner Spargel"],
      ["Senf", 15, "1 EL Dijon-Senf"], ["Rapsöl", 5, "1 TL Öl"], ["Radieschen", 100, "1 Bund Radieschen"], ["Gurke", 200, "1 Gurke"],
      ["Kräuter, frisch", 5, "Petersilie"], ["Olivenöl", 10, "2 TL Sesam- oder Olivenöl"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Karotte und Spargel in dünne Streifen schneiden, salzen und kurz anbraten. Ofen auf 180 °C vorheizen.",
      "Filets flach klopfen, salzen, mit Senf bestreichen, Gemüse darauflegen und aufrollen. Mit Zahnstochern feststecken.",
      "In einer Form 25 Minuten backen.",
      "Radieschen und Gurke schneiden, mit Petersilie, Öl, Salz und Pfeffer anmachen. Röllchen in Scheiben dazu servieren."
    ],
    tipp: "Am nächsten Tag mit Buchweizen und grünem Salat aus Spargel und Zuckerschoten."
  },
  "Kabeljau-Frikadellen mit Bulgur und Zuckerschoten-Salat": {
    portionen: 2, zeit: "40 Min.", kalt: false,
    zutaten: [
      ["Kabeljau, roh", 300, "300 g Kabeljaufilet"], ["Zwiebeln", 50, "½ Zwiebel"], ["Ei, roh", 60, "1 Ei"], ["Karotten", 60, "½ Karotte"],
      ["Weizenvollkornmehl", 10, "1 EL Vollkornmehl"], ["Bulgur (trocken)", 100, "Bulgur"], ["Zuckerschoten", 120, "120 g Zuckerschoten"],
      ["Paprika", 200, "1 große Paprika"], ["Knoblauch", 2, "½ Zehe"], ["Olivenöl", 10, "2 TL Olivenöl"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 180 °C vorheizen. Fisch im Mixer grob hacken, Karotte reiben, Zwiebel fein hacken.",
      "Mit Ei, Mehl, Salz und Pfeffer mischen, 6 Frikadellen formen und in einer Form 20 Minuten backen.",
      "Bulgur mit Salz und der doppelten Menge kochendem Wasser übergießen, 15 Minuten quellen lassen.",
      "Zuckerschoten und Paprika in feine Streifen schneiden, mit Knoblauch, Öl, Salz und Pfeffer mischen."
    ],
    tipp: "Frischer Sommersalat dazu: Kiwi, Tomate, Gurke und Rucola mit Olivenöl und Sesam."
  },
  "Omelett mit grünem Spargel und Tomate": {
    portionen: 2, zeit: "15 Min.", kalt: false,
    zutaten: [
      ["Spargel", 150, "6 Stangen grüner Spargel"], ["Tomaten", 200, "2 Tomaten"], ["Ei, roh", 240, "4 Eier"], ["Knoblauch", 3, "½ Zehe"],
      ["Hartkäse (Gouda etc.)", 60, "60 g Käse, gerieben"], ["Rapsöl", 5, "1 TL Öl"], ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Knoblauch fein hacken, Tomaten in Stücke, Spargel halbieren.",
      "Knoblauch in Öl kurz anbraten, Gemüse dazu und 7–8 Minuten braten.",
      "Eier mit Salz verquirlen, darübergießen, Käse daraufstreuen und mit Deckel stocken lassen."
    ]
  },
  "Croissant mit Räucherlachs und Avocado": {
    portionen: 2, zeit: "10 Min.", kalt: true,
    zutaten: [
      ["Croissant", 120, "2 Croissants"], ["Avocado", 140, "1 Avocado"], ["Räucherlachs", 80, "6–8 dünne Scheiben Räucherlachs"],
      ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Salat (Blattsalat)", 50, "2 Handvoll Salat"], ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Croissants kurz aufbacken.",
      "Avocado zerdrücken, mit Zitronensaft, Salz und Pfeffer abschmecken.",
      "Croissants aufschneiden, mit Avocadocreme bestreichen, Salat und Lachs einlegen."
    ]
  },
  "Erdbeer-Avocado-Salat mit Mozzarella": {
    portionen: 2, zeit: "10 Min.", kalt: true,
    zutaten: [
      ["Erdbeeren", 100, "100 g Erdbeeren"], ["Avocado", 140, "1 Avocado"], ["Mozzarella", 200, "2 Kugeln Mozzarella"], ["Rucola", 100, "100 g Rucola"],
      ["Mandeln", 10, "1 EL Mandelblättchen"], ["Olivenöl", 10, "2 TL Olivenöl"], ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Mozzarella in Scheiben, Erdbeeren und Avocado in Stücke schneiden.",
      "Mit Rucola mischen, salzen, pfeffern und mit Olivenöl beträufeln.",
      "Mandelblättchen darüberstreuen."
    ]
  },
  "Beeren-Crumble mit Haferflocken und Skyr": {
    portionen: 2, zeit: "30 Min.", kalt: false,
    zutaten: [
      ["Beeren (gemischt)", 300, "300 g Beeren, frisch oder TK"], ["Zitronensaft", 5, "1 TL Zitronensaft"], ["Honig", 20, "1 EL Honig oder Ahornsirup"],
      ["Kräuter, frisch", 2, "einige Minzblätter"], ["Haferflocken", 100, "100 g Haferflocken"], ["Mandeln", 40, "40 g Mandeln"],
      ["Olivenöl", 15, "1 EL Olivenöl"], ["Skyr", 200, "200 g Skyr oder griechischer Joghurt"]
    ],
    schritte: [
      "Ofen auf 180 °C vorheizen. Beeren mit Minze in eine Form geben, mit Zitronensaft und Honig beträufeln.",
      "Mandeln fein hacken, mit Haferflocken und Öl zu Streuseln verreiben und über die Beeren geben.",
      "20 Minuten backen, bis die Streusel goldbraun sind.",
      "Warm mit einem Klecks Skyr servieren."
    ]
  },
  "Gemüse-Ragout mit Hähnchen und Süßkartoffel": {
    tofu: "Gemüse-Ragout mit Tofu und Süßkartoffel",
    portionen: 2, zeit: "35 Min.", kalt: false,
    zutaten: [
      ["Hähnchenbrust, roh", 280, "280 g Hähnchenbrust"], ["Süßkartoffel", 300, "1 Süßkartoffel"], ["Paprika", 150, "1 Paprika"],
      ["Tomaten", 150, "1 große Tomate"], ["Karotten", 120, "1 Karotte"], ["Olivenöl", 10, "1 EL Olivenöl"], ["Kräuter, frisch", 5, "Petersilie"],
      ["Gewürze, getrocknet", 3, "Paprikapulver, Salz, Pfeffer"]
    ],
    schritte: [
      "Hähnchen würfeln, mit Öl, Paprika, Salz und Pfeffer mischen und 2 Minuten je Seite scharf anbraten.",
      "Süßkartoffel, Paprika, Tomate und Karotte in kleine Würfel schneiden und dazugeben.",
      "Einen Schluck Wasser angießen und zugedeckt 20 Minuten schmoren, bis die Süßkartoffel weich ist.",
      "Mit gehackter Petersilie servieren."
    ]
  },
  "Quinoa-Kichererbsen-Salat mit Koriander": {
    portionen: 2, zeit: "25 Min.", kalt: true,
    zutaten: [
      ["Quinoa (trocken)", 80, "Quinoa"], ["Kichererbsen, gekocht", 180, "180 g Kichererbsen (Dose)"], ["Paprika", 300, "2 Paprika"],
      ["Kräuter, frisch", 15, "½ Bund Koriander"], ["Knoblauch", 3, "½ Zehe"], ["Olivenöl", 10, "2 TL Sesam- oder Olivenöl"],
      ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Gewürze, getrocknet", 2, "⅓ TL Kreuzkümmel, Salz, Pfeffer"]
    ],
    schritte: [
      "Quinoa waschen und in der doppelten Menge Salzwasser 15 Minuten köcheln, abkühlen lassen.",
      "Knoblauch zerdrücken, mit gehacktem Koriander, Kreuzkümmel, Zitronensaft und Öl verrühren.",
      "Paprika würfeln, Kichererbsen abspülen.",
      "Mit der Quinoa mischen und mit dem Dressing anmachen."
    ]
  },
  "Gefüllte Paprika mit Hähnchenhack und Basilikum": {
    tofu: "Gefüllte Paprika mit Tofu und Basilikum",
    portionen: 2, zeit: "45 Min.", kalt: false,
    zutaten: [
      ["Paprika", 600, "4 Paprika"], ["Hähnchenhack, roh", 200, "200 g Hähnchenhack"], ["Ei, roh", 120, "2 Eier"], ["Knoblauch", 6, "2 Zehen"],
      ["Zitronensaft", 30, "2 EL Zitronensaft"], ["Kräuter, frisch", 15, "1 Bund Basilikum"],
      ["Gewürze, getrocknet", 4, "2 TL Paprikapulver, Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 180 °C vorheizen. Paprika halbieren und entkernen.",
      "Knoblauch reiben, Basilikum hacken, mit Hack, Eiern, Paprikapulver, Zitronensaft, Salz und Pfeffer gut mischen.",
      "In die Paprikahälften füllen und in einer Form 30–35 Minuten backen."
    ],
    tipp: "Lässt sich gut einfrieren – vier Hälften sind eine Portion."
  },
  "Süßkartoffel-Scheiben mit Räucherlachs und Frischkäse": {
    portionen: 2, zeit: "25 Min.", kalt: false,
    zutaten: [
      ["Süßkartoffel", 300, "1 große Süßkartoffel"], ["Rapsöl", 5, "1 TL Öl"], ["Räucherlachs", 100, "100 g Räucherlachs"],
      ["Frischkäse", 100, "4 EL Frischkäse"], ["Kräuter, frisch", 10, "Koriander oder Dill"], ["Zitronensaft", 10, "2 TL Zitronensaft"],
      ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Süßkartoffel längs in 1 cm dicke Scheiben schneiden, mit Öl, Salz und Pfeffer bestreichen.",
      "Bei 200 °C etwa 15 Minuten backen oder im Toaster rösten, bis sie weich sind.",
      "Mit Frischkäse bestreichen, Lachs darauflegen, mit Zitronensaft und Kräutern servieren."
    ]
  },
  "Protein-Salat mit Hähnchen, Kichererbsen und Walnüssen": {
    tofu: "Protein-Salat mit Räuchertofu, Kichererbsen und Walnüssen",
    portionen: 2, zeit: "30 Min.", kalt: true,
    zutaten: [
      ["Hähnchenbrust, roh", 250, "250 g Hähnchenbrust"], ["Kichererbsen, gekocht", 240, "1 Dose Kichererbsen"], ["Walnüsse", 20, "2 EL Walnüsse"],
      ["Kräuter, frisch", 15, "Koriander"], ["Tomaten", 200, "2 Tomaten"], ["Quinoa (trocken)", 60, "Quinoa"], ["Olivenöl", 20, "2 EL Olivenöl"],
      ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Quinoa waschen und in der doppelten Menge Salzwasser 15 Minuten köcheln.",
      "Hähnchen saftig garen: fest in Alufolie wickeln, in einem Topf mit Wasser aufkochen, Herd ausschalten und im Wasser abkühlen lassen.",
      "Hähnchen, Walnüsse und Koriander hacken, Tomaten grob schneiden, Kichererbsen abspülen.",
      "Alles mit der Quinoa mischen, mit Öl, Salz und Pfeffer anmachen."
    ]
  },
  "Fladen mit Avocado, Frischkäse und Röst-Kichererbsen": {
    portionen: 2, zeit: "10 Min.", kalt: true,
    zutaten: [
      ["Tortilla-Wrap (Weizen)", 240, "4 Tortillas oder Fladen"], ["Avocado", 160, "1 große Avocado"], ["Zitronensaft", 10, "2 TL Zitronensaft"],
      ["Radieschen", 100, "6 Radieschen"], ["Kichererbsen, gekocht", 180, "180 g Kichererbsen (Dose)"], ["Frischkäse", 80, "4 EL Frischkäse"],
      ["Sesam", 8, "2 TL Sesam"], ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Kichererbsen trocken tupfen und in einer trockenen Pfanne knusprig rösten. Fladen ebenfalls kurz aufwärmen.",
      "Avocado mit Zitronensaft, Salz und Pfeffer zerdrücken, Radieschen in Scheiben schneiden.",
      "Fladen mit Frischkäse und Avocado bestreichen, Radieschen und Kichererbsen darauf, Sesam darüber."
    ]
  },
  "Käsesuppe mit Garnelen und Süßkartoffel": {
    portionen: 2, zeit: "30 Min.", kalt: false,
    zutaten: [
      ["Garnelen", 200, "200 g Garnelen"], ["Süßkartoffel", 300, "1 Süßkartoffel"], ["Mozzarella", 100, "100 g Mozzarella, gerieben"],
      ["Karotten", 60, "½ Karotte"], ["Zwiebeln", 50, "½ Zwiebel"], ["Knoblauch", 3, "1 Zehe"], ["Gemüsebrühe", 400, "400 ml Wasser oder Brühe"],
      ["Rapsöl", 5, "1 TL Öl"], ["Kräuter, frisch", 10, "Koriander"], ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Zwiebel, Karotte und Knoblauch hacken und weich dünsten.",
      "Süßkartoffel klein würfeln und in der Brühe 15 Minuten weich kochen.",
      "Garnelen schälen und in der Pfanne goldbraun braten.",
      "Gemüse zur Suppe geben, pürieren, Mozzarella einrühren, bis er schmilzt. Mit Garnelen und Koriander servieren."
    ]
  },
  "Quinoa-Taboulé mit Minze": {
    portionen: 2, zeit: "25 Min.", kalt: true,
    zutaten: [
      ["Quinoa (trocken)", 60, "Quinoa"], ["Tomaten", 300, "3 Tomaten"], ["Gurke", 300, "2 kleine Gurken"], ["Zitronensaft", 15, "1 EL Zitronensaft"],
      ["Kräuter, frisch", 30, "je 1 Bund Minze und Petersilie"], ["Olivenöl", 10, "2 TL Sesam- oder Olivenöl"], ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Quinoa waschen und in der doppelten Menge Salzwasser 15 Minuten köcheln, abkühlen lassen.",
      "Tomaten und Gurken in kleine Würfel schneiden, Kräuter fein hacken.",
      "Mit der Quinoa mischen, salzen, pfeffern.",
      "Mit Zitronensaft und Öl anmachen."
    ],
    tipp: "Als Beilage zu Fisch, Hähnchen oder Falafel."
  },
  "Erdbeer-Galette mit Ricotta": {
    portionen: 4, zeit: "40 Min. + über Nacht", kalt: false,
    zutaten: [
      ["Weizenvollkornmehl", 200, "200 g Vollkornmehl"], ["Rapsöl", 50, "50 ml Öl"], ["Backpulver", 2, "½ TL Backpulver"],
      ["Erdbeeren", 120, "6–8 Erdbeeren"], ["Ricotta", 60, "3 EL Ricotta"], ["Honig", 20, "1 EL Honig oder Ahornsirup"],
      ["Zimt", 2, "½ TL Zimt, Prise Muskat"], ["Gewürze, getrocknet", 1, "Prise Salz"]
    ],
    schritte: [
      "Mehl, Backpulver und Salz mischen. 70 ml kochendes Wasser mit dem Öl verrühren, dazugeben und zu einem Teig kneten. Eingewickelt über Nacht kühlen.",
      "Ofen auf 200 °C vorheizen. Teig rund ausrollen und mit Ricotta bestreichen, einen Rand frei lassen.",
      "Erdbeeren in Scheiben darauflegen, mit Zimt und Muskat würzen, den Rand nach innen falten.",
      "20–25 Minuten backen und mit Honig beträufeln."
    ]
  },
  "Lachs-Brokkoli-Quiche ohne Boden": {
    portionen: 3, zeit: "45 Min.", kalt: false,
    zutaten: [
      ["Lachsfilet, roh", 200, "200 g Lachsfilet"], ["Brokkoli, gegart", 300, "300 g Brokkoli"], ["Magerquark", 230, "230 g Quark (oder Twarog)"],
      ["Ei, roh", 180, "3 Eier"], ["Backpulver", 4, "1 TL Backpulver"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 180 °C vorheizen. Eier mit einer Prise Salz verquirlen, Quark und Backpulver unterrühren.",
      "Brokkoli in kleine Röschen teilen, Lachs würfeln.",
      "Beides in eine Form geben, mit der Eiermasse übergießen.",
      "30–35 Minuten backen, bis die Quiche gestockt und goldbraun ist."
    ]
  },

  "Thunfisch-Tatar": {
    portionen: 2, zeit: "20 Min.", kalt: true, art: "roher Thunfisch mit Avocado, Gurke und Limette",
    zutaten: [
      ["Thunfisch, roh", 250, "250 g sehr frischer Thunfisch (Sushi-Qualität)"], ["Avocado", 100, "½ Avocado"], ["Gurke", 60, "¼ Gurke"],
      ["Zwiebeln", 20, "½ kleine rote Zwiebel oder Schalotte"], ["Zitronensaft", 15, "Saft von 1 Limette"], ["Sojasauce", 10, "2 TL Sojasauce"],
      ["Olivenöl", 10, "1 EL Olivenöl"], ["Ingwer", 5, "1 TL geriebener Ingwer"], ["Kräuter, frisch", 5, "Dill oder Koriander"],
      ["Sesam", 5, "1 TL Sesam"], ["Baguette", 80, "ein paar Scheiben Baguette, geröstet"], ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Thunfisch gut kühlen, Sehnen und dunkle Stellen abschneiden und mit einem scharfen Messer in 5 mm kleine Würfel schneiden.",
      "Avocado, Gurke und Zwiebel ebenso klein würfeln.",
      "Limettensaft, Sojasauce, Öl, Ingwer, Salz und Pfeffer verrühren, mit Thunfisch und Gemüse mischen.",
      "Mit einem Ring oder Glas auf Tellern anrichten, mit Kräutern und Sesam bestreuen. Gleich mit geröstetem Baguette servieren."
    ],
    tipp: "Nur ganz frischen Fisch nehmen, am besten als „Sushi-Qualität“ gekauft oder vorher tiefgefroren (−20 °C, mind. 24 Std.) – das macht mögliche Parasiten unschädlich. Erst kurz vor dem Essen anmachen, sonst „gart“ die Säure den Fisch. Geht genauso mit Lachs (dann etwas mehr kcal). Thunfisch lieber mit MSC-Siegel oder aus Angelfang (Pole & Line) kaufen."
  },
  "Thunfisch-Ceviche": {
    portionen: 2, zeit: "20 Min.", kalt: true, art: "roher Thunfisch in Limette mit Avocado, Gurke und Koriander",
    zutaten: [
      ["Thunfisch, roh", 300, "300 g sehr frischer Thunfisch (Sushi-Qualität)"], ["Zitronensaft", 60, "Saft von 3 Limetten"],
      ["Zwiebeln", 50, "½ rote Zwiebel"], ["Chili / Peperoni", 10, "1 rote Chili"], ["Kräuter, frisch", 10, "1 Handvoll Koriander"],
      ["Avocado", 100, "½ Avocado"], ["Gurke", 80, "⅓ Gurke"], ["Olivenöl", 10, "1 EL Olivenöl"], ["Gewürze, getrocknet", 1, "Salz, Pfeffer"]
    ],
    schritte: [
      "Thunfisch gut kühlen und in 1 cm große Würfel schneiden.",
      "Zwiebel in feine Streifen schneiden, kurz in kaltes Wasser legen. Chili fein hacken, Avocado und Gurke würfeln.",
      "Thunfisch mit Limettensaft, Zwiebel, Chili und Salz mischen und 5–10 Minuten ziehen lassen – die Säure „gart“ ihn außen.",
      "Avocado, Gurke, Öl und Koriander unterheben, abschmecken und sofort kalt essen."
    ],
    tipp: "Nur ganz frischen Fisch nehmen, als „Sushi-Qualität“ gekauft oder vorher tiefgefroren (−20 °C, mind. 24 Std.). Nicht länger als 10 Minuten in der Limette lassen, sonst wird er trocken. Thunfisch lieber mit MSC-Siegel oder aus Angelfang (Pole & Line)."
  },
  "Rinder-Tatar": {
    portionen: 2, zeit: "20 Min.", kalt: true, art: "klassisch mit Eigelb, Kapern und Gurke",
    zutaten: [
      ["Rindfleisch für Tatar, roh", 250, "250 g Rinderfilet oder Tatar vom Metzger"], ["Eigelb", 40, "2 sehr frische Eigelb"],
      ["Zwiebeln", 30, "1 Schalotte"], ["Kapern", 15, "1½ EL Kapern"], ["Gewürzgurken (Glas)", 30, "2 Cornichons"],
      ["Senf", 10, "2 TL Senf"], ["Ketchup", 5, "1 TL Ketchup"], ["Olivenöl", 10, "1 EL Olivenöl"], ["Kräuter, frisch", 5, "Petersilie oder Schnittlauch"],
      ["Gewürze, getrocknet", 2, "Salz, Pfeffer, Paprika, ein Spritzer Worcestersauce"],
      ["Sauerteigbrot", 100, "2 Scheiben Brot, geröstet"], ["Rucola", 40, "1 Handvoll Rucola"]
    ],
    schritte: [
      "Fleisch sehr kalt halten. Fein hacken oder vom Metzger frisch durchdrehen lassen – erst am Tag des Essens.",
      "Schalotte, Kapern, Cornichons und Kräuter fein hacken.",
      "Mit Senf, Ketchup, Öl, Salz, Pfeffer, Paprika und Worcestersauce unter das Fleisch mischen und abschmecken.",
      "In zwei Ringen anrichten, in jede Portion eine Mulde drücken und ein Eigelb hineinsetzen. Mit geröstetem Brot und Rucola servieren."
    ],
    tipp: "Rohes Rind und rohes Eigelb nur ganz frisch essen – nicht in der Schwangerschaft und nicht für kleine Kinder. Rind hat viel CO₂: mit 80 g Fleisch pro Person und mehr Gurke, Kapern und Rucola bleibt es genauso lecker."
  },
  "Spaghetti Carbonara": {
    portionen: 2, gekocht: 720, zeit: "20 Min.", kalt: false, art: "original römisch – mit Ei und Pecorino, ohne Sahne",
    zutaten: [
      ["Pasta (trocken)", 200, "Spaghetti"], ["Guanciale (Schweinebacke)", 80, "80 g Guanciale (oder Pancetta)"],
      ["Ei, roh", 60, "1 ganzes Ei"], ["Eigelb", 60, "3 Eigelb"], ["Pecorino", 40, "40 g Pecorino Romano, fein gerieben"],
      ["Gewürze, getrocknet", 3, "viel frisch gemahlener schwarzer Pfeffer, Salz fürs Nudelwasser"]
    ],
    schritte: [
      "Spaghetti in Salzwasser bissfest kochen.",
      "Guanciale in Streifen schneiden und ohne Öl in der Pfanne langsam knusprig braten. Pfanne vom Herd nehmen.",
      "Ei, Eigelb, Pecorino und viel Pfeffer zu einer dicken Creme verrühren.",
      "Nudeln mit etwas Nudelwasser zum Guanciale geben, kurz abkühlen lassen (nicht mehr auf der heißen Platte!), dann die Eiercreme unterziehen und mit 2–4 EL Nudelwasser cremig rühren. Sofort servieren."
    ],
    tipp: "Wird das Ei krümelig, war die Pfanne zu heiß – lieber etwas mehr Nudelwasser und von der Platte nehmen. Mit Erbsen oder Zucchini in der Pfanne wird es frischer und leichter."
  },

  // ---- Tofu-Varianten zu Fleischrezepten ----
  // Das Fleischrezept verweist mit „tofu:“ hierher; die Karte zeigt dann einen Umschalter Fleisch/Tofu.
  "Tofu-Bällchen mit Buchweizen und Tomaten-Gurken-Salat": {
    portionen: 2, zeit: "40 Min.", kalt: false,
    zutaten: [
      ["Tofu, natur", 300, "300 g fester Tofu"], ["Haferflocken", 30, "3 EL zarte Haferflocken"], ["Ei, roh", 60, "1 Ei"], ["Zwiebeln", 50, "½ Zwiebel"],
      ["Knoblauch", 6, "2 Zehen"], ["Sojasauce", 15, "1 EL Sojasauce"], ["Rapsöl", 10, "2 TL Öl"], ["Buchweizen (trocken)", 120, "Buchweizen"],
      ["Gurke", 200, "1 Gurke"], ["Tomaten", 150, "1 große Tomate"], ["Kräuter, frisch", 10, "Dill oder Petersilie"],
      ["Gewürze, getrocknet", 3, "Paprikapulver, Salz, Pfeffer"]
    ],
    schritte: [
      "Tofu gut ausdrücken: in ein Küchentuch wickeln und 10 Minuten mit etwas Schwerem beschweren. Dann mit der Gabel fein zerbröseln.",
      "Zwiebel und Knoblauch fein hacken, mit Tofu, Ei, Haferflocken, Sojasauce, Paprika und Pfeffer gut verkneten. 10 Minuten ziehen lassen, damit die Haferflocken binden.",
      "Buchweizen waschen und in der doppelten Menge Salzwasser 15 Minuten köcheln.",
      "Mit feuchten Händen kleine Bällchen formen und in Öl rundum goldbraun braten (oder bei 200 °C 20 Minuten backen).",
      "Gurke und Tomate schneiden, mit Kräutern, Salz und einem Spritzer Öl mischen."
    ],
    tipp: "Je trockener der Tofu, desto besser halten die Bällchen. Vegan: statt Ei 1 EL geschrotete Leinsamen mit 3 EL Wasser."
  },
  "Zucchini-Lasagne mit Tofu-Hack": {
    portionen: 4, zeit: "60 Min.", kalt: false,
    zutaten: [
      ["Zucchini", 700, "3 Zucchini"], ["Räuchertofu", 300, "300 g Räuchertofu"], ["Mozzarella", 150, "150 g Mozzarella, gerieben"],
      ["Tomaten (Dose) / Passata", 250, "250 g stückige Tomaten"], ["Griechischer Joghurt", 280, "280 g griechischer Joghurt"], ["Knoblauch", 6, "2 Zehen"],
      ["Rapsöl", 10, "2 TL Öl"], ["Gewürze, getrocknet", 3, "Oregano, Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 180 °C vorheizen. Zucchini längs in dünne Scheiben schneiden.",
      "Räuchertofu mit der Gabel fein zerbröseln und in Öl 5 Minuten krümelig braten. Tomaten, Pfeffer und Oregano dazugeben, 5 Minuten köcheln.",
      "Joghurt mit gehacktem Knoblauch, Salz und Pfeffer verrühren.",
      "In die Form schichten: Sauce, Zucchini, Tofu-Hack, Mozzarella – wiederholen. Mit Mozzarella abschließen und 35–40 Minuten backen."
    ],
    tipp: "Räuchertofu bringt schon Würze mit – erst am Ende abschmecken und sparsam salzen."
  },
  "Gefüllte Paprika mit Tofu und Basilikum": {
    portionen: 2, zeit: "45 Min.", kalt: false,
    zutaten: [
      ["Paprika", 600, "4 Paprika"], ["Tofu, natur", 200, "200 g fester Tofu"], ["Haferflocken", 20, "2 EL Haferflocken"], ["Ei, roh", 120, "2 Eier"],
      ["Knoblauch", 6, "2 Zehen"], ["Sojasauce", 10, "2 TL Sojasauce"], ["Zitronensaft", 30, "2 EL Zitronensaft"],
      ["Kräuter, frisch", 15, "1 Bund Basilikum"], ["Gewürze, getrocknet", 4, "2 TL Paprikapulver, Salz, Pfeffer"]
    ],
    schritte: [
      "Ofen auf 180 °C vorheizen. Paprika halbieren und entkernen.",
      "Tofu gut ausdrücken und mit der Gabel zerbröseln. Knoblauch reiben, Basilikum hacken.",
      "Mit Eiern, Haferflocken, Sojasauce, Paprikapulver, Zitronensaft und Pfeffer gut mischen.",
      "In die Paprikahälften füllen und in einer Form 30–35 Minuten backen."
    ],
    tipp: "Mit etwas Feta obendrauf wird die Füllung noch würziger."
  },
  "Tofu in Pilz-Sahne-Sauce": {
    portionen: 4, zeit: "30 Min.", kalt: false,
    zutaten: [
      ["Tofu, natur", 500, "500 g fester Tofu"], ["Speisestärke", 10, "1 EL Speisestärke"], ["Champignons", 300, "300 g Champignons"],
      ["Zwiebeln", 80, "1 kleine Zwiebel"], ["Kochsahne 10 %", 300, "300 ml Kochsahne (10 %)"], ["Erbsen", 120, "½ Dose Erbsen"],
      ["Olivenöl", 20, "2 EL Olivenöl"], ["Sojasauce", 30, "2 EL Sojasauce"], ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Tofu ausdrücken, in mundgerechte Würfel schneiden, mit Sojasauce mischen und in der Speisestärke wenden.",
      "Tofu in 1 EL Öl rundum knusprig braten und herausnehmen.",
      "Zwiebel fein hacken und im restlichen Öl glasig dünsten, halbierte Pilze dazugeben und rundum anbraten.",
      "Sahne und Erbsen dazugeben, 5 Minuten sanft köcheln, Tofu wieder dazugeben, salzen und pfeffern."
    ],
    tipp: "Dazu passen Buchweizen, Bulgur oder Reis. Erst kurz vor dem Servieren zurück in die Sauce, dann bleibt der Tofu knusprig."
  },
  "Protein-Salat mit Räuchertofu, Kichererbsen und Walnüssen": {
    portionen: 2, zeit: "20 Min.", kalt: true,
    zutaten: [
      ["Räuchertofu", 200, "200 g Räuchertofu"], ["Kichererbsen, gekocht", 240, "1 Dose Kichererbsen"], ["Walnüsse", 20, "2 EL Walnüsse"],
      ["Kräuter, frisch", 15, "Koriander"], ["Tomaten", 200, "2 Tomaten"], ["Quinoa (trocken)", 60, "Quinoa"], ["Olivenöl", 20, "2 EL Olivenöl"],
      ["Gewürze, getrocknet", 2, "Salz, Pfeffer"]
    ],
    schritte: [
      "Quinoa waschen und in der doppelten Menge Salzwasser 15 Minuten köcheln.",
      "Räuchertofu würfeln und in einer Pfanne ohne Fett 3–4 Minuten rundum anrösten.",
      "Walnüsse und Koriander hacken, Tomaten grob schneiden, Kichererbsen abspülen.",
      "Alles mit der Quinoa mischen, mit Öl, Salz und Pfeffer anmachen."
    ]
  },
  "Quinoa-Salat mit Ofentofu und Ofengemüse": {
    portionen: 2, zeit: "40 Min.",
    zutaten: [
      ["Tofu, natur", 250, "250 g fester Tofu"], ["Sojasauce", 15, "1 EL Sojasauce"], ["Senf", 5, "1 TL Senf"], ["Speisestärke", 5, "1 TL Speisestärke"],
      ["Quinoa (trocken)", 120, "Quinoa"], ["Brokkoli, gegart", 100, "100 g Brokkoli"], ["Blumenkohl", 100, "100 g Blumenkohl"],
      ["Tomaten", 120, "8 Kirschtomaten"], ["Zitronensaft", 10, "2 TL Zitronensaft"], ["Olivenöl", 20, "2 EL Olivenöl"],
      ["Gewürze, getrocknet", 2, "Salz, Pfeffer, Paprika"]
    ],
    schritte: [
      "Ofen auf 200 °C vorheizen. Tofu ausdrücken, würfeln, mit Sojasauce, Senf und 1 TL Öl mischen und mit der Stärke bestäuben.",
      "Brokkoli und Blumenkohl in kleine Röschen teilen, mit 1 EL Öl, Salz und Paprika aufs Blech geben. Tofu dazulegen, alles 25 Minuten backen, einmal wenden.",
      "Quinoa waschen und in der doppelten Menge Salzwasser 15 Minuten köcheln.",
      "Quinoa mit dem Gemüse und halbierten Tomaten mischen, mit Zitronensaft und restlichem Öl anmachen, mit dem Ofentofu servieren."
    ]
  },
  "Gemüse-Ragout mit Tofu und Süßkartoffel": {
    portionen: 2, zeit: "35 Min.", kalt: false,
    zutaten: [
      ["Tofu, natur", 280, "280 g fester Tofu"], ["Süßkartoffel", 300, "1 Süßkartoffel"], ["Paprika", 150, "1 Paprika"], ["Tomaten", 150, "1 große Tomate"],
      ["Karotten", 120, "1 Karotte"], ["Olivenöl", 15, "1½ EL Olivenöl"], ["Sojasauce", 10, "2 TL Sojasauce"], ["Kräuter, frisch", 5, "Petersilie"],
      ["Gewürze, getrocknet", 3, "Paprikapulver, Salz, Pfeffer"]
    ],
    schritte: [
      "Tofu ausdrücken, würfeln, mit Sojasauce und Paprika mischen und in Öl rundum knusprig braten.",
      "Süßkartoffel, Paprika, Tomate und Karotte in kleine Würfel schneiden und dazugeben.",
      "Einen Schluck Wasser angießen und zugedeckt 20 Minuten schmoren, bis die Süßkartoffel weich ist.",
      "Mit gehackter Petersilie servieren."
    ]
  }
};

// Kurze Zubereitung für die Vorschläge unter „Tagesvorschlag ausgleichen“.
const BALANCE_HOWTO = {
  "Protein-Frühstück": "Haferflocken mit Haferdrink übergießen, Skyr unterrühren, Beeren und Chia-Samen darüber.",
  "Linsen-Kartoffel-Teller": "Kartoffeln und Linsen kochen, Gemüse dünsten, alles mit Olivenöl, Salz und etwas Essig anrichten.",
  "Tofu-Vollkorn-Abend": "Tofu würfeln und knusprig braten, Gemüse dünsten, mit Vollkornbrot und gehackten Walnüssen servieren.",
  "Hüttenkäse-Brot-Teller": "Brot mit Hüttenkäse bestreichen, Tomatenscheiben darauf, mit Olivenöl, Salz und Pfeffer.",
  "Ei-Kartoffel-Gemüse": "Kartoffeln kochen, Gemüse mit Olivenöl in der Pfanne braten, ein Spiegelei dazu.",
  "Quark-Bananen-Boost": "Quark glatt rühren, Banane in Scheiben und gehackte Mandeln darüber.",
  "Hafer-Frühstück pflanzlich": "Haferflocken mit Sojadrink übergießen, Banane und gehackte Walnüsse darauf.",
  "Kichererbsen-Quinoa-Schale": "Quinoa kochen, mit Kichererbsen und rohem Gemüse in eine Schale geben, Tahin mit Zitrone und Wasser als Sauce.",
  "Erdnuss-Brot mit Apfel": "Brot mit Erdnussbutter bestreichen, Apfelscheiben darauf oder dazu.",
  "Bohnen-Reis-Teller": "Reis kochen, Gemüse anbraten, Bohnen 3 Minuten mitwärmen, mit Kreuzkümmel und Salz würzen.",
  "Linsen-Pasta": "Rote Linsen in der Tomatensauce 15 Minuten köcheln, mit Vollkornnudeln mischen.",
  "Räuchertofu-Kartoffel-Pfanne": "Kartoffeln in Scheiben braten, Räuchertofu-Würfel und Brokkoli dazu, alles goldbraun braten."
};

// Schnelle Ideen für einzelne Lebensmittel, die „Neues entdecken“ vorschlägt.
const QUICK_IDEAS = {
  "Seitan": "In Streifen schneiden, scharf anbraten und mit Paprika, Zwiebeln und Sojasauce wie Geschnetzeltes servieren – dazu Reis.",
  "Tempeh": "In dünne Scheiben schneiden, in Sojasauce und etwas Ahornsirup marinieren und knusprig braten. Passt in Bowls und aufs Brot.",
  "Edamame": "Tiefgekühlt 4 Minuten in Salzwasser kochen, mit grobem Salz bestreuen und aus der Schote naschen – oder geschält in Salat und Bowl.",
  "Räuchertofu": "In Würfel schneiden und wie Speck in Bratkartoffeln, Nudeln oder Linsensuppe mitbraten.",
  "Tofu, natur": "Gut ausdrücken, würfeln, mit Speisestärke bestäuben und knusprig braten. Danach in Sojasauce schwenken – für Curry, Reis oder Salat.",
  "Weiße Bohnen, gekocht": "Mit Olivenöl, Knoblauch, Zitrone und Rosmarin zerdrücken – ein schneller Aufstrich fürs Brot, oder in Tomatensuppe geben.",
  "Schwarze Bohnen, gekocht": "Mit Mais, Paprika, Zwiebel und Limette als Salat, oder warm mit Kreuzkümmel in einen Wrap.",
  "Kidneybohnen (Dose)": "Abspülen und ins Chili, in Salat oder mit Reis und Gemüse in die Pfanne – siehe Chili sin Carne.",
  "Linsen rot, gekocht": "In 15 Minuten zu Dal oder Suppe kochen – sie zerfallen und machen alles cremig.",
  "Bohnen, gekocht": "Mit Tomaten, Zwiebeln und Kräutern zu einem warmen Bohnenragout, dazu Brot.",
  "Kichererbsen, gekocht": "Abtropfen, mit Öl und Paprikapulver im Ofen 25 Minuten rösten – knuspriger Snack oder Salat-Topping.",
  "Sojaschnetzel (trocken)": "10 Minuten in heißer Brühe einweichen, ausdrücken, kräftig anbraten und wie Geschnetzeltes in Rahm- oder Tomatensauce verwenden.",
  "Veganes Hack (Soja)": "Wie Hackfleisch verwenden – für Bolognese, Chili oder gefüllte Paprika.",
  "Hummus": "Als Brotaufstrich, Dip zu Gemüsesticks oder als Sauce im Wrap.",
  "Sojajoghurt natur": "Mit Haferflocken und Obst zum Frühstück, oder mit Kräutern und Knoblauch als Dip.",
  "Falafel": "Mit Salat, Gemüse und Tahin-Sauce ins Fladenbrot – siehe Falafel im Brot.",
  "Veggie-Burger-Patty": "Im Brötchen mit Salat, Tomate und Gurke, oder zerbröselt über einen Salat.",
  "Vegane Bratwurst": "Wie Bratwurst braten – mit Kartoffelsalat oder in Scheiben in einer Gemüsepfanne."
};

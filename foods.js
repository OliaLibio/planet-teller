// Planet Plate – Lebensmittel-Daten
// -----------------------------------------------------------------------------
// Jede Zeile: [Name, Gruppe, kcal je 100 g, Protein g je 100 g, kg CO₂e je kg,
//              Portionen, Merkmale, Suchwörter, Alternativen]
//
// Portionen:   "1 Stück=60;1 Scheibe=30" oder nur eine Grammzahl ("150").
//              Die erste Portion ist die Vorgabe im Mengenfeld.
// Merkmale:    G Gluten · M Milch · E Ei · N Nüsse · P Erdnuss · S Soja · F Fisch
//              K Krebs-/Weichtiere · X Sesam · T enthält Fleisch/Gelatine
//              H sonst tierisch (z. B. Honig) · l flüssig (Anzeige in ml)
//              Gruppen setzen Merkmale automatisch: milch→M, ei→E, fisch→F, fleisch→T.
// Alternativen: Schlüssel aus ALT_ROLES oder Namen, getrennt mit "|".
//
// Alle Werte sind Richtwerte. Nährwerte: übliche Tabellenwerte, gerundet.
// CO₂: vereinfachte Projektwerte in Anlehnung an Our World in Data /
// Poore & Nemecek (2018); Gerichte und verarbeitete Produkte sind aus typischen
// Zutaten geschätzt. Allergie-Merkmale ersetzen nicht den Blick auf die Packung.

// Lebensmittel, die mit Schale/Schote gewogen werden: welcher Anteil wirklich gegessen wird (für die Wochenmengen).
const FOOD_EDIBLE = {"Edamame in der Schote (mit Schote gewogen)": 0.53};

const FOOD_GROUPS = [
  {id: "gemuese", label: "Gemüse", base: 2800, note: "viel Volumen, viele Mikronährstoffe"},
  {id: "obst", label: "Obst", base: 1400, note: "süß, einfach, ballaststoffreich"},
  {id: "huelsen", label: "Hülsenfrüchte & Soja", base: 700, note: "Protein mit kleinem Fußabdruck"},
  {id: "getreide", label: "Getreide & Kartoffeln", base: 1400, note: "Energie für den Alltag"},
  {id: "milch", label: "Milchprodukte", base: 700, note: "optional, Käse eher bewusst"},
  {id: "ei", label: "Eier", base: 120, note: "etwa zwei Stück, wenn gewünscht"},
  {id: "fleisch", label: "Fleisch", base: 250, note: "kleine Mengen, Rind selten"},
  {id: "fisch", label: "Fisch", base: 150, note: "wenn gewünscht, bewusst wählen"},
  {id: "nuesse", label: "Nüsse & Fette", base: 180, note: "kleine Mengen reichen oft"}
];

// Gruppen ohne Wochenrichtmenge
const OTHER_GROUPS = [
  {id: "gericht", label: "Gerichte"},
  {id: "getraenk", label: "Getränke"},
  {id: "suess", label: "Süßes & Snacks"},
  {id: "sonst", label: "Sonstiges"}
];

const ALLERGENS = [
  {id: "gluten", flag: "G", label: "Gluten"},
  {id: "milch", flag: "M", label: "Milch / Laktose"},
  {id: "ei", flag: "E", label: "Ei"},
  {id: "nuss", flag: "N", label: "Nüsse"},
  {id: "erdnuss", flag: "P", label: "Erdnüsse"},
  {id: "soja", flag: "S", label: "Soja"},
  {id: "fisch", flag: "F", label: "Fisch"},
  {id: "krebs", flag: "K", label: "Krebs- & Weichtiere"},
  {id: "sesam", flag: "X", label: "Sesam"}
];

// Wofür ein Lebensmittel steht – daraus entstehen die Tauschideen.
const ALT_ROLES = {
  protein: ["Linsen, gekocht", "Tofu, natur", "Seelachsfilet, gebraten", "Kichererbsen, gekocht", "Räuchertofu", "Kidneybohnen (Dose)", "Tempeh", "Seitan", "Ei, gekocht (1 Stück, ~60 g)"],
  aufschnitt: ["Hummus", "Räuchertofu", "Avocado", "Erdnussbutter", "Ei, gekocht (1 Stück, ~60 g)"],
  fisch: ["Räuchertofu", "Tofu, natur", "Linsen, gekocht", "Walnüsse", "Leinsamen"],
  milchdrink: ["Hafermilch", "Sojadrink", "Mandeldrink"],
  joghurt: ["Sojajoghurt natur"],
  kaese: ["Hummus", "Avocado", "Räuchertofu", "Mandelmus", "Hüttenkäse"],
  butter: ["Olivenöl", "Rapsöl", "Margarine", "Mandelmus"],
  sahne: ["Hafer-Kochcreme", "Sojajoghurt natur", "Kokosmilch (Dose)"],
  schoko: ["Datteln (getrocknet)", "Studentenfutter", "Banane", "Apfel"],
  kaffeemilch: ["Cappuccino mit Hafermilch", "Cappuccino mit Sojadrink", "Kaffee schwarz"]
};

const FOOD_ROWS = [
  // ---------------- Fleisch ----------------
  ["Hähnchenbrust, gebraten", "fleisch", 165, 31, 9.9, "100;1 Portion=150", "", "huhn haehnchen chicken gefluegel"],
  ["Putenbrust", "fleisch", 135, 30, 9.9, "100;1 Portion=150", "", "pute truthahn gefluegel"],
  ["Rindersteak", "fleisch", 250, 26, 60, "100;1 Steak=200", "", "rind beef rumpsteak"],
  ["Schweinefilet", "fleisch", 145, 22, 12.3, "100;1 Portion=150", "", "schwein"],
  ["Hackfleisch (Rind)", "fleisch", 250, 26, 60, "100;1 Portion=125", "", "rinderhack gehacktes faschiertes"],
  ["Rindfleisch für Tatar, roh", "fleisch", 117, 20, 60, "100;1 Portion=125", "", "tatar tartar tartare rindertatar beef tartare schabefleisch rinderfilet roh"],
  ["Salami", "fleisch", 400, 20, 12.3, "3 Scheiben=30", "", "wurst aufschnitt", "aufschnitt"],
  ["Schinken (gekocht)", "fleisch", 117, 20, 12.3, "1 Scheibe=30", "", "kochschinken wurst aufschnitt", "aufschnitt"],
  ["Hähnchenschenkel, gebraten", "fleisch", 215, 25, 9.9, "100;1 Stück=150", "", "huhn haehnchen keule gefluegel"],
  ["Hähnchen-Nuggets", "fleisch", 250, 15, 9.9, "100;1 Stück=20", "G", "huhn chicken nuggets"],
  // Hähnchengyros, gebraten: mariniertes Gyros aus dem Kühlregal hat roh ~150 kcal und 16,5 g Eiweiß je 100 g
  // (Lidl, Culinea, REWE); beim Braten verliert es ~¼ Wasser → ~195 kcal, 22 g Eiweiß. CO₂ wie gebratenes Hähnchen.
  ["Hähnchengyros, gebraten", "fleisch", 195, 22, 9.9, "1 Portion=150;100", "", "gyros haehnchengyros haehnchen-gyros huhn chicken gefluegel griechisch geschnetzeltes gyros art", "protein"],
  ["Putenschnitzel, gebraten", "fleisch", 150, 28, 9.9, "1 Stück=150", "", "pute gefluegel"],
  ["Putenaufschnitt", "fleisch", 105, 20, 9.9, "2 Scheiben=30", "", "pute wurst aufschnitt gefluegelwurst", "aufschnitt"],
  ["Hackfleisch (gemischt)", "fleisch", 260, 19, 36, "100;1 Portion=125", "", "gehacktes rind schwein"],
  ["Rinderbraten", "fleisch", 190, 28, 60, "100;1 Portion=150", "", "rind gulasch rouladen"],
  ["Burger-Patty (Rind)", "fleisch", 250, 20, 60, "1 Stück=110", "", "rind hamburger frikadelle"],
  ["Roastbeef (Aufschnitt)", "fleisch", 130, 22, 60, "2 Scheiben=30", "", "rind aufschnitt", "aufschnitt"],
  ["Schweineschnitzel, paniert", "fleisch", 235, 18, 12.3, "1 Stück=150", "GE", "schwein wiener schnitzel"],
  ["Schweinebraten", "fleisch", 215, 26, 12.3, "100;1 Portion=150", "", "schwein kotelett"],
  ["Bratwurst", "fleisch", 300, 13, 12.3, "1 Stück=100", "", "wurst grillwurst schwein"],
  ["Wiener Würstchen", "fleisch", 290, 12, 12.3, "1 Stück=50", "", "wurst frankfurter bockwurst schwein"],
  ["Fleischwurst / Lyoner", "fleisch", 280, 11, 12.3, "2 Scheiben=30", "", "wurst aufschnitt mortadella", "aufschnitt"],
  ["Leberwurst", "fleisch", 330, 12, 12.3, "30", "", "wurst streichwurst", "aufschnitt"],
  ["Leberkäse", "fleisch", 300, 12, 12.3, "1 Scheibe=100", "", "fleischkaese"],
  ["Bacon, gebraten", "fleisch", 540, 37, 12.3, "2 Scheiben=20", "", "speck fruehstuecksspeck schwein"],
  ["Guanciale (Schweinebacke)", "fleisch", 600, 10, 12.3, "20;80", "", "guanciale pancetta schweinebacke speck carbonara"],
  ["Frikadelle", "fleisch", 250, 15, 36, "1 Stück=90", "GE", "bulette fleischpflanzerl hack"],
  ["Lammfleisch", "fleisch", 250, 25, 39.7, "100;1 Portion=150", "", "lamm"],
  ["Ente, gebraten", "fleisch", 340, 19, 9.9, "100;1 Portion=150", "", "gefluegel gans"],

  // ---------------- Fisch ----------------
  // Fisch & Meeresfrüchte: CO₂ bewusst am unteren Ende der Studien (Fokus der App: Flächen und Wälder; Fisch braucht kaum Ackerland).
  ["Lachs, gebraten", "fisch", 200, 25, 4, "100;1 Filet=150", "", "lachsfilet"],
  ["Forelle", "fisch", 120, 21, 3, "100;1 Filet=150", "", ""],
  ["Hering", "fisch", 200, 18, 1.3, "100", "", "matjes bismarck"],
  ["Thunfisch (Dose)", "fisch", 130, 26, 2.5, "100;1 Dose=130", "", "tuna"],
  ["Thunfisch, roh", "fisch", 110, 24, 2.5, "100;1 Steak=150", "", "tuna thunfischsteak gelbflossen sashimi sushi frisch"],
  ["Räucherlachs", "fisch", 180, 22, 4.5, "50", "", "lachs geraeuchert"],
  ["Seelachsfilet, gebraten", "fisch", 110, 22, 1.8, "100;1 Filet=150", "", "kabeljau dorsch weissfisch"],
  ["Fischstäbchen", "fisch", 200, 12, 1.8, "1 Stück=30;5 Stück=150", "G", ""],
  ["Makrele, geräuchert", "fisch", 300, 21, 1.5, "100", "", ""],
  ["Sardinen (Dose)", "fisch", 210, 24, 1.5, "100;1 Dose=90", "", ""],
  // Garnelen bewusst höher (10): Für Zuchtteiche in Asien und Südamerika wurden viele Mangrovenwälder gerodet.
  ["Garnelen", "fisch", 90, 19, 10, "100", "K", "shrimps krabben scampi"],

  // ---------------- Eier ----------------
  ["Ei, gekocht (1 Stück, ~60 g)", "ei", 150, 11.7, 4.7, "1 Stück=60", "", "eier fruehstuecksei hartgekocht"],
  ["Ei, roh", "ei", 143, 12.6, 4.7, "1 Stück=60;2 Stück=120;3 Stück=180;4 Stück=240", "", "eier rohes ei rohei backen kochen zutat huehnerei"],
  ["Eigelb", "ei", 320, 16, 4.7, "1 Eigelb=20", "", "eidotter dotter ei backen"],
  ["Eiweiß / Eiklar", "ei", 50, 11, 4.7, "1 Eiweiß=35", "", "eiklar eiweiss ei backen"],
  ["Ei, gebraten mit Öl", "ei", 192, 10.8, 4.7, "1 Stück=65", "", "eier spiegelei"],
  ["Ei, gebraten mit Butter", "ei", 208, 10.8, 5.2, "1 Stück=65", "M", "eier spiegelei"],
  ["Rührei", "ei", 165, 11, 4.7, "1 Portion=120", "", "eier ruehrei"],
  ["Omelett", "ei", 170, 11, 4.7, "1 Portion=130", "", "eier omelette"],

  // ---------------- Milchprodukte ----------------
  ["Naturjoghurt 3,5 %", "milch", 63, 3.3, 3.15, "150;1 Becher=150;1 EL=15", "", "joghurt natur naturjoghurt yoghurt normaler joghurt vollmilchjoghurt", "joghurt"],
  ["Magerquark", "milch", 67, 12.7, 3.15, "150;1 Becher=250", "", "quark topfen", "joghurt"],
  ["Skyr", "milch", 60, 11.3, 3.15, "150", "", "", "joghurt"],
  ["Milch 1,5 %", "milch", 47.5, 3.5, 3.15, "1 Glas=200", "l", "kuhmilch fettarm", "milchdrink"],
  // Laktosefrei: Nährwerte wie normale Milch bzw. Joghurt (die Laktose ist nur aufgespalten).
  ["Laktosefreie Milch 1,5 %", "milch", 47, 3.4, 3.15, "1 Glas=200", "l", "laktosefrei minus l kuhmilch"],
  ["Laktosefreier Joghurt 3,5 %", "milch", 63, 3.3, 3.15, "150;1 EL=15", "", "laktosefrei minus l joghurt natur"],
  ["Laktosefreier Quark (Magerstufe)", "milch", 67, 12.7, 3.15, "150;1 Becher=250;1 EL=30", "", "laktosefrei minus l magerquark speisequark quark topfen"],
  ["Milch 3,5 %", "milch", 65, 3.5, 3.15, "1 Glas=200", "l", "kuhmilch vollmilch", "milchdrink"],
  ["Hartkäse (Gouda etc.)", "milch", 350, 23.3, 15, "1 Scheibe=30", "", "kaese gouda edamer schnittkaese", "kaese"],
  ["Hüttenkäse", "milch", 98, 11, 3.5, "100;1 Becher=200", "", "koerniger frischkaese cottage cheese"],
  ["Frischkäse", "milch", 233, 6.7, 8, "30;1 EL=20", "", "kaese philadelphia streichkaese aufstrichkaese doppelrahmstufe", "kaese"],
  ["Frischkäse light", "milch", 140, 8, 6, "30;1 EL=20", "", "kaese philadelphia leicht balance streichkaese aufstrichkaese", "kaese"],
  ["Feta", "milch", 260, 14, 8, "50", "", "kaese schafskaese hirtenkaese", "kaese"],
  ["Mozzarella", "milch", 250, 18, 8, "50;1 Kugel=125", "", "kaese", "kaese"],
  ["Butter", "milch", 750, 0.7, 12, "10", "", "", "butter"],
  ["Naturjoghurt 1,5 %", "milch", 47, 3.5, 3.15, "150;1 Becher=150;1 EL=15", "", "joghurt natur naturjoghurt fettarm yoghurt", "joghurt"],
  ["Griechischer Joghurt", "milch", 130, 5, 3.5, "150", "", "joghurt sahnejoghurt", "joghurt"],
  // Tzatziki: ~70 % griechischer Joghurt, 25 % Gurke, 5 % Olivenöl und Knoblauch.
  ["Tzatziki", "milch", 120, 4, 2.8, "1 Portion=50;1 EL=20;100", "", "zaziki tsatsiki tzaziki joghurt gurke knoblauch dip griechisch", "Hummus"],
  ["Fruchtjoghurt", "milch", 95, 3.5, 3.15, "1 Becher=150", "", "joghurt", "joghurt"],
  ["Speisequark 20 %", "milch", 110, 12, 3.15, "150", "", "quark topfen", "joghurt"],
  ["Buttermilch", "milch", 37, 3.3, 3.15, "1 Glas=200", "l", "", "milchdrink"],
  ["Kefir", "milch", 50, 3.3, 3.15, "1 Glas=200", "l", "ayran", "milchdrink"],
  ["Sahne", "milch", 290, 2.4, 6, "1 EL=15;50", "l", "schlagsahne kochsahne", "sahne"],
  ["Smetana 30 %", "milch", 295, 2.4, 6, "1 EL=20;50;100", "", "smetana sauerrahm saure sahne russisch vollfett 30", "sahne"],
  ["Smetana 20 %", "milch", 205, 2.6, 4.5, "1 EL=20;50;100", "", "smetana smetana sauerrahm saure sahne russisch", "sahne"],
  ["Smetana 15 %", "milch", 160, 2.7, 4, "1 EL=20;50;100", "", "smetana sauerrahm saure sahne russisch leicht", "sahne"],
  ["Schmand / Crème fraîche", "milch", 270, 2.5, 6, "1 EL=20", "", "creme fraiche saure sahne", "sahne"],
  ["Parmesan", "milch", 400, 36, 15, "1 EL gerieben=10;30", "", "kaese hartkaese grana padano", "kaese"],
  ["Pecorino", "milch", 390, 26, 15, "1 EL gerieben=10;30", "", "pecorino romano schafskaese hartkaese carbonara"],
  ["Emmentaler / Bergkäse", "milch", 390, 28, 15, "1 Scheibe=30", "", "kaese hartkaese", "kaese"],
  ["Camembert / Brie", "milch", 300, 20, 10, "30", "", "kaese weichkaese", "kaese"],
  ["Ziegenkäse", "milch", 270, 18, 10, "30", "", "kaese ziegenfrischkaese", "kaese"],
  ["Halloumi", "milch", 320, 22, 10, "1 Portion=100", "", "kaese grillkaese", "kaese"],
  ["Ricotta", "milch", 160, 10, 5, "50", "", "kaese"],
  ["Mascarpone", "milch", 400, 4.5, 8, "30", "", "kaese", "sahne"],
  ["Schmelzkäse-Scheibe", "milch", 280, 14, 10, "1 Scheibe=20", "", "kaese scheibletten", "kaese"],
  ["Harzer Käse", "milch", 125, 29, 6, "50", "", "kaese handkaese sauermilchkaese"],
  ["Milchreis", "milch", 110, 3.3, 2.8, "1 Portion=200", "", "reisbrei"],
  ["Proteinpulver (Whey)", "milch", 380, 78, 10, "1 Portion=30", "", "eiweisspulver shake molke"],

  // ---------------- Hülsenfrüchte & Soja ----------------
  ["Linsen, gekocht", "huelsen", 116.7, 8.67, 1, "150", "", "tellerlinsen berglinsen belugalinsen"],
  ["Kichererbsen, gekocht", "huelsen", 130, 8, 1, "150", "", "kichererbsen dose"],
  ["Bohnen, gekocht", "huelsen", 130, 8.67, 1, "150", "", ""],
  ["Tofu, natur", "huelsen", 120, 13, 3.16, "100;1 Block=200", "S", "soja"],
  ["Hummus", "huelsen", 180, 6, 1, "50", "X", "kichererbsen aufstrich"],
  ["Linsen rot, gekocht", "huelsen", 110, 8, 1, "150", "", "rote linsen"],
  ["Linsen (trocken)", "huelsen", 340, 24, 1.79, "60", "", "rote linsen tellerlinsen ungekocht"],
  ["Kidneybohnen (Dose)", "huelsen", 105, 7.5, 1, "150;1 Dose=250", "", "bohnen rote bohnen"],
  ["Weiße Bohnen, gekocht", "huelsen", 130, 9, 1, "150", "", "bohnen cannellini"],
  ["Schwarze Bohnen, gekocht", "huelsen", 130, 8.9, 1, "150", "", "bohnen"],
  ["Edamame", "huelsen", 120, 11, 1, "100", "S", "sojabohnen ausgeloest geschaelt bohnen"],
  // Mit Schote gewogen: nur gut die Hälfte sind Bohnen (USDA: ca. 47 % Schoten) – Werte je 100 g mit Schote.
  ["Edamame in der Schote (mit Schote gewogen)", "huelsen", 64, 5.8, 0.53, "1 Schale=200;1 Handvoll=50;100", "S", "edamame schote schale huelle ganz gewogen snack sojabohnen"],
  ["Räuchertofu", "huelsen", 175, 18, 3.16, "100;1 Block=175", "S", "tofu soja geraeuchert"],
  ["Tempeh", "huelsen", 190, 19, 3, "100", "S", "soja"],
  ["Seitan", "huelsen", 135, 26, 2, "100", "G", "weizeneiweiss fleischersatz"],
  ["Sojaschnetzel (trocken)", "huelsen", 330, 50, 2.5, "40", "S", "sojagranulat soja fleischersatz"],
  ["Veganes Hack (Soja)", "huelsen", 180, 17, 3, "100;1 Portion=125", "S", "fleischersatz hackfleisch vegan"],
  ["Veggie-Burger-Patty", "huelsen", 200, 15, 3, "1 Stück=100", "GS", "fleischersatz vegan vegetarisch bratling"],
  ["Vegane Bratwurst", "huelsen", 220, 15, 3, "1 Stück=80", "GS", "fleischersatz wurst vegan"],
  // Eigenes Rezept: 200 g rote Linsen, 500 ml Wasser, 100 g Karotte, 50 g Zwiebel, 60 g Kräuter, 80 g Vollkornmehl,
  // Gewürze, 2 EL Öl → ca. 800 g Masse, 12 Koteletts. Werte je 100 g aus den Zutaten der Liste, ohne Herd-Strom.
  ["Linsen-Kotelett (rote Linsen)", "gericht", 152, 7.6, 0.8, "1 Kotelett=67;2 Koteletts=133;3 Koteletts=200;100", "G", "linsenkotelett linsenbratling bratling frikadelle buletten linsenfrikadelle rote linsen vegan selbst gemacht"],
  ["Falafel", "huelsen", 330, 13, 1.5, "4 Stück=70;100", "GX", "kichererbsen baellchen"],
  ["Sojajoghurt natur", "huelsen", 50, 4, 1.2, "150", "S", "joghurt vegan pflanzlich sojaghurt"],
  ["Proteinpulver (Erbse, vegan)", "huelsen", 380, 78, 4, "1 Portion=30", "", "eiweisspulver shake vegan"],

  // ---------------- Getreide & Kartoffeln ----------------
  ["Haferflocken", "getreide", 383, 13.3, 2.48, "60;1 EL=10", "G", "hafer oats"],
  ["Vollkornbrot", "getreide", 220, 8, 1.57, "1 Scheibe=50", "G", "brot dinkelbrot koernerbrot"],
  ["Brötchen (weiß)", "getreide", 275, 10, 1.57, "1 Stück=60", "G", "semmel schrippe weck"],
  ["Reis, gekocht", "getreide", 130, 2.67, 1.5, "150", "", "basmati jasmin weisser reis"],
  ["Pasta, gekocht", "getreide", 145, 5.5, 0.7, "200", "G", "nudeln spaghetti penne"],
  ["Süßkartoffel", "getreide", 87.5, 1.5, 0.43, "200", "", "batate suesskartoffeln"],
  // Süßkartoffeln (Windengewächs) sind botanisch keine Kartoffeln, werden hier aber wie Kartoffeln gezählt:
  // viel Stärke, ähnlich viele Kalorien. Lila Kartoffeln (z. B. Vitelotte aus Peru) sind echte Kartoffeln.
  ["Lila Kartoffeln", "getreide", 75, 2, 0.43, "200;1 Stück=80", "", "lila blaue violette kartoffel vitelotte trueffelkartoffel peru purple blauer schwede"],
  ["Lila Süßkartoffel", "getreide", 87.5, 1.5, 0.43, "200", "", "lila violette suesskartoffel batate japanische kartoffel okinawa murasaki beni imo"],
  ["Kartoffeln, gekocht", "getreide", 77.5, 2, 0.43, "200;1 Stück=90", "", "pellkartoffeln salzkartoffeln ofenkartoffel"],
  ["Quinoa, gekocht", "getreide", 120, 4, 0.6, "150", "", ""],
  ["Weißbrot / Toast", "getreide", 265, 8, 1.57, "1 Scheibe=25", "G", "brot toastbrot baguette"],
  ["Baguette", "getreide", 260, 8.5, 1.57, "1 Stück=250;1 Scheibe=30;10 cm=50", "G", "baguettebrot stangenweissbrot weissbrot flute"],
  ["Mischbrot", "getreide", 225, 6.5, 1.57, "1 Scheibe=45", "G", "brot graubrot bauernbrot"],
  ["Sauerteigbrot", "getreide", 230, 7.5, 1.57, "1 Scheibe=50", "G", "brot sauerteig roggenmischbrot weizensauerteig sourdough"],
  ["Roggenbrot", "getreide", 200, 6, 1.57, "1 Scheibe=50", "G", "brot schwarzbrot pumpernickel"],
  ["Vollkornbrötchen", "getreide", 240, 9, 1.57, "1 Stück=65", "G", "broetchen koernerbroetchen semmel"],
  ["Laugenbrezel", "getreide", 290, 9, 1.57, "1 Stück=85", "G", "brezel breze laugengebaeck"],
  ["Croissant", "getreide", 400, 8, 3.5, "1 Stück=60", "GME", "hoernchen gebaeck"],
  ["Knäckebrot", "getreide", 340, 10, 1.57, "1 Scheibe=12", "G", "brot"],
  ["Reiswaffeln", "getreide", 385, 8, 4.45, "1 Stück=8", "", ""],
  ["Tortilla-Wrap (Weizen)", "getreide", 300, 8, 1.57, "1 Stück=60", "G", "fladen wrap"],
  ["Fladenbrot / Pita", "getreide", 260, 8.5, 1.57, "80", "G", "brot pide"],
  ["Müsli (ungesüßt)", "getreide", 360, 10, 2, "60", "GN", "muesli fruehstueck cerealien"],
  ["Knuspermüsli / Granola", "getreide", 450, 9, 2.5, "50", "GN", "muesli crunchy cerealien"],
  // Eigene Produkte (Lidl): Nährwerte von der Packung, CO₂ wie Knuspermüsli geschätzt.
  ["Crownfield Crunchy Muesli mit Nüssen (Lidl)", "getreide", 460, 10.3, 2.5, "1 Portion=60;45;100", "GN", "crownfield lidl knuspermuesli crunchy muesli nuts nuesse mandeln paranuesse pekannuesse cerealien fruehstueck"],
  ["Crownfield Premium Granola (Lidl)", "getreide", 431, 8.1, 2.5, "1 Portion=45;50;100", "GNH", "crownfield lidl granola johannisbrot carob schoko schokogranola rosinen honig mandeln hafer cerealien fruehstueck"],
  ["Cornflakes", "getreide", 375, 7, 1.7, "30", "G", "cerealien fruehstuecksflocken"],
  ["Porridge mit Milch", "getreide", 110, 4.5, 3, "1 Portion=250", "GM", "haferbrei haferflocken oatmeal", "Porridge mit Haferdrink"],
  ["Porridge mit Haferdrink", "getreide", 90, 2.5, 1.1, "1 Portion=250", "G", "haferbrei haferflocken oatmeal vegan overnight oats"],
  ["Reis (trocken)", "getreide", 350, 7, 4.45, "60", "", "basmati jasmin ungekocht"],
  ["Vollkornreis, gekocht", "getreide", 120, 2.6, 1.5, "150", "", "naturreis brauner reis"],
  ["Pasta (trocken)", "getreide", 355, 12.5, 1.57, "100", "G", "nudeln spaghetti ungekocht"],
  // Glutenfreie Nudeln aus Mais und Reis: typische Packungswerte ~355 kcal und ~7 g Protein je 100 g trocken;
  // gekocht etwa das 2,4-fache Gewicht. CO₂ wie Weizennudeln.
  ["Glutenfreie Nudeln (trocken)", "getreide", 355, 7, 1.57, "100", "", "glutenfrei mais reis nudeln pasta spaghetti trocken ungekocht"],
  ["Glutenfreie Nudeln, gekocht", "getreide", 148, 2.9, 0.7, "200", "", "glutenfrei mais reis nudeln pasta spaghetti"],
  ["Vollkornpasta, gekocht", "getreide", 140, 5.5, 0.7, "200", "G", "nudeln vollkornnudeln"],
  ["Couscous, gekocht", "getreide", 112, 3.8, 0.7, "150", "G", ""],
  ["Bulgur, gekocht", "getreide", 85, 3.1, 0.7, "150", "G", ""],
  ["Hirse, gekocht", "getreide", 120, 3.5, 0.7, "150", "", ""],
  ["Polenta, gekocht", "getreide", 80, 1.8, 0.5, "200", "", "maisgriess"],
  ["Gnocchi", "getreide", 160, 4, 0.8, "200", "G", "kartoffel"],
  ["Spätzle, gekocht", "getreide", 160, 6, 1.2, "200", "GE", "nudeln eiernudeln"],
  ["Kartoffelpüree", "getreide", 100, 2, 1.2, "200", "M", "kartoffelbrei stampf"],
  ["Bratkartoffeln", "getreide", 150, 2.5, 0.8, "200", "", "kartoffeln roesti"],
  ["Pommes frites", "getreide", 290, 3.5, 1.2, "150", "", "kartoffeln fritten"],
  ["Kartoffelsalat", "getreide", 130, 2, 1, "200", "E", "kartoffeln"],
  ["Kartoffelknödel", "getreide", 120, 2.5, 0.6, "1 Stück=90", "", "kloesse kartoffelkloss"],
  ["Semmelknödel", "getreide", 190, 6, 1.6, "1 Stück=90", "GME", "kloesse knoedel"],

  // ---------------- Gemüse ----------------
  ["Gemüse gemischt, roh", "gemuese", 30, 1.5, 0.53, "200", "", "allgemein gemischt rohkost"],
  ["Gemüse gemischt, gekocht", "gemuese", 42.5, 2, 0.53, "200", "", "allgemein gekocht geduenstet beilage"],
  ["Gegrilltes Gemüse mit Olivenöl", "gemuese", 67.5, 1.5, 0.8, "200", "", "gegrillte grillgemuese zucchini paprika aubergine olivenoel"],
  // Eigenes Rezept: ~400 g Kartoffeln, ~400 g Süßkartoffeln, etwas Karotte, Zwiebel, Knoblauch, ~3 EL Olivenöl,
  // im Ofen gebacken (~20 % Wasserverlust). Werte je 100 g fertig.
  ["Ofenkartoffeln & Süßkartoffeln", "gericht", 125, 2, 0.75, "1 Portion=250;100", "", "ofenkartoffeln suesskartoffeln kartoffeln aus dem ofen wedges blech olivenoel vegan selbst gemacht"],
  // Eigenes Rezept (Dezember 2026): 500 g Garnelen (Cocktail Shrimps, geschält), ~500 g gekochte Kartoffeln, ~200 g gekochte Karotten,
  // ~250 g Emelja-Gurken, 1 Dose Erbsen (~265 g abgetropft), 4 gekochte Eier, ~200 g Hellmann's Light. Zusammen ~2,15 kg.
  // Werte aus den Zutaten der Liste (Garnelen mit 10 kg CO₂/kg); das CO₂ kommt zu ~70 % von den Garnelen. Ergibt ~8 Portionen.
  ["Olivier mit Garnelen", "gericht", 96, 7, 3.4, "1 Portion=270;1 Schälchen=150;100", "EK", "olivier oliwje olivje salat russischer salat stolichny krevetten garnelen shrimps kartoffelsalat mayo selbst gemacht"],
  // Nur Gemüse, ohne Kartoffeln. Mit Kartoffeln heißt es „Ofengemüse mit …“, fast nur Knollen: „Ofenkartoffeln“.
  ["Ofengemüse mit Olivenöl", "gemuese", 76, 1.6, 0.75, "250", "", "gebackenes nur gemuese zucchini paprika aubergine karotten zwiebel olivenoel"],
  // Eigenes Rezept (Dezember 2026): 2 kleine Zucchini (~300 g), 2 kleine Süßkartoffeln (~300 g), 2 Auberginen (~600 g),
  // 2 Paprika (~300 g), 2 lila Kartoffeln (~200 g), mindestens 5 EL Olivenöl (~50 g). Zusammen ~1,75 kg roh,
  // im Ofen ~25 % Wasserverlust beim Gemüse → ~1,33 kg. Werte aus den Zutaten der Liste, je 100 g fertig. Ergibt ~5 Portionen.
  ["Ofengemüse mit Süßkartoffeln & lila Kartoffeln", "gericht", 86, 1.55, 0.87, "1 Portion=265;100", "", "ofengemuese suesskartoffeln lila kartoffeln vitelotte zucchini aubergine paprika blech ofen olivenoel vegan selbst gemacht"],
  ["Gemüsepfanne mit Olivenöl", "gemuese", 68, 2, 0.75, "250", "", "pfanne gebraten olivenoel"],
  ["Tomaten", "gemuese", 18, 0.67, 2.09, "150;1 Stück=100", "", "tomate cherrytomaten"],
  ["Gurke", "gemuese", 12, 0.67, 0.53, "150", "", "salatgurke"],
  ["Gewürzgurken (Glas)", "gemuese", 25, 0.5, 0.8, "1 Gurke=60;100;3 Gurken=180", "", "essiggurken saure gurken gurken eingelegt pickles cornichons salzgurken glas"],
  ["Kapern", "gemuese", 30, 2.9, 0.8, "1 EL=10", "", "kapern glas eingelegt"],
  // Emelja „Chrustjaschie“, eingelegt, leicht gesalzen: Packungswerte je 100 g (31 kcal, 0,5 g Eiweiß, 0,9 g Salz); CO₂ wie Gewürzgurken.
  ["Emelja Gurken leicht gesalzen (Chrustjaschie)", "gemuese", 31, 0.5, 0.8, "1 Gurke=60;100;3 Gurken=180", "", "emelja emela jemelja chrustjaschie khrustjaschie ogurzy malosolnye salzgurken saure gurken gewuerzgurken essiggurken eingelegt russisch glas"],
  ["Salat (Blattsalat)", "gemuese", 14, 1, 0.53, "100", "", "kopfsalat eisbergsalat gruener salat"],
  ["Brokkoli, gegart", "gemuese", 33.3, 2.67, 0.53, "150", "", "broccoli"],
  ["Zucchini", "gemuese", 16.7, 1.33, 0.53, "150", "", ""],
  ["Paprika", "gemuese", 26.7, 0.67, 0.53, "150;1 Stück=150", "", ""],
  ["Spinat, gegart", "gemuese", 23.3, 2.67, 0.53, "150", "", "blattspinat rahmspinat"],
  ["Karotten", "gemuese", 26.7, 0.67, 0.43, "150;1 Stück=80", "", "moehren mohrrueben karotte"],
  ["Avocado", "gemuese", 160, 2, 2.5, "½ Stück=100", "", ""],
  ["Blumenkohl", "gemuese", 25, 1.9, 0.51, "150", "", "karfiol"],
  ["Rosenkohl", "gemuese", 40, 3.2, 0.51, "150", "", ""],
  ["Grünkohl, gegart", "gemuese", 35, 2.5, 0.51, "150", "", "kohl"],
  ["Weißkohl / Spitzkohl", "gemuese", 25, 1.3, 0.51, "150", "", "kohl kraut wirsing"],
  ["Rotkohl (Glas)", "gemuese", 55, 1, 0.8, "150", "", "blaukraut rotkraut"],
  ["Sauerkraut", "gemuese", 19, 0.9, 0.6, "150", "", "kraut"],
  ["Kohlrabi", "gemuese", 27, 1.7, 0.51, "150", "", ""],
  ["Pak Choi / Chinakohl", "gemuese", 13, 1.5, 0.51, "150", "", "kohl"],
  ["Spargel", "gemuese", 20, 2.2, 0.8, "200", "", ""],
  ["Aubergine", "gemuese", 25, 1, 0.53, "150", "", ""],
  ["Champignons", "gemuese", 22, 3.1, 1, "150", "", "pilze"],
  // Austernpilze roh: 33 kcal, 3,3 g Eiweiß je 100 g (Pilzland, fddb); CO₂ wie Champignons.
  // Gebraten: 100 g roh verlieren ~40 % Wasser, dazu ½ EL Öl (5 g) → 65 g mit ~78 kcal → je 100 g 120 kcal, 5 g Eiweiß, 2 kg CO₂.
  ["Austernpilze, roh", "gemuese", 33, 3.3, 1, "100;1 Schale=150;1 Handvoll=50", "", "austernpilz austernpilze austernseitling austernseitlinge osterpilze ostern pilze pleurotus kraeuterseitling pilz"],
  ["Austernpilze, gebraten (mit Öl)", "gemuese", 120, 5, 2, "1 Portion=100;1 Schale gebraten=95", "", "austernpilz austernpilze austernseitling austernseitlinge osterpilze pilze gebraten pfanne angebraten oel pilz"],
  ["Zwiebeln", "gemuese", 40, 1.1, 0.5, "1 Stück=80", "", "zwiebel"],
  ["Lauch", "gemuese", 30, 1.5, 0.5, "100", "", "porree"],
  // Tausch-Zutaten für „Meiden & Vorlieben“ (FODMAP): nur das Grün der Frühlingszwiebel gilt als verträglich.
  // Werte: USDA FoodData Central, Frühlingszwiebel roh (32 kcal, 1,8 g Protein je 100 g); CO₂ wie Lauch.
  ["Frühlingszwiebel, nur das Grüne", "gemuese", 32, 1.8, 0.5, "20;1 EL=5", "", "lauchzwiebel fruehlingszwiebelgruen low fodmap"],
  ["Kürbis", "gemuese", 35, 1.1, 0.43, "200", "", "hokkaido butternut"],
  ["Rote Bete", "gemuese", 43, 1.6, 0.43, "150", "", "rote ruebe"],
  ["Fenchel", "gemuese", 31, 1.2, 0.53, "150", "", ""],
  ["Radieschen", "gemuese", 16, 0.7, 0.53, "50", "", "rettich"],
  ["Rucola", "gemuese", 25, 2.6, 0.53, "40", "", "rauke salat"],
  ["Feldsalat", "gemuese", 21, 2, 0.53, "50", "", "salat"],
  ["Spinat, roh", "gemuese", 23, 2.9, 0.53, "50", "", "babyspinat salat"],
  ["Erbsen", "gemuese", 80, 5.5, 0.98, "150", "", "gruene erbsen tk"],
  ["Grüne Bohnen", "gemuese", 30, 1.9, 0.53, "150", "", "bohnen prinzessbohnen"],
  ["Mais (Dose)", "gemuese", 80, 2.7, 1, "100", "", "zuckermais"],
  // Werte: USDA FoodData Central, Zuckermais gekocht, abgetropft (96 kcal, 3,4 g Protein je 100 g Körner).
  // Ein mittlerer Kolben liefert rund 100 g essbare Körner. CO₂ wie frisches Freilandgemüse.
  ["Maiskolben, gekocht", "gemuese", 96, 3.4, 0.6, "1 Kolben=100;1 großer Kolben=130;1 halber Kolben=50", "", "maiskolben mais am kolben zuckermais frisch gekocht gegrillt corn on the cob kolben"],
  ["Tomaten (Dose) / Passata", "gemuese", 25, 1.3, 1.3, "200", "", "tomatensauce gehackte tomaten"],
  ["Bananenblüte (Dose)", "gemuese", 25, 1.5, 1.0, "100;1 Dose (abgetropft)=230", "", "bananenbluete bananenblueten banana blossom jackfruit"],
  ["Knoblauch", "gemuese", 150, 6, 0.6, "1 Zehe=4;10", "", "knoblauchzehe"],
  ["Ingwer", "gemuese", 80, 1.8, 0.9, "1 Stück=10", "", "ingwerwurzel"],
  ["Kräuter, frisch", "gemuese", 40, 3, 0.8, "1 Handvoll=10", "", "petersilie koriander basilikum schnittlauch kraeuter"],
  ["Chili / Peperoni", "gemuese", 40, 2, 0.9, "1 Stück=10", "", "chilischote peperoni scharf"],

  // ---------------- Obst ----------------
  ["Apfel", "obst", 52.8, 0.3, 0.43, "1 Stück=180", "", "aepfel"],
  ["Banane", "obst", 87.5, 0.83, 0.86, "1 Stück=120", "", "bananen"],
  ["Beeren (gemischt)", "obst", 50, 1, 1.53, "100", "", "beerenmix tk waldbeeren beerenmischung gefroren tiefgekuehlt tiefkuehl frozen"],
  ["Erdbeeren", "obst", 32, 1, 1.53, "100;1 Schale=250", "", "beeren"],
  ["Heidelbeeren", "obst", 57, 1, 1.53, "100", "", "blaubeeren beeren"],
  ["Orange", "obst", 44.4, 1.1, 0.39, "1 Stück=180", "", "apfelsine orangen"],
  ["Birne", "obst", 55.6, 0.56, 0.43, "1 Stück=180", "", "birnen"],
  ["Trauben", "obst", 70, 0.7, 1.05, "100", "", "weintrauben"],
  ["Mandarine / Clementine", "obst", 50, 0.8, 0.39, "1 Stück=70", "", "mandarinen clementinen"],
  ["Kiwi", "obst", 61, 1.1, 1.05, "1 Stück=75", "", "kiwis"],
  ["Mango", "obst", 60, 0.8, 1.2, "½ Stück=150", "", ""],
  ["Ananas", "obst", 50, 0.5, 1.2, "150", "", ""],
  ["Pfirsich / Nektarine", "obst", 40, 0.9, 0.7, "1 Stück=130", "", "pfirsiche nektarinen"],
  ["Pflaumen / Zwetschgen", "obst", 46, 0.7, 0.6, "100;1 Stück=30", "", "zwetschken"],
  ["Kirschen", "obst", 60, 1, 0.8, "100", "", ""],
  ["Aprikosen", "obst", 48, 1.4, 0.7, "1 Stück=45;100", "", "marillen"],
  ["Melone", "obst", 32, 0.6, 0.5, "200", "", "wassermelone honigmelone"],
  ["Himbeeren", "obst", 43, 1.2, 1.53, "100", "", "beeren"],
  // Tiefkühlobst ohne Zucker. Werte: USDA FoodData Central (frozen, unsweetened); CO₂ wie frisch plus etwas fürs Tiefkühlen.
  ["Heidelbeeren, tiefgekühlt", "obst", 51, 0.4, 1.6, "100;1 Handvoll=50;1 EL=10", "", "blaubeeren heidelbeeren gefroren tiefgekuehlt tiefkuehl tk frozen beeren"],
  ["Himbeeren, tiefgekühlt", "obst", 45, 1.2, 1.6, "100;1 Handvoll=50;1 EL=10", "", "himbeeren gefroren tiefgekuehlt tiefkuehl tk frozen beeren"],
  ["Erdbeeren, tiefgekühlt", "obst", 35, 0.4, 1.6, "100;1 Handvoll=50", "", "erdbeeren gefroren tiefgekuehlt tiefkuehl tk frozen beeren"],
  ["Sauerkirschen, tiefgekühlt", "obst", 46, 0.9, 0.9, "100;1 Handvoll=50", "", "kirschen sauerkirschen gefroren tiefgekuehlt tiefkuehl tk frozen"],
  ["Mango, tiefgekühlt", "obst", 60, 0.8, 1.3, "100;1 Handvoll=50", "", "mango mangowuerfel gefroren tiefgekuehlt tiefkuehl tk frozen"],
  ["Datteln (getrocknet)", "obst", 280, 2, 1.5, "3 Stück=25", "", "trockenobst"],
  ["Rosinen", "obst", 300, 3, 1.5, "20", "", "sultaninen trockenobst"],
  ["Trockenobst gemischt", "obst", 260, 2.5, 1.5, "30", "", "getrocknete aprikosen feigen pflaumen"],
  ["Apfelmus", "obst", 75, 0.2, 0.6, "100", "", "apfelmark kompott"],
  ["Obstsalat", "obst", 55, 0.7, 0.8, "200", "", "fruechte gemischt"],

  // ---------------- Nüsse & Fette ----------------
  ["Mandeln", "nuesse", 600, 20, 1, "1 Handvoll=20", "N", ""],
  ["Walnüsse", "nuesse", 650, 15, 1, "20", "N", ""],
  ["Cashews", "nuesse", 560, 18, 1, "20", "N", "cashewkerne"],
  ["Haselnüsse", "nuesse", 630, 15, 1, "20", "N", ""],
  ["Pistazien", "nuesse", 560, 20, 1, "20", "N", ""],
  ["Pekannüsse", "nuesse", 690, 9, 1, "20", "N", ""],
  ["Macadamia", "nuesse", 720, 8, 1, "20", "N", ""],
  ["Paranüsse", "nuesse", 660, 14, 1, "20", "N", ""],
  ["Erdnüsse", "nuesse", 570, 26, 3.23, "20", "P", "geroestet gesalzen"],
  ["Kürbiskerne", "nuesse", 560, 30, 1.5, "20", "", "kerne samen"],
  ["Sonnenblumenkerne", "nuesse", 585, 21, 1.5, "20", "", "kerne samen"],
  ["Chia-Samen", "nuesse", 485, 17, 1.5, "20;1 EL=10", "", "kerne samen chiasamen"],
  // Werte: USDA FoodData Central, Goji-Beeren getrocknet (349 kcal, 14,3 g Protein je 100 g). CO₂ wie Trockenobst mit langem Transportweg.
  ["Goji-Beeren, getrocknet", "obst", 349, 14.3, 2, "10;1 EL=10", "", "goji gojibeeren bocksdorn wolfsbeere trockenobst superfood"],
  ["Leinsamen", "nuesse", 535, 18.5, 1.5, "20;1 EL=10", "", "kerne samen"],
  ["Olivenöl", "nuesse", 900, 0, 6, "1 EL=10;1 TL=4", "l", "oel"],
  // Knoblauchöl: Öl, in dem Knoblauch gezogen hat – die FODMAPs gehen nicht ins Öl über (Monash). Werte wie Olivenöl.
  ["Knoblauchöl", "nuesse", 900, 0, 6, "1 EL=10;1 TL=4", "l", "knoblauchoel infused oel low fodmap"],
  ["Erdnussbutter", "nuesse", 600, 25, 3.23, "20", "P", "erdnussmus"],
  ["Nussmischung", "nuesse", 620, 18, 1, "1 Handvoll=25", "N", "nuesse gemischt"],
  ["Studentenfutter", "nuesse", 480, 12, 1.2, "1 Handvoll=30", "NP", "nuesse rosinen trail mix"],
  ["Sesam", "nuesse", 590, 18, 1.5, "1 EL=10", "X", "kerne samen"],
  ["Pinienkerne", "nuesse", 680, 14, 1.5, "1 EL=10", "", "kerne samen"],
  ["Mandelmus", "nuesse", 640, 22, 1, "1 EL=15", "N", "nussmus"],
  ["Tahin (Sesammus)", "nuesse", 600, 18, 1.5, "1 EL=15", "X", "tahini sesampaste"],
  ["Rapsöl", "nuesse", 900, 0, 3.77, "1 EL=10;1 TL=4", "l", "oel pflanzenoel"],
  ["Sonnenblumenöl", "nuesse", 900, 0, 3.6, "1 EL=10;1 TL=4", "l", "oel pflanzenoel"],
  ["Margarine", "nuesse", 720, 0.2, 2.5, "10", "", "pflanzliche butter streichfett"],
  ["Mayonnaise", "nuesse", 700, 1, 3.5, "1 EL=15", "E", "mayo remoulade"],
  // Hellmann's Light: Packungswerte je 100 g (264 kcal, unter 0,5 g Eiweiß); CO₂ geschätzt (etwa halb so viel Öl wie normale Mayo).
  ["Mayonnaise light (Hellmann's Light)", "nuesse", 264, 0.5, 2, "1 EL=15;100", "E", "mayo light leicht hellmanns hellmann salatmayonnaise remoulade"],
  ["Kokosmilch (Dose)", "nuesse", 190, 1.8, 2.5, "100;1 Dose=400", "l", "kokos kokosmilch dose cremig vollfett kochen"],
  ["Kokosmilch light (Dose)", "nuesse", 75, 0.7, 1.5, "100;1 Dose=400", "l", "kokos kokosmilch leicht fettreduziert dose kochen"],
  ["Oliven", "nuesse", 145, 1, 1.5, "30", "", ""],

  // ---------------- Süßes & Snacks ----------------
  // Schokolade (22.12.2026): normale Ware (Supermarkt, Massenware) und „handgemacht“ (Manufaktur, Chocolatier, Confiserie) getrennt.
  // Normal: Durchschnitt nach Poore & Nemecek / Our World in Data, dunkle Schokolade 46,65 kg CO₂ je kg (mit Regenwald-Rodung).
  // Handgemacht: gute dunkle Schokolade 20 kg je kg. Der Durchschnitt wird von den schlimmsten 10 % der Plantagen (≈ 258 kg)
  // hochgezogen; Rodung zählt mit 20 kg weiter mit. Bei Sorten mit Milch, Nüssen oder Marzipan zählt nur der Kakao-Anteil weniger.
  ["Dunkle Schokolade (Zartbitter)", "suess", 550, 10, 46.65, "20;1 Riegel=40;1 Tafel=100", "", "zartbitter zartbitterschokolade bitterschokolade dunkel kuvertuere tafel meersalz chili orange minze", "schoko"],
  ["Dunkle Schokolade (Zartbitter, handgemacht)", "suess", 550, 10, 20, "20;1 Riegel=40;1 Tafel=100", "", "zartbitter zartbitterschokolade bitterschokolade dunkel tafel meersalz chili orange minze schokolade handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  // Edelbitter 85 %: Lindt Excellence 85 % ≈ 584 kcal, 12 g Eiweiß. Mehr Kakao → 85/70 × 46,65 ≈ 56 bzw. 85/70 × 20 ≈ 24 kg je kg.
  ["Edelbitterschokolade (85%)", "suess", 584, 12, 56, "20;1 Riegel=40;1 Tafel=100", "", "edelbitter 85 prozent 90 prozent 99 prozent extra dunkel zartbitter bitterschokolade tafel", "schoko"],
  ["Edelbitterschokolade (85%, handgemacht)", "suess", 584, 12, 24, "20;1 Riegel=40;1 Tafel=100", "", "edelbitter 85 prozent 90 prozent extra dunkel zartbitter bitterschokolade schokolade tafel handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  // Zartbitter mit Nüssen/Mandeln: ≈ 80 % Schokolade + 20 % Nüsse (≈ 1 kg) → ≈ 37,5 bzw. 16 kg je kg.
  ["Dunkle Schokolade mit Nüssen (Zartbitter)", "suess", 570, 10, 37.5, "20;1 Riegel=40;1 Tafel=100", "N", "zartbitter nuss nuesse mandel mandeln haselnuss haselnuesse dunkle schokolade tafel", "schoko"],
  ["Dunkle Schokolade mit Nüssen (Zartbitter, handgemacht)", "suess", 570, 10, 16, "20;1 Riegel=40;1 Tafel=100", "N", "zartbitter nuss nuesse mandel mandeln haselnuss haselnuesse dunkle schokolade tafel handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  ["Honig", "suess", 300, 0, 2.5, "1 TL=10", "H", ""],
  // Pralinen: ≈ 70 % Schokolade (halb Milch, halb Zartbitter), Rest Sahne, Butter, Nüsse, Zucker.
  // Normal: 0,7 × ≈ 33 + ≈ 1 → ≈ 24 kg je kg. Handgemacht (Confiserie): 15 kg je kg, also ≈ 180 g CO₂ je Praline.
  ["Pralinen (gemischt)", "suess", 520, 6, 24, "1 Stück=12;3 Stück=36", "MN", "praline pralinen konfekt schokopraline schokopralinen trueffel schokotrueffel schokolade", "schoko"],
  ["Pralinen (gemischt, handgemacht)", "suess", 520, 6, 15, "1 Stück=12;3 Stück=36", "MN", "praline pralinen konfekt schokopraline schokopralinen trueffel trueffelpraline schokotrueffel schokolade handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  // Restaurant-Dessert (20.12.2026): Goldbarren aus belgischer Schokolade mit Ganache, Keks und Haselnuss-Praliné, vegan und glutenfrei.
  // Nach Einschätzung der Nutzerin: ein Barren ≈ 150 g mit höchstens 30 g Schokolade (20 %), Rest vor allem Pflanzensahne,
  // glutenfreier Keks und Haselnuss-Praliné → ~420 kcal, 4,3 g Protein je 100 g.
  // CO₂: 20 % gute dunkle Schokolade (20 kg je kg) ≈ 4,0 kg + Rest ≈ 0,9 kg → ≈ 4,9 kg je kg.
  ["Schoko-Dessert Goldbarren (vegan, glutenfrei)", "suess", 420, 4.3, 4.9, "1 Stück=150;1 kleines Stück=100;1 großes Stück=200", "N", "fine gold chocolate goldbarren gold barren schokolade schokodessert dessert belgische schokolade ganache praline haselnuss vegan glutenfrei", "schoko"],
  // Haselnuss-Waffel-Kugel (wie Ferrero Rocher): Packungswerte ca. 12,5 g / 73 kcal je Stück, CO₂ geschätzt.
  ["Haselnuss-Schokokugel (Rocher)", "suess", 585, 8, 10, "1 Stück=12.5;2 Stück=25;3 Stück=37.5", "GMN", "rocher ferrero praline pralinen haselnuss nuss waffel kugel schokopraline schokolade", "schoko"],
  ["Marzipan", "suess", 450, 8, 2.5, "20", "N", "marzipankartoffel marzipanbrot mandel"],
  // Marzipan mit Zartbitter (Niederegger: 518 kcal, 11,8 g Eiweiß). ≈ 25 % Schokolade: 0,25 × 46,65 + 0,75 × 2,5 ≈ 13,5 bzw. ≈ 7 kg je kg.
  ["Marzipan mit Zartbitter", "suess", 518, 11.8, 13.5, "1 Stück=20;1 Brot=40;1 Riegel=40", "N", "marzipanbrot marzipan schokolade zartbitter schwarzbrot mandel", "schoko"],
  // hu·care Dattelriegel (St. Hippolyt, bio, vegan), Werte von der Packung (Foto der Nutzerin, 30.12.2026):
  // je 100 g 374 kcal, 12,4 g Fett, 54,2 g KH (37,6 g Zucker), 5,5 g Ballaststoffe, 9,0 g Eiweiß; 1 Riegel = 50 g.
  // CO₂ aus den Zutaten geschätzt: ~45 % Datteln (1,5), ~25 % Mandeln/Mandelmus/-protein (1), ~10 % Glycerin (2,5),
  // ~10 % dunkle Bio-Rohkostschokolade (20), Rest Kokosmehl, Rote Bete, Gewürze → ≈ 3,3 kg je kg.
  ["hu·care Dattelriegel Mandel-Schoko", "suess", 374, 9, 3.3, "1 Riegel=50", "N", "hucare hu care huecare service servis cervis cerves powerriegel power riegel proteinriegel energieriegel dattelriegel datteln mandel schoko schokolade riegel snack vegan bio st hippolyt"],
  ["Marzipan mit Zartbitter (handgemacht)", "suess", 518, 11.8, 7, "1 Stück=20;1 Brot=40;1 Riegel=40", "N", "marzipanbrot marzipan schokolade zartbitter schwarzbrot mandel handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  // Weihnachtsgebäck (Werte geschätzt)
  ["Lebkuchen (Elisen)", "suess", 400, 6, 3, "1 Stück=40", "GEN", "lebkuchen elisenlebkuchen pfefferkuchen weihnachten gebaeck"],
  ["Spekulatius", "suess", 480, 6, 2.5, "1 Stück=10;5 Stück=50", "GM", "spekulatius kekse weihnachten gebaeck"],
  ["Christstollen", "suess", 400, 6, 3, "1 Scheibe=50", "GMEN", "stollen christstollen dresdner weihnachten kuchen"],
  ["Mohnstollen", "suess", 400, 7, 3, "1 Scheibe=50;1 dünne Scheibe=30", "GME", "mohn stollen mohnstollen weihnachten kuchen hefeteig"],
  ["Dominostein", "suess", 400, 5, 8, "1 Stück=10", "GN", "dominosteine weihnachten schokolade lebkuchen marzipan"],
  ["Zimtstern", "suess", 450, 8, 2.5, "1 Stück=10", "EN", "zimtsterne weihnachten plaetzchen kekse"],
  ["Vanillekipferl", "suess", 520, 6, 4, "1 Stück=8", "GMN", "vanillekipferl weihnachten plaetzchen kekse"],
  // Milchschokolade ≈ 30–35 % Kakao + Milchpulver + Zucker. Handgemacht: Kakao-Anteil mit 20 statt 46,65 → ≈ 11 kg je kg.
  ["Milchschokolade", "suess", 535, 7, 20, "20;1 Riegel=40;1 Tafel=100", "M", "schokolade vollmilch vollmilchschokolade milch tafel karamell", "schoko"],
  ["Milchschokolade (handgemacht)", "suess", 535, 7, 11, "20;1 Riegel=40;1 Tafel=100", "M", "schokolade vollmilch vollmilchschokolade milch tafel karamell handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  // Vollmilch-Nuss (ganze Haselnüsse ≈ 20–25 %): Ritter Sport 566 kcal / 9 g, dm Bio 594 / 9,5, Lindt 610 / 9,6 → 580 kcal, 9 g.
  // CO₂: 0,8 × 20 + 0,2 × 1 ≈ 16 bzw. 0,8 × 11 + 0,2 ≈ 9 kg je kg.
  ["Milchschokolade mit Nüssen", "suess", 580, 9, 16, "20;1 Riegel=40;1 Tafel=100", "MN", "vollmilchnuss nuss ganze haselnuss haselnuesse ganznuss milchschokolade schokolade tafel", "schoko"],
  ["Milchschokolade mit Nüssen (handgemacht)", "suess", 580, 9, 9, "20;1 Riegel=40;1 Tafel=100", "MN", "vollmilchnuss nuss ganze haselnuss haselnuesse ganznuss milchschokolade schokolade tafel handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  // Weiße Schokolade: Schogetten 551 kcal / 5,4 g, Netto 567 / 6,6, Milka 540 / 4,7 → 555 kcal, 6 g.
  // CO₂ geschätzt: ≈ 30 % Kakaobutter, ≈ 25 % Milchpulver, Zucker → ≈ 15 bzw. handgemacht ≈ 8 kg je kg.
  ["Weiße Schokolade", "suess", 555, 6, 15, "20;1 Riegel=40;1 Tafel=100", "M", "weisse schokolade white chocolate blond blonde karamell tafel", "schoko"],
  ["Weiße Schokolade (handgemacht)", "suess", 555, 6, 8, "20;1 Riegel=40;1 Tafel=100", "M", "weisse schokolade white chocolate blond blonde karamell tafel handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  // Ruby-Schokolade (rosa, mit Milch): Schogetten Ruby 565 kcal / 6,2 g. CO₂ wie Milchschokolade.
  ["Ruby-Schokolade", "suess", 565, 6.2, 20, "20;1 Riegel=40;1 Tafel=100", "M", "ruby rosa pink schokolade tafel", "schoko"],
  ["Ruby-Schokolade (handgemacht)", "suess", 565, 6.2, 11, "20;1 Riegel=40;1 Tafel=100", "M", "ruby rosa pink schokolade tafel handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  // Kinder Überraschung Maxi (Ferrero): Packungswerte je 100 g: 579 kcal, 8,8 g Eiweiß, 36,2 g Fett, 53,6 g Zucker
  // (REWE-Produktseite, Galaxus). Maxi-Ei meist 100 g, auch 140 g; das kleine Ei wiegt 20 g.
  // CO₂ aus den Zutaten geschätzt (Poore & Nemecek / Our World in Data): nur ~47 % ist Vollmilchschokolade
  // (≈ 14 % Kakao, ≈ 9 kg), dazu ~26 % Milchpulver (≈ 3 kg), ~16 % Palm- und Sheafett (≈ 1 kg), Zucker (≈ 1 kg)
  // → ≈ 14 kg CO₂ je kg statt 20 wie reine Milchschokolade. Der Kakao macht trotzdem den größten Teil aus.
  ["Kinder Überraschung Maxi (Milchschokolade)", "suess", 579, 8.8, 14, "1 Maxi-Ei=100;½ Maxi-Ei=50;¼ Maxi-Ei=25;1 Maxi-Ei 140 g=140;1 kleines Ei=20", "MS", "kinder surprise ueberraschungsei ueberraschungs ei schokoei schokoladenei maxi ferrero playmobil", "schoko"],
  ["Schokoriegel", "suess", 480, 5, 12, "1 Stück=45", "M", "riegel snack", "schoko"],
  // Gefüllter Riegel aus der Manufaktur: ≈ 40 % gute Schokolade + Karamell, Nüsse, Sahne → ≈ 7 kg je kg.
  ["Schokoriegel (handgemacht)", "suess", 480, 6, 7, "1 Stück=45;1 kleines Stück=25", "MN", "riegel schokoriegel gefuellt karamell nuss schokolade handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  ["Kekse", "suess", 440, 7, 3, "30", "GM", "butterkekse plaetzchen gebaeck"],
  ["Rührkuchen", "suess", 380, 5.5, 3, "1 Stück=80", "GME", "kuchen marmorkuchen zitronenkuchen"],
  ["Obstkuchen / Apfelkuchen", "suess", 230, 3, 2, "1 Stück=120", "GME", "kuchen"],
  ["Käsekuchen", "suess", 260, 8, 4, "1 Stück=120", "GME", "kuchen quarkkuchen"],
  ["Brownie / Schokokuchen", "suess", 430, 5.5, 8, "1 Stück=60", "GME", "kuchen"],
  ["Muffin", "suess", 380, 5.5, 3, "1 Stück=80", "GME", "kuchen"],
  ["Zimtschnecke / süßes Teilchen", "suess", 360, 6.5, 3, "1 Stück=100", "GME", "gebaeck plunder"],
  // Bäckerei-Gebäck: Werte je 100 g, Stückgewichte typische Bäckerware (geschätzt)
  ["Nussecke", "suess", 480, 8, 3.5, "1 Stück=100;½ Stück=50", "GMEN", "nussecken haselnuss gebaeck baeckerei schokolade"],
  // Tartelettes aus der Konditorei (z. B. PAUL), je 100 g gerechnet:
  // Mürbeteig (Mehl, 30 % Butter, Zucker, Ei) ≈ 480 kcal, 6 g Eiweiß, 4,4 kg CO₂ je kg.
  // Schoko: 39 % Teig + 30 % dunkle Schokolade + 22 % Sahne (Ganache) + 9 % Krokant → 459 kcal, 6 g Eiweiß;
  //   CO₂ 0,39 × 4,4 + 0,30 × Schokolade + 0,22 × 6 + 0,09 × 2 → normal (46,65) ≈ 17,2, handgemacht (20) ≈ 9,2 kg je kg.
  // Karamell: 45 % Teig + 50 % Karamell (Zucker, Sahne, Butter ≈ 413 kcal, 4,35 kg) + 5 % gute Schokolade → 450 kcal, 3,7 g, ≈ 5,2 kg.
  ["Schokotartelette", "suess", 459, 6, 17.2, "1 kleine=46;1 Stück=80", "GME", "tartelette tarte schokolade schoko ganache tortelett toertchen paul konditorei patisserie baeckerei kuchen", "schoko"],
  ["Schokotartelette (handgemacht)", "suess", 459, 6, 9.2, "1 kleine=46;1 Stück=80", "GME", "tartelette tarte schokolade schoko ganache tortelett toertchen paul konditorei patisserie baeckerei kuchen handgemacht handgemachte handarbeit manufaktur chocolatier confiserie", "schoko"],
  ["Karamelltartelette", "suess", 450, 3.7, 5.2, "1 kleine=46;1 Stück=80", "GME", "tartelette tarte karamell caramel salzkaramell salted caramel tortelett toertchen paul konditorei patisserie baeckerei kuchen", "schoko"],
  // Florentiner (22.12.2026): ≈ 22 % Zartbitter (≈ 4 g von 18 g) + 78 % Mandel-Karamell (Mandeln, Zucker, Sahne, Butter, Honig, ≈ 3,6 kg).
  // Normal: 0,22 × 46,65 + 0,78 × 3,6 ≈ 13 kg je kg (≈ 235 g je Stück). Handgemacht: 0,22 × 20 + 2,8 ≈ 7,2 kg je kg (≈ 130 g je Stück).
  ["Florentiner (halb mit Zartbitter)", "suess", 530, 7.5, 13, "1 Stück=18;1 großes Stück=30;3 Stück=54", "MN", "florentiner florentine florentinen keks kekse mandelgebaeck mandel gebaeck plaetzchen zartbitter schokolade", "schoko"],
  ["Florentiner (handgemacht, halb mit Zartbitter)", "suess", 530, 7.5, 7.2, "1 Stück=18;1 großes Stück=30;3 Stück=54", "MN", "florentiner florentine florentinen keks kekse mandelgebaeck mandel gebaeck plaetzchen zartbitter schokolade handgemacht handgemachte handarbeit manufaktur chocolatier confiserie konditorei bean to bar", "schoko"],
  ["Pistaziencroissant", "suess", 450, 8, 3.8, "1 Stück=100;½ Stück=50", "GMEN", "pistazien pistazie croissant pistaziencreme gefuellt gebaeck baeckerei"],
  ["Schokocroissant", "suess", 420, 7.5, 4.5, "1 Stück=70", "GME", "pain au chocolat schokolade croissant gebaeck baeckerei"],
  ["Mandelcroissant", "suess", 450, 9, 3.5, "1 Stück=90", "GMEN", "mandel croissant gebaeck baeckerei"],
  ["Nougatcroissant", "suess", 440, 7, 4.5, "1 Stück=90", "GMEN", "nougat nuss nougat croissant gebaeck baeckerei"],
  ["Nussschnecke", "suess", 400, 7, 3, "1 Stück=110;½ Stück=55", "GMEN", "nussschnecken nusschnecke nusszopf haselnuss plunder hefeteig gebaeck baeckerei"],
  ["Mohnschnecke", "suess", 380, 7, 2.8, "1 Stück=110", "GME", "mohn plunder hefeteig gebaeck baeckerei"],
  ["Puddingschnecke", "suess", 340, 6, 2.8, "1 Stück=120", "GME", "puddingbrezel vanille plunder gebaeck baeckerei"],
  ["Franzbrötchen", "suess", 400, 6.5, 3, "1 Stück=90", "GM", "franzbroetchen zimt hamburg gebaeck baeckerei"],
  ["Berliner / Krapfen", "suess", 350, 6, 2.5, "1 Stück=80", "GME", "pfannkuchen kreppel krapfen marmelade gebaeck baeckerei"],
  ["Apfeltasche", "suess", 300, 3.5, 2.2, "1 Stück=120", "GM", "apfel blaetterteig gebaeck baeckerei"],
  ["Bienenstich", "suess", 330, 5.5, 3.5, "1 Stück=120", "GMEN", "kuchen mandeln pudding baeckerei"],
  ["Streuselkuchen", "suess", 380, 6, 3, "1 Stück=100", "GME", "kuchen streusel blechkuchen baeckerei"],
  ["Donut", "suess", 400, 5, 2.5, "1 Stück=70", "GME", "doughnut krapfen glasur gebaeck"],
  ["Butterbrezel", "getreide", 330, 8, 3, "1 Stück=100", "GM", "brezel breze butter laugengebaeck baeckerei"],
  ["Pfannkuchen", "suess", 200, 6.5, 2.2, "1 Stück=80", "GME", "pancakes crepe eierkuchen"],
  ["Pudding", "suess", 105, 3, 2.8, "150", "M", "vanillepudding schokopudding dessert"],
  ["Milcheis", "suess", 200, 3.5, 3.5, "1 Kugel=50", "M", "eis eiscreme"],
  ["Fruchtsorbet", "suess", 130, 0.3, 1, "1 Kugel=50", "", "eis sorbet wassereis"],
  ["Gummibärchen", "suess", 340, 6.5, 2, "25", "T", "fruchtgummi weingummi"],
  ["Kartoffelchips", "suess", 535, 6, 2.5, "30", "", "chips snack"],
  ["Salzstangen / Salzbrezeln", "suess", 380, 10, 1.6, "30", "G", "snack"],
  ["Marmelade", "suess", 250, 0.3, 1.5, "20;1 TL=10", "", "konfituere fruchtaufstrich"],
  ["Nuss-Nougat-Creme", "suess", 540, 6, 5, "20", "MN", "schokocreme aufstrich"],
  ["Zucker", "suess", 400, 0, 1.81, "1 TL=5", "", ""],
  ["Müsliriegel", "suess", 420, 7, 2.5, "1 Stück=25", "GN", "riegel snack"],
  ["Proteinriegel", "suess", 370, 30, 5, "1 Stück=45", "MS", "riegel eiweissriegel"],

  // ---------------- Getränke ----------------
  ["Espresso", "getraenk", 6.7, 0.33, 1.33, "1 Tasse=30", "", "kaffee"],
  ["Kaffee schwarz", "getraenk", 2, 0.15, 0.4, "1 Tasse=200", "", "filterkaffee americano"],
  ["Kaffee mit Milch", "getraenk", 12.5, 0.5, 0.65, "1 Tasse=200", "M", "kaffee schuss milch", "kaffeemilch"],
  ["Cappuccino mit Kuhmilch", "getraenk", 47.5, 2.5, 2.1, "1 Tasse=200", "M", "kaffee", "kaffeemilch"],
  ["Cappuccino mit Hafermilch", "getraenk", 35, 1, 0.8, "1 Tasse=200", "G", "kaffee haferdrink vegan"],
  ["Latte Macchiato mit Hafermilch", "getraenk", 38, 1.2, 0.8, "1 Glas=250", "G", "kaffee haferdrink milchkaffee vegan"],
  ["Hafermilch", "getraenk", 45, 1, 0.8, "1 Glas=200", "G", "haferdrink pflanzendrink pflanzenmilch vegan"],
  // Glühwein (23.12.2026): Bei Wein macht die Glasflasche ein Drittel bis die Hälfte des CO₂ aus.
  // Auf dem Weihnachtsmarkt kommt Glühwein meist aus Kanistern oder Tetrapaks → ≈ 1,1 kg je Liter statt 1,6 aus der Flasche.
  ["Glühwein (Weihnachtsmarkt)", "getraenk", 100, 0, 1.1, "1 Becher=200", "", "gluehwein weihnachtsmarkt markt kanister tetrapak wein punsch becher tasse"],
  ["Glühwein (aus der Flasche)", "getraenk", 100, 0, 1.6, "1 Becher=200;1 Flasche=750", "", "gluehwein flasche glasflasche zuhause wein punsch"],
  ["Rotwein", "getraenk", 83.3, 0, 1.5, "1 Glas=150", "", "wein"],
  ["Bier", "getraenk", 43.3, 0.33, 1.5, "1 Glas=300;1 Flasche=500", "G", "pils helles weizen"],
  ["Latte Macchiato mit Kuhmilch", "getraenk", 50, 2.9, 2.55, "1 Glas=250", "M", "kaffee milchkaffee flat white", "kaffeemilch"],
  ["Cappuccino mit Sojadrink", "getraenk", 33, 2, 0.8, "1 Tasse=200", "S", "kaffee sojamilch vegan"],
  ["Kokosdrink", "getraenk", 20, 0.2, 0.7, "1 Glas=200", "", "kokosmilch zum trinken kokos pflanzendrink pflanzenmilch vegan"],
  ["Sojadrink", "getraenk", 40, 3.3, 0.98, "1 Glas=200", "S", "sojamilch pflanzendrink pflanzenmilch vegan"],
  ["Mandeldrink", "getraenk", 25, 0.5, 0.7, "1 Glas=200", "N", "mandelmilch pflanzendrink pflanzenmilch vegan"],
  // Packung der Nutzerin (griechischer Mandeldrink ohne Zucker, mit Calcium, B2, B12, D2, E): 24 kcal, 0,7 g Eiweiß je 100 ml.
  ["Mandeldrink ohne Zucker, mit Calcium", "getraenk", 24, 0.7, 0.7, "1 Glas=250", "N", "mandelmilch mandeldrink ungesuesst zuckerfrei calcium kalzium vitamine vegan sugar free almond drink"],
  // Barista-Drinks: Herstellerangaben je 100 ml (Alpro-/Oatly-Seiten, REWE, Stand 12/2026), CO₂ wie der jeweilige Pflanzendrink.
  ["Alpro Barista Soja", "getraenk", 42, 3.3, 0.98, "1 Schuss=30;1 Tasse=150;1 Glas=200", "S", "alpro barista soja soya sojadrink sojamilch kaffee cappuccino pflanzendrink pflanzenmilch vegan", "milchdrink"],
  ["Alpro Barista Kokos", "getraenk", 33, 1.5, 0.8, "1 Schuss=30;1 Tasse=150;1 Glas=200", "S", "alpro barista coconut kokos kokosdrink soja kaffee cappuccino pflanzendrink pflanzenmilch vegan", "milchdrink"],
  ["Oatly Barista (Haferdrink)", "getraenk", 61, 1.1, 0.8, "1 Schuss=30;1 Tasse=150;1 Glas=200", "G", "oatly barista edition hafer haferdrink hafermilch kaffee cappuccino pflanzendrink pflanzenmilch vegan", "milchdrink"],
  ["Reisdrink", "getraenk", 50, 0.1, 1.2, "1 Glas=200", "", "reismilch pflanzendrink pflanzenmilch vegan"],
  ["Kakao / Trinkschokolade", "getraenk", 80, 3.5, 3.4, "1 Tasse=200", "M", "heisse schokolade"],
  ["Wasser (Leitung)", "getraenk", 0, 0, 0, "1 Glas=250", "", "leitungswasser"],
  ["Mineralwasser (Flasche)", "getraenk", 0, 0, 0.2, "1 Glas=250;1 Flasche=500", "", "sprudel wasser"],
  ["Tee (ungesüßt)", "getraenk", 1, 0, 0.1, "1 Tasse=250", "", "kraeutertee gruener tee schwarzer tee"],
  ["Orangensaft", "getraenk", 45, 0.7, 0.9, "1 Glas=200", "", "saft o-saft orange frisch gepresst blutorange"],
  ["Apfelsaft", "getraenk", 46, 0.1, 0.6, "1 Glas=200", "", "saft"],
  ["Apfelschorle", "getraenk", 24, 0.1, 0.35, "1 Glas=250;1 Flasche=500", "", "saftschorle"],
  ["Smoothie (Obst)", "getraenk", 55, 0.6, 1, "1 Glas=250", "", "fruchtsmoothie"],
  // Säfte, Nektare, Schorlen (je 100 ml; Werte aus Hersteller-/Händlerangaben und fddb gemittelt)
  ["Karottensaft", "getraenk", 28, 0.8, 0.5, "1 Glas=200", "", "moehrensaft karotte moehre gemuesesaft"],
  ["Karotten-Orangen-Apfel-Saft", "getraenk", 40, 0.5, 0.7, "1 Glas=200", "", "karotte orange apfel moehre mehrfruchtsaft alambra karoto acs"],
  ["Apfel-Karotten-Saft", "getraenk", 40, 0.3, 0.6, "1 Glas=200", "", "apfel moehre karotte moehrensaft"],
  ["ACE-Saft", "getraenk", 45, 0.3, 0.9, "1 Glas=200", "", "ace drink karotte orange zitrone mehrfruchtsaft"],
  ["Multivitaminsaft", "getraenk", 50, 0.4, 1.1, "1 Glas=200", "", "multivitamin mehrfruchtsaft multifruchtsaft multi saft nektar"],
  ["Traubensaft", "getraenk", 68, 0.2, 0.9, "1 Glas=200", "", "traube trauben saft rot weiss"],
  ["Ananassaft", "getraenk", 50, 0.4, 1.2, "1 Glas=200", "", "ananas saft"],
  ["Grapefruitsaft", "getraenk", 40, 0.5, 0.9, "1 Glas=200", "", "grapefruit pampelmuse saft"],
  ["Tomatensaft", "getraenk", 17, 0.8, 0.9, "1 Glas=200", "", "tomate saft gemuesesaft"],
  ["Rote-Bete-Saft", "getraenk", 38, 0.8, 0.5, "1 Glas=200;1 Shot=60", "", "rote bete beete randen saft gemuesesaft"],
  ["Gemüsesaft", "getraenk", 22, 0.8, 0.6, "1 Glas=200", "", "gemuese saft gemuesecocktail"],
  ["Selleriesaft", "getraenk", 15, 0.7, 0.5, "1 Glas=200", "", "sellerie staudensellerie saft"],
  ["Birnensaft", "getraenk", 50, 0.2, 0.6, "1 Glas=200", "", "birne birnen saft nektar"],
  ["Kirschsaft / Kirschnektar", "getraenk", 56, 0.3, 0.9, "1 Glas=200", "", "kirsche sauerkirsch sauerkirsche saft nektar"],
  ["Johannisbeersaft / -nektar", "getraenk", 55, 0.3, 0.8, "1 Glas=200", "", "johannisbeere schwarze johannisbeere cassis saft nektar"],
  ["Maracujanektar", "getraenk", 55, 0.3, 1.2, "1 Glas=200", "", "maracuja passionsfrucht saft nektar"],
  ["Mangonektar", "getraenk", 55, 0.2, 1.3, "1 Glas=200", "", "mango saft nektar"],
  ["Pfirsichnektar / Aprikosennektar", "getraenk", 52, 0.3, 0.9, "1 Glas=200", "", "pfirsichnektar aprikosennektar pfirsichsaft aprikosensaft marillennektar pfirsich aprikose marille saft nektar"],
  ["Granatapfelsaft", "getraenk", 55, 0.2, 1.3, "1 Glas=200", "", "granatapfel saft"],
  ["Cranberrysaft / -nektar", "getraenk", 50, 0.1, 1, "1 Glas=200", "", "cranberry preiselbeere saft nektar"],
  ["Holundersaft", "getraenk", 40, 0.5, 0.6, "1 Glas=200", "", "holunder holunderbeere saft muttersaft"],
  ["Aroniasaft", "getraenk", 45, 0.4, 0.6, "1 Glas=200;1 Shot=50", "", "aronia apfelbeere saft muttersaft"],
  ["Sanddornnektar", "getraenk", 60, 0.3, 0.8, "1 Glas=200", "", "sanddorn saft nektar"],
  ["Heidelbeersaft", "getraenk", 48, 0.4, 0.9, "1 Glas=200", "", "heidelbeere blaubeere saft muttersaft"],
  ["Ingwer-Shot", "getraenk", 45, 0.3, 1, "1 Shot=60", "", "ingwer shot ginger zitrone kurkuma"],
  ["Grüner Smoothie", "getraenk", 45, 0.8, 0.8, "1 Glas=250", "", "smoothie gruen spinat gruenkohl apfel"],
  ["Kokoswasser", "getraenk", 19, 0.3, 0.8, "1 Glas=250;1 Packung=330", "", "kokos wasser coconut water"],
  ["Johannisbeerschorle", "getraenk", 25, 0.1, 0.4, "1 Glas=250;1 Flasche=500", "", "saftschorle johannisbeere"],
  ["Rhabarberschorle", "getraenk", 25, 0.1, 0.4, "1 Glas=250;1 Flasche=500", "", "saftschorle rhabarber"],
  ["Orangenschorle", "getraenk", 22, 0.3, 0.45, "1 Glas=250;1 Flasche=500", "", "saftschorle orange"],
  ["Multivitamin-Schorle", "getraenk", 25, 0.2, 0.5, "1 Glas=250;1 Flasche=500", "", "saftschorle multivitamin"],
  ["Cola / Limonade", "getraenk", 42, 0, 0.4, "1 Glas=250;1 Dose=330", "", "limo softdrink fanta sprite"],
  ["Limonade zuckerfrei", "getraenk", 1, 0, 0.3, "1 Glas=250;1 Dose=330", "", "cola zero light softdrink"],
  ["Weißwein", "getraenk", 82, 0.1, 1.5, "1 Glas=150", "", "wein"],
  ["Sekt / Prosecco", "getraenk", 80, 0.2, 1.6, "1 Glas=100", "", "schaumwein champagner"],
  ["Bier alkoholfrei", "getraenk", 25, 0.3, 1.2, "1 Glas=300;1 Flasche=500", "G", ""],

  // ---------------- Gerichte (typisches Rezept, geschätzt) ----------------
  ["Spaghetti Bolognese (Rind)", "gericht", 150, 7.5, 12.7, "1 Teller=400", "GT", "nudeln pasta hackfleischsauce", "Spaghetti mit Linsen-Bolognese|Spaghetti mit Tomatensauce"],
  ["Spaghetti mit Linsen-Bolognese", "gericht", 95, 4, 0.91, "1 Portion=580;1 Teller=400", "G", "nudeln pasta vegan linsenbolognese"],
  ["Spaghetti mit Tomatensauce", "gericht", 103, 3.3, 1.11, "1 Portion=410;1 Teller=400", "G", "nudeln pasta napoli arrabbiata vegan"],
  ["Pasta mit Pesto", "gericht", 134, 4.2, 1.38, "1 Portion=340", "GMN", "nudeln spaghetti"],
  ["Pasta mit Cherrytomaten und Knoblauchöl", "gericht", 166.8, 3.4, 1.54, "1 Teller=350;1 Portion=390", "G", "nudeln spaghetti pasta mit tomaten kirschtomaten cherrytomaten knoblauch olivenoel aglio olio pomodorini vegan"],
  ["Spaghetti Carbonara", "gericht", 226.8, 8.5, 3.43, "1 Teller=360", "GMET", "nudeln pasta speck carbonara pasta carbonara guanciale", "Spaghetti mit Tomatensauce|Pasta mit Pesto"],
  ["Thunfisch-Tatar", "gericht", 142, 12.7, 2.03, "1 Portion=280", "FGSX", "fischtatar fisch tatar tartar tartare tuna thunfischtatar roh", ""],
  // Thunfisch-Ceviche: aus dem Rezept (2 Portionen, 621 g): 300 g Thunfisch roh, 60 g Limettensaft, 50 g rote Zwiebel,
  // 10 g Chili, 10 g Koriander, 100 g Avocado, 80 g Gurke, 10 g Olivenöl → je 100 g 102 kcal, 12,2 g Eiweiß, 1,89 kg CO₂.
  ["Thunfisch-Ceviche", "gericht", 102.4, 12.2, 1.89, "1 Portion=310", "F", "ceviche cebiche seviche sebiche tuna tunfisch tunefish tunafish thunfischceviche peru peruanisch roh limette koriander", ""],
  ["Rinder-Tatar", "gericht", 148.3, 12.5, 28.87, "1 Portion=270", "GET", "rindertatar rinder tartar tartare beef tartare steak tartar tatar roh", "Thunfisch-Tatar"],
  ["Lasagne (Rind)", "gericht", 160, 8.5, 11, "1 Portion=400", "GMET", "nudelauflauf hackfleisch", "Gemüselasagne"],
  ["Gemüselasagne", "gericht", 130, 5.5, 2.2, "1 Portion=400", "GM", "vegetarisch nudelauflauf"],
  ["Tortellini mit Käsefüllung", "gericht", 170, 7, 2, "1 Portion=250", "GME", "nudeln pasta ravioli"],
  ["Maultaschen", "gericht", 190, 8, 4, "1 Portion=250", "GET", "nudeln schwaebisch"],
  // Pelmeni/Wareniki gekocht: Packungswerte (Dovgan, Germes, Kuljanka u. a.), wie gegessen; CO₂ aus Füllung (~35 %) und Teig geschätzt.
  ["Pelmeni mit Rinderhackfleisch", "gericht", 200, 9, 22, "1 Portion=250;10 Stück=120", "GET", "pelmeni pelmini pelmenis teigtaschen russisch rind rinderhack hackfleisch", "Pelmeni mit Hähnchen"],
  ["Pelmeni mit Hähnchen", "gericht", 190, 11, 4.5, "1 Portion=250;10 Stück=120", "GET", "pelmeni pelmini pelmenis teigtaschen russisch haehnchen huhn chicken"],
  ["Pelmeni / Wareniki mit Käse (Quark)", "gericht", 197, 10, 2.2, "1 Portion=250;10 Stück=120", "GME", "pelmeni pelmini wareniki vareniki varenyky teigtaschen russisch kaese quark tworog vegetarisch"],
  ["Wareniki mit Kartoffeln", "gericht", 180, 5, 1, "1 Portion=250;10 Stück=200", "GE", "wareniki vareniki varenyky teigtaschen kartoffel kartoffeln kartoffelfuellung pirogi piroggen russisch ukrainisch vegetarisch"],
  ["Wareniki mit Kirschen", "gericht", 175, 4, 1.3, "1 Portion=250;10 Stück=200", "GE", "wareniki vareniki varenyky teigtaschen suess kirsche kirschen sauerkirschen russisch ukrainisch vegetarisch"],
  ["Wareniki mit Beeren (Heidelbeeren, Erdbeeren)", "gericht", 180, 4.2, 1.4, "1 Portion=250;10 Stück=200", "GE", "wareniki vareniki varenyky teigtaschen suess beeren heidelbeeren blaubeeren erdbeeren himbeeren johannisbeeren russisch ukrainisch vegetarisch"],
  ["Käsespätzle", "gericht", 230, 10, 3.8, "1 Portion=330", "GME", "kaese spaetzle"],
  ["Pizza Margherita", "gericht", 240, 10, 2.8, "1 Pizza=330;1 Stück=110", "GM", "vegetarisch"],
  ["Pizza Salami", "gericht", 260, 11, 4.4, "1 Pizza=350;1 Stück=115", "GMT", "wurst", "Pizza Gemüse|Pizza Margherita"],
  ["Pizza Gemüse", "gericht", 220, 9, 2.6, "1 Pizza=380;1 Stück=125", "GM", "vegetarisch verdura"],
  // Meze mit Fleisch: 60 % Grillfleisch (Schwein/Hähnchen), 20 % Gemüse/Salat, 20 % Pita.
  // Werte je 100 g aus diesen Anteilen: 0,6 × (220 kcal, 25 g P, 11 kg CO₂) + 0,2 × Gemüse (60 kcal, 1,5 g P, 0,6)
  // + 0,2 × Pita (275 kcal, 9 g P, 1,3) ≈ 200 kcal, 17 g Protein, 7 kg CO₂ je kg.
  ["Meze mit Fleisch", "gericht", 200, 17, 7, "1 Portion=400;200", "GMT", "meze mezze mese metze mezedes zypern griechisch souvlaki sheftalia loukaniko grillfleisch tzatziki pita fleischmeze", "Meze vegetarisch"],
  // Meze vegetarisch nach der Speisekarte einer Taverne (Probierportion von allem, ~400 g je Person):
  // kalt: Agora-Salat, Kichererbsensalat mit Tahin, Tzatziki, Bulgur mit Roter Bete und Apfel, Tirokafteri mit Pastelaki;
  // warm: vegetarische Moussaka, Ofenkartoffeln, gefüllte Paprika, Pilze mit Kräutern, Spinat-Cannelloni; dazu etwas Halloumi.
  // Werte aus diesen Zutaten der Liste. Merkmale laut Speisekarte: Weizen, Sesam, Sellerie, Erdnuss, Walnuss, Milch; Ei wahrscheinlich (Béchamel, Nudeln).
  ["Meze vegetarisch", "gericht", 135, 4.7, 2.1, "1 Portion=400;200", "GMENPX", "meze mezze mese metze mezedes vegetarisch veggie zypern griechisch halloumi tzatziki kichererbsen tahini bulgur rote bete gefuellte paprika pilze tirokafteri ofenkartoffeln moussaka cannelloni spinat"],
  ["Döner Kebab", "gericht", 215, 12, 7, "1 Stück=350", "GMT", "kebap doener fleisch", "Falafel im Brot"],
  ["Falafel im Brot", "gericht", 172, 6.1, 1.26, "1 Stück=320", "GX", "falafel wrap duerum vegan"],
  // Gyros-Pita mit Hähnchen ≈ 100 g Pita, 100 g Hähnchengyros gebraten, 50 g Tzatziki, 50 g Salat/Tomate/Zwiebel = 300 g
  // → 527 kcal, 33 g Eiweiß, 1.317 g CO₂ (REWE-Rezept: 616 kcal, 27 g Eiweiß).
  ["Gyros-Pita mit Hähnchen", "gericht", 176, 11, 4.4, "1 Stück=300", "GMT", "gyros pita pitta haehnchengyros haehnchen huhn chicken griechisch imbiss tzatziki zaziki gyrospita", "Falafel im Brot"],
  // Gyros-Teller mit Hähnchen ≈ 200 g Hähnchengyros, 150 g Pommes, 80 g Tzatziki, 100 g Krautsalat = 530 g
  // → 971 kcal, 53,5 g Eiweiß, 2.434 g CO₂.
  ["Gyros-Teller mit Hähnchen", "gericht", 183, 10.1, 4.6, "1 Teller=530;½ Teller=265", "MT", "gyros teller gyrosteller haehnchengyros haehnchen huhn chicken griechisch pommes tzatziki zaziki krautsalat restaurant", "Meze vegetarisch|Falafel im Brot"],
  ["Burger (Rind)", "gericht", 250, 13, 30, "1 Stück=220", "GMXT", "hamburger cheeseburger", "Veggie-Burger"],
  ["Veggie-Burger", "gericht", 220, 10, 2.3, "1 Stück=220", "GSX", "vegetarisch vegan burger"],
  // Imbiss vom Weihnachtsmarkt (23.12.2026), aus den Zutaten der Liste geschätzt:
  // Pommes rot-weiß ≈ 200 g Pommes, 20 g Ketchup, 20 g Mayonnaise = 240 g → 740 kcal, 7,4 g Eiweiß, 340 g CO₂.
  ["Pommes rot-weiß (mit Ketchup und Mayo)", "gericht", 308, 3.1, 1.42, "1 Schale=240;⅔ Schale=160;½ Schale=120;1 große Schale=320", "E", "pommes rot weiss rotweiss fritten frites ketchup mayo mayonnaise imbiss weihnachtsmarkt schale", "Ofenkartoffeln & Süßkartoffeln"],
  // Baguette mit Fleisch (Imbiss): ≈ 120 g Baguette, Fleisch, ein paar Gewürzgurken, 1 Scheibe Tomate, etwas BBQ-Sauce und Mayo.
  // Lamm (Angabe der Nutzerin, 23.12.2026): 70 g Lammfleisch, 25 g Gurken, 15 g Tomate, 10 g Mayo, 10 g BBQ = 250 g
  //   → 582 kcal, 27,6 g Eiweiß, ≈ 3.070 g CO₂ (Lamm 39,7 kg je kg).
  // Pulled Beef / Pulled Pork: 100 g Fleisch, 30 g Gurken, 15 g Mayo, 10 g BBQ = 275 g. Rind wie Rinderbraten (60 kg je kg):
  //   630 kcal, 38 g, ≈ 6.280 g CO₂. Schwein wie Schweinebraten (12,3): 655 kcal, 36 g, ≈ 1.510 g CO₂.
  ["Baguette mit Lammfleisch", "gericht", 233, 11, 12.3, "1 Stück=250;½ Stück=125", "GET", "lamm lammfleisch baguette brot belegt gurken tomate bbq barbecue mayo imbiss weihnachtsmarkt", "Falafel im Brot"],
  ["Baguette mit Pulled Beef", "gericht", 229, 13.8, 22.8, "1 Stück=275;½ Stück=140", "GET", "pulled beef baguette rind rindfleisch brisket gezupft gurken bbq imbiss weihnachtsmarkt", "Falafel im Brot"],
  ["Baguette mit Pulled Pork", "gericht", 238, 13.1, 5.5, "1 Stück=275;½ Stück=140", "GET", "pulled pork baguette schwein schweinefleisch gezupft gurken bbq imbiss weihnachtsmarkt", "Falafel im Brot"],
  ["Currywurst mit Pommes", "gericht", 240, 8, 5.8, "1 Portion=350", "T", "wurst imbiss"],
  ["Schnitzel mit Pommes", "gericht", 230, 12, 6, "1 Portion=350", "GET", "schwein imbiss"],
  ["Hähnchen mit Reis und Gemüse", "gericht", 130, 11, 3.7, "1 Teller=400", "T", "huhn chicken"],
  ["Hähnchen-Curry mit Reis", "gericht", 140, 9, 3.6, "1 Teller=400", "T", "huhn chicken curry", "Kichererbsen-Curry mit Reis|Gemüsecurry mit Reis"],
  ["Rindergulasch mit Nudeln", "gericht", 150, 10, 18.5, "1 Teller=400", "GT", "rind gulasch", "Linsensuppe|Gemüsecurry mit Reis"],
  ["Chili con Carne", "gericht", 110, 8, 12.6, "1 Teller=400", "T", "hackfleisch bohnen", "Chili sin Carne|Chili sin Carne mit Tofu"],
  ["Chili sin Carne", "gericht", 74, 4, 1.1, "1 Portion=480;1 Teller=400", "", "bohnen rote linsen vegan chili sin carne mit linsen"],
  ["Chili sin Carne mit Tofu", "gericht", 82, 5.4, 1.68, "1 Portion=530;1 Teller=400", "GS", "tofu bohnen vegan tofuhack chili"],
  ["Linsensuppe", "gericht", 59, 2.8, 0.48, "1 Portion=685;1 Teller=400", "", "linseneintopf rote linsen suppe vegan"],
  ["Linsen-Dal mit Reis", "gericht", 119, 3.8, 1.35, "1 Portion=595;1 Teller=400", "", "dhal daal indisch vegan"],
  ["Gemüsecurry mit Reis", "gericht", 98, 1.7, 1.25, "1 Portion=540;1 Teller=400", "", "curry kokosmilch thai vegan"],
  ["Bananenblüten-Curry (ohne Reis)", "gericht", 109, 1.7, 1.58, "1 Portion=260", "", "bananenbluete bananenblueten banana blossom curry kokosmilch vegan thai indisch"],
  ["Kichererbsen-Curry mit Reis", "gericht", 98, 3.2, 1.39, "1 Portion=615;1 Teller=400", "", "curry chana masala vegan"],
  ["Tofu-Gemüse-Pfanne mit Reis", "gericht", 125, 6.5, 1.7, "1 Teller=400", "S", "tofu wok vegan"],
  ["Gebratener Reis mit Gemüse", "gericht", 116, 2.9, 1.34, "1 Portion=375", "GS", "reispfanne wok asiatisch"],
  ["Gebratene Nudeln mit Gemüse", "gericht", 106, 3.4, 0.7, "1 Portion=365", "GSE", "nudelpfanne wok asiatisch mie"],
  ["Gemüsesuppe", "gericht", 32, 1.2, 0.41, "1 Portion=720;1 Teller=350", "", "suppe eintopf minestrone vegan"],
  ["Tomatensuppe", "gericht", 38, 1.2, 1.14, "1 Portion=550;1 Teller=350", "GM", "suppe"],
  ["Kartoffelsuppe", "gericht", 50, 1.1, 0.42, "1 Portion=675;1 Teller=350", "G", "suppe eintopf"],
  // Kürbissuppe ohne Milch und Sahne (so kocht sie die Nutzerin): Kürbis, Kartoffel, Karotte, Zwiebel, Brühe. Werte aus dem Rezept.
  ["Kürbissuppe", "gericht", 37, 0.9, 0.42, "1 Portion=475;1 Teller=350", "", "kuerbissuppe suppe hokkaido vegan milchfrei kuerbis kartoffel karotte"],
  ["Kürbissuppe (mit Sahne)", "gericht", 57, 1.5, 0.8, "1 Portion=685;1 Teller=350", "M", "suppe sahne", "Kürbissuppe"],
  ["Hühnersuppe mit Nudeln", "gericht", 45, 3.5, 1.8, "1 Teller=350", "GET", "suppe huhn nudelsuppe"],
  // So kocht sie die Nutzerin (20.12.2026): Hähnchenbrust, Kartoffeln, Karotten, 1,9 l Wasser, Bio-Brühpulver. Werte aus dem Rezept.
  ["Hühnersuppe mit Kartoffeln und Karotten", "gericht", 33, 3.3, 1.36, "1 Teller=400;1 Portion=400", "T", "huehnersuppe haehnchensuppe suppe huhn haehnchen kartoffel kartoffeln karotte karotten klar ohne nudeln"],
  ["Risotto mit Pilzen", "gericht", 140, 3.5, 1.9, "1 Teller=350", "M", "reis"],
  ["Ratatouille", "gericht", 50, 1.1, 1.14, "1 Portion=400", "", "gemuese schmorgemuese vegan"],
  ["Gemüseauflauf mit Käse", "gericht", 120, 5, 2.5, "1 Portion=350", "M", "auflauf kartoffelgratin gratin"],
  ["Quiche (Gemüse)", "gericht", 230, 7.5, 3, "1 Stück=150", "GME", "gemuesequiche tarte"],
  ["Kartoffeln mit Kräuterquark", "gericht", 70, 4.3, 1.32, "1 Portion=565;1 Teller=400", "M", "pellkartoffeln quark"],
  ["Kartoffelpuffer", "gericht", 200, 3, 1, "1 Stück=60", "GE", "reibekuchen roesti"],
  ["Lachs mit Kartoffeln und Gemüse", "gericht", 120, 8.5, 1.8, "1 Teller=400", "F", "fisch"],
  ["Sushi (gemischt)", "gericht", 150, 6, 2.2, "1 Portion=240;1 Stück=30", "GFS", "fisch reis maki nigiri", "Sushi vegetarisch"],
  ["Sushi vegetarisch", "gericht", 104, 2.6, 1.42, "1 Portion=365;1 Stück=30", "GS", "gurke avocado maki vegan"],
  ["Bowl mit Tofu, Reis und Gemüse", "gericht", 130, 6, 1.6, "1 Schale=400", "SX", "buddha bowl vegan"],
  ["Bowl mit Lachs (Poké)", "gericht", 150, 8, 2.2, "1 Schale=400", "GFSX", "poke fisch reis", "Bowl mit Tofu, Reis und Gemüse"],
  ["Wrap mit Hähnchen", "gericht", 200, 11, 3.5, "1 Stück=250", "GMT", "huhn chicken"],
  ["Wrap mit Gemüse und Hummus", "gericht", 107, 3.2, 0.81, "1 Stück=285", "GX", "vegan"],
  ["Caesar Salad mit Hähnchen", "gericht", 150, 10, 3.5, "1 Portion=300", "GMEFT", "salat huhn"],
  ["Griechischer Salat (mit Feta)", "gericht", 110, 4, 2.4, "1 Portion=300", "M", "bauernsalat"],
  ["Gemischter Salat mit Dressing", "gericht", 41, 0.8, 1.02, "1 Portion=285;1 Schüssel=200", "", "beilagensalat vegan"],
  ["Nudelsalat", "gericht", 180, 4.5, 1.5, "1 Portion=250", "GE", "pasta salat mayo mayonnaise", "Nudelsalat mit Essig-Öl"],
  ["Nudelsalat mit Essig-Öl", "gericht", 101, 3.2, 0.75, "1 Portion=480;1 Schälchen=250", "G", "nudelsalat pasta salat leicht essig oel dressing ohne mayo vegan"],
  ["Couscous-Salat / Taboulé", "gericht", 88, 3.1, 1.08, "1 Portion=395;1 Schälchen=250", "G", "bulgursalat vegan"],
  ["Linsensalat", "gericht", 136, 6.3, 0.8, "1 Portion=270", "N", "vegan"],
  ["Belegtes Brötchen mit Käse", "gericht", 270, 11, 6, "1 Stück=100", "GM", "sandwich kaesebroetchen", "Brot mit Hummus und Gemüse"],
  ["Belegtes Brötchen mit Wurst", "gericht", 260, 11, 5.2, "1 Stück=100", "GMT", "sandwich schinken salami", "Brot mit Hummus und Gemüse"],
  ["Brot mit Käse", "gericht", 270, 12, 6.9, "1 Scheibe=85", "GM", "kaesebrot stulle", "Brot mit Hummus und Gemüse|Brot mit Avocado"],
  ["Brot mit Hummus und Gemüse", "gericht", 122, 4.4, 1.33, "1 Scheibe=70;2 Scheiben=145", "GX", "stulle vegan"],
  ["Brot mit Avocado", "gericht", 210, 5, 2, "1 Scheibe=100", "G", "avocadobrot toast vegan"],
  // Avocado-Creme, selbst gemacht: 1 Avocado (~150 g Fruchtfleisch), 1 EL Olivenöl (10 g), Salz, Pfeffer → ~160 g.
  // Werte aus den Zutaten der Liste: 333 kcal, 3,1 g Protein, 437 g CO₂ für die ganze Menge.
  ["Avocado-Creme", "gericht", 207, 1.9, 2.71, "1 EL=15;2 EL=30;1 Portion=55;ganze Schüssel=160", "", "avocadocreme avocado creme dip aufstrich guacamole olivenoel vegan selbst gemacht"],
  ["Brot mit Butter und Marmelade", "gericht", 280, 5, 2.6, "1 Scheibe=80", "GM", "marmeladenbrot fruehstueck"],
  ["Müsli mit Joghurt und Obst", "gericht", 130, 4.5, 2.2, "1 Schale=300", "GMN", "muesli fruehstueck bircher", "Müsli mit Mandeldrink und Obst"],
  ["Müsli mit Haferdrink und Obst", "gericht", 108, 2.8, 1.09, "1 Portion=435;1 Schale=300", "GN", "muesli fruehstueck vegan hafermilch", "Müsli mit Mandeldrink und Obst"],
  ["Müsli mit Mandeldrink und Obst", "gericht", 98.8, 2.6, 1.04, "1 Portion=435;1 Schale=300", "GN", "muesli fruehstueck vegan mandelmilch overnight"],

  // ---------------- Sonstiges ----------------
  ["Ketchup", "sonst", 100, 1.2, 1.5, "1 EL=15", "", "tomatenketchup sauce"],
  ["Currypaste", "sonst", 100, 2, 1.5, "1 EL=15", "", "rote currypaste gruene currypaste curry thai"],
  ["Gewürze, getrocknet", "sonst", 300, 10, 2, "1 TL=3", "", "curry kurkuma kreuzkuemmel paprikapulver gewuerzmischung salz pfeffer"],
  ["Gemüsebrühe", "sonst", 5, 0.3, 0.2, "200", "l", "bruehe gemuesebruehe suppe fond"],
  // Werte vom Glas der Nutzerin (Bio-Gemüsebrühe mit Kräutern, Pulver): 164 kcal, 2,6 g Eiweiß, 51,7 g Salz je 100 g; 1 TL = 4 g.
  ["Gemüsebrühe-Pulver (Bio, vegan)", "sonst", 164, 2.6, 1.5, "1 TL=4;1 EL=12", "", "bruehpulver gemuesebruehe pulver instant bouillon bio vegan maggi gekoernte bruehe"],
  ["Sojasauce", "sonst", 60, 8, 1.2, "1 EL=15", "GSl", "sojasosse shoyu tamari"],
  ["Weizenmehl", "getreide", 340, 10, 1.1, "1 EL=10;100", "G", "mehl type 405 weissmehl"],
  ["Weizenvollkornmehl", "getreide", 330, 12, 1.0, "1 EL=10;100", "G", "mehl vollkornmehl vollkorn weizen"],
  ["Dinkelmehl (Type 630)", "getreide", 345, 11.5, 1.2, "1 EL=10;100", "G", "mehl dinkel type 630 type 1050"],
  ["Dinkelvollkornmehl", "getreide", 335, 13, 1.2, "1 EL=10;100", "G", "mehl dinkel vollkorn vollkornmehl"],
  ["Roggenmehl (Type 1150)", "getreide", 320, 8.5, 1.0, "1 EL=10;100", "G", "mehl roggen type 997 type 1150"],
  ["Roggenvollkornmehl", "getreide", 300, 9.5, 1.0, "1 EL=10;100", "G", "mehl roggen vollkorn schrot"],
  ["Speisestärke", "getreide", 350, 0.4, 1.0, "1 EL=10", "", "maisstaerke staerke mondamin"],
  ["Backpulver", "sonst", 90, 0, 1, "1 Päckchen=15;1 TL=4", "", "backtriebmittel weinsteinbackpulver natron"],
  ["Hefe, frisch", "sonst", 100, 12, 1, "1 Würfel=42;½ Würfel=21", "", "hefe frischhefe backhefe"],
  ["Trockenhefe", "sonst", 330, 40, 1.5, "1 Päckchen=7", "", "hefe trockenbackhefe"],
  ["Zimt", "sonst", 250, 4, 2, "1 TL=3", "", "zimtpulver gewuerz"],
  ["Vanillezucker", "suess", 400, 0, 2, "1 Päckchen=8", "", "vanillinzucker bourbon vanille"],
  ["Kakaopulver (ungesüßt)", "suess", 350, 20, 35, "1 EL=8", "", "backkakao kakao"],
  ["Ahornsirup", "suess", 260, 0, 1.5, "1 EL=15", "", "sirup agavendicksaft dattelsirup suessungsmittel"],
  ["Kokosöl", "nuesse", 900, 0, 2.5, "1 EL=10", "", "kokosfett oel"],
  ["Essig", "sonst", 20, 0, 0.5, "1 EL=10", "l", "weinessig apfelessig balsamico reisessig"],
  ["Senf", "sonst", 90, 6, 1, "1 TL=5", "", "mittelscharf dijon"],
  ["Zitronensaft", "sonst", 25, 0.4, 0.5, "1 EL=10", "l", "zitrone limette limettensaft"],
  ["Noriblätter", "sonst", 300, 40, 1, "1 Blatt=3", "", "nori seetang algen sushi"],
  ["Pesto", "sonst", 450, 5, 3.5, "1 EL=15", "MN", "basilikum sauce"],
  ["Hafer-Kochcreme", "sonst", 150, 1, 1.2, "1 EL=15;50", "Gl", "hafersahne hafer cuisine pflanzliche sahne vegan"],
  ["Veganer Käse", "sonst", 280, 0.5, 2, "1 Scheibe=20", "", "pflanzlicher kaese kaeseersatz"],
  // Shakes und Pulver: Shake = 30 g Pulver plus 300 ml Flüssigkeit. Bei eigenen Mischungen besser die Packungswerte frei eintragen.
  ["Proteinshake vegan (mit Wasser)", "getraenk", 35, 6.7, 0.36, "1 Shaker=330", "", "eiweissshake proteinshake veganer vegane erbsenprotein shake"],
  ["Proteinshake vegan (mit Hafermilch)", "getraenk", 75, 8, 1.1, "1 Shaker=330", "G", "eiweissshake proteinshake veganer vegane erbsenprotein shake haferdrink"],
  ["Kollagenpulver", "sonst", 360, 90, 5, "1 Portion=10", "T", "kollagen collagen peptide pulver eiweiss rind fisch"],
  ["Kreatin (Pulver)", "sonst", 0, 0, 2, "1 Portion=5", "", "kreatin creatin monohydrat creapure pulver"],
  // Ergänzt 2026-12-13 für die Bootcamp-Rezepte. Rohwerte je 100 g: USDA FoodData Central.
  ["Hähnchenbrust, roh", "fleisch", 120, 22.5, 9.9, "100;1 Filet=150", "", "huhn haehnchen brustfilet huehnerbrust gefluegel roh"],
  ["Hähnchenschenkel ohne Haut, roh", "fleisch", 121, 19.7, 9.9, "100;1 Stück=120", "", "huhn haehnchen oberschenkel keule ohne knochen pute gefluegel roh"],
  ["Hähnchenhack, roh", "fleisch", 143, 17.4, 9.9, "100", "", "hackfleisch huhn haehnchen pute putenhack gefluegel hack"],
  // Mariniert aus dem Kühlregal (Mittel aus Lidl 147/16,5, Culinea 155/16,3, REWE 178/17,8); ~8 % Marinade mit Öl.
  ["Hähnchengyros, roh (mariniert)", "fleisch", 150, 16.5, 9.5, "100;1 Packung=400;1 Portion=150", "", "gyros haehnchengyros haehnchen-gyros huhn chicken gefluegel roh mariniert geschnetzeltes gyros art kuehlregal"],
  ["Lachsfilet, roh", "fisch", 208, 20.4, 4, "125;1 Filet=125", "", "lachs lachsfilet roh forelle"],
  ["Kabeljau, roh", "fisch", 82, 17.8, 2, "150;1 Filet=150", "", "kabeljau dorsch weissfisch fischfilet roh"],
  ["Tintenfisch (Kalmar), roh", "fisch", 92, 15.6, 2.5, "100", "K", "kalmar calamari tintenfisch squid tube"],
  ["Buchweizen, gekocht", "getreide", 92, 3.4, 0.6, "150", "", "buchweizen grechka gretschka kascha glutenfrei"],
  ["Zuckerschoten", "gemuese", 42, 2.8, 0.6, "100", "", "zuckererbsen kaiserschoten erbsenschoten"],
  ["Kochsahne 10 %", "milch", 118, 3,3.5, "100", "", "sahne kochsahne cremefine sliwki"],
  ["Hartweizengrieß", "getreide", 360, 12.7, 1.1, "50", "G", "griess manka semolina weizengriess"],
  ["Bulgur (trocken)", "getreide", 342, 12.3, 1.6, "60", "G", "bulgur trocken ungekocht"],
  ["Quinoa (trocken)", "getreide", 368, 14.1, 1.6, "60", "", "quinoa kinoa trocken ungekocht"],
  ["Buchweizen (trocken)", "getreide", 343, 13.3, 1.4, "60", "", "buchweizen grechka trocken ungekocht"],
  ["Vollkornpasta (trocken)", "getreide", 352, 13.9, 1.57, "80", "G", "vollkornnudeln vollkornspaghetti trocken ungekocht"],
  // Gerichte aus den Bootcamp-Rezeptbüchern (Woche 1–3); Werte aus den Zutaten in recipes.js gerechnet.
  ["Herzhaftes Porridge mit Pilzen, Spinat und Ei", "gericht", 148, 8, 2.66, "1 Portion=300", "GME", "sekta bootcamp frühstück ovsjanka herzhaft pochiertes ei"],
  ["Hähnchenschenkel mit Bulgur und Rote-Bete-Apfel-Salat", "gericht", 136.7, 8.5, 3.78, "1 Portion=500", "GMNST", "sekta bootcamp bedro bulgur svekla"],
  ["Thunfisch-Mozzarella-Salat mit Joghurt", "gericht", 98.3, 9.9, 2.57, "1 Portion=520", "MF", "sekta bootcamp tunez thunfischsalat"],
  ["Overnight Oats mit Himbeeren, Banane und Mandeln", "gericht", 160.4, 5.1, 2.16, "1 Portion=340", "GMNH", "sekta bootcamp frühstück lenivaja ovsjanka über nacht chia"],
  // So macht sie die Nutzerin (20.12.2026): 30 g Bio-Haferflocken, 20 g Chia, 10 g Goji, 210 ml Mandeldrink. Werte aus dem Rezept.
  ["Overnight Oats mit Chia und Goji", "gericht", 110, 3.8, 1.0, "1 Portion=270", "GN", "overnight oats frühstück über nacht chia goji haferflocken mandeldrink vegan"],
  ["Quinoa-Salat mit Ofenhähnchen und Ofengemüse", "gericht", 138.8, 9.9, 4.3, "1 Portion=370", "GST", "sekta bootcamp kinoa bedro", "Quinoa-Salat mit Ofentofu und Ofengemüse"],
  ["Omelett mit Ofengemüse und Mozzarella", "gericht", 100.1, 6.9, 2.85, "1 Portion=370", "ME", "sekta bootcamp omlet zapechennye ovoshchi"],
  ["Syrniki (Quarktaler) mit Himbeeren und Banane", "gericht", 115.3, 9.6, 2.84, "1 Portion=290", "GMEN", "sekta bootcamp frühstück syrniki sirniki quarkpfannkuchen tvorog"],
  ["Lachs mit Bulgur und Rote-Bete-Rucola-Salat", "gericht", 169, 9.7, 2, "1 Portion=360", "GFX", "sekta bootcamp losos stejk bulgur"],
  ["Protein-Salat mit Tintenfisch und Ei", "gericht", 90.2, 7.3, 2.42, "1 Portion=500", "MEK", "sekta bootcamp kalmar belkovyj salat calamari"],
  ["Hafer-Pfannkuchen mit Thunfisch und Spinat", "gericht", 152.1, 13.5, 2.28, "1 Portion=320", "GEFX", "sekta bootcamp frühstück ovsjanoblin haferpfannkuchen tunez"],
  ["Zucchini-Nudeln mit Tintenfisch und Tomaten", "gericht", 72.5, 7.8, 2.37, "1 Portion=560", "MK", "sekta bootcamp kabachkovaja pasta kalmar zoodles low carb"],
  ["Ofenlachs mit buntem Ofengemüse", "gericht", 109.4, 7.3, 1.75, "1 Portion=500", "F", "sekta bootcamp zapechennaja ryba losos ovoshchi blech"],
  ["Grüne Shakshuka mit Spinat und Fladenbrot", "gericht", 120.5, 7.3, 2.63, "1 Portion=440", "GME", "sekta bootcamp frühstück shakshuka schakschuka spinat ei"],
  ["Quinoa-Salat mit Lachs, Gurke und Mais", "gericht", 147.3, 8.6, 2.07, "1 Portion=430", "F", "sekta bootcamp kinoa losos"],
  ["Gemüse-Ei-Auflauf mit Rote-Bete-Erbsen-Salat", "gericht", 92.4, 5.7, 2.11, "1 Portion=550", "ME", "sekta bootcamp zapekanka ovoshchi ei"],
  ["Süßes Omelett mit Erdbeeren und Frischkäse", "gericht", 116.5, 6.5, 3.82, "1 Portion=310", "MENH", "sekta bootcamp frühstück omlet klubnika tvorozhnyj syr"],
  ["Bulgur-Plov mit Hähnchen und Kichererbsen", "gericht", 147.5, 10.2, 3.52, "1 Portion=350", "GT", "sekta bootcamp plov plow pilaw bulgur indejka pute"],
  ["Hähnchen in Pilz-Sahne-Sauce", "gericht", 95.8, 11.3, 5.23, "1 Portion=360", "GMST", "sekta bootcamp kurica griby slivochnyj sous sahnehaehnchen", "Tofu in Pilz-Sahne-Sauce"],
  ["Warmer Quinoa-Brei mit Apfel, Walnuss und Zimt", "gericht", 159.2, 4.3, 1.47, "1 Portion=290", "MNH", "sekta bootcamp frühstück kinoa jabloko koriza"],
  ["Vollkornpasta mit Tintenfisch und Garnelen", "gericht", 157.4, 12.5, 4.56, "1 Portion=460", "GMK", "sekta bootcamp pasta kalmar krevetki meeresfruechte"],
  ["Linsen-Bratlinge mit Gurken-Radieschen-Salat", "gericht", 112.3, 5.4, 1.35, "1 Portion=360", "GM", "sekta bootcamp chechevichnye kotlety linsenbratlinge vegetarisch"],
  ["Hähnchen-Pilz-Auflauf mit Ofen-Süßkartoffeln", "gericht", 90.3, 6.6, 3.25, "1 Portion=520", "MET", "sekta bootcamp zapekanka kurica batat sweet potato"],
  ["Kichererbsen-Pilz-Salat mit Feta und Minze", "gericht", 112, 5.9, 1.67, "1 Portion=230", "M", "sekta bootcamp nut salat kichererbsensalat vegetarisch"],
  ["Croissant mit pochiertem Ei, Spinat und Garnelen", "gericht", 179, 13, 6.23, "1 Portion=280", "GMEK", "sekta bootcamp frühstück kruassan krevetki pashot brunch"],
  ["Rote-Linsen-Suppe mit Zitrone und Minze", "gericht", 78.2, 3.5, 0.78, "1 Portion=500", "GM", "sekta bootcamp chechevichnyj sup linsensuppe vegetarisch"],
  ["Hackbällchen mit Buchweizen und Tomaten-Gurken-Salat", "gericht", 117.5, 8.8, 4.32, "1 Portion=450", "ET", "sekta bootcamp frikadelki grechka gretschka fleischbaellchen", "Tofu-Bällchen mit Buchweizen und Tomaten-Gurken-Salat"],
  ["Lobio – georgischer Bohnentopf", "gericht", 79.2, 4.5, 1.17, "1 Portion=440", "", "sekta bootcamp lobio fasol bohnen eintopf vegetarisch georgisch"],
  ["Buchweizen-Risotto mit Spinat, Avocado und Kichererbsen", "gericht", 191.6, 7.1, 1.87, "1 Portion=290", "M", "sekta bootcamp grechotto grechka gretschka buchweizen vegetarisch"],
  ["Quarkauflauf mit Zitrone und Himbeeren", "gericht", 119.9, 11.7, 3.09, "1 Portion=220", "GMENH", "sekta bootcamp frühstück tvorozhnaja zapekanka quarkauflauf"],
  ["Zucchini-Lasagne mit Hähnchenhack", "gericht", 88.4, 7.1, 3.9, "1 Portion=440", "MT", "sekta bootcamp kabachkovaja lazanja lasagne low carb", "Zucchini-Lasagne mit Tofu-Hack"],
  ["Salade Niçoise mit Süßkartoffel", "gericht", 98.1, 7, 1.65, "1 Portion=540", "EF", "sekta bootcamp nisuaz nicoise tunez thunfisch batat"],
  ["Hähnchenröllchen mit Gemüsefüllung und Radieschensalat", "gericht", 81.3, 11.4, 5.14, "1 Portion=350", "T", "sekta bootcamp kurinye konvertiki roulade rollen spargel"],
  ["Kabeljau-Frikadellen mit Bulgur und Zuckerschoten-Salat", "gericht", 103.5, 8.8, 1.47, "1 Portion=460", "GEF", "sekta bootcamp rybnye kotlety fischfrikadellen fischbuletten treska"],
  ["Omelett mit grünem Spargel und Tomate", "gericht", 101.9, 7.5, 3.93, "1 Portion=330", "ME", "sekta bootcamp frühstück omlet sparzha"],
  ["Croissant mit Räucherlachs und Avocado", "gericht", 214.6, 7.6, 2.9, "1 Portion=200", "GMEF", "sekta bootcamp frühstück kruassan losos avokado brunch"],
  ["Erdbeer-Avocado-Salat mit Mozzarella", "gericht", 166.5, 7.9, 3.97, "1 Portion=280", "MN", "sekta bootcamp salat klubnika avokado sommer"],
  ["Beeren-Crumble mit Haferflocken und Skyr", "gericht", 159.8, 6.9, 2.23, "1 Portion=340", "GMNH", "sekta bootcamp frühstück krambl crumble jagody"],
  ["Gemüse-Ragout mit Hähnchen und Süßkartoffel", "gericht", 78.4, 7, 3.36, "1 Portion=510", "T", "sekta bootcamp ragu ovoshchnoe kurica batat eintopf", "Gemüse-Ragout mit Tofu und Süßkartoffel"],
  ["Quinoa-Kichererbsen-Salat mit Koriander", "gericht", 119.6, 4.8, 0.92, "1 Portion=300", "", "sekta bootcamp kinoa nut salat vegetarisch"],
  ["Gefüllte Paprika mit Hähnchenhack und Basilikum", "gericht", 66.9, 5.7, 2.97, "1 Portion=490", "ET", "sekta bootcamp farshirovannye percy paprika gefuellt", "Gefüllte Paprika mit Tofu und Basilikum"],
  ["Süßkartoffel-Scheiben mit Räucherlachs und Frischkäse", "gericht", 138.8, 6.4, 2.69, "1 Portion=260", "MF", "sekta bootcamp frühstück batat oladi losos"],
  ["Protein-Salat mit Hähnchen, Kichererbsen und Walnüssen", "gericht", 147.6, 11, 4.19, "1 Portion=400", "NT", "sekta bootcamp belkovyj salat kurica nut", "Protein-Salat mit Räuchertofu, Kichererbsen und Walnüssen"],
  ["Fladen mit Avocado, Frischkäse und Röst-Kichererbsen", "gericht", 188.1, 5.7, 2.14, "1 Portion=390", "GMX", "sekta bootcamp frühstück lepeshki avokado redis wrap"],
  ["Käsesuppe mit Garnelen und Süßkartoffel", "gericht", 71.3, 5.6, 2.74, "1 Portion=560", "MK", "sekta bootcamp syrnyj sup krevetki batat"],
  ["Quinoa-Taboulé mit Minze", "gericht", 58.6, 1.9, 1.36, "1 Portion=360", "", "sekta bootcamp tabule taboule kinoa vegan"],
  ["Erdbeer-Galette mit Ricotta", "gericht", 288.8, 6.9, 2.04, "1 Portion=110", "GMH", "sekta bootcamp galeta klubnika kuchen vollkorn"],
  ["Lachs-Brokkoli-Quiche ohne Boden", "gericht", 102.3, 11, 2.77, "1 Portion=310", "MEF", "sekta bootcamp kish quiche losos brokkoli"],
  // Tofu-Varianten zu Fleischrezepten (Werte aus den Zutaten in recipes.js gerechnet)
  ["Tofu-Bällchen mit Buchweizen und Tomaten-Gurken-Salat", "gericht", 122, 7.5, 2.09, "1 Portion=480", "GES", "tofu vegetarisch frikadellen fleischbaellchen veggie baellchen"],
  ["Zucchini-Lasagne mit Tofu-Hack", "gericht", 91.3, 6.4, 2.28, "1 Portion=420", "MS", "tofu vegetarisch lasagne low carb veggie hack"],
  ["Gefüllte Paprika mit Tofu und Basilikum", "gericht", 68.5, 5, 1.61, "1 Portion=500", "GES", "tofu vegetarisch paprika gefuellt veggie"],
  ["Tofu in Pilz-Sahne-Sauce", "gericht", 101.8, 6.9, 2.39, "1 Portion=340", "GMS", "tofu vegetarisch pilze sahne champignons veggie"],
  ["Protein-Salat mit Räuchertofu, Kichererbsen und Walnüssen", "gericht", 163.9, 9.1, 2.04, "1 Portion=380", "NS", "tofu vegetarisch vegan salat proteinsalat"],
  ["Quinoa-Salat mit Ofentofu und Ofengemüse", "gericht", 139.4, 7.6, 2, "1 Portion=370", "GS", "tofu vegetarisch vegan quinoa ofen"],
  ["Gemüse-Ragout mit Tofu und Süßkartoffel", "gericht", 82.2, 4.4, 1.52, "1 Portion=520", "GS", "tofu vegetarisch vegan ragout eintopf"],
];

// Woraus ein Gericht ungefähr besteht (Anteil am Gewicht, wie gegessen) – damit es in der Woche
// bei Gemüse, Getreide & Co. mitzählt. Gerichte mit Rezept in recipes.js rechnen sich aus den
// Zutaten; hier stehen nur die übrigen. Grobe Schätzwerte; der Rest ist Soße, Brühe, Fett usw.
const DISH_SHARES = {
  "Spaghetti Bolognese (Rind)": {getreide: .45, fleisch: .2, gemuese: .3},
  "Spaghetti Carbonara": {getreide: .6, fleisch: .12, ei: .1, milch: .1},
  "Lasagne (Rind)": {getreide: .2, fleisch: .2, gemuese: .25, milch: .25},
  "Gemüselasagne": {getreide: .2, gemuese: .45, milch: .25},
  "Tortellini mit Käsefüllung": {getreide: .6, milch: .15, ei: .05, gemuese: .1},
  "Maultaschen": {getreide: .45, fleisch: .25, ei: .05, gemuese: .1},
  "Müsli mit Haferdrink und Obst": {getreide: .14, obst: .38, nuesse: .02},
  "Avocado-Creme": {gemuese: .93, nuesse: .06},
  "Nudelsalat": {getreide: .5, gemuese: .3, nuesse: .12, ei: .03},
  "Pelmeni mit Rinderhackfleisch": {getreide: .6, fleisch: .35, gemuese: .05},
  "Pelmeni mit Hähnchen": {getreide: .6, fleisch: .35, gemuese: .05},
  "Pelmeni / Wareniki mit Käse (Quark)": {getreide: .6, milch: .4},
  "Wareniki mit Kirschen": {getreide: .62, obst: .35},
  "Wareniki mit Beeren (Heidelbeeren, Erdbeeren)": {getreide: .62, obst: .35},
  "Wareniki mit Kartoffeln": {getreide: .95, gemuese: .03},
  "Käsespätzle": {getreide: .55, milch: .3, ei: .05, gemuese: .05},
  "Pizza Margherita": {getreide: .55, milch: .2, gemuese: .15},
  "Pizza Salami": {getreide: .5, milch: .2, fleisch: .12, gemuese: .12},
  "Pizza Gemüse": {getreide: .5, milch: .15, gemuese: .3},
  "Linsen-Kotelett (rote Linsen)": {huelsen: .6, gemuese: .25, getreide: .1},
  "Ofenkartoffeln & Süßkartoffeln": {getreide: .8, gemuese: .15, nuesse: .04},
  "Ofengemüse mit Süßkartoffeln & lila Kartoffeln": {gemuese: .68, getreide: .29, nuesse: .03},
  "Olivier mit Garnelen": {gemuese: .33, fisch: .23, getreide: .23, ei: .11, nuesse: .09},
  "Meze mit Fleisch": {fleisch: .6, gemuese: .2, getreide: .2},
  "Meze vegetarisch": {gemuese: .42, getreide: .24, milch: .19, huelsen: .07, nuesse: .06, obst: .01},
  "Döner Kebab": {getreide: .35, fleisch: .3, gemuese: .25, milch: .05},
  "Gyros-Pita mit Hähnchen": {getreide: .33, fleisch: .33, gemuese: .17, milch: .17},
  "Gyros-Teller mit Hähnchen": {fleisch: .38, getreide: .28, gemuese: .19, milch: .15},
  "Burger (Rind)": {getreide: .35, fleisch: .4, gemuese: .15, milch: .05},
  "Veggie-Burger": {getreide: .35, huelsen: .35, gemuese: .2},
  "Pommes rot-weiß (mit Ketchup und Mayo)": {getreide: .83, nuesse: .08},
  "Baguette mit Lammfleisch": {getreide: .48, fleisch: .28, gemuese: .16, nuesse: .04},
  "Baguette mit Pulled Beef": {getreide: .44, fleisch: .36, gemuese: .11, nuesse: .05},
  "Baguette mit Pulled Pork": {getreide: .44, fleisch: .36, gemuese: .11, nuesse: .05},
  "Currywurst mit Pommes": {getreide: .55, fleisch: .3, gemuese: .05},
  "Schnitzel mit Pommes": {getreide: .55, fleisch: .35, ei: .03},
  "Hähnchen mit Reis und Gemüse": {getreide: .4, fleisch: .25, gemuese: .35},
  "Hähnchen-Curry mit Reis": {getreide: .4, fleisch: .2, gemuese: .25, nuesse: .05},
  "Rindergulasch mit Nudeln": {getreide: .45, fleisch: .3, gemuese: .15},
  "Chili con Carne": {fleisch: .2, huelsen: .25, gemuese: .4},
  "Tofu-Gemüse-Pfanne mit Reis": {getreide: .4, huelsen: .2, gemuese: .35},
  "Hühnersuppe mit Nudeln": {fleisch: .1, getreide: .15, gemuese: .15},
  "Risotto mit Pilzen": {getreide: .55, gemuese: .25, milch: .08},
  "Gemüseauflauf mit Käse": {gemuese: .55, getreide: .15, milch: .2},
  "Quiche (Gemüse)": {getreide: .25, gemuese: .35, ei: .15, milch: .2},
  "Lachs mit Kartoffeln und Gemüse": {fisch: .3, getreide: .4, gemuese: .3},
  "Sushi (gemischt)": {getreide: .7, fisch: .2, gemuese: .05},
  "Bowl mit Tofu, Reis und Gemüse": {getreide: .35, huelsen: .2, gemuese: .4},
  "Bowl mit Lachs (Poké)": {getreide: .35, fisch: .2, gemuese: .35},
  "Wrap mit Hähnchen": {getreide: .35, fleisch: .25, gemuese: .3, milch: .05},
  "Caesar Salad mit Hähnchen": {gemuese: .5, fleisch: .25, getreide: .1, milch: .05},
  "Griechischer Salat (mit Feta)": {gemuese: .75, milch: .15},
  "Belegtes Brötchen mit Käse": {getreide: .6, milch: .3, gemuese: .05},
  "Belegtes Brötchen mit Wurst": {getreide: .6, fleisch: .3, gemuese: .05},
  "Brot mit Käse": {getreide: .6, milch: .35},
  "Brot mit Avocado": {getreide: .5, gemuese: .45},
  "Brot mit Butter und Marmelade": {getreide: .7, milch: .1},
  "Müsli mit Joghurt und Obst": {getreide: .2, milch: .5, obst: .25, nuesse: .03}
};

// Eigene oder ältere Einträge mit anderem Namen, die wie ein Gericht aufgeteilt werden sollen
// (z. B. „Metze“, als Fleisch eingetragen → zählt in der Woche wie „Meze mit Fleisch“).
const DISH_ALIASES = [
  // Nicht für vegetarische Meze („Meze vegetarisch“, „Veggie-Meze“, „Meze ohne Fleisch“).
  [/^(?!.*(veg|ohne fleisch))(fleisch[ -]?)?me[tz]?z+e(des)?($|[ ,(])/, "Meze mit Fleisch"],
  [/^(?=.*(veg|ohne fleisch))(veg\w*[ -]?)?me[tz]?z+e(des)?($|[ ,(])/, "Meze vegetarisch"]
];

// Kurze Erklärung (ⓘ), warum ein Lebensmittel viel CO₂ hat. Gilt ab CO2_INFO_MIN kg CO₂ je kg.
// Reihenfolge zählt: der erste Treffer im Namen (oder in den Suchwörtern) gewinnt.
const CO2_INFO_MIN = 5;
const CO2_REASONS = [
  [/garnele|shrimp|krabbe|scampi|prawn/, "Für Zuchtteiche in Asien und Südamerika wurden viele Mangrovenwälder gerodet. Mangroven speichern besonders viel Kohlenstoff im Boden."],
  [/kollagen|collagen/, "Kollagen wird aus Haut und Knochen von Rindern, Schweinen oder Fischen gewonnen und trägt den Fußabdruck der Tierhaltung mit."],
  [/haehn|huhn|huehn|pute|\bente\b|chicken|gefluegel|nugget/, "Hühner und Puten fressen viel Soja und Getreide. Für Futter-Soja werden in Südamerika Wälder und Savannen gerodet."],
  [/ueberraschung/, "Knapp die Hälfte ist Milchschokolade – für Kakaoplantagen wird oft Regenwald gerodet. Dazu kommen Milchpulver (Futterflächen für Kühe) und Palmfett, für dessen Plantagen ebenfalls Regenwald weicht."],
  [/proteinriegel/, "Proteinriegel enthalten meist Milcheiweiß und Schokolade – beides braucht viel Fläche: Futter für Kühe und Kakaoplantagen, für die oft Regenwald weicht."],
  [/handgemacht/, "Handgemachte Schokolade aus guter Herkunft: Der Kakao kommt öfter von Plantagen ohne frische Rodung. Etwas CO₂ bleibt, weil Kakao in den Tropen wächst."],
  [/schoko|kakao|praline|rocher|dominostein|brownie|nougat/, "Kakao wächst in den Tropen. Für neue Kakaoplantagen wird oft Regenwald abgeholzt, vor allem in Westafrika."],
  [/lamm|schaf(?!s?kaese)/, "Schafe und Lämmer brauchen viel Weidefläche und stoßen beim Verdauen Methan aus, ein starkes Treibhausgas."],
  [/rind|beef|steak|roastbeef|kalb|chili con carne|gulasch|bolognese|frikadelle|hackfleisch|burger/, "Rinder brauchen sehr viel Fläche für Weiden und Futter – dafür wird oft Wald gerodet, z. B. Regenwald in Südamerika. Außerdem stoßen sie beim Verdauen Methan aus, ein starkes Treibhausgas."],
  [/schwein|salami|schinken|wurst|bacon|speck|leberkaese|lyoner|schnitzel/, "Schweine fressen viel Getreide und Soja. Für das Futter braucht es große Ackerflächen, und für Soja wird in Südamerika oft Wald gerodet."],
  [/kaese|butter|sahne|smetana|schmand|creme|mascarpone|ricotta|halloumi|feta|mozzarella|parmesan|camembert|brie|whey|molke/, "Für Käse, Butter und Sahne braucht man viel Milch (für 1 kg Käse etwa 10 Liter, für 1 kg Butter über 20 Liter). Kühe brauchen Weiden und Futterflächen und stoßen Methan aus."],
  [/olivenoel|knoblauchoel/, "Für 1 Liter Olivenöl braucht man rund 5 kg Oliven, die Haine brauchen viel Fläche, Wasser und Dünger. Pro Löffel ist es aber nur wenig."],
  [/fleisch|grill|souvlaki|doener|kebab/, "Fleisch braucht viel Futter und damit viel Ackerfläche – dafür werden weltweit Wälder gerodet."]
];

// Ab hier: aus den Zeilen werden Objekte gebaut.
function parsePortions(spec, liquid) {
  const unit = liquid ? "ml" : "g";
  return String(spec || "100").split(";").map(part => {
    const [label, grams] = part.includes("=") ? part.split("=") : [null, part];
    const g = Number(grams) || 100;
    return {g, label: label ? `${label.trim()} (${g} ${unit})` : `${g} ${unit}`, short: label ? label.trim() : `${g} ${unit}`};
  });
}

function buildFood(row) {
  const [n, group, k100, p100, co2, spec, rawFlags, tags, alt] = row;
  let flags = String(rawFlags || "");
  if (group === "milch" && !flags.includes("M")) flags += "M";
  if (group === "ei" && !flags.includes("E")) flags += "E";
  if (group === "fisch" && !flags.includes("F") && !flags.includes("K")) flags += "F";
  if (group === "fleisch" && !flags.includes("T")) flags += "T";
  const liquid = group === "getraenk" || flags.includes("l");
  const portions = parsePortions(spec, liquid);
  return {
    n, group, k100, p100, co2, flags, liquid, portions,
    g: portions[0].g,
    u: portions[0].label,
    tags: tags || "",
    alt: alt || (group === "fleisch" ? "protein" : group === "fisch" ? "fisch" : ""),
    src: "liste"
  };
}

const FOODS = FOOD_ROWS.map(buildFood);

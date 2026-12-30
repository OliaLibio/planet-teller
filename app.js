// Planet Plate – App-Logik (Vanilla JS, kein Build).
// Die Lebensmittel-Daten stehen in foods.js und werden vor dieser Datei geladen.

// ---------- Speicher ----------
const KEY_PREFIX = "mein-tag:";
const SETTINGS_KEY = "mein-tag-settings";
const PROFILE_KEY = "mein-tag-profile";
const PREFS_KEY = "mein-tag-prefs";
const CUSTOM_KEY = "mein-tag-foods";      // gemerkte Online-Produkte und eigene Lebensmittel
const BACKUP_INFO_KEY = "mein-tag-backup-info";
const ALL_KEYS_PREFIX = "mein-tag";
let heuteTitle = "Heute"; // Überschrift auf „Heute“: Heute, Gestern oder Datum
const ENTRY_VERSION = 2;                  // Einträge ab Version 2 tragen feste Gruppe und festen CO₂-Wert
const memoryStore = new Map();
let storageFailed = false;

const DEFAULT_TARGETS = {kcal: 1800, prot: 60, co2: 2500};
const DEFAULT_PREFS = ["gemuese", "obst", "huelsen", "getreide"];
const DEFAULT_PROFILE = {
  age: 30, weight: 50, height: 165, activity: 1.45, proteinFactor: 1.2, planetMode: 2500,
  healthNote: "", sex: "w", diet: "alles", avoid: [], kochPortionen: 2, kpStand: 2
};
const ALL_GROUPS = [...FOOD_GROUPS, ...OTHER_GROUPS];

// Eine Nachkommastelle mit deutschem Komma (z. B. „22,5 g Protein“).
function dec1(x) {
  return (Number(x) || 0).toFixed(1).replace(".", ",");
}

function readStoredValue(key) {
  try {
    const value = localStorage.getItem(key);
    if (value !== null) return value;
  } catch (e) { /* Speicher gesperrt: unten aus dem Arbeitsspeicher lesen */ }
  return memoryStore.has(key) ? memoryStore.get(key) : null;
}

// silent: true = Änderung kommt vom Abgleich selbst und muss nicht wieder hochgeladen werden.
function writeStoredValue(key, value, silent) {
  memoryStore.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    storageFailed = true;
    console.warn("Speichern im Browser ist gerade nicht verfügbar.", e);
    showStorageWarning();
  }
  if (!silent && window.PlanetSync) window.PlanetSync.markDirty(key);
}

function removeStoredValue(key) {
  memoryStore.delete(key);
  try { localStorage.removeItem(key); } catch (e) { /* ignorieren */ }
}

function allStoredKeys() {
  const keys = new Set(memoryStore.keys());
  try {
    for (let i = 0; i < localStorage.length; i++) keys.add(localStorage.key(i));
  } catch (e) { /* ignorieren */ }
  return [...keys].filter(k => k && k.startsWith(ALL_KEYS_PREFIX)).sort();
}

function readJson(key, fallback) {
  try {
    const value = readStoredValue(key);
    return value ? JSON.parse(value) : fallback;
  } catch (e) { return fallback; }
}

function showStorageWarning() {
  const el = document.getElementById("storageWarning");
  if (el) el.style.display = "";
}

// ---------- Datum ----------
let currentDate = new Date();

function dateKey(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return KEY_PREFIX + year + "-" + month + "-" + day;
}

function startOfWeek(d) {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  const day = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - day);
  return date;
}

// ---------- Text-Helfer ----------
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, m => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[m]));
}

function normalizeSearchText(text) {
  return String(text || "")
    .toLowerCase()
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replaceAll("ß", "ss")
    .replace(/sosse/g, "sauce") // „Tomatensoße“ findet „Tomatensauce“
    .replaceAll("é", "e")
    .replaceAll("è", "e");
}

function normalizeFoodName(name) {
  return normalizeSearchText(name).replace(/\s+/g, " ").trim();
}

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function groupLabel(groupId) {
  const group = ALL_GROUPS.find(g => g.id === groupId);
  return group ? group.label : "Sonstiges";
}

// ---------- Lebensmittel: Nachschlagen ----------
const FOOD_BY_NAME = new Map(FOODS.map(f => [normalizeFoodName(f.n), f]));
FOODS.forEach(prepareFood);

let customFoods = [];
let onlineFoods = [];

// Suchtext einmal vorbereiten: Name, Suchwörter, Gruppe, Nuss-Hinweis.
function prepareFood(food) {
  const extra = [];
  if (/[NP]/.test(food.flags || "")) extra.push("nuss nuesse nuts");
  extra.push(normalizeSearchText(groupLabel(food.group)));
  food.nameNorm = normalizeFoodName(food.n);
  food.hay = `${food.nameNorm} ${normalizeSearchText(food.tags || "")} ${extra.join(" ")}`;
  return food;
}

// Umbenannte Lebensmittel: alte Einträge, „Oft“ und Favoriten finden sie weiter unter dem alten Namen.
const FOOD_RENAMES = {"Dunkle Schokolade": "Dunkle Schokolade (Zartbitter)", "Glühwein": "Glühwein (Weihnachtsmarkt)"};
const FOOD_RENAME_KEYS = new Map(Object.entries(FOOD_RENAMES).map(([alt, neu]) => [normalizeFoodName(alt), normalizeFoodName(neu)]));

function foodByName(name) {
  const key = normalizeFoodName(name);
  return FOOD_BY_NAME.get(key) || customFoods.find(f => f.nameNorm === key) ||
    (FOOD_RENAME_KEYS.has(key) ? FOOD_BY_NAME.get(FOOD_RENAME_KEYS.get(key)) || null : null);
}

// Findet das Lebensmittel zu einem gespeicherten Eintrag ("… (Vorschlag)", "Suppe (Linsen, gekocht)" …).
function foodForEntryName(name) {
  const clean = String(name || "").replace(/ \((Vorschlag|Foto bestätigt)\)$/, "");
  const direct = foodByName(clean);
  if (direct) return direct;
  return FOODS.find(f => clean.endsWith(` (${f.n})`)) || null;
}

function baseEntryName(name) {
  const food = foodForEntryName(name);
  return food ? food.n : String(name || "").replace(/ \((Vorschlag|Foto bestätigt)\)$/, "");
}

// ---------- Gruppen und CO₂ schätzen (nur für freie Einträge, KI-Zutaten und Online-Produkte) ----------
// Getränke-Wörter nur als ganze Wörter bzw. ohne Fehltreffer: „Chocolate“ enthält „cola“,
// „Käseplatte“ enthält „latte“, „Wassermelone“ enthält „wasser“, „Beeren“ enthält „beer“,
// „Schwein“ endet auf „wein“, „Weintrauben“ beginnen mit „wein“.
// (Keine Rückwärts-Suche im Regex, damit es auch auf älteren iPhones läuft.)
const DRINK_RE = /pflanzendrink|hafermilch|haferdrink|sojadrink|sojamilch|mandeldrink|mandelmilch|plant-based-milk|kaffee|coffee|espresso|cappuccino|\blatte\b|macchiato|flat white|tee\b|\btea\b|saft(?!ig)|juice|schorle|wasser(?!melone|kastanie)|water(?!melon)|\blimo|\bcola\b|bier\b|biere\b|\bbeers?\b|(^|[^h]|[^c]h)wein\b|\bwines?\b|\bsekt\b|prosecco|champagner|cidre|likoer|schnaps|cocktail|aperol|spritz|radler|\bgin\b|tonic|\bhugo\b|wodka|vodka|\brum\b|whisk|mojito|caipirinha|sangria|shot\b|smoothie(?! ?bowl)|shake\b|^kakao\b(?! ?(pulver|nibs|butter|bohne))|trinkschokolade|heisse schokolade|hot chocolate|kombucha|beverage|getraenk|drink/;
// So sah die Erkennung früher aus – damit lassen sich alte Fehltreffer finden und korrigieren.
const OLD_DRINK_RE = /hafermilch|haferdrink|sojadrink|sojamilch|mandeldrink|mandelmilch|pflanzendrink|plant-based-milk|kaffee|coffee|espresso|cappuccino|latte|\btee\b|saft|juice|wasser|water|limo|cola|\bbier|beer|\bwein|rotwein|weisswein|wine|smoothie|beverage|getraenk|drink/;

// Wurde etwas früher fälschlich als Getränk erkannt (z. B. „Chocolate Cake“, „Müsli mit Haferdrink“),
// die richtige Gruppe liefern.
function correctedDrinkGroup(group, name) {
  if (group !== "getraenk") return null;
  if (!OLD_DRINK_RE.test(normalizeSearchText(name))) return null;
  const food = foodByName(name);
  if (food && !food.saved) return null; // Lebensmittel der App-Liste behalten ihre Gruppe
  const fixed = inferGroup(name);
  return fixed !== "getraenk" ? fixed : null;
}

// Zusammengesetzte Wörter, die sonst in die falsche Gruppe fallen, vor dem Erkennen auflösen:
// „Kichererbsen“ sind keine Erbsen, „Leberkäse“ ist kein Käse, „Zuckerschoten“ sind nichts Süßes,
// „Kirschtomaten“ kein Obst, „Thunfischsteak“ kein Rindfleisch, „Butternut“ keine Butter.
const NAME_REWRITES = [
  [/\bohne\s+[a-z]+(\s+(und|oder)\s+[a-z]+)?/g, " "], // „ohne Sahne“ zählt nicht
  [/(milch|laktose|lactose|zucker|gluten|alkohol|fett)frei[a-z]*/g, " "],
  [/kokos(nuss)?milch|coconut ?milk/g, "kokosmasse"],
  [/(hafer|soja|mandel|reis|cashew|erbsen|dinkel|hanf|haselnuss)(milch|drink)|\b(oat|soy|almond|rice) ?milk|plant-based-milk|milk-substitute/g, "pflanzendrink"],
  [/kichererbse/g, "kicher"],
  [/\b(vareniki|varenyky|wareniky|pirogi|pierogi)\b/g, "wareniki"],
  [/\bmett(broetchen|brot)/g, "$1 mett"],
  [/(haehnchen|huehnchen|huhn|puten|gefluegel|chicken)[ -]?hack/g, "$1"],
  [/(knoblauch|chili|kraeuter|trueffel|zitronen|basilikum)oel/g, "aromaoel"],
  [/(fisch|lachs|kabeljau|thunfisch|seelachs|forellen)[ -]?(frikadelle|bulette|baellchen|burger|kuechle|pflanzerl)/g, "$1 laibchen"],
  [/(linsen|bohnen|gemuese|tofu|soja|seitan|tempeh|veggie|vegan|kichern?|erbsen|halloumi|falafel)[ -]?burger/g, "$1 laibchen burger"],
  [/(linsen|bohnen|gemuese|tofu|soja|seitan|tempeh|veggie|vegan|kichern?|erbsen)[ -]?(kotelett|frikadelle|bulette|wurst|schnitzel|hack|baellchen|bratling|gyros|doener|kebab|nuggets?)/g, "$1 laibchen"],
  [/(hafer|soja|kokos|reis|dinkel|mandel)[ -]?(kochcreme|sahne|cuisine|cream|creme)/g, "pflanzensahne"],
  [/vegane?[rsn]? (kaese|kaesealternative)|kaesealternative|vegan cheese/g, "kaeseersatz"],
  [/barista/g, "pflanzendrink"],
  [/(gewuerz|essig|salz|senf|dill)gurke/g, "gurke"],
  [/bananenbluete/g, "bluetengemuese"],
  [/obstsalat|fruchtsalat|fruit ?salad/g, "obst"],
  [/tortilla ?wraps?|wraps? ?tortillas?|wraps? \(weizen\)/g, "tortilla"],
  [/zucker(schote|erbse)|kaiserschote|erbsenschote|snow ?peas?/g, "erbsenschote"],
  [/zuckermais/g, "mais"],
  [/suesskartoffel|sweet ?potato(es)?/g, "batate"],
  [/erdaepfel|erdapfel/g, "kartoffel"],
  [/(apfel|wein|kraeuter|himbeer|reis|sherry)essig|balsamico|apple cider vinegar/g, "essig"],
  [/honigmelone|cantaloupe|wassermelone|watermelon/g, "melone"],
  [/butternut/g, "kuerbis"],
  [/leberkaese|fleischkaese/g, "fleischlaib"],
  [/(kaese|quark|topfen)kuchen|cheesecake|kaesesahne/g, "quarkkuchen"],
  [/(fleisch|kirsch|cherry|cocktail|strauch|rispen|dattel|eier|roma|ochsenherz)tomate/g, "tomate"],
  [/(blumenkohl|sellerie|kohlrabi|kuerbis|aubergine|pilz|tofu|seitan|soja|gemuese|zucchini)[ -]?(steak|schnitzel)/g, "$1"],
  [/(thunfisch|lachs|fisch)[ -]?steak/g, "$1"],
  [/weintraube|weinbeere|\bgrapes?\b/g, "traube"],
  [/weinblaett/g, "rebenblaett"],
  [/erdnussbutter|peanut ?butter/g, "erdnussmus"],
  [/(reis|mais|dinkel|buchweizen)waffel/g, "$1cracker"],
  [/rice ?cakes?|reiskeks/g, "reiscracker"],
  [/eisbergsalat|kopfsalat|feldsalat|romanasalat|endiviensalat|eichblattsalat|lollo ros[a-z]*|pfluecksalat|blattsalat|salatherz|gruener salat/g, "lattich"],
  [/(kartoffel|nudel|pasta|reis|couscous|bulgur|quinoa|linsen|bohnen|kichern?|eier|thunfisch|wurst|fleisch|haehnchen|huehnchen)[ -]?salat/g, "$1 rohkostanteil"],
  [/zitronensaft|limettensaft|lemon juice/g, "zitronenwuerze"],
  [/(pizza|burger|doener|sushi|curry|grill|bbq)[ -]?(sauce|gewuerz|paste|pulver)/g, "wuerzsauce"],
  [/(soja|fisch|austern)[ -]?sauce|shoyu|tamari|teriyaki/g, "wuerzsauce"],
  [/suppenwuerze/g, "wuerze"],
  [/[a-z]*(bruehe|bouillon|fond\b)|\bstock\b/g, "bruehe"],
  [/suppengruen|suppengemuese/g, "gemuese"],
  [/(vollmilch|milch|zartbitter|edelbitter|bitter|nuss|nougat|weisse|dunkle|helle)[ -]?schokolade/g, "schokolade"],
  [/(milch|sahne|speise|soft|stiel|vanille|schoko|erdbeer|frucht|joghurt|wasser|zitronen|nuss|pistazien|mango|himbeer|stracciatella)eis\b|eiscreme|ice ?cream|gelato/g, "speiseeis"],
  [/milchkaffee|milchschaum/g, "kaffee milch"],
  [/(butter|milch|laugen)(brezel|breze|broetchen|brot|toast|croissant|zopf|keks|stange)/g, "$2"],
  [/eiernudel|eierspaetzle|eierteigware/g, "nudel"],
  [/dicksaft/g, "sirup"],
  [/schoko ?(muesli|musli|flakes|porridge)/g, "$1"],
  [/nachos/g, "chips"],
  [/\beis\b/g, "speiseeis"],
  // „Erdbeerjoghurt“ ist ein Joghurt, „Joghurt mit Erdbeeren“ ein Gericht aus beidem
  [/(erdbeer|himbeer|heidelbeer|beeren|kirsch|pfirsich|mango|bananen?|frucht|vanille|strawberry|raspberry|blueberry|cherry|peach|fruit)[ -]?(joghurt|yogh?urt|quark|skyr|kefir|buttermilch|milch)/g, "$2"],
  [/huehnerei/g, "ei"],
  [/eiweiss(brot|broetchen)/g, "proteinbrot"],
  [/eiweiss ?(pulver|shake)/g, "proteinpulver"],
  [/studentenfutter|trail ?mix|nussmischung/g, "nussmischung"],
  [/mangold/g, "krautstiel"],
  [/burger[ -]?patty|\bpatty/g, "frikadelle"],
  [/bananenbrot|banana ?bread/g, "bananenkuchen"],
  [/(kartoffel|tortilla|gemuese|apfel|banane)[ -]?chips/g, "chips"],
  [/gruene ?bohne|green ?beans?|(brech|stangen|busch|kenia|prinzess|schnitt|wachs)bohne|fisole/g, "fisolen"],
  [/kaffeebohne/g, "kaffee"],
  [/kakao ?nibs|kakao ?pulver|backkakao/g, "kakaopulver"],
  [/(pizza|blaetter|muerbe|hefe|filo|brand|nudel)teig/g, "teig"]
];

// Gerichte, deren Zutaten im Namen nicht vorkommen: für die Wochenration und das CO₂ ergänzen.
// [Muster, Grundzutaten, Fleisch/Fisch (wenn nichts anderes im Namen steht), vegetarischer Ersatz,
//  Wörter, die bei diesem Gericht auf die vegetarische Variante deuten]
const DISH_WORDS = [
  [/bolognese/, "tomate", "hackfleisch", "", /pilz|gemuese/],
  [/carbonara/, "ei kaese", "speck", ""],
  [/lasagne/, "nudel tomate kaese", "hackfleisch", "gemuese", /spinat|gemuese|kuerbis|pilz|zucchini/],
  [/chili con carne/, "bohne tomate", "hackfleisch", "mais"],
  [/chili sin carne/, "bohne tomate mais", "", ""],
  [/gulasch/, "zwiebel paprika", "rind", "pilz", /pilz|kuerbis|kartoffel/],
  [/maultasche/, "teig spinat", "wurst", ""],
  [/shakshuka/, "ei tomate paprika", "", ""],
  [/pelmeni|ravioli|tortellini|teigtasche|piroggen/, "teig", "hackfleisch", "", /kaese|quark|topfen|kartoffel|pilz|spinat|kraut|kohl|kirsch|beere|erdbeer|frucht|obst|pflaume|aprikose|apfel|suess/],
  // Wareniki sind fast immer vegetarisch: ohne genannte Füllung Kartoffel/Quark annehmen, nicht Hackfleisch
  [/wareniki(?!.*(pelmeni|fleisch|hack))/, "teig", "kartoffel quark", "", /kaese|quark|topfen|kartoffel|pilz|spinat|kraut|kohl|kirsch|beere|erdbeer|frucht|obst|pflaume|aprikose|apfel|suess/],
  [/dumpling|gyoza/, "teig kohl", "schwein", ""],
  [/doener|kebab|gyros/, "fladenbrot garnitur", "fleisch", "falafel"],
  [/burger/, "broetchen garnitur", "hackfleisch", "bohne"],
  [/kaesespaetzle|kasnocken|kaesnocken/, "spaetzle kaese zwiebel", "", ""],
  [/pizza|calzone/, "teig tomate kaese", "", ""],
  [/flammkuchen|tarte flambee/, "teig schmand zwiebel", "speck", ""],
  [/lorraine/, "", "speck", ""],
  [/quiche|\btarte\b/, "teig ei sahne", "", ""],
  [/zwiebelkuchen/, "teig zwiebel ei schmand", "speck", ""],
  [/sushi|\bmaki|nigiri/, "reis", "fisch", "gemuese", /avocado|gurke|gemuese/],
  [/guacamole/, "avocado tomate", "", ""],
  [/risotto/, "reis kaese", "", ""],
  [/paella/, "reis", "garnele huhn", "gemuese"],
  [/smoothie ?bowl|acai/, "banane beere joghurt", "", ""],
  [/^(?!.*(smoothie|acai)).*\bbowl/, "reis gemuese", "", ""],
  [/bibimbap/, "reis gemuese ei", "rind", "tofu"],
  [/nicoise/, "ei", "thunfisch", ""],
  [/olivier/, "kartoffel ei erbse mayo", "", ""],
  [/taboul|tabbouleh/, "petersilie tomate gurke", "", ""],
  [/ratatouille/, "zucchini aubergine paprika tomate oel", "", ""],
  [/lahmacun/, "teig tomate garnitur", "hackfleisch", "gemuese"],
  [/boerek|burek|goezleme/, "teig kaese spinat", "", ""],
  [/fruehlingsrolle/, "teig gemuese", "", ""],
  [/sommerrolle/, "reisnudel gemuese", "garnele", "tofu"],
  [/\bpho\b/, "suppe reisnudel", "rind", "tofu"],
  [/ramen/, "suppe nudel", "schwein", ""],
  [/bauernfruehstueck/, "kartoffel ei zwiebel", "speck", ""],
  [/strammer max/, "brot ei", "schinken", ""],
  [/toast hawaii/, "toast ananas kaese", "schinken", ""],
  [/croque/, "toast kaese", "schinken", ""],
  [/hot ?dog/, "broetchen", "wurst", ""],
  [/ceviche/, "fisch zitrone zwiebel", "", ""],
  [/caprese/, "tomate mozzarella", "", ""],
  [/bruschetta/, "brot tomate oel", "", ""],
  [/tzatziki/, "joghurt gurke", "", ""],
  [/gratin/, "sahne kaese", "", ""],
  [/sauerbraten/, "rind", "", ""],
  [/arrabbiata|napoli/, "tomate", "", ""],
  [/mac (and|n) cheese/, "nudel kaese", "", ""]
];
const VEGGIE_RE = /vegan|veggie|vegetar|linse|soja|tofu|seitan|tempeh|falafel|halloumi|bohne|laibchen/;
const MEAT_NAME_RE = /\brind|rinder|haehn|huhn|huehn|chicken|pute|schwein|lamm|hack|lachs|fisch|thun|garnele|wurst|speck|schinken|salami|\bwild|\breh|hirsch|\bente|\bgans|fleisch/;

// Name → Text, an dem Gruppen und CO₂ erkannt werden
const foodWordsCache = new Map();
function foodWordsOf(name) {
  const key = String(name || "");
  if (foodWordsCache.has(key)) return foodWordsCache.get(key);
  let t = normalizeSearchText(key.replace(/ \((Vorschlag|Foto bestätigt)\)$/, ""))
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // „Niçoise“ → „nicoise“
    .replace(/[-–\/]/g, " ");
  NAME_REWRITES.forEach(([re, to]) => { t = t.replace(re, to); });
  t = t.replace(/\s+/g, " ").trim();
  // Steht schon Fleisch oder Fisch im Namen („Pelmeni mit Hähnchen“), kein Hackfleisch dazudenken;
  // vegetarische Gerichte („Spinat-Lasagne“, „Veggie-Burger“) bekommen ihren Ersatz.
  const meat = MEAT_NAME_RE.test(t);
  const extra = DISH_WORDS.filter(([re]) => re.test(t)).map(([, base, withMeat, veg, hint]) => {
    const veggie = VEGGIE_RE.test(t) || (hint && hint.test(t));
    return [base, meat ? "" : (veggie ? veg : withMeat)].filter(Boolean).join(" ");
  }).filter(Boolean);
  if (extra.length) t = `${t} ${extra.join(" ")}`;
  if (foodWordsCache.size > 2000) foodWordsCache.clear();
  foodWordsCache.set(key, t);
  return t;
}

// Das Hauptwort steht vorne: „Müsli mit Haferdrink“ ist Müsli, „Ei, gebraten mit Öl“ ist Ei.
function headOf(t) {
  return t.split(/,| mit | auf | an | in | und | & | dazu | aus /)[0].trim() || t;
}

// Einzelne Lebensmittel: [Muster, Gruppe, kg CO₂e je kg]. Die erste passende Zeile zählt –
// genauere Wörter stehen deshalb oben (Würzsoßen vor Soja, Fisch vor Fleisch, Erdnuss vor Nuss).
// CO₂: Our World in Data / Poore & Nemecek (2018), wie in der Liste; gekochte Beilagen wie in der Liste.
const FOOD_RULES = [
  // Würzen und Soßen
  [/bruehe/, "sonst", 0.2],
  [/pflanzensahne|kaeseersatz/, "sonst", 1.5],
  [/pesto/, "sonst", 3.5],
  [/ketchup/, "sonst", 1.5],
  [/wuerzsauce|sauce|dressing|vinaigrette|hollandaise|senf|mustard|essig|vinegar|gewuerz|wuerze|\bsalz\b|\bsalt\b|\bpfeffer\b|backpulver|natron|\bhefe\b|trockenhefe|currypulver|paprikapulver/, "sonst", 1.2],
  // Getränke
  [/pflanzendrink/, "getraenk", 0.9],
  [/^kakao\b|trinkschokolade|heisse schokolade|hot chocolate|kakaomilch|schokomilch/, "getraenk", 3.4],
  [/latte|cappuccino|macchiato|flat white|milchshake|eiskaffee/, "getraenk", 2.3],
  [/espresso|ristretto/, "getraenk", 1.3],
  [/kaffee|coffee/, "getraenk", 0.5],
  [/smoothie(?! ?bowl)/, "getraenk", 1],
  [/saft(?!ig)|juice|nektar\b/, "getraenk", 0.9],
  [/schorle/, "getraenk", 0.35],
  [/bier\b|biere\b|\bbeers?\b/, "getraenk", 1.5],
  [/(^|[^h]|[^c]h)wein\b|\bwines?\b|\bsekt\b|prosecco|champagner|cidre/, "getraenk", 1.6],
  [/likoer|schnaps|cocktail|aperol|spritz|\bgin\b|tonic|\bhugo\b|wodka|vodka|\brum\b|whisk|mojito|caipirinha|sangria/, "getraenk", 2],
  [/radler/, "getraenk", 1.1],
  [/shot\b/, "getraenk", 1],
  [/shake[a-z ()]*(vegan|wasser|erbse|soja)|(erbse|soja|vegan)[a-z ]*shake/, "getraenk", 0.4],
  [/shake\b/, "getraenk", 2.5],
  [/tee\b|\btea\b/, "getraenk", 0.1],
  [/wasser(?!melone|kastanie)|water(?!melon)|\blimo|\bcola\b|kombucha|getraenk|beverage|drink/, "getraenk", 0.3],
  // Süßes
  [/kakaopulver/, "suess", 35],
  [/praline|konfekt|trueffel(?!pilz)|rocher|dominostein/, "suess", 15],
  [/brownie|schoko[a-z]* ?(kuchen|torte|muffin)|schokoladen?kuchen|chocolate ?cake/, "suess", 8],
  [/nutella|nougat|schokoaufstrich|schokocreme/, "suess", 5],
  [/sorbet/, "suess", 1],
  [/speiseeis|frozen yog/, "suess", 3.5],
  [/quarkkuchen/, "suess", 4],
  [/(mandel|pistazien|nuss|schoko|nougat|marzipan)[ -]?croissant/, "suess", 4.5],
  [/schnecke|kipferl|zimtstern|bienenstich|\bmohn|(apfel|quark|kirsch|pudding|nuss)tasche|makrone|baiser|eclair|windbeutel|amerikaner|florentiner|creme brulee/, "suess", 2.8],
  [/snickers|\bmars\b|twix|bounty|kit ?kat|knoppers|hanuta|duplo|balisto|toffifee|kinder ?(riegel|bueno|country)|yogurette/, "suess", 8],
  [/ritter ?sport|milka|lindt|after eight|raffaello/, "suess", 20],
  [/haribo|marshmallow|gruetze|kompott/, "suess", 2],
  [/kuchen|torte|\bcakes?\b|gebaeck|keks|biscuit|cookie|muffin|cupcake|waffel|pfannkuchen|pancake|crepe|kaiserschmarrn|donut|doughnut|berliner|krapfen|stollen|lebkuchen|spekulatius|plaetzchen|strudel|franzbroetchen|hefezopf|brioche|tiramisu|panna cotta|mousse|baklava|churro|nussecke|nussschnitte|plunder|dessert|pudding/, "suess", 2.8],
  [/schoko|chocolate|ueberraschungsei/, "suess", 20],
  [/riegel/, "suess", 2.8],
  [/gummi|bonbon|lakritz|marzipan|karamell|zucker|sugar|sirup|syrup|honig|marmelade|konfituere|gelee\b|candy|suessigkeit|sweets/, "suess", 2.2],
  [/chips|flips|popcorn|salzstange/, "suess", 2],
  // Hülsenfrüchte und Soja
  [/tofu|tempeh|seitan|sojaschnetzel|bratling/, "huelsen", 3],
  [/erbsenprotein|veganes? protein|(protein|eiweiss)[a-z]*[ (]+[a-z ,]*(erbse|vegan|soja|pflanzlich)|(erbse|vegan|soja|pflanzlich)[a-z ]*(protein|eiweiss)/, "huelsen", 4],
  [/kicher|chickpea|linse|lentil|edamame|hummus|falafel|lupine|bohne|kidney|\bbeans?\b|legume|huelsenfr|\bdal\b|dhal/, "huelsen", 1],
  [/soja|\bsoy|vegan|veggie|vegetarisch|fleischersatz/, "huelsen", 2],
  // Nüsse, Samen und Fette
  [/erdnuss|erdnuesse|peanut/, "nuesse", 3.2],
  [/kokos|coconut/, "nuesse", 2.5],
  [/olivenoel|olive oil/, "nuesse", 6],
  [/oel\b|\boils?\b/, "nuesse", 3.5],
  [/margarine|pflanzenfett|schmalz|mayo|remoulade|aioli/, "nuesse", 3],
  [/oliven|\bolives?\b/, "nuesse", 1.5],
  [/nussmischung|mandel|almond|walnuss|walnuesse|cashew|haselnuss|haselnuesse|pistaz|pekan|macadamia|paranuss|pinienkern|\bnuss|nuesse|\bnuts?\b|nussmus|tahin|sesam|chia|leinsamen|hanfsamen|kuerbiskern|sonnenblumenkern|\bseeds?\b/, "nuesse", 1.5],
  // Fisch vor Fleisch („Thunfisch“, „Fischfrikadelle“)
  [/garnele|shrimp|prawn|crevette|scampi|krabbe|hummer|languste|crustacean/, "fisch", 10],
  [/lachs|salmon|thun|tuna/, "fisch", 4],
  [/fisch|\bfish|kabeljau|seelachs|dorsch|forelle|hering|makrele|sardine|sardelle|anchovi|scholle|zander|tilapia|pangasius|barsch|muschel|tintenfisch|calamar|oktopus|seafood|matjes|surimi/, "fisch", 2],
  // Fleisch
  [/lamm|lamb|ziegenfleisch|zicklein/, "fleisch", 39.7],
  [/schwein|pork|kassler|spanferkel/, "fleisch", 12.3],
  [/haehn|huhn|huehn|chicken|pute|turkey|gefluegel|poultry|\bente\b|\benten|\bgans\b|gaense|wachtel/, "fleisch", 9.9],
  [/\brind|rinder|beef|steak|kalb|veal|roastbeef|tafelspitz|gulasch|entrecote/, "fleisch", 60],
  [/hackfleisch|\bhack\b|gehacktes|\bmett\b|frikadelle|bulette|fleischpflanzerl|hackbaellchen|koettbullar|meatballs?|cevapcici/, "fleisch", 36],
  [/salami|schinken|wurst|wuerst|wiener|sausage|speck|bacon|fleischlaib|kotelett|schnitzel|gyros|aufschnitt|mortadella|chorizo|pancetta|prosciutto|nuggets?/, "fleisch", 12.3],
  [/fleisch|\bmeats?\b|\bwild|\breh|hirsch|kaninchen|innereien|\bleber\b|pinkel|roulade/, "fleisch", 15],
  // Eier
  [/\bei\b|\beier|eigelb|eiweiss|eiklar|ruehrei|spiegelei|omelett|frittata|\beggs?\b|pochiert/, "ei", 4.7],
  // Milchprodukte
  [/proteinpulver|whey|molkenprotein|casein/, "milch", 10],
  [/butter(?!milch)|ghee/, "milch", 12],
  [/huettenkaese|cottage|ricotta/, "milch", 4],
  [/camembert|\bbrie\b|halloumi|feta|mozzarella|burrata|hirtenkaese|schafskaese|ziegenkaese|frischkaese|cream ?cheese|mascarpone/, "milch", 9],
  [/kaese|cheese|parmesan|\bgrana\b|pecorino|emmental|gouda|cheddar|appenzeller|edamer|tilsiter|raclette|gruyere|comte|manchego/, "milch", 12],
  [/sahne|\bcream\b|rahm|schmand|smetana|creme fraiche|sauerrahm/, "milch", 6],
  [/milchreis|griessbrei/, "milch", 2.8],
  [/joghurt|yogurt|yoghurt|quark|topfen|skyr|kefir|ayran|lassi|buttermilch|milch|milk|dairy|dairies|molke/, "milch", 3.15],
  // Getreide und Kartoffeln (gekochte Beilagen wie in der Liste)
  [/(reis|rice)[a-z ()]*(trocken|roh|ungekocht|dry|uncooked)|(trocken|roh|ungekocht)[a-z ]*reis/, "getreide", 4.45],
  [/reiscracker|maiscracker|dinkelcracker|buchweizencracker/, "getreide", 4.45],
  [/(^|[^a-z])reis|(basmati|jasmin|vollkorn|natur|wild|brat|langkorn|rund|parboiled|sushi|gemuese|curry|tomaten|huehner)reis|\brice\b/, "getreide", 1.5],
  [/hafer|\boats?\b|porridge|muesli|granola|cornflakes|cerealien|cereals?\b|flocken/, "getreide", 2],
  [/pommes|fries|kroketten|roesti|bratkartoffel/, "getreide", 1],
  [/germknoedel|dampfnudel|buchtel|rohrnudel/, "suess", 2.5],
  [/kartoffelpueree|\bpueree\b|kartoffelbrei|kartoffelstampf|gnocchi|knoedel|kloesse|\bkloss|schupfnudel/, "getreide", 0.8],
  [/kartoffel|potato|batate/, "getreide", 0.45],
  [/staerke|starch/, "getreide", 1.4],
  [/croissant/, "getreide", 3.5],
  [/brot|broetchen|toast|baguette|ciabatta|semmel|schrippe|weckle|bagel|\bpita|fladenbrot|tortilla|knaecke|zwieback|brezel|\bbreze\b|laugen|bread|\bbuns?\b/, "getreide", 1.6],
  [/nudel|pasta|spaghetti|penne|fusilli|tagliatelle|makkaroni|maccheroni|farfalle|rigatoni|linguine|orecchiette|spaetzle|ramen|udon|soba|noodles?/, "getreide", 1.2],
  [/couscous|bulgur|quinoa|hirse|buchweizen|amarant|polenta|griess|graupen|freekeh|\bteig\b|cracker/, "getreide", 0.8],
  [/mehl|flour|dinkel|roggen|weizen|gerste|getreide|grain/, "getreide", 1.4],
  // Obst (getrocknetes zuerst)
  [/dattel|rosine|sultanine|raisin|trockenobst|cranberr/, "obst", 1.5],
  [/apfel|aepfel|\bapples?\b|banane|banana|beere|berry|berries|orange|mandarine|clementine|satsuma|grapefruit|pomelo|zitrone|limette|\blemons?\b|\blimes?\b|birne|\bpears?\b|traube|kiwi|mango|ananas|pineapple|pfirsich|peach|nektarine|aprikose|apricot|marille|pflaume|zwetsch|\bplums?\b|kirsch|cherr|melone|melon|feige|\bfigs?\b|\bdates?\b|granatapfel|pomegranate|papaya|maracuja|passionsfrucht|litschi|lychee|\bkaki\b|physalis|rhabarber|quitte|holunder|obst|frucht|fruit/, "obst", 0.9],
  // Gemüse
  [/avocado/, "gemuese", 2.5],
  [/gemuese|vegetables?|veggies?|salat|salad|lattich|rucola|rauke|spinat|spinach|krautstiel|kohl|brokkoli|broccoli|wirsing|kraut|kimchi|pak ?choi|tomate|tomato|gurke|cucumber|paprika|zucchini|aubergine|kuerbis|pumpkin|squash|karotte|moehre|carrot|ruebe|ruebli|rote bete|\bbete\b|pastinake|petersilienwurzel|sellerie|celery|fenchel|lauch|porree|zwiebel|onion|schalotte|knoblauch|garlic|ingwer|ginger|radieschen|rettich|spargel|asparagus|pilz|champignon|mushroom|pfifferling|shiitake|erbse|\bpeas?\b|\bmais|\bcorn\b|fisolen|okra|artischocke|chili|peperoni|jalapeno|kraeuter|petersilie|basilikum|schnittlauch|koriander|\bdill\b|minze|rosmarin|thymian|oregano|\bherbs?\b|sprossen|keimlinge|bambus|algen|\bnori\b|seetang|wakame|rebenblaett|bluetengemuese|ajvar|salsa/, "gemuese", 0.6]
].map(([re, group, co2]) => ({re, group, co2}));

function foodRule(t) {
  return FOOD_RULES.find(rule => rule.re.test(t)) || null;
}

// Typisches CO₂ einer Gruppe, wenn der Name nichts Genaueres verrät (kg CO₂e je kg)
const GROUP_CO2 = {gemuese: 0.6, obst: 0.9, getreide: 1.4, huelsen: 1.2, nuesse: 2, milch: 4, ei: 4.7, fleisch: 15, fisch: 3, suess: 2.8, getraenk: 0.5, sonst: 1.2};
function groupCo2(group, t) {
  const rule = FOOD_RULES.find(r => r.group === group && r.re.test(t));
  return rule ? rule.co2 : (GROUP_CO2[group] || 2.5);
}

// Teig-Gerichte (Waffeln, Pfannkuchen, Muffins …) mit Gemüse, Käse, Fleisch oder Fisch im Namen sind herzhaft.
const BATTER_RE = /waffel|pfannkuchen|pancake|crepe|palatschinken|puffer|fritter|blini|muffin|kuchen|galette|tarte|quiche/;
const SAVORY_RE = /brokkoli|zucchini|spinat|karotte|moehre|kuerbis|paprika|tomate|gemuese|kraeuter|lauch|zwiebel|blumenkohl|pilz|champignon|aubergine|kohl|spargel|erbse|mais|kartoffel|kaese|feta|parmesan|mozzarella|halloumi|schinken|speck|lachs|thunfisch|haehn|huhn|lauchzwiebel|herzhaft|deftig/;
function savoryBatterName(t) {
  const words = foodWordsOf(t);
  return BATTER_RE.test(words) && SAVORY_RE.test(words) && !/schoko|zucker|apfel|banane|beere|kirsch|zimt|vanille|nuss|karottenkuchen|kuerbiskuchen|moehrenkuchen|ruebli/.test(words);
}

// Bestandteile im Namen eines Gerichts. w = Gewicht des Bestandteils (Fleisch, Käse und Ei sind meist
// kleinere Mengen als Gemüse oder Beilage); main = zählt als eigener Bestandteil (Öl, Kräuter oder
// Garnitur allein machen noch kein Gericht).
const NAME_PARTS = [
  {re: BATTER_RE, shares: {getreide: .5, ei: .3, milch: .2}, w: 1, main: true, co2: 2.7},
  {re: /suppe|soup|eintopf|\bstew\b/, shares: {}, w: 1.5, main: true, co2: 0.2}, // Brühe bzw. Wasser
  {re: /avocado|gemuese|vegetables?|salat|salad|lattich|rucola|spinat|krautstiel|brokkoli|zucchini|karotte|moehre|kuerbis|paprika|tomate|gurke|zwiebel|lauch|blumenkohl|kohl|wirsing|kraut|pilz|champignon|aubergine|spargel|erbse|fisolen|\bmais|rote bete|sellerie|fenchel|pak ?choi|radieschen/, shares: {gemuese: 1}, w: 1, main: true},
  {re: /kraeuter|petersilie|basilikum|schnittlauch|koriander|\bdill\b|minze|\bherbs?\b/, shares: {gemuese: 1}, w: .15, main: false, co2: 0.6},
  {re: /garnitur|rohkostanteil/, shares: {gemuese: 1}, w: .25, main: false, co2: 2}, // Salatblatt, Gurke, Dressing
  {re: /kartoffel|batate|potato|pommes|nudel|pasta|spaghetti|penne|(^|[^a-z])reis|(basmati|jasmin|vollkorn|wild)reis|\brice\b|brot|broetchen|toast|baguette|tortilla|\bteig\b|\bwrap|bagel|knaecke|\bpita|fladenbrot|semmel|brezel|croissant|kloss|kloesse|quinoa|bulgur|couscous|hafer|\boats?\b|muesli|granola|porridge|polenta|knoedel|gnocchi|spaetzle/, shares: {getreide: 1}, w: 1, main: true},
  {re: /kaese|cheese|quark|feta|mozzarella|halloumi|joghurt|yog|skyr|ricotta|parmesan|sahne|rahm|schmand|creme fraiche|\bcream\b|milch/, shares: {milch: 1}, w: .6, main: true},
  {re: /butter(?!milch)/, shares: {milch: 1}, w: .1, main: false, co2: 12},
  {re: /\bei\b|\beier|omelett|ruehrei|frittata|spiegelei/, shares: {ei: 1}, w: .8, main: true},
  {re: /lachs|thun|fisch|\bfish|garnele|shrimp|krabbe|kabeljau|seelachs|forelle|hering|matjes|makrele|tintenfisch|scampi|muschel/, shares: {fisch: 1}, w: .6, main: true},
  {re: /\brind|rinder|beef|haehn|huhn|huehn|chicken|pute|schwein|pork|lamm|hack|speck|schinken|wurst|salami|frikadelle|fleisch|steak|bacon|schnitzel|kotelett|gyros|\bmett\b|pinkel|\bwild|\breh|hirsch|\bente\b|\bgans/, shares: {fleisch: 1}, w: .6, main: true},
  {re: /linse|kicher|bohne|tofu|hummus|falafel|tempeh|edamame|chickpea|lentil|\bbeans?\b/, shares: {huelsen: 1}, w: 1, main: true},
  {re: /apfel|aepfel|banane|beere|berry|kirsch|pflaume|mango|ananas|pfirsich|aprikose|traube|melone|orange|birne|kiwi|obst|frucht|fruit/, shares: {obst: 1}, w: 1, main: true},
  {re: /erdnuss|nuss|nuesse|mandel|walnuss|cashew|pinienkern|sesam|tahin|leinsamen|chia/, shares: {nuesse: 1}, w: .3, main: false},
  {re: /pesto/, shares: {nuesse: .5, milch: .2, gemuese: .3}, w: .3, main: true, co2: 3.5},
  {re: /pflanzendrink/, shares: {}, w: .8, main: true, co2: 0.9},
  {re: /oel\b|\boils?\b|mayo/, shares: {nuesse: 1}, w: .1, main: false}
];

// Bestandteile, ihre Gewichte und ihr CO₂ – null, wenn der Name keine Bestandteile verrät
function nameMix(t) {
  const parts = [];
  NAME_PARTS.forEach(part => {
    if (!part.re.test(t)) return;
    // Mehrere Treffer („Tintenfisch und Garnelen“): der höchste Wert zählt
    const hits = t.match(new RegExp(part.re.source, "g")) || [];
    const co2 = part.co2 != null ? part.co2 : Math.max(...hits.map(hit => (foodRule(hit.trim()) || {co2: GROUP_CO2[Object.keys(part.shares)[0]] || 2.5}).co2));
    parts.push({...part, co2});
  });
  if (!parts.length) return null;
  const total = parts.reduce((sum, p) => sum + p.w, 0);
  const shares = {};
  parts.forEach(part => Object.entries(part.shares).forEach(([group, value]) => {
    shares[group] = (shares[group] || 0) + value * part.w / total * 0.9;
  }));
  Object.keys(shares).forEach(g => { shares[g] = Math.round(shares[g] * 1000) / 1000; });
  // ~10 % bleiben für Wasser, Gewürze & Co. offen (≈ 0,5 kg CO₂e je kg)
  const co2 = parts.reduce((sum, p) => sum + p.co2 * p.w / total * 0.9, 0) + 0.05;
  return {shares, co2, mains: parts.filter(p => p.main).length, minors: parts.filter(p => !p.main).length};
}

// Grobe Aufteilung eines unbekannten Gerichts aus seinem Namen (nur, wenn nichts Besseres da ist).
function nameGroupShares(name) {
  const mix = nameMix(foodWordsOf(name));
  return mix && mix.mains >= 2 ? mix.shares : null; // ein einzelnes Wort reicht nicht für eine Aufteilung
}

// Anteile aus einer KI-Antwort ({gemuese: 0.4, …}) prüfen: nur Wochengruppen, zusammen höchstens 1.
function cleanShares(raw) {
  if (!raw || typeof raw !== "object") return null;
  const shares = {};
  FOOD_GROUPS.forEach(g => { const v = num(raw[g.id]); if (v > 0.01) shares[g.id] = v; });
  const sum = Object.values(shares).reduce((a, b) => a + b, 0);
  if (!sum) return null;
  const scale = sum > 1 ? 1 / sum : 1;
  Object.keys(shares).forEach(g => { shares[g] = Math.round(shares[g] * scale * 1000) / 1000; });
  return shares;
}

const DISH_RE = /suppe|soup|eintopf|\bstew\b|pizza|burger|lasagne|curry(?!pulver|paste|sauce|gewuerz)|auflauf|gratin|\bbowl|\bwrap|sandwich|doener|kebab|sushi|fertiggericht|\bmeals?\b|gulasch|ragout|geschnetzeltes|frikassee|risotto|paella|pelmeni|maultasche|ravioli|tortellini|dumpling|teigtasche|wareniki|piroggen|gyoza|empanada|quiche|flammkuchen|tarte flambee|zwiebelkuchen|guacamole|kaesespaetzle|bolognese|carbonara|chili con|chili sin|\bdal\b|dhal|shakshuka|tajine|moussaka|\bplov\b|pilaw|bibimbap|topf\b|meze|mezze|tapas|antipasti|ratatouille|calzone|lahmacun|boerek|burek|goezleme|fruehlingsrolle|sommerrolle|\bpho\b|ramen|bauernfruehstueck|strammer max|toast hawaii|croque|hot ?dog|kasnocken|kaesnocken|ceviche|caprese|bruschetta|tzatziki|sauerbraten|roulade|mac (and|n) cheese/;

function inferGroup(name) {
  const t = foodWordsOf(name);
  const head = headOf(t);
  if (DISH_RE.test(t)) return "gericht";
  const headRule = foodRule(head);
  // Würzsoßen und Getränke nach dem Hauptwort („Kaffee mit Milch“, „Gemüsebrühe“)
  if (headRule && (headRule.group === "sonst" || headRule.group === "getraenk")) return headRule.group;
  if (savoryBatterName(t)) return "gericht"; // „Brokkoli-Kräuter-Waffeln“ sind ein Gericht, nichts Süßes
  // Mehrere Bestandteile im Namen („Gemüse-Reis-Pfanne mit Ei“) = Gericht, das anteilig zählt.
  // Süßes Gebäck („Apfelkuchen“) bleibt Süßes.
  if (BATTER_RE.test(t)) return "suess";
  const mix = nameMix(t);
  if (mix && mix.mains >= 2) return "gericht";
  const rule = headRule || foodRule(t);
  return rule ? rule.group : "sonst";
}

// Grobe Schätzung in kg CO₂e je kg, wenn kein hinterlegter Wert vorhanden ist.
// Mit Anteilen (z. B. von der Foto-Erkennung) zählt jede Gruppe mit ihrem typischen Wert.
function estimateCO2PerKg(name, anteile) {
  const t = foodWordsOf(name);
  const shares = cleanShares(anteile);
  if (shares) {
    const total = Object.values(shares).reduce((a, b) => a + b, 0);
    const co2 = Object.entries(shares).reduce((sum, [group, value]) => sum + value * groupCo2(group, t), 0);
    return Math.round((co2 + Math.max(0, 1 - total) * 0.5) * 100) / 100;
  }
  const head = headOf(t);
  const headRule = foodRule(head);
  if (!headRule || !["getraenk", "sonst"].includes(headRule.group)) {
    const mix = nameMix(t);
    if (mix && (mix.mains >= 2 || (mix.mains >= 1 && mix.minors))) return Math.round(mix.co2 * 100) / 100;
  }
  const rule = headRule || foodRule(t);
  // „Cappuccino mit Hafermilch“: Milchkaffee-Wert ohne Kuhmilch
  if (rule && rule.group === "getraenk" && rule.co2 > 0.9 && /pflanzendrink/.test(t)) return 0.8;
  return rule ? rule.co2 : 2.5;
}

// So wurde CO₂ bis Dezember 2026 geschätzt – damit lassen sich alte, automatisch geschätzte Werte erkennen
// und mit der heutigen Schätzung neu rechnen (von Hand eingetragene Werte bleiben).
const OLD_CO2_RULES = [
  [/hafermilch|haferdrink|\boat|sojadrink|sojamilch|soy-?milk|mandeldrink|mandelmilch|plant-based-milk|pflanzendrink|milk-substitute/, 0.9],
  [/\brind|rinder|beef|steak|hackfleisch|kalb/, 60], [/lamm|lamb/, 39.7],
  [/schwein|pork|salami|schinken|wurst|wuerst|sausage|speck|bacon/, 12.3],
  [/haehn|huhn|huehn|chicken|pute|turkey|gefluegel|poultry/, 9.9], [/garnele|shrimp|prawn|crustacean/, 10],
  [/lachs|salmon|thun|tuna/, 4], [/fisch|\bfish|forelle|hering|seafood/, 2], [/\bei\b|\beier\b|\beggs?\b/, 4.7],
  [/erdnuss|peanut/, 3.23], [/feta|mozzarella|frischkaese|cream-cheese/, 8], [/kaese|cheese|parmesan|gouda|emmental/, 12],
  [/sahne|\bcream|rahm/, 6], [/joghurt|yogurt|yoghurt|quark|skyr|milch|milk|dairy|dairies/, 3.15],
  [/schoko|chocolate|kakao|cocoa/, 20], [/kaffee|coffee|espresso|cappuccino/, 0.6], [/tofu|tempeh|soja|soy/, 3],
  [/linse|lentil|kichererbse|chickpea|bohne|\bbeans?\b|hummus|legume|huelsenfr/, 1], [/\breis|rice/, 2.5], [/hafer/, 2.48],
  [/brot|bread|pasta|nudel|noodle|mehl|flour|cereal|muesli|getreide|keks|biscuit|kuchen|cake|gebaeck/, 1.6],
  [/kartoffel|potato|karotte|carrot/, 0.45], [/\bnuss|nuesse|\bnuts?\b|mandel|almond|cashew|pistaz|kern|samen|seed/, 1.5],
  [/oel\b|\boils?\b/, 4], [/gemuese|vegetable|salat|salad|tomate|gurke|paprika|spinat|brokkoli|zucchini|pilz|mushroom/, 0.7],
  [/obst|frucht|fruit|apfel|apple|banane|beere|berry|orange|saft|juice/, 0.9], [/\bwein|wine|\bbier|beer/, 1.5],
  [/wasser|water|\btee\b|\btea\b|getraenk|beverage|drink|limo|cola/, 0.4]
];
function oldEstimateCO2PerKg(name) {
  const t = normalizeSearchText(name);
  if (/butter/.test(t) && !/buttermilch|nuss/.test(t)) {
    const before = OLD_CO2_RULES.slice(0, 10).find(([re]) => re.test(t));
    return before ? before[1] : 12;
  }
  const hit = OLD_CO2_RULES.find(([re]) => re.test(t));
  return hit ? hit[1] : 2.5;
}

function inferGrams(unit) {
  const text = String(unit || "");
  const match = text.match(/(\d+(?:[.,]\d+)?)\s*(g|ml)\b/i);
  if (match) return parseFloat(match[1].replace(",", "."));
  const liter = text.match(/(\d+(?:[.,]\d+)?)\s*l\b/i);
  if (liter) return parseFloat(liter[1].replace(",", ".")) * 1000;
  if (/stück/i.test(text)) return 100;
  if (/tasse/i.test(text)) return 200;
  if (/\bel\b/i.test(text)) return 10;
  return 100;
}

// ---------- Rechnen ----------
function scaleFood(food, grams) {
  const amount = Math.max(0, num(grams));
  const entry = {
    n: food.n,
    u: `${Math.round(amount)} ${food.liquid ? "ml" : "g"}`,
    k: food.k100 * amount / 100,
    p: food.p100 * amount / 100,
    c: food.co2 * amount,
    group: food.group,
    grams: amount,
    v: ENTRY_VERSION,
    src: food.src || "liste"
  };
  if (food.co2est) entry.est = 1;
  // Bei Gerichten die Zusammensetzung mitspeichern – so zählt es in der Woche auch dann noch,
  // wenn das Gericht später geändert oder gelöscht wird (z. B. KI-Rezepte).
  const shares = dishGroupShares(food) || aliasShares(food.n);
  if (shares) entry.anteile = shares;
  return entry;
}

function formatFoodValues(food, grams) {
  const scaled = scaleFood(food, grams);
  return `${gCO2(scaled.k)} kcal · ${dec1(scaled.p)} g Protein · ${food.co2est ? "≈ " : ""}${gCO2(scaled.c)} g CO₂`;
}

// ---------- Korrigierte Gerichte: alte Einträge nachrechnen ----------
// Werte, die früher in der Liste standen (je 100 g: kcal, Protein, CO₂ in kg/kg), bevor sie korrigiert wurden.
// Ein Eintrag, der noch genau diese alten Werte trägt, kam aus der Liste und wurde nicht von Hand geändert –
// er bekommt beim Laden die heutigen Werte. Von Hand geänderte Einträge bleiben, wie sie sind.
const OLD_FOOD_VALUES = {
  "Apfel": [52.8, 0, 0.43],
  "Butter": [750, 0, 12],
  "Linsen-Kotelett (rote Linsen)": [155, 7.7, 0.6],
  "Spaghetti mit Linsen-Bolognese": [130, 6, 0.9],
  "Spaghetti mit Tomatensauce": [130, 4.5, 0.9],
  "Pasta mit Pesto": [190, 6, 1.5],
  "Falafel im Brot": [220, 8, 1.3],
  "Chili sin Carne": [95, 5.5, 1.1],
  "Linsensuppe": [85, 5, 0.9],
  "Linsen-Dal mit Reis": [130, 5.5, 1.2],
  "Gemüsecurry mit Reis": [125, 3, 1.4],
  "Bananenblüten-Curry (ohne Reis)": [90, 2, 1.2],
  "Kichererbsen-Curry mit Reis": [135, 5, 1.3],
  "Gebratener Reis mit Gemüse": [150, 3.5, 1.3],
  "Gebratene Nudeln mit Gemüse": [150, 5, 1],
  "Gemüsesuppe": [35, 1.5, 0.6],
  "Tomatensuppe": [50, 1.2, 1.3],
  "Kartoffelsuppe": [60, 1.8, 0.7],
  "Kürbissuppe (mit Sahne)": [60, 1, 1.2],
  "Ratatouille": [60, 1.2, 0.8],
  "Kartoffeln mit Kräuterquark": [95, 5.5, 1.45],
  "Sushi vegetarisch": [140, 3, 1.3],
  "Wrap mit Gemüse und Hummus": [190, 6, 1.1],
  "Gemischter Salat mit Dressing": [60, 1.2, 0.8],
  "Couscous-Salat / Taboulé": [140, 3.5, 0.9],
  "Linsensalat": [140, 7, 1],
  "Brot mit Hummus und Gemüse": [190, 7, 1.2],
  "Müsli mit Haferdrink und Obst": [120, 3, 1.05],
  "Kinder Überraschung Maxi (Milchschokolade)": [579, 8.8, 20]
};

// Automatisch geschätztes CO₂ eines frei eingetragenen oder per Foto erkannten Eintrags mit der heutigen
// Schätzung neu rechnen – nur, wenn der Wert noch genau der alten Schätzung entspricht (nicht von Hand geändert).
function reestimatedCo2(e, grams) {
  if (!e.est || e.man) return null;
  const food = foodForEntryName(e.n);
  if (food && !food.saved) return null; // Listen-Lebensmittel: Wert kommt aus der Liste
  const name = food ? food.n : baseEntryName(e.n);
  const old = oldEstimateCO2PerKg(name) * grams;
  const close = (a, b) => Math.abs(a - b) <= Math.max(1, b * 0.02);
  if (!close(num(e.c), old)) return null;
  const now = estimateCO2PerKg(name, e.anteile) * grams;
  return close(now, old) ? null : now;
}

function correctedEntryValues(e) {
  const grams = num(e.grams);
  if (!(grams > 0)) return null;
  const c = reestimatedCo2(e, grams);
  if (c != null) return {c};
  if (/frei eingegeben/.test(String(e.u || ""))) return null;
  const food = foodForEntryName(e.n);
  const old = food && OLD_FOOD_VALUES[food.n];
  if (!old) return null;
  const close = (value, expected) => Math.abs(num(value) - expected) <= Math.max(1, expected * 0.02);
  if (!close(e.k, old[0] * grams / 100) || !close(e.c, old[2] * grams)) return null;
  const fixed = {k: food.k100 * grams / 100, p: food.p100 * grams / 100, c: food.co2 * grams};
  // Aufteilung für die Woche neu, außer sie wurde von Hand gesetzt (dann hat der Eintrag „m“).
  if (!e.m && food.group === "gericht") {
    const shares = dishGroupShares(food);
    if (shares) fixed.anteile = shares;
  }
  // Schon richtig (z. B. Apfel, Butter: alt und neu unterscheiden sich nur beim Eiweiß) → nichts tun,
  // sonst würde derselbe Eintrag bei jedem Start erneut „korrigiert“.
  const same = (a, b) => Math.abs(num(a) - num(b)) <= Math.max(0.05, Math.abs(num(b)) * 0.005);
  if (same(e.k, fixed.k) && same(e.p, fixed.p) && same(e.c, fixed.c)
    && (!fixed.anteile || JSON.stringify(e.anteile || null) === JSON.stringify(fixed.anteile))) return null;
  return fixed;
}

// Einmal beim Start: gespeicherte Tage mit alten Listenwerten nachrechnen und zurückschreiben,
// damit auch der Abgleich mit dem anderen Gerät die richtigen Werte bekommt.
function correctStoredEntries() {
  let count = 0;
  allStoredKeys().filter(key => /^mein-tag:\d{4}-\d{2}-\d{2}$/.test(key)).forEach(key => {
    const raw = readJson(key, []);
    if (!Array.isArray(raw)) return;
    let changed = false;
    const list = raw.map(e => {
      const fixed = e && typeof e === "object" ? correctedEntryValues({...e, grams: num(e.grams) || inferGrams(e.u)}) : null;
      if (!fixed) return e;
      changed = true;
      count++;
      return {...e, ...fixed};
    });
    if (changed) writeStoredValue(key, JSON.stringify(list));
  });
  // Still im Hintergrund – keine Meldung beim Öffnen der App.
  return count;
}

// Frei eingetragene und per Foto erkannte Einträge (ohne Listen-Lebensmittel und ohne eigene Aufteilung):
// Gruppe nach der heutigen Erkennung – so zählen alte „Kichererbsen“ bei den Hülsenfrüchten statt beim Gericht
// und „Leberkäse“ beim Fleisch statt bei der Milch.
function regroupedEntry(out) {
  if (out.anteile || !["frei", "foto"].includes(out.src)) return null;
  const food = foodForEntryName(out.n);
  if (food && (!food.saved || food.src !== "eigen" || food.anteile)) return null;
  const group = food ? food.group : inferGroup(baseEntryName(out.n));
  return group !== out.group ? group : null;
}

// Bringt einen gespeicherten Eintrag in die aktuelle Form.
// Einträge vor Version 2 hatten Gruppen aus einer Namens-Schätzung (Eier landeten bei Gemüse)
// und CO₂ wurde bei jedem Laden neu berechnet. Regel für diese Alt-Einträge:
//  - Gruppe: aus dem hinterlegten Lebensmittel, sonst neu geschätzt.
//  - CO₂: Listen-, Foto- und Vorschlags-Einträge nach heutigem Wert; frei Eingetragenes bleibt wie gespeichert.
//  - kcal/Protein: nur bei gekochtem Ei und Bier korrigiert (dort war die Basismenge falsch).
function normalizeEntry(entry) {
  if (!entry || typeof entry !== "object") return null;
  const out = {...entry, n: String(entry.n || "Eintrag"), k: num(entry.k), p: num(entry.p), c: num(entry.c)};
  out.grams = num(entry.grams) || inferGrams(entry.u);
  const fixedGroup = correctedDrinkGroup(out.group, baseEntryName(out.n));
  if (fixedGroup) { // z. B. „Chocolate Cake“ war als Getränk in ml gespeichert
    out.group = fixedGroup;
    out.u = String(out.u || "").replace(/\bml\b/g, "g");
  }
  const regrouped = regroupedEntry(out);
  if (regrouped) {
    if (out.group === "getraenk") out.u = String(out.u || "").replace(/\bml\b/g, "g");
    out.group = regrouped;
  }
  const corrected = correctedEntryValues(out);
  if (corrected) Object.assign(out, corrected);
  if (num(entry.v) >= ENTRY_VERSION) {
    if (!out.group) out.group = "sonst";
    return out;
  }
  const free = /frei eingegeben/.test(String(entry.u || ""));
  const food = foodForEntryName(out.n);
  out.group = food ? food.group : inferGroup(out.n);
  if (food && !free) {
    out.c = food.co2 * out.grams;
    if (/^(Ei, gekocht|Bier$)/.test(food.n) && out.grams !== 100) {
      out.k = food.k100 * out.grams / 100;
      out.p = food.p100 * out.grams / 100;
    }
  }
  return out;
}

// ---------- Eintrags-Kennungen (für den Abgleich zwischen Geräten) ----------
// Jeder Eintrag bekommt eine feste Kennung „id“ und einen Zeitpunkt „t“.
// Alte Einträge ohne Kennung bekommen eine, die sich aus Tag, Position und Inhalt ergibt –
// so erhält derselbe alte Eintrag auf Mac und Handy dieselbe Kennung und wird nicht doppelt gezählt.
const TOMBSTONE_KEY = "mein-tag-deleted"; // Kennungen gelöschter Einträge: {id: Zeitpunkt}

function hashText(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

function newEntryId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  return (Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
}

function ensureEntryIds(storageKey, list) {
  return list.map((e, i) => {
    if (!e || typeof e !== "object" || e.id) return e;
    return {...e, id: "a" + hashText(`${storageKey}|${i}|${e.n}|${e.u}|${e.k}|${e.p}|${e.grams || ""}`), t: e.t || 0};
  });
}

function readTombstones() {
  const stored = readJson(TOMBSTONE_KEY, {});
  return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
}

function rememberDeleted(entry) {
  if (!entry || !entry.id) return;
  const tombs = readTombstones();
  tombs[entry.id] = Date.now();
  writeStoredValue(TOMBSTONE_KEY, JSON.stringify(tombs));
}

function readDayEntries(d) {
  const key = dateKey(d);
  const raw = readJson(key, []);
  return Array.isArray(raw) ? ensureEntryIds(key, raw).map(normalizeEntry).filter(Boolean) : [];
}

async function loadDay(d) { return readDayEntries(d); }

async function saveDay(d, list) {
  const now = Date.now();
  list.forEach(e => { // direkt am Eintrag setzen, damit ein späteres Löschen die Kennung kennt
    if (!e.id) e.id = newEntryId();
    if (e.t === undefined) e.t = now;
    e.v = ENTRY_VERSION;
  });
  writeStoredValue(dateKey(d), JSON.stringify(list));
}

// Wird vom Abgleich aufgerufen, wenn neue Daten von einem anderen Gerät angekommen sind.
async function reloadFromStorage() {
  await loadState();
  renderAll();
}

async function loadSettings() { return {...DEFAULT_TARGETS, ...readJson(SETTINGS_KEY, {})}; }
async function saveSettings(s) { writeStoredValue(SETTINGS_KEY, JSON.stringify(s)); }
async function loadProfile() {
  const stored = readJson(PROFILE_KEY, {});
  const merged = {...DEFAULT_PROFILE, ...stored};
  if (!Array.isArray(merged.avoid)) merged.avoid = [];
  // 30.11.2026: Standard von 4 auf 3, 19.12.2026: auf 2 Portionen (Wunsch der Nutzerin). Einmalig umstellen;
  // gespeichert wird es mit der nächsten Profiländerung (kpStand merkt, dass es erledigt ist).
  if (stored.kpStand !== 2) { merged.kochPortionen = 2; merged.kpStand = 2; }
  return merged;
}
async function saveProfile(p) {
  writeStoredValue(PROFILE_KEY, JSON.stringify(p));
  avoidFoodCache = new WeakMap(); // Tausch-Vorschläge hängen auch von Allergien und Ernährungsweise ab
}
async function loadPrefs() {
  const stored = readJson(PREFS_KEY, null);
  return Array.isArray(stored) ? stored : [...DEFAULT_PREFS];
}
async function savePrefs(list) { writeStoredValue(PREFS_KEY, JSON.stringify(list)); }

// ---------- Eigene / gemerkte Lebensmittel ----------
function makeCustomFood(obj) {
  const recipe = obj.src === "rezept" && Array.isArray(obj.zutaten);
  const anteile = recipe ? null : cleanShares(obj.anteile);
  const mixed = anteile && Object.keys(anteile).length > 1;
  const group = recipe || mixed ? "gericht" : (ALL_GROUPS.some(g => g.id === obj.group) ? obj.group : "sonst");
  const liquid = group === "getraenk";
  const grams = Math.max(1, Math.round(num(obj.g) || 100));
  const unit = liquid ? "ml" : "g";
  const portions = recipe
    ? [{g: grams, label: `1 Portion (${grams} g)`, short: "1 Portion"}]
    : [{g: grams, label: `${grams} ${unit}`, short: `${grams} ${unit}`}];
  if (grams !== 100) portions.push({g: 100, label: `100 ${unit}`, short: `100 ${unit}`});
  return prepareFood({
    n: String(obj.n), group, k100: num(obj.k100), p100: num(obj.p100), co2: num(obj.co2),
    co2est: !!obj.co2est, flags: String(obj.flags || ""), liquid, portions,
    g: grams, u: portions[0].label, alt: "", saved: true,
    tags: recipe ? obj.zutaten.map(z => z.n).join(" ") : "",
    src: recipe ? "rezept" : (obj.src === "online" ? "online" : "eigen"),
    zutaten: recipe ? obj.zutaten.map(z => ({n: String(z.n), g: num(z.g)})) : undefined,
    port: recipe ? Math.max(1, num(obj.port) || 1) : undefined,
    gekocht: recipe && num(obj.gekocht) > 0 ? Math.round(num(obj.gekocht)) : undefined,
    anteile: mixed ? anteile : undefined
  });
}

function loadCustomFoods() {
  const stored = readJson(CUSTOM_KEY, []);
  // Doppelte Fleisch-Meze („Metze“, „Fleisch-Meze“ …) als gemerkte Einzel-Lebensmittel entfernen:
  // dafür gibt es „Meze mit Fleisch“ in der Liste. Eigene Gerichte mit Zutaten bleiben.
  const meatMezeCopy = o => o.src !== "rezept" && typeof DISH_ALIASES !== "undefined" &&
    DISH_ALIASES.some(([pattern, target]) => target === "Meze mit Fleisch" && pattern.test(normalizeFoodName(o.n)));
  const valid = Array.isArray(stored) ? stored.filter(o => o && o.n) : [];
  let fixed = valid.some(meatMezeCopy);
  customFoods = valid.filter(o => !meatMezeCopy(o)).map(o => {
    if (o.src === "rezept") return makeCustomFood(o);
    const next = {...o};
    const drink = correctedDrinkGroup(o.group, o.n);
    if (drink) next.group = drink; // war fälschlich ein Getränk (ml)
    // Selbst gemerkte Lebensmittel ohne Aufteilung: Gruppe nach der heutigen Erkennung
    // („Brokkoli-Waffeln“ waren Süßes, „Kichererbsen“ ein Gericht, „Leberkäse“ Milch)
    if (o.src !== "online" && !cleanShares(o.anteile)) next.group = inferGroup(o.n);
    // Automatisch geschätztes CO₂ (nicht von Hand eingetragen) mit der heutigen Schätzung
    const old = oldEstimateCO2PerKg(o.n);
    if (o.co2est && Math.abs(num(o.co2) - old) <= Math.max(0.01, old * 0.02)) next.co2 = estimateCO2PerKg(o.n, o.anteile);
    if (next.group !== o.group || Math.abs(num(next.co2) - num(o.co2)) > 0.01) fixed = true;
    return makeCustomFood(next);
  });
  if (fixed) persistCustomFoods();
}

function persistCustomFoods() {
  // Eigene Gerichte immer behalten; gemerkte Einzel-Lebensmittel höchstens 300.
  const recipes = customFoods.filter(f => f.src === "rezept");
  const others = customFoods.filter(f => f.src !== "rezept").slice(0, 300);
  const plain = [...recipes, ...others].map(f => {
    const row = {
      n: f.n, group: f.group, k100: f.k100, p100: f.p100, co2: f.co2, co2est: f.co2est ? 1 : 0,
      flags: f.flags, g: f.g, src: f.src
    };
    if (f.src === "rezept") { row.zutaten = f.zutaten; row.port = f.port; if (f.gekocht) row.gekocht = f.gekocht; }
    if (f.anteile) row.anteile = f.anteile;
    return row;
  });
  writeStoredValue(CUSTOM_KEY, JSON.stringify(plain));
}

function rememberFood(food) {
  if (FOOD_BY_NAME.has(food.nameNorm) || customFoods.some(f => f.nameNorm === food.nameNorm)) return;
  customFoods.unshift(makeCustomFood({
    n: food.n, group: food.group, k100: food.k100, p100: food.p100, co2: food.co2,
    co2est: food.co2est, flags: food.flags, g: food.g, src: food.src, anteile: food.anteile
  }));
  persistCustomFoods();
}

// Eigenes Lebensmittel speichern; gibt es schon eins mit dem Namen, werden seine Werte ersetzt.
// Eigene Gerichte (mit Zutaten) und Lebensmittel der App-Liste bleiben unangetastet.
function saveOwnFood(food) {
  if (FOOD_BY_NAME.has(food.nameNorm)) return false;
  const existing = customFoods.find(f => f.nameNorm === food.nameNorm);
  if (existing && existing.src === "rezept") return false;
  customFoods = customFoods.filter(f => f.nameNorm !== food.nameNorm);
  rememberFood(food);
  return true;
}

function forgetFood(food) {
  customFoods = customFoods.filter(f => f.nameNorm !== food.nameNorm);
  persistCustomFoods();
}

// ---------- Zustand ----------
let entries = [];
let targets = {...DEFAULT_TARGETS};
let profile = {...DEFAULT_PROFILE};
let prefs = [];
let selectedFood = null;
let foodSearchTimer = null;
let foodSearchRun = 0;
let activeCategory = "alle";
let currentList = [];
let freqMap = {};
let balanceOpen = -1; // welche Vorschlagskachel gerade aufgeklappt ist
let currentSuggestions = [];
let discoverOffset = 0;
let pendingImport = null;
// Die echte Textsuche braucht den eigenen Server (server.py). Auf GitHub Pages gibt es ihn nicht –
// dort sucht die App stattdessen über Kategorien und Marken (siehe requestOnlineProducts).
const STATIC_HOSTING = location.protocol === "file:" || /\.github\.io$/.test(location.hostname);
let proxyAvailable = !STATIC_HOSTING;
const onlineCache = new Map();

// ---------- Start ----------
async function init() {
  await loadState();
  setupListeners();
  renderAll();
}

async function loadState() {
  targets = await loadSettings();
  profile = await loadProfile();
  prefs = await loadPrefs();
  loadCustomFoods();
  correctStoredEntries();
  entries = await loadDay(currentDate);
}

function renderAll() {
  document.getElementById("tKcalIn").value = targets.kcal;
  document.getElementById("tProtIn").value = targets.prot;
  document.getElementById("tCO2In").value = targets.co2;
  fillProfileForm();
  renderAvoidChips();
  renderPrefs();
  renderCategoryChips();
  updateDateLabel();
  render();
  renderFoodList(document.getElementById("search").value);
  renderBackupInfo();
  if (currentView === "einkauf") renderShop();
  renderDishList();
  renderSavedRecipes();
  const pantryField = document.getElementById("pantryIn");
  if (pantryField && document.activeElement !== pantryField) pantryField.value = readJson(PANTRY_KEY, "") || "";
  renderPantryChips();
}

async function refreshDay() {
  entries = await loadDay(currentDate);
  updateDateLabel();
  render();
}

function updateDateLabel() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cd = new Date(currentDate);
  cd.setHours(0, 0, 0, 0);
  const diff = Math.round((cd - today) / 86400000);
  const opts = {weekday: "long", day: "numeric", month: "long"};
  let label;
  if (diff === 0) label = "Heute";
  else if (diff === -1) label = "Gestern";
  else if (diff === 1) label = "Morgen";
  else label = currentDate.toLocaleDateString("de-DE", {weekday: "long", day: "numeric", month: "short"});
  // Überschrift „Heute“/„Gestern“/Datum; Tag wechseln durch Wischen über die Kreise
  document.getElementById("dateLabel").textContent = currentDate.toLocaleDateString("de-DE", opts);
  heuteTitle = label;
  if (currentView === "heute") document.getElementById("viewTitle").textContent = label;
  document.getElementById("viewTitle").classList.toggle("to-today-title", currentView === "heute" && diff !== 0);
  document.getElementById("toToday").style.display = diff === 0 ? "none" : "";
  const tellerDay = document.getElementById("tellerDay");
  if (tellerDay) tellerDay.textContent = diff === 0 ? "Heute" : diff === -1 ? "Gestern" : `Am ${currentDate.toLocaleDateString("de-DE", {day: "numeric", month: "long"})}`;
  shownToday = dateKey(new Date());
  document.getElementById("todayLabel").textContent = currentDate.toLocaleDateString("de-DE", opts);
}

// ---------- Verlauf ----------
function getEntriesForLastDays(days) {
  const result = [];
  for (let offset = days - 1; offset >= 0; offset--) {
    const d = new Date(currentDate);
    d.setDate(currentDate.getDate() - offset);
    result.push({date: d, entries: readDayEntries(d)});
  }
  return result;
}

function buildFrequencyMap() {
  const map = {};
  getEntriesForLastDays(28).forEach(day => day.entries.forEach(e => {
    const name = baseEntryName(e.n);
    map[name] = (map[name] || 0) + 1;
  }));
  return map;
}

// ---------- Gerichte auf die Wochengruppen verteilen ----------
// Ein Gericht („Gemüsesuppe“) zählt in der Woche anteilig bei Gemüse, Getreide usw.
// Anteile kommen aus den eigenen Zutaten, aus recipes.js oder aus DISH_SHARES (geschätzt).
function dryFactor(name) {
  // Trockene Nudeln, Reis, Linsen wiegen gekocht etwa das 2,5-Fache – so passen sie zu den Wochenmengen.
  return /\(trocken\)/.test(String(name)) ? 2.5 : 1;
}

// Zutaten eines Gerichts (eigenes Gericht oder Rezept aus der Liste): [{name, grams}], sonst leer
function dishIngredients(food) {
  if (!food || food.group !== "gericht") return [];
  if (Array.isArray(food.zutaten) && food.zutaten.length) return food.zutaten.map(z => ({name: z.n, grams: num(z.g)}));
  const recipe = typeof RECIPES !== "undefined" ? RECIPES[food.n] : null;
  return recipe ? recipe.zutaten.map(z => ({name: z[0], grams: num(z[1])})) : [];
}

function dishGroupShares(food) {
  if (!food || food.group !== "gericht") return null;
  if (food.anteile) return food.anteile;
  let list = null, cooked = num(food.gekocht);
  if (Array.isArray(food.zutaten) && food.zutaten.length) list = food.zutaten.map(z => [z.n, z.g]);
  else if (typeof RECIPES !== "undefined" && RECIPES[food.n]) {
    list = RECIPES[food.n].zutaten.map(z => [z[0], z[1]]);
    cooked = num(RECIPES[food.n].gekocht);
  }
  else if (typeof DISH_SHARES !== "undefined" && DISH_SHARES[food.n]) return DISH_SHARES[food.n];
  if (!list) return null;
  const sums = {};
  let all = 0;
  list.forEach(([name, grams]) => {
    const ingredient = foodByName(name);
    const group = ingredient ? ingredient.group : inferGroup(name);
    const amount = num(grams) * dryFactor(name);
    all += amount;
    if (FOOD_GROUPS.some(g => g.id === group)) sums[group] = (sums[group] || 0) + amount;
  });
  const total = Math.max(1, cooked || all);
  const counted = Object.values(sums).reduce((a, b) => a + b, 0);
  const scale = counted > total ? total / counted : 1; // nie mehr als das Gericht selbst wiegt
  const shares = {};
  Object.entries(sums).forEach(([group, amount]) => { shares[group] = Math.round(amount / total * scale * 1000) / 1000; });
  return Object.keys(shares).length ? shares : null;
}

// Anteile über einen anderen Namen („Metze“ → „Meze mit Fleisch“), siehe DISH_ALIASES in foods.js.
function aliasShares(name) {
  if (typeof DISH_ALIASES === "undefined") return null;
  const key = normalizeFoodName(String(name || "").replace(/ \((Vorschlag|Foto bestätigt)\)$/, ""));
  const hit = DISH_ALIASES.find(([pattern]) => pattern.test(key));
  return hit ? dishGroupShares(foodByName(hit[1])) : null;
}

// Mit Schale gewogen (z. B. Edamame in der Schote): für die Wochenmengen zählt nur der essbare Teil.
function edibleShare(name) {
  if (typeof FOOD_EDIBLE === "undefined") return 1;
  const food = foodForEntryName(name);
  return food && FOOD_EDIBLE[food.n] > 0 ? FOOD_EDIBLE[food.n] : 1;
}

// Gramm je Wochengruppe für einen Eintrag; Gerichte ohne bekannte Zusammensetzung bleiben „gericht“.
function entryGroupGrams(e) {
  if (e.anteile) return sharesToGrams(e.anteile, e.grams); // auch selbst aufgeteilte Einträge
  const alias = aliasShares(e.n);
  if (alias) return sharesToGrams(alias, e.grams);
  // Ein bekanntes Gericht zählt nach seinen Zutaten – auch wenn der Eintrag (z. B. vom Foto) eine andere Gruppe hat
  const known = foodForEntryName(e.n);
  const knownShares = known && known.group === "gericht" ? dishGroupShares(known) : null;
  if (knownShares) return sharesToGrams(knownShares, e.grams);
  // Frei eingetragene Mahlzeiten landen oft bei „sonst“ – ab einer Mahlzeiten-Menge wie ein Gericht behandeln
  const savory = e.group === "suess" && savoryBatterName(normalizeSearchText(e.n)); // früher als Süßes gespeichert
  const meal = savory || e.group === "gericht" || (e.group === "sonst" && e.grams >= MEAL_MIN_GRAMS);
  if (!meal) return {[e.group]: e.grams * edibleShare(e.n) * dryFactor(e.n)};
  const similar = similarDishShares(e.n) || nameGroupShares(e.n);
  if (!similar) return {gericht: e.grams};
  return sharesToGrams(similar, e.grams);
}

const MEAL_MIN_GRAMS = 150;
// Gericht mit anderem Namen („Pelmeni“, „Pelmeni mit Rind“, „Kürbissuppe“): ähnliches Gericht aus der Liste nehmen.
// Alle wichtigen Wörter müssen passen; bei mehreren gewinnt der kürzeste Name.
const similarDishCache = new Map();
const SIMILAR_STOP = new Set(["mit", "und", "von", "vom", "zum", "zur", "der", "die", "das", "den", "ein", "bio", "neu", "alt", "aus", "fuer", "mix", "art", "nach", "ohne", "foto", "bestaetigt", "vorschlag", "portion", "teller", "selbst", "gemacht", "selbstgemacht", "hausgemacht", "eigene", "meine", "frisch", "dazu", "etwas", "gestern", "heute", "abend", "mittag"]);
function similarDishShares(name) {
  const clean = normalizeFoodName(String(name || "").replace(/ \((Vorschlag|Foto bestätigt)\)$/, ""));
  if (similarDishCache.has(clean)) return similarDishCache.get(clean);
  // „ohne Sahne“: das Wort nach „ohne“ darf nicht zum Treffer führen
  // Auch kurze Gerichtsnamen zählen („Pho mit Rind“ ist nicht irgendein Gericht mit Rind)
  const words = clean.replace(/\bohne\s+[a-z0-9]+/g, " ").split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !SIMILAR_STOP.has(w)).map(w => w.length > 4 ? w.replace(/(en|n|e|s)$/, "") : w);
  let best = null;
  if (words.length) {
    FOODS.forEach(f => {
      if (f.group !== "gericht" || !words.every(w => f.hay.includes(w))) return;
      if (!best || f.n.length < best.n.length) best = f;
    });
  }
  const shares = best ? dishGroupShares(best) : null;
  similarDishCache.set(clean, shares);
  return shares;
}

function sharesToGrams(shares, grams) {
  const out = {};
  Object.entries(shares).forEach(([group, share]) => { if (num(share) > 0) out[group] = grams * num(share); });
  return out;
}

function addGroupGrams(totals, e) {
  Object.entries(entryGroupGrams(e)).forEach(([group, grams]) => { totals[group] = (totals[group] || 0) + grams; });
}

function weeklyTotals() {
  const totals = {};
  const start = startOfWeek(currentDate);
  for (let offset = 0; offset < 7; offset++) {
    const d = new Date(start);
    d.setDate(start.getDate() + offset);
    readDayEntries(d).forEach(e => {
      addGroupGrams(totals, e);
    });
  }
  return totals;
}

// ---------- Bildchen für Lebensmittel ----------
const FOOD_EMOJI = [
  // Zuerst die genauen Fälle, damit z. B. „Cappuccino mit Hafermilch“ nicht als Müsli oder „Schwein“ nicht als Wein gilt.
  [/kaffee|cappuccino|espresso|latte macchiato/, "☕"], [/dattelriegel|powerriegel|energieriegel|proteinriegel|muesliriegel/, "🍫"], [/crumble/, "🥧"], [/bratling/, "🧆"], [/^(?!quark).*auflauf|ragout/, "🥘"], [/porridge|quinoa-brei|muesli|granola|cornflakes|overnight oats|haferflocken/, "🥣"],
  [/hafermilch|haferdrink|reisdrink/, "🥛"], [/pelmeni|wareniki|vareniki|varenyky|pierogi|maultasch|tortellini|ravioli/, "🥟"], [/meze|gyros-(pita|teller)/, "🥙"],
  [/veganes hack|sojaschnetzel/, "🫘"], [/currywurst|bratwurst|wuerstchen/, "🌭"], [/brezel|salzstange/, "🥨"],
  [/donut|berliner|krapfen/, "🍩"], [/lebkuchen|spekulatius|zimtstern|kipferl|keks|florentin/, "🍪"],
  [/kaesekuchen|obstkuchen|apfelkuchen|ruehrkuchen|streuselkuchen|bienenstich/, "🍰"],
  [/schnecke|teilchen|stollen|apfeltasche|dominostein/, "🥐"], [/milcheis|sorbet/, "🍨"], [/pudding/, "🍮"],
  [/gummibaer|zucker$/, "🍬"], [/milchschoko|schokolade mit nuess/, "🍫"], [/omelett|shakshuka|ruehrei|spiegelei/, "🍳"], [/salad\b|salade/, "🥗"],
  [/leberkaes/, "🥩"], [/bacon/, "🥓"], [/whey|proteinpulver/, "🥤"], [/peperoni/, "🌶️"], [/ingwer/, "🫚"],
  [/^oliven/, "🫒"], [/mayo/, "🫙"], [/margarine/, "🧈"], [/sirup/, "🍯"],
  [/granatapfel/, "🧃"], [/pfirsich|nektarine|aprikose/, "🍑"], [/kirsche/, "🍒"], [/melone/, "🍉"],
  [/tintenfisch|kalmar/, "🦑"], [/^lachs (mit|auf|in)/, "🐟"], [/syrniki|pfannkuchen/, "🥞"], [/quiche|galette|crumble/, "🥧"], [/lobio/, "🫘"], [/plov/, "🍚"],
  [/baellchen|frikadell/, "🧆"], [/croissant/, "🥐"],
  [/hafer|muesli|porridge|cornflakes|granola/, "🥣"], [/salat|taboul|bowl/, "🥗"], [/suppe|eintopf|chili/, "🍲"],
  [/curry|dal\b|masala/, "🍛"], [/pasta|spaghetti|nudel|lasagne|pesto|bolognese/, "🍝"], [/sushi|poke/, "🍣"],
  [/wrap|burrito|doener|kebab/, "🌯"], [/falafel|hummus/, "🧆"], [/pizza/, "🍕"], [/burger/, "🍔"],
  [/reis|risotto/, "🍚"], [/pommes|fritten/, "🍟"], [/kartoffel|puffer/, "🥔"], [/baguette/, "🥖"], [/brot|broetchen|toast|sandwich/, "🍞"],
  [/kaffee|cappuccino|espresso|latte/, "☕"], [/\btee\b/, "🍵"], [/bier/, "🍺"], [/sekt|prosecco/, "🥂"], [/^(?!.*schwein).*wein/, "🍷"],
  [/banane/, "🍌"], [/apfel/, "🍎"], [/birne/, "🍐"], [/erdbeer/, "🍓"], [/beere|himbeer|heidelbeer/, "🫐"], [/orange|mandarine|clementine/, "🍊"],
  [/traube/, "🍇"], [/zitrone/, "🍋"], [/kiwi/, "🥝"], [/ananas/, "🍍"], [/mango(?!ld)/, "🥭"], [/tomate|passata/, "🍅"], [/gurke|zucchini/, "🥒"],
  [/karotte|moehre/, "🥕"], [/brokkoli|kohl/, "🥦"], [/paprika/, "🫑"], [/spinat|rucola|mangold/, "🥬"], [/pilz|champignon/, "🍄"],
  [/zwiebel|knoblauch/, "🧅"], [/mais/, "🌽"], [/aubergine|ratatouille/, "🍆"], [/kuerbis/, "🎃"], [/avocado/, "🥑"],
  [/garnele|shrimp|olivier/, "🍤"], [/lachs|fisch|forelle|hering|thun|seelachs|makrele|sardine/, "🐟"],
  [/haehn|huhn|pute|chicken/, "🍗"], [/rind|steak|hack|schwein|schnitzel|fleisch|meze|souvlaki|gyros/, "🥩"], [/wurst|salami|schinken|speck/, "🥓"],
  [/\bei\b|\beier|ruehrei|omelett|shakshuka/, "🥚"], [/kaese|feta|mozzarella|parmesan|halloumi|tirokafteri/, "🧀"],
  [/kokos/, "🥥"], [/joghurt|skyr|quark|tzatziki|kefir|sahne|smetana|schmand|creme fraiche/, "🥛"], [/milch|drink/, "🥛"], [/butter/, "🧈"], [/tofu|tempeh|seitan/, "🫘"],
  [/linse|bohne|kichererbse|erbse/, "🫘"], [/nuss|nuesse|mandel|cashew|erdnuss/, "🥜"], [/gemuese/, "🥦"], [/oel\b|olivenoel/, "🫒"],
  [/schoko|kakao/, "🍫"], [/keks|kuchen|waffel|muffin|croissant/, "🥐"], [/\beis\b|eiscreme/, "🍨"], [/honig|marmelade/, "🍯"],
  [/riegel|chips|snack/, "🍪"], [/saft|nektar\b|schorle|limo|cola|smoothie/, "🧃"], [/wasser/, "💧"]
];
const GROUP_EMOJI = {gemuese: "🥦", obst: "🍎", huelsen: "🫘", getreide: "🌾", milch: "🧀", ei: "🥚", fleisch: "🥩", fisch: "🐟",
  nuesse: "🥜", gericht: "🍲", getraenk: "🥤", suess: "🍫", sonst: "🍽️"};
const HIMBEERE_SVG = '<svg class="em-svg" viewBox="0 0 64 64" aria-hidden="true"><circle cx="22" cy="19" r="6.6" fill="#a8103c"/><circle cx="21.3" cy="18.2" r="5.6" fill="#e2275f"/><circle cx="19.7" cy="16.5" r="1.7" fill="#ffc2d3"/><circle cx="32" cy="19" r="6.6" fill="#a8103c"/><circle cx="31.3" cy="18.2" r="5.6" fill="#e2275f"/><circle cx="29.7" cy="16.5" r="1.7" fill="#ffc2d3"/><circle cx="42" cy="19" r="6.6" fill="#a8103c"/><circle cx="41.3" cy="18.2" r="5.6" fill="#e2275f"/><circle cx="39.7" cy="16.5" r="1.7" fill="#ffc2d3"/><circle cx="17" cy="27" r="6.6" fill="#a8103c"/><circle cx="16.3" cy="26.2" r="5.6" fill="#e2275f"/><circle cx="14.7" cy="24.5" r="1.7" fill="#ffc2d3"/><circle cx="27" cy="27" r="6.6" fill="#a8103c"/><circle cx="26.3" cy="26.2" r="5.6" fill="#e2275f"/><circle cx="24.7" cy="24.5" r="1.7" fill="#ffc2d3"/><circle cx="37" cy="27" r="6.6" fill="#a8103c"/><circle cx="36.3" cy="26.2" r="5.6" fill="#e2275f"/><circle cx="34.7" cy="24.5" r="1.7" fill="#ffc2d3"/><circle cx="47" cy="27" r="6.6" fill="#a8103c"/><circle cx="46.3" cy="26.2" r="5.6" fill="#e2275f"/><circle cx="44.7" cy="24.5" r="1.7" fill="#ffc2d3"/><circle cx="14" cy="35" r="6.6" fill="#a8103c"/><circle cx="13.3" cy="34.2" r="5.6" fill="#e2275f"/><circle cx="11.7" cy="32.5" r="1.7" fill="#ffc2d3"/><circle cx="24" cy="35" r="6.6" fill="#a8103c"/><circle cx="23.3" cy="34.2" r="5.6" fill="#e2275f"/><circle cx="21.7" cy="32.5" r="1.7" fill="#ffc2d3"/><circle cx="34" cy="35" r="6.6" fill="#a8103c"/><circle cx="33.3" cy="34.2" r="5.6" fill="#e2275f"/><circle cx="31.7" cy="32.5" r="1.7" fill="#ffc2d3"/><circle cx="44" cy="35" r="6.6" fill="#a8103c"/><circle cx="43.3" cy="34.2" r="5.6" fill="#e2275f"/><circle cx="41.7" cy="32.5" r="1.7" fill="#ffc2d3"/><circle cx="50" cy="35" r="6.6" fill="#a8103c"/><circle cx="49.3" cy="34.2" r="5.6" fill="#e2275f"/><circle cx="47.7" cy="32.5" r="1.7" fill="#ffc2d3"/><circle cx="18" cy="43" r="6.6" fill="#a8103c"/><circle cx="17.3" cy="42.2" r="5.6" fill="#e2275f"/><circle cx="15.7" cy="40.5" r="1.7" fill="#ffc2d3"/><circle cx="28" cy="43" r="6.6" fill="#a8103c"/><circle cx="27.3" cy="42.2" r="5.6" fill="#e2275f"/><circle cx="25.7" cy="40.5" r="1.7" fill="#ffc2d3"/><circle cx="38" cy="43" r="6.6" fill="#a8103c"/><circle cx="37.3" cy="42.2" r="5.6" fill="#e2275f"/><circle cx="35.7" cy="40.5" r="1.7" fill="#ffc2d3"/><circle cx="47" cy="43" r="6.6" fill="#a8103c"/><circle cx="46.3" cy="42.2" r="5.6" fill="#e2275f"/><circle cx="44.7" cy="40.5" r="1.7" fill="#ffc2d3"/><circle cx="23" cy="51" r="6.6" fill="#a8103c"/><circle cx="22.3" cy="50.2" r="5.6" fill="#e2275f"/><circle cx="20.7" cy="48.5" r="1.7" fill="#ffc2d3"/><circle cx="33" cy="51" r="6.6" fill="#a8103c"/><circle cx="32.3" cy="50.2" r="5.6" fill="#e2275f"/><circle cx="30.7" cy="48.5" r="1.7" fill="#ffc2d3"/><circle cx="42" cy="51" r="6.6" fill="#a8103c"/><circle cx="41.3" cy="50.2" r="5.6" fill="#e2275f"/><circle cx="39.7" cy="48.5" r="1.7" fill="#ffc2d3"/><circle cx="32" cy="57" r="6.6" fill="#a8103c"/><circle cx="31.3" cy="56.2" r="5.6" fill="#e2275f"/><circle cx="29.7" cy="54.5" r="1.7" fill="#ffc2d3"/><path d="M32 15 C26 15 19 17 13 14 C19 11 25 10 30 12 Z" fill="#3a9b40"/><path d="M32 15 C38 15 45 17 51 14 C45 11 39 10 34 12 Z" fill="#3a9b40"/><path d="M32 14 C29 10 25 7 22 5 C27 5 31 8 32 11 C33 8 37 5 42 5 C39 7 35 10 32 14 Z" fill="#4fbf55"/><path d="M31 12 L32 2 L33 12 Z" fill="#2e7d32"/></svg>';
// Auch für Rote Bete, Radieschen, Spargel, Pflaumen und Datteln gibt es kein (überall lesbares) Emoji
const emSvg = inner => `<svg class="em-svg" viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const ROTE_BETE_SVG = emSvg('<path d="M30 24 C27 14 20 8 13 7 C15 16 21 22 30 26 Z" fill="#4c9a3f"/><path d="M34 24 C37 14 44 8 51 7 C49 16 43 22 34 26 Z" fill="#4c9a3f"/><path d="M32 25 C29 16 29 9 32 3 C35 9 35 16 32 25 Z" fill="#62b552"/><path d="M32 22 C46 22 54 30 52 40 C50 50 38 54 33 62 L31 62 C26 54 14 50 12 40 C10 30 18 22 32 22 Z" fill="#8e1f4f"/><path d="M20 32 C22 28 26 27 29 27" stroke="#c4588a" stroke-width="3.5" stroke-linecap="round" fill="none"/>');
const RADIESCHEN_SVG = emSvg('<path d="M30 26 C26 16 18 11 11 11 C13 20 21 26 30 28 Z" fill="#4fa84a"/><path d="M34 26 C38 16 46 11 53 11 C51 20 43 26 34 28 Z" fill="#4fa84a"/><path d="M32 27 C28 18 28 10 32 3 C36 10 36 18 32 27 Z" fill="#66bf5b"/><path d="M32 25 C44 25 50 32 49 40 C48 48 38 52 32 53 C26 52 16 48 15 40 C14 32 20 25 32 25 Z" fill="#e0315f"/><path d="M22 47 C25 51 29 52 30 54 L32 63 L34 54 C35 52 39 51 42 47 C36 50 28 50 22 47 Z" fill="#fbeef2"/><path d="M22 35 C23 31 26 30 29 30" stroke="#f79ab4" stroke-width="3.5" stroke-linecap="round" fill="none"/>');
const SPARGEL_SVG = emSvg('<g transform="rotate(-14 32 60)"><path d="M27 60 L27 20 C27 11 30 6 32 3 C34 6 37 11 37 20 L37 60 Z" fill="#6fae4a"/><path d="M27 21 C27 11 30 6 32 3 C34 6 37 11 37 21 C34 17 30 17 27 21 Z" fill="#43803a"/><path d="M28 34 L33 29 M36 43 L31 38 M28 52 L33 47" stroke="#43803a" stroke-width="2.6" stroke-linecap="round"/></g><g transform="rotate(14 32 60)"><path d="M29 60 L29 24 C29 15 32 10 34 7 C36 10 39 15 39 24 L39 60 Z" fill="#83c25a"/><path d="M29 25 C29 15 32 10 34 7 C36 10 39 15 39 25 C36 21 32 21 29 25 Z" fill="#4f9143"/><path d="M30 38 L35 33 M38 47 L33 42" stroke="#4f9143" stroke-width="2.6" stroke-linecap="round"/></g>');
const PFLAUME_SVG = emSvg('<path d="M33 16 C33 10 36 6 40 3" stroke="#7a5230" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M36 13 C42 6 51 6 56 10 C51 17 42 18 36 13 Z" fill="#58a84c"/><ellipse cx="31" cy="38" rx="19" ry="23" fill="#5b2f86"/><path d="M34 16 C40 27 40 48 33 61" stroke="#41205f" stroke-width="2.6" fill="none"/><path d="M18 34 C19 27 22 23 26 21" stroke="#a682cc" stroke-width="4" stroke-linecap="round" fill="none"/>');
const DATTEL_SVG = emSvg('<g transform="rotate(38 32 32)"><ellipse cx="32" cy="34" rx="14" ry="25" fill="#7b4320"/><path d="M27 14 C23 26 23 44 28 54 M34 13 C38 26 38 43 34 55" stroke="#57290f" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M22 26 C23 21 25 18 27 16" stroke="#c08455" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M28 9 L36 9 L34 13 L30 13 Z" fill="#c9a26a"/></g>');
// Einzelne Lebensmittel (keine Gerichte), am Anfang des Namens geprüft – vor den allgemeinen Regeln
const FOOD_EMOJI_EXACT = [
  [/^rote[ -]bete(?!.*saft)/, ROTE_BETE_SVG], [/^radieschen/, RADIESCHEN_SVG], [/^spargel/, SPARGEL_SVG],
  [/^(pflaume|zwetsch)/, PFLAUME_SVG], [/^dattel/, DATTEL_SVG], [/^(rosinen|trockenobst)/, "🍇"], [/^ananas/, "🍍"],
  [/^knoblauch/, "🧄"], [/^(rosenkohl|gruenkohl|weisskohl|rotkohl|sauerkraut|kohlrabi|pak choi|chinakohl|lauch|fenchel)/, "🥬"],
  [/^(erbsen|gruene bohnen|zuckerschoten|edamame)/, "🫛"], [/^obstsalat/, "🍓"], [/^kapern/, "🫒"], [/^kraeuter/, "🌿"], [/^(lila )?suesskartoffel/, "🍠"],
  [/^haselnuss-schoko|^nuss-nougat|^dominostein|^proteinriegel/, "🍫"], [/^nussecke/, "🍪"], [/^muffin/, "🧁"], [/^franzbroetchen/, "🥐"], [/^christstollen|^mohnstollen/, "🍰"],
  [/^erdnussbutter/, "🥜"], [/^haseln|^pinienkern/, "🌰"], [/^sonnenblumenkern/, "🌻"], [/^(chia|leinsamen|sesam)/, "🌱"], [/^(tahin|mandelmus)/, "🫙"],
  [/^seitan/, "🌾"], [/^(gnocchi|spaetzle)/, "🍝"], [/^(cola|limonade)/, "🥤"], [/^gemuesesaft/, "🧃"], [/^gemuesebruehe/, "🍲"],
  [/^gewuerze|^salz$/, "🧂"], [/^ketchup/, "🍅"], [/^(senf|essig|sojasauce|pesto)/, "🫙"], [/^(backpulver|hefe|trockenhefe|zimt$|kollagen|kreatin)/, "🥄"], [/^nori/, "🍙"]
];
function foodEmoji(name, group) {
  const t = normalizeSearchText(String(name || "").replace(/\(.*?\)/g, "")).trim();
  const exact = group === "gericht" ? null : FOOD_EMOJI_EXACT.find(([re]) => re.test(t));
  if (exact && !/ (mit|und) .*(salat|suppe|auflauf|pfanne)/.test(t)) return exact[1];
  const hit = FOOD_EMOJI.find(([re]) => re.test(t));
  // Für Himbeeren gibt es kein Emoji: eigenes Bild (Kügelchen mit grünem Kelch), so groß wie ein Emoji
  if (hit && hit[1] === "🫐" && /himbeer/.test(t) && !/heidelbeer|blaubeer/.test(t)) return HIMBEERE_SVG;
  return hit ? hit[1] : (GROUP_EMOJI[group] || GROUP_EMOJI[inferGroup(name)] || "🍽️");
}

// CO₂ als kleine farbige Pille: Farbe nach CO₂ je kg Lebensmittel (≤ 2 grün, ≤ 5 blau, sonst rot)
function co2Class(perKg) { return perKg <= 2 ? "good" : perKg <= 5 ? "ok" : "bad"; }
// CO₂ immer in Gramm – „2.500 g“ wirkt stärker als „2,5 kg“ (Wunsch der Nutzerin)
function gCO2(grams) { return Math.round(grams).toLocaleString("de-DE"); }
function co2Amount(grams) {
  return `${gCO2(grams)} g`;
}
function co2PillHtml(grams, perKg, est) {
  return `<span class="co2-pill ${co2Class(perKg)}"${est ? ' title="CO₂ geschätzt"' : ""}>${est ? "≈" : ""}${co2Amount(grams)}</span>`;
}

// ---------- Anzeige des Tages ----------
function dayTotals() {
  return entries.reduce((sum, e) => ({k: sum.k + e.k, p: sum.p + e.p, c: sum.c + e.c}), {k: 0, p: 0, c: 0});
}

function render() {
  const total = dayTotals();
  freqMap = buildFrequencyMap();

  renderRings();
  updateCalculatedPreview(targets);

  const eDiv = document.getElementById("entries");
  if (entries.length === 0) {
    eDiv.className = "entries empty";
    const isToday = dateKey(currentDate) === dateKey(new Date());
    eDiv.innerHTML = `<div class="e-empty">${isToday ? "Noch nichts gegessen heute." : "An diesem Tag nichts eingetragen."}</div>`;
  } else {
    eDiv.className = "entries";
    eDiv.innerHTML = entries.map((e, i) => `
      <div class="entry ${editingEntryId === e.id ? "editing" : ""}" data-entry="${i}" title="Antippen zum Ändern">
        <div class="e-emoji" aria-hidden="true">${foodEmoji(e.n, e.group)}</div>
        <div class="e-main">
          <div class="e-name">${escapeHtml(e.n)}${co2InfoButton(foodForEntryName(e.n))}</div>
          <div class="e-meta">${escapeHtml(e.u || "")} · ${gCO2(e.k)} kcal · ${dec1(e.p)} g Protein${e.m ? " · geändert" : ""}</div>
        </div>
        <div class="e-vals">
          ${co2PillHtml(e.c, e.grams > 0 ? e.c / e.grams : (e.c > 400 ? 6 : 1), e.est)}
          <button class="del" data-i="${i}" title="Löschen">×</button>
        </div>
        ${co2InfoText(foodForEntryName(e.n))}
      </div>${editingEntryId === e.id ? entryEditHtml(e, i) : ""}`).join("");
  }

  document.getElementById("summary").textContent = makeSummary(total.k, total.p, total.c);
  renderBalanceRest(total.k, total.p, total.c);
  renderBalanceSuggestions();
  renderWeeklyPlan();
  renderLongTermAnalysis();
  renderDiscover();
}

// ---------- Ringe oben: Tag oder Woche ----------
// In „Meine Woche“ und „Auswertung“ zeigen die Ringe den Durchschnitt pro Tag der Woche
// (Montag bis Sonntag rund um den gewählten Tag), sonst den gewählten Tag.
const WEEK_RING_VIEWS = []; // Ringe stehen nur noch auf „Heute“ und zeigen dort den Tag

function weekAverages() {
  const start = startOfWeek(currentDate);
  const sum = {k: 0, p: 0, c: 0};
  let days = 0;
  for (let offset = 0; offset < 7; offset++) {
    const d = new Date(start);
    d.setDate(start.getDate() + offset);
    const list = dateKey(d) === dateKey(currentDate) ? entries : readDayEntries(d);
    if (!list.length) continue; // Tage ohne Einträge (z. B. die noch kommenden) zählen nicht mit
    days++;
    list.forEach(e => { sum.k += e.k; sum.p += e.p; sum.c += e.c; });
  }
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const n = Math.max(1, days);
  return {k: sum.k / n, p: sum.p / n, c: sum.c / n, days, start, end};
}

function renderRings() {
  const weekly = WEEK_RING_VIEWS.includes(currentView);
  const t = weekly ? weekAverages() : dayTotals();
  document.getElementById("vKcal").textContent = Math.round(t.k).toLocaleString("de-DE");
  document.getElementById("vProt").textContent = Math.round(t.p);
  document.getElementById("vCO2").textContent = gCO2(t.c);
  document.getElementById("tKcal").textContent = Number(targets.kcal).toLocaleString("de-DE");
  document.getElementById("tProt").textContent = targets.prot;
  document.getElementById("tCO2").textContent = gCO2(targets.co2);
  setRing("ringKcal", t.k / targets.kcal, false);
  setRing("ringProt", t.p / targets.prot, false);
  setRing("ringCO2", t.c / targets.co2, true); // CO₂: weniger ist besser
  // Farbe des CO₂-Kreises nach festen Stufen: grün bis 1.800 g, blau bis 3.200 g, rot darüber
  document.getElementById("ringCO2").style.stroke = t.c > 0 ? `var(--${co2Rate(t.c)})` : "";
  const caption = document.getElementById("ringsCaption");
  if (!caption) return;
  caption.style.display = weekly ? "" : "none";
  if (weekly) {
    const fmt = d => d.toLocaleDateString("de-DE", {day: "numeric", month: "numeric"});
    caption.textContent = t.days
      ? `Ø pro Tag in der Woche ${fmt(t.start)}–${fmt(t.end)} · aus ${t.days} ${t.days === 1 ? "Tag" : "Tagen"} mit Einträgen`
      : `Woche ${fmt(t.start)}–${fmt(t.end)}: noch keine Einträge`;
  }
  renderGauges();
  if (currentView === "fortschritt" && currentThema === "verlauf") renderTrend();
  renderFortschrittCards();
}

// ---------- ⓘ Warum so viel CO₂? ----------
function co2Reason(food) {
  if (!food || !(food.co2 >= CO2_INFO_MIN) || typeof CO2_REASONS === "undefined") return "";
  const text = normalizeSearchText(`${food.n} ${food.tags || ""}`);
  const hit = CO2_REASONS.find(([pattern]) => pattern.test(text));
  if (hit) return hit[1];
  if (food.group === "fleisch" || String(food.flags || "").includes("T")) return CO2_REASONS[CO2_REASONS.length - 1][1];
  if (food.group === "milch") return CO2_REASONS.find(([pattern]) => pattern.test("kaese"))[1];
  return "";
}

function co2InfoButton(food) {
  return co2Reason(food) ? '<button type="button" class="co2-info" aria-label="Warum so viel CO₂?" title="Warum so viel CO₂?">i</button>' : "";
}

function co2InfoText(food) {
  const reason = co2Reason(food);
  return reason ? `<div class="co2-why" hidden><b>Warum so viel CO₂?</b> ${escapeHtml(reason)}</div>` : "";
}

// ---------- Bewertung: grün (hervorragend), blau (ganz okay), rot (nicht gut) ----------
// Bereiche als Anteil vom Ziel. Kalorien: zu wenig und zu viel sind beide nicht gut.
const RATE_ZONES = {
  k: {max: 1.5, zones: [[0, .75, "bad"], [.75, .9, "ok"], [.9, 1.1, "good"], [1.1, 1.25, "ok"], [1.25, 1.5, "bad"]]},
  p: {max: 1.5, zones: [[0, .8, "bad"], [.8, 1, "ok"], [1, 1.5, "good"]]},
  // CO₂ in Gramm, nach dem eigenen Ziel: bis 1.800 g grün (Streng geschafft), bis zum Ziel blau, darüber rot.
  // Beim Ziel „Streng“ (1.800 g) gibt es kein Blau: bis 1.800 g grün, darüber rot.
  get c() {
    const goal = co2Goal(), green = Math.min(CO2_GREEN_MAX, goal), max = Math.max(goal * 1.6, green + 1000);
    const zones = [[0, green, "good"]];
    if (goal > green) zones.push([green, goal, "ok"]);
    zones.push([goal, max, "bad"]);
    return {abs: true, max, zones};
  }
};
const CO2_GREEN_MAX = 1800;
function co2Goal() { return num(targets.co2) > 0 ? num(targets.co2) : 2500; }
function co2Rate(grams) {
  const goal = co2Goal();
  return grams <= Math.min(CO2_GREEN_MAX, goal) ? "good" : grams <= goal ? "ok" : "bad";
}
const RATE_LABEL = {good: "hervorragend", ok: "ganz okay", bad: "nicht gut", idle: "läuft noch"};
const METRIC_INFO = {
  k: {label: "Kalorien", short: "Energie", unit: "kcal", target: () => targets.kcal},
  p: {label: "Protein", short: "Protein", unit: "g", target: () => targets.prot},
  c: {label: "CO₂", short: "Erde", unit: "g CO₂", target: () => targets.co2}
};

function rateValue(metric, value, running) {
  const target = METRIC_INFO[metric].target();
  if (!(target > 0)) return "idle";
  if (metric === "c") return co2Rate(value); // 1.800 g zählt noch als grün, genau das Ziel noch als blau
  const ratio = value / target;
  const zone = RATE_ZONES[metric].zones.find(([a, b]) => ratio < b) || RATE_ZONES[metric].zones[RATE_ZONES[metric].zones.length - 1];
  // Am laufenden Tag ist „zu wenig“ noch kein schlechtes Zeichen.
  if (running && metric !== "c" && zone[2] !== "good" && ratio < 1) return "idle";
  return zone[2];
}

function arcPoint(cx, cy, r, t) {
  const a = Math.PI * (1 - t); // t = 0 links, t = 1 rechts, oben herum
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
}

function arcPath(cx, cy, r, t0, t1) {
  const [x0, y0] = arcPoint(cx, cy, r, t0);
  const [x1, y1] = arcPoint(cx, cy, r, t1);
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}

function gaugeSvg(metric, value, rate) {
  const {max, zones} = RATE_ZONES[metric];
  const target = METRIC_INFO[metric].target();
  const cx = 60, cy = 58, r = 46, gap = 0.012;
  const segs = zones.map(([a, b, z]) =>
    `<path d="${arcPath(cx, cy, r, a / max + gap, b / max - gap)}" stroke="var(--${z})" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.9"/>`).join("");
  const t = Math.max(0, Math.min(1, RATE_ZONES[metric].abs ? value / max : target > 0 ? value / target / max : 0));
  const [mx, my] = arcPoint(cx, cy, r, t);
  const color = rate === "idle" ? "var(--idle)" : `var(--${rate})`;
  return `<svg viewBox="0 0 120 70" role="img" aria-label="${METRIC_INFO[metric].label}: ${RATE_LABEL[rate]}">
    ${segs}
    <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="7" fill="#fff" stroke="${color}" stroke-width="3.5"/>
    <text x="60" y="52" text-anchor="middle" font-family="Fraunces, serif" font-size="20" fill="var(--ink)">${Math.round(value).toLocaleString("de-DE")}</text>
    <text x="60" y="66" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.5" fill="var(--ink-faint)">von ${Number(target).toLocaleString("de-DE")} ${METRIC_INFO[metric].unit}</text>
  </svg>`;
}

// Summen aller gespeicherten Tage (nur Tage mit Einträgen), sortiert nach Datum.
function collectDayTotals() {
  const days = new Map();
  const shownKey = dateKey(currentDate);
  const add = (d, list) => {
    if (!list.length) return;
    const t = list.reduce((s, e) => ({k: s.k + (e.k || 0), p: s.p + (e.p || 0), c: s.c + (e.c || 0)}), {k: 0, p: 0, c: 0});
    days.set(dateKey(d), {date: d, ...t, n: list.length});
  };
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const m = /^mein-tag:(\d{4})-(\d{2})-(\d{2})$/.exec(key || "");
      if (!m || key === shownKey) continue;
      const d = new Date(+m[1], +m[2] - 1, +m[3]);
      add(d, readDayEntries(d));
    }
  } catch (e) { /* ohne Speicher: nur der gezeigte Tag */ }
  const shown = new Date(currentDate); shown.setHours(0, 0, 0, 0);
  add(shown, entries);
  return [...days.values()].sort((a, b) => a.date - b.date);
}

let gaugeMode = "woche";
const GAUGE_SPAN = {woche: 7, monat: 30};
const GAUGE_SPAN_TEXT = {woche: "den letzten 7 Tagen", monat: "den letzten 30 Tagen"};
function gaugeData() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const shown = new Date(currentDate); shown.setHours(0, 0, 0, 0);
  const shownIsToday = shown.getTime() === today.getTime();
  if (gaugeMode === "tag") {
    const t = dayTotals();
    return {values: t, running: shownIsToday, days: entries.length ? 1 : 0, list: []};
  }
  if (gaugeMode === "vortag") {
    const d = new Date(shown); d.setDate(d.getDate() - 1);
    const list = readDayEntries(d);
    const t = list.reduce((s, e) => ({k: s.k + e.k, p: s.p + e.p, c: s.c + e.c}), {k: 0, p: 0, c: 0});
    return {values: t, running: false, days: list.length ? 1 : 0, list: []};
  }
  // Ø 7 Tage / Ø Monat (30 Tage): abgeschlossene Tage; der laufende heutige Tag zählt noch nicht mit.
  const span = GAUGE_SPAN[gaugeMode] || 7;
  const end = new Date(shown); if (shownIsToday) end.setDate(end.getDate() - 1);
  const start = new Date(end); start.setDate(start.getDate() - (span - 1));
  const list = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dayList = dateKey(d) === dateKey(shown) ? entries : readDayEntries(d);
    if (!dayList.length) continue;
    list.push(dayList.reduce((s, e) => ({...s, k: s.k + e.k, p: s.p + e.p, c: s.c + e.c}), {date: new Date(d), k: 0, p: 0, c: 0}));
  }
  const sum = list.reduce((s, d) => ({k: s.k + d.k, p: s.p + d.p, c: s.c + d.c}), {k: 0, p: 0, c: 0});
  const n = list.length || 1;
  return {values: {k: sum.k / n, p: sum.p / n, c: sum.c / n}, running: false, days: list.length, list};
}

const GAUGE_NAME = {k: "kcal", p: "Protein", c: "CO₂"};
function renderGauges() {
  const box = document.getElementById("gauges");
  if (!box) return;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const shown = new Date(currentDate); shown.setHours(0, 0, 0, 0);
  const diff = Math.round((shown - today) / 86400000);
  const fmt = d => d.toLocaleDateString("de-DE", {weekday: "short", day: "numeric", month: "numeric"});
  const prev = new Date(shown); prev.setDate(prev.getDate() - 1);
  const labels = {tag: diff === 0 ? "Heute" : fmt(shown), vortag: diff === 0 ? "Gestern" : fmt(prev), woche: "Ø 7 Tage", monat: "Ø Monat"};
  const average = !!GAUGE_SPAN[gaugeMode];
  document.querySelectorAll("#gaugeMode [data-gauge-mode]").forEach(b => {
    b.textContent = labels[b.dataset.gaugeMode];
    b.classList.toggle("active", b.dataset.gaugeMode === gaugeMode);
  });
  let data = gaugeData();
  let fallback = false;
  if (average && !data.days && entries.length) {
    // Noch keine abgeschlossenen Tage: vorerst den gezeigten Tag bewerten.
    const keep = gaugeMode; gaugeMode = "tag"; data = gaugeData(); gaugeMode = keep; fallback = true;
  }
  const text = document.getElementById("gaugeText");
  if (!data.days) {
    box.innerHTML = ["k", "p", "c"].map(m => `<div class="gauge">${gaugeSvg(m, 0, "idle")}<div class="g-rate rate-idle">Keine Daten</div><div class="g-label">${GAUGE_NAME[m]} ${labels[gaugeMode]}</div></div>`).join("");
    text.textContent = average ? `In ${GAUGE_SPAN_TEXT[gaugeMode]} gibt es noch keine Einträge.` : "An diesem Tag gibt es noch keine Einträge.";
    return;
  }
  const rates = {};
  box.innerHTML = ["k", "p", "c"].map(m => {
    const rate = rateValue(m, data.values[m], data.running);
    rates[m] = rate;
    const word = RATE_LABEL[rate];
    return `<div class="gauge">${gaugeSvg(m, data.values[m], rate)}<div class="g-rate rate-${rate}">${word.charAt(0).toUpperCase() + word.slice(1)}</div><div class="g-label">${GAUGE_NAME[m]} ${fallback ? labels.tag : labels[gaugeMode]}</div></div>`;
  }).join("");
  text.textContent = (fallback ? `Noch keine abgeschlossenen Tage in ${GAUGE_SPAN_TEXT[gaugeMode]} – hier siehst du erst einmal diesen Tag. ` : "") +
    (fallback ? gaugeSentence({...data, list: []}, rates).replace(/^Durchschnitt[^.]*\. /, "") : gaugeSentence(data, rates));
}

function gaugeSentence(data, rates) {
  const parts = [];
  if (GAUGE_SPAN[gaugeMode]) {
    parts.push(`Durchschnitt aus ${data.days} ${data.days === 1 ? "Tag" : "Tagen"} mit Einträgen.`);
    const count = (m, test) => data.list.filter(d => test(d[m] / METRIC_INFO[m].target())).length;
    const low = count("p", r => r < 0.8);
    const over = count("c", r => r > 1);
    const kOff = count("k", r => r < 0.75 || r > 1.25);
    if (over) parts.push(`CO₂ an ${over} von ${data.days} Tagen über dem Budget.`);
    if (low) parts.push(`Protein an ${low} von ${data.days} Tagen deutlich unter dem Ziel.`);
    if (kOff) parts.push(`Kalorien an ${kOff} von ${data.days} Tagen weit weg vom Ziel.`);
  }
  {
    const goal = co2Goal();
    parts.push(goal > CO2_GREEN_MAX
      ? `CO₂-Farben: grün bis 1.800 g, blau bis zu deinem Ziel von ${gCO2(goal)} g, rot darüber.`
      : `CO₂-Farben: grün bis zu deinem Ziel von ${gCO2(goal)} g, rot darüber.`);
  }
  const good = ["k", "p", "c"].filter(m => rates[m] === "good").length;
  if (data.running && Object.values(rates).includes("idle")) parts.push("Der Tag läuft noch – Kalorien und Protein bewerte ich erst richtig, wenn mehr eingetragen ist.");
  else if (good === 3) parts.push("Alles im grünen Bereich – richtig gut!");
  else if (rates.c === "good" && good >= 2) parts.push("Gut für dich und für die Erde.");
  else if (rates.c === "bad") parts.push("Das CO₂ ist hoch: Hülsenfrüchte, Gemüse oder Fisch statt Fleisch und Käse helfen am meisten.");
  return parts.join(" ");
}

// ---------- Verlauf: Tage, Wochen, Monate ----------
let trendMetric = "k";
let trendPeriod = "tag";
let trendItems = [];

function trendBuckets() {
  const days = collectDayTotals();
  if (!days.length) return [];
  const fmtDay = d => d.toLocaleDateString("de-DE", {day: "numeric", month: "numeric"});
  if (trendPeriod === "tag") {
    // Jeder Kalendertag der letzten 90 Tage bis heute; Tage ohne Einträge bleiben leer.
    const byKey = new Map(days.map(d => [dateKey(d.date), d]));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const first = new Date(Math.max(days[0].date, today - 89 * 86400000)); first.setHours(0, 0, 0, 0);
    const out = [];
    for (let d = new Date(first); d <= today; d.setDate(d.getDate() + 1)) {
      const hit = byKey.get(dateKey(d));
      out.push({date: new Date(d), top: d.toLocaleDateString("de-DE", {weekday: "short"}).replace(".", ""), bottom: fmtDay(d),
        title: d.toLocaleDateString("de-DE", {weekday: "long", day: "numeric", month: "long"}),
        k: hit ? hit.k : 0, p: hit ? hit.p : 0, c: hit ? hit.c : 0, days: hit ? 1 : 0, running: dateKey(d) === dateKey(today)});
    }
    return out;
  }
  const groups = new Map();
  const todayKey = dateKey(new Date());
  days.forEach(d => {
    if (dateKey(d.date) === todayKey) return; // der laufende Tag verfälscht sonst den Schnitt
    const start = trendPeriod === "woche" ? startOfWeek(d.date) : new Date(d.date.getFullYear(), d.date.getMonth(), 1);
    const key = start.getTime();
    if (!groups.has(key)) groups.set(key, {start, k: 0, p: 0, c: 0, days: 0});
    const g = groups.get(key);
    g.k += d.k; g.p += d.p; g.c += d.c; g.days++;
  });
  return [...groups.values()].sort((a, b) => a.start - b.start).map(g => {
    const n = g.days || 1;
    const item = {date: g.start, k: g.k / n, p: g.p / n, c: g.c / n, days: g.days};
    if (trendPeriod === "woche") {
      const end = new Date(g.start); end.setDate(end.getDate() + 6);
      const kw = isoWeek(g.start);
      Object.assign(item, {top: "KW", bottom: String(kw), title: `Woche ${fmtDay(g.start)}–${fmtDay(end)} (KW ${kw})`});
    } else {
      Object.assign(item, {top: g.start.toLocaleDateString("de-DE", {month: "short"}).replace(".", ""), bottom: String(g.start.getFullYear()).slice(2),
        title: g.start.toLocaleDateString("de-DE", {month: "long", year: "numeric"})});
    }
    return item;
  });
}

function isoWeek(d) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
}

function renderTrend() {
  const box = document.getElementById("trendScroll");
  if (!box) return;
  document.querySelectorAll("#trendMetric [data-trend-metric]").forEach(b => b.classList.toggle("active", b.dataset.trendMetric === trendMetric));
  document.querySelectorAll("#trendPeriod [data-trend-period]").forEach(b => b.classList.toggle("active", b.dataset.trendPeriod === trendPeriod));
  trendItems = trendBuckets();
  const detail = document.getElementById("trendDetail");
  if (!trendItems.some(it => it.days)) {
    box.innerHTML = '<div class="trend-empty">Noch keine gespeicherten Tage. Sobald du Essen einträgst, wächst hier dein Verlauf.</div>';
    detail.hidden = true;
    return;
  }
  const m = trendMetric;
  const target = METRIC_INFO[m].target();
  const barW = 30, gap = 12, left = 8, top = 26, chartH = 150, bottomH = 34;
  const width = Math.max(left * 2 + trendItems.length * (barW + gap), box.clientWidth || 320);
  const maxV = Math.max(target * 1.3, ...trendItems.map(it => it[m])) || 1;
  const y = v => top + chartH - (v / maxV) * chartH;
  const x = i => left + i * (barW + gap);
  const fmtV = v => m === "p" ? Math.round(v) : v >= 10000 ? (v / 1000).toFixed(1).replace(".", ",") + "k" : gCO2(v);
  let bars = "";
  trendItems.forEach((it, i) => {
    const bx = x(i);
    const labels = `<text x="${bx + barW / 2}" y="${top + chartH + 14}" text-anchor="middle" font-size="10" fill="var(--ink-soft)">${escapeHtml(it.top)}</text>
      <text x="${bx + barW / 2}" y="${top + chartH + 27}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)">${escapeHtml(it.bottom)}</text>`;
    if (!it.days) {
      bars += `<g>${`<rect x="${bx}" y="${top + chartH - 3}" width="${barW}" height="3" rx="1.5" fill="var(--line)"/>`}${labels}</g>`;
      return;
    }
    const rate = rateValue(m, it[m], it.running);
    const color = rate === "idle" ? "var(--idle)" : `var(--${rate})`;
    const h = Math.max(4, top + chartH - y(it[m]));
    bars += `<g class="bar-group" data-trend-i="${i}">
      <rect x="${bx - gap / 2}" y="${top - 20}" width="${barW + gap}" height="${chartH + 50}" fill="transparent"/>
      <rect class="trend-bar" x="${bx}" y="${top + chartH - h}" width="${barW}" height="${h}" rx="8" fill="${color}"/>
      <text x="${bx + barW / 2}" y="${top + chartH - h - 6}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--ink)" stroke="#fff" stroke-width="3" paint-order="stroke">${fmtV(it[m])}</text>
      ${labels}</g>`;
  });
  // Gleitender Durchschnitt über Tage mit Daten (7 Tage, 4 Wochen, 3 Monate)
  const windowSize = {tag: 7, woche: 4, monat: 3}[trendPeriod];
  const pts = [];
  const withData = trendItems.map((it, i) => ({it, i})).filter(o => o.it.days && !o.it.running);
  withData.forEach((o, j) => {
    const slice = withData.slice(Math.max(0, j - windowSize + 1), j + 1);
    const avg = slice.reduce((s, q) => s + q.it[m], 0) / slice.length;
    pts.push(`${(x(o.i) + barW / 2).toFixed(1)},${y(avg).toFixed(1)}`);
  });
  const trendLine = pts.length >= 3 ? `<polyline points="${pts.join(" ")}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="1 5" stroke-linejoin="round" stroke-linecap="round" opacity="0.6"/>` : "";
  const ty = y(target);
  const targetLine = `<line x1="0" x2="${width}" y1="${ty}" y2="${ty}" stroke="var(--ink-faint)" stroke-width="1" stroke-dasharray="4 4"/>`;
  const targetLabel = `<text x="${width - 4}" y="${ty - 4}" text-anchor="end" font-size="9" fill="var(--ink-soft)" stroke="#fff" stroke-width="3" paint-order="stroke">Ziel ${gCO2(target)}</text>`;
  box.innerHTML = `<svg width="${width}" height="${top + chartH + bottomH}" viewBox="0 0 ${width} ${top + chartH + bottomH}" font-family="Inter, sans-serif">${targetLine}${trendLine}${bars}${targetLabel}</svg>`;
  box.scrollLeft = box.scrollWidth; // neueste Werte rechts sichtbar
  detail.hidden = true;
}

function showTrendDetail(i) {
  const it = trendItems[i];
  const detail = document.getElementById("trendDetail");
  if (!it || !it.days) { detail.hidden = true; return; }
  document.querySelectorAll("#trendScroll .bar-group").forEach(g => g.style.opacity = g.dataset.trendI === String(i) ? "1" : "0.45");
  const chip = m => {
    const rate = rateValue(m, it[m], it.running);
    return `<span class="chip">${METRIC_INFO[m].label}: <b>${m === "p" ? dec1(it[m]) : gCO2(it[m])} ${METRIC_INFO[m].unit}</b> · <span class="rate-${rate}">${RATE_LABEL[rate]}</span></span>`;
  };
  const sub = trendPeriod === "tag" ? (it.running ? "Heute (läuft noch)" : "") : `Ø pro Tag aus ${it.days} ${it.days === 1 ? "Tag" : "Tagen"} mit Einträgen`;
  detail.innerHTML = `<strong>${escapeHtml(it.title)}</strong>${sub ? `<br>${escapeHtml(sub)}` : ""}
    <div class="chips">${chip("k")}${chip("p")}${chip("c")}</div>
    ${trendPeriod === "tag" ? `<button type="button" class="btn" data-open-day="${dateKey(it.date).slice(KEY_PREFIX.length)}">Diesen Tag öffnen</button>` : ""}`;
  detail.hidden = false;
}

async function openDayFromTrend(iso) {
  const [yy, mm, dd] = iso.split("-").map(Number);
  currentDate = new Date(yy, mm - 1, dd);
  await refreshDay();
  showView("heute");
  window.scrollTo(0, 0);
}

function setupGaugesAndTrend() {
  document.getElementById("gaugeMode").addEventListener("click", e => {
    const b = e.target.closest("[data-gauge-mode]");
    if (!b) return;
    gaugeMode = b.dataset.gaugeMode;
    renderGauges();
  });
  document.getElementById("trendMetric").addEventListener("click", e => {
    const b = e.target.closest("[data-trend-metric]");
    if (b) { trendMetric = b.dataset.trendMetric; renderTrend(); }
  });
  document.getElementById("trendPeriod").addEventListener("click", e => {
    const b = e.target.closest("[data-trend-period]");
    if (b) { trendPeriod = b.dataset.trendPeriod; renderTrend(); }
  });
  document.getElementById("trendScroll").addEventListener("click", e => {
    const g = e.target.closest("[data-trend-i]");
    if (g) showTrendDetail(parseInt(g.dataset.trendI));
  });
  document.getElementById("trendDetail").addEventListener("click", e => {
    const b = e.target.closest("[data-open-day]");
    if (b) openDayFromTrend(b.dataset.openDay);
  });
}

function setRing(id, frac, inverse) {
  const C = 263.89; // Umfang bei Radius 42
  const ring = document.getElementById(id);
  const f = Math.max(0, Math.min(1, Number.isFinite(frac) ? frac : 0));
  ring.setAttribute("stroke-dashoffset", C * (1 - f));
  const tooMuch = inverse ? frac > 1 : frac > 1.15;
  ring.style.stroke = tooMuch ? "var(--rose)" : ""; // leer = Farbe aus dem Stylesheet
}

function makeSummary(k, p, c) {
  if (entries.length === 0) return "Noch nichts hinzugefügt — fang gerne mit dem Frühstück an.";
  const parts = [];
  const kFrac = k / targets.kcal;
  if (kFrac < 0.5) parts.push("Du hast heute noch wenig gegessen.");
  else if (kFrac < 0.85) parts.push("Du bist auf einem guten Weg, hast aber noch Spielraum.");
  else if (kFrac <= 1.1) parts.push("Energie passt — schön ausgewogen heute.");
  else parts.push("Du bist heute über deinem Energieziel.");
  const pFrac = p / targets.prot;
  if (pFrac < 0.7 && kFrac > 0.5) parts.push("Etwas mehr Protein wäre gut — die Vorschläge unten helfen beim Ausgleich.");
  else if (pFrac >= 0.85) parts.push("Protein ist gedeckt.");
  const cFrac = c / targets.co2;
  if (cFrac > 1) {
    const top = [...entries].sort((a, b) => b.c - a.c)[0];
    parts.push(`Erde-Bilanz ist heute hoch — größter Posten: ${baseEntryName(top.n)} (${gCO2(top.c)} g CO₂).`);
  } else if (cFrac < 0.5 && entries.length > 2) parts.push("Sehr leichter Tag für die Erde. ✿");
  const weekly = weeklyTotals();
  const highGroup = FOOD_GROUPS.find(g => ["fleisch", "milch"].includes(g.id) && weekly[g.id] > weeklyTargetFor(g) * 1.15);
  if (highGroup) parts.push(`${highGroup.label} ist diese Woche schon viel vertreten — morgen vielleicht mehr Gemüse oder Hülsenfrüchte.`);
  return parts.join(" ");
}

function renderBalanceRest(k, p, c) {
  const rest = document.getElementById("balanceRest");
  if (!rest) return;
  const kcalLeft = Math.max(0, Math.round(targets.kcal - k));
  const protLeft = Math.max(0, Math.round(targets.prot - p));
  const co2Left = Math.round(targets.co2 - c);
  rest.innerHTML = `<span class="nk">noch ${kcalLeft.toLocaleString("de-DE")} kcal</span><span class="np">${protLeft} g Protein</span>` +
    (co2Left >= 0 ? `<span class="ng">${gCO2(co2Left)} g CO₂ frei</span>` : `<span class="nb">${gCO2(-co2Left)} g CO₂ drüber</span>`);
}

// ---------- Profil, Vorlieben, Allergien ----------
function fillProfileForm() {
  document.getElementById("ageIn").value = profile.age;
  document.getElementById("weightIn").value = profile.weight;
  document.getElementById("heightIn").value = profile.height;
  document.getElementById("activityIn").value = String(profile.activity);
  document.getElementById("proteinFactorIn").value = String(profile.proteinFactor);
  document.getElementById("planetModeIn").value = String(profile.planetMode);
  syncCo2Mode();
  document.getElementById("sexIn").value = profile.sex === "m" ? "m" : "w";
  document.getElementById("dietIn").value = profile.diet || "alles";
  document.getElementById("kochPortionenIn").value = String(kochPortionen());
  updateCalculatedPreview(targets);
  renderProfileSummaries();
}

// CO₂-Ziel als drei Kacheln (Streng / Mittel / Entspannt) – steuern das versteckte Auswahlfeld
function syncCo2Mode() {
  const value = document.getElementById("planetModeIn").value;
  document.querySelectorAll("[data-co2-mode]").forEach(btn => {
    const on = btn.dataset.co2Mode === value;
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-checked", on);
  });
}

// Kurzwerte rechts in den aufklappbaren Zeilen (Allergien, Meiden)
function renderProfileSummaries() {
  const allergies = ALLERGENS.filter(a => (profile.avoid || []).includes(a.id)).map(a => a.label);
  const avoid = document.getElementById("avoidSummary");
  if (avoid) avoid.textContent = allergies.length ? allergies.join(", ") : "keine";
  renderAvoidCard();
  renderMeidenSheet();
}

function readProfileForm() {
  return {
    age: parseInt(document.getElementById("ageIn").value) || DEFAULT_PROFILE.age,
    weight: parseFloat(document.getElementById("weightIn").value) || DEFAULT_PROFILE.weight,
    height: parseFloat(document.getElementById("heightIn").value) || DEFAULT_PROFILE.height,
    activity: parseFloat(document.getElementById("activityIn").value) || DEFAULT_PROFILE.activity,
    proteinFactor: parseFloat(document.getElementById("proteinFactorIn").value) || DEFAULT_PROFILE.proteinFactor,
    planetMode: parseInt(document.getElementById("planetModeIn").value) || DEFAULT_PROFILE.planetMode,
    sex: document.getElementById("sexIn").value === "m" ? "m" : "w",
    diet: document.getElementById("dietIn").value || "alles",
    avoid: Array.isArray(profile.avoid) ? profile.avoid : [],
    healthNote: profile.healthNote || "", // alte Notiz, nur noch für die einmalige Übernahme
    kochPortionen: parseInt(document.getElementById("kochPortionenIn").value) || 2,
    kpStand: 2
  };
}

// Grundumsatz nach Mifflin-St Jeor, mal Aktivität.
function calculateTargetsFromProfile(p) {
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === "m" ? 5 : -161);
  return {
    kcal: Math.max(1300, Math.round((bmr * p.activity) / 50) * 50),
    prot: Math.max(35, Math.round(p.weight * p.proteinFactor)),
    co2: p.planetMode
  };
}

// Die drei Ziele oben im Profil, in den Farben der Bögen
function updateCalculatedPreview(nextTargets) {
  document.getElementById("calcKcal").textContent = Number(nextTargets.kcal).toLocaleString("de-DE");
  document.getElementById("calcProt").textContent = nextTargets.prot;
  document.getElementById("calcCO2").textContent = gCO2(nextTargets.co2);
}

function explainProfileCalculation(p, nextTargets) {
  const note = [];
  note.push(`Berechnet aus ${p.weight} kg, ${p.height} cm, ${p.age} Jahren und Aktivität.`);
  note.push(`Protein: ${p.proteinFactor.toString().replace(".", ",")} g pro kg Körpergewicht.`);
  if (Object.keys(avoidState().items).length) note.push("Was du meidest, tauscht oder kürzt die App in Rezepten und Vorschlägen.");
  note.push(`Gespeichert: ${gCO2(nextTargets.kcal)} kcal, ${nextTargets.prot} g Protein, ${gCO2(nextTargets.co2)} g CO₂ pro Tag.`);
  return note.join(" ");
}

function renderAvoidChips() {
  const grid = document.getElementById("avoidGrid");
  if (!grid) return;
  grid.innerHTML = ALLERGENS.map(a => `
    <button type="button" class="pref-chip avoid ${profile.avoid.includes(a.id) ? "active" : ""}" data-avoid="${a.id}">${escapeHtml(a.label)}</button>`).join("");
}

function renderPrefs() {
  const grid = document.getElementById("prefGrid");
  grid.innerHTML = FOOD_GROUPS.map(g => `
    <button type="button" class="pref-chip ${prefs.includes(g.id) ? "active" : ""}" data-group="${g.id}">${GROUP_EMOJI[g.id] || ""} ${escapeHtml(g.label)}</button>`).join("");
}

// Gründe, warum ein Lebensmittel nicht zu Allergien oder Ernährungsweise passt (leer = passt).
function foodConflicts(food) {
  const reasons = [];
  const flags = food.flags || "";
  (profile.avoid || []).forEach(id => {
    const allergen = ALLERGENS.find(a => a.id === id);
    if (allergen && flags.includes(allergen.flag)) reasons.push(allergen.label);
  });
  const meat = food.group === "fleisch" || flags.includes("T");
  const fish = food.group === "fisch" || flags.includes("F") || flags.includes("K");
  const animal = meat || fish || /[MEH]/.test(flags) || food.group === "milch" || food.group === "ei";
  if (profile.diet === "vegan" && animal) reasons.push("nicht vegan");
  else if (profile.diet === "vegetarisch" && (meat || fish)) reasons.push("nicht vegetarisch");
  else if (profile.diet === "pescetarisch" && meat) reasons.push("enthält Fleisch");
  avoidHits(food).meiden.forEach(label => reasons.push("meiden: " + label));
  return reasons;
}

function conflictText(reasons) {
  const allergens = reasons.filter(r => !/^(nicht|enthält|meiden: )/.test(r));
  const diet = reasons.filter(r => /^(nicht|enthält)/.test(r));
  const avoid = reasons.filter(r => r.startsWith("meiden: ")).map(r => r.slice(8));
  const parts = [];
  if (allergens.length) parts.push(`enthält ${allergens.join(", ")}`);
  parts.push(...diet);
  if (avoid.length) parts.push(`du meidest: ${[...new Set(avoid)].join(", ")}`);
  return parts.join(" · ");
}

// ---------- Meiden & Vorlieben ----------
// Was jemand meidet, nur in kleiner Menge verträgt oder gerne isst. Gespeichert in „mein-tag-meiden“
// (wird mit den anderen Geräten abgeglichen):
//   {v: 2, items: {"zwiebeln": {s: "meiden"}, "huelsen.kichererbsen": {s: "wenig", g: 42}, "beeren": {s: "gerne"}, …},
//    fleischWeniger: true/false, geaendert, meiden: [...], vorsichtig: [...]}
// meiden/vorsichtig sind die alte Form (Wörter) – damit ältere App-Versionen auf dem anderen Gerät weiter funktionieren.
// Schlüssel: Gruppe („zwiebeln“), Sorte einer Gruppe („huelsen.linsen“), einzelnes Lebensmittel („f:mango“)
// oder ein freies Wort aus der alten Notiz („w:mango“).
// Geprüft wird mit Mustern auf dem Namen (ä→ae usw.); bei fertigen Gerichten ohne Rezept auch auf ihren Suchwörtern.
const AVOID_CATALOG = [
  {id: "huelsen", label: "Hülsenfrüchte", emoji: "🫘", subs: [
    {id: "bohnen", label: "Bohnen", hint: "Kidney, weiße, schwarze, Mung …", re: /bohne|kidney|borlotti|cannellini|azuki/,
      not: /gruene bohne|prinzessbohne|brechbohne|buschbohne|stangenbohne|kaffeebohne|kakaobohne|vanilleschote|sojabohne|bohnenkraut/g},
    {id: "erbsen", label: "Erbsen", hint: "getrocknet, Spalterbsen", re: /erbse/, not: /kichererbse|zuckererbse|erbsenschote/g},
    {id: "kichererbsen", label: "Kichererbsen", hint: "aus der Dose, abgespült", re: /kichererbse|hummus|falafel/},
    {id: "linsen", label: "Linsen", hint: "aus der Dose, abgespült", re: /linse/},
    {id: "tofu", label: "Tofu, fest", hint: "nicht Seidentofu", re: /tofu/, not: /seidentofu/g},
    {id: "sojasauce", label: "Sojasauce", hint: "2 EL", re: /sojasauce|sojasosse|tamari|shoyu/},
    {id: "soja", label: "Soja sonst", hint: "Sojadrink, Seidentofu, Edamame", re: /soja|edamame|seidentofu|tempeh|veggie|vegane? ?(brat)?wurst|veganes hack/},
    {id: "erdnuesse", label: "Erdnüsse", hint: "auch Erdnussbutter", re: /erdnuss|erdnuesse/},
    {id: "lupinen", label: "Lupinen", extra: true, re: /lupine/},
    {id: "gruenebohnen", label: "Grüne Bohnen", hint: "Prinzess-, Busch-, Stangenbohnen", extra: true, re: /gruene bohne|prinzessbohne|brechbohne|buschbohne|stangenbohne/},
    {id: "zuckerschoten", label: "Zuckerschoten", extra: true, re: /zuckerschote|zuckererbse|kaiserschote|erbsenschote/}
  ], core: ["bohnen", "erbsen", "kichererbsen", "linsen", "tofu", "sojasauce", "soja", "erdnuesse", "lupinen"],
    skip: /seitan/},
  {id: "zwiebeln", label: "Zwiebeln", emoji: "🧅", re: /zwiebel|schalotte/, skip: /nur das gruene/,
    swap: {to: "Frühlingszwiebel, nur das Grüne", label: "Frühlingszwiebel (nur Grün)", from: "Zwiebel", short: "Frühlingszwiebel (nur Grün)", factor: 0.5}},
  {id: "knoblauch", label: "Knoblauch", emoji: "🧄", re: /knoblauch/, skip: /knoblauchoel/,
    swap: {to: "Knoblauchöl", label: "Knoblauchöl", from: "Knoblauch", short: "Knoblauchöl", factor: 1}},
  {id: "weizen", label: "Weizen", emoji: "🌾", re: /weizen|nudel|spaghetti|pasta|penne|fusilli|lasagne|couscous|bulgur|griess|pelmeni|wareniki|vareniki|maultasche/,
    not: /buchweizen|(zucchini|glas|reis|konjak)[ -]?(nudel|spaghetti|lasagne|pasta)/g, flag: "G", skip: /hafer|porridge|glutenfrei|sojasauce|sojasosse|tamari/,
    swaps: [{when: /(pasta|nudel|spaghetti|penne|fusilli).*trocken|trocken.*(pasta|nudel)/, to: "Glutenfreie Nudeln (trocken)", label: "glutenfreie Nudeln", from: "Nudeln", short: "glutenfreie Nudeln", factor: 1},
            {when: /pasta|nudel|spaghetti|penne|fusilli/, to: "Glutenfreie Nudeln, gekocht", label: "glutenfreie Nudeln", from: "Nudeln", short: "glutenfreie Nudeln", factor: 1}]},
  {id: "brot", label: "Brot", emoji: "🍞", re: /brot|broetchen|toast|baguette|ciabatta|semmel|pita|wrap|tortilla|bagel|knaecke|croissant|brezel|fladen|doener|sandwich|burger(?![ -]?patty)/,
    not: /brotaufstrich|brotzeit/g},
  {id: "milch", label: "Milch & Laktose", emoji: "🥛",
    re: /milch|joghurt|quark|sahne|frischkaese|skyr|kefir|schmand|creme fraiche|mascarpone|ricotta|huettenkaese|pudding|kakao|latte macchiato|chai latte|caffe latte|milchkaffee|cappuccino|milchreis|eiscreme|speiseeis/,
    not: /milchfrei|laktosefrei|ohne (milch|sahne)|kokosmilch|hafermilch|mandelmilch|reismilch|sojamilch|cashewmilch|kokos ?drink|haferdrink|mandeldrink|reisdrink|sojadrink|erbsendrink|kakaonibs|kakaopulver|backkakao/g,
    group: "milch", skip: /laktosefrei|parmesan|gouda|emmentaler|bergkaese|cheddar|pecorino|grana|hartkaese|mozzarella|feta|camembert|brie|halloumi|manchego|edamer|tilsiter|appenzeller|butterkaese|hirtenkaese|butter(?!milch)|ghee|vegan|hafermilch|haferdrink|sojadrink|sojajoghurt|mandeldrink|kokos/,
    swaps: [{when: /joghurt/, to: "Laktosefreier Joghurt 3,5 %", label: "laktosefreier Joghurt", short: "laktosefreier Joghurt", factor: 1},
            {when: /quark|skyr/, to: "Laktosefreier Quark (Magerstufe)", label: "laktosefreier Quark", short: "laktosefreier Quark", factor: 1},
            {when: /milch|drink/, to: "Mandeldrink", label: "Mandeldrink oder Haferdrink", short: "Mandeldrink", factor: 1, liquid: true}]},
  {id: "aepfel", label: "Äpfel & Birnen", emoji: "🍎", re: /apfel|aepfel|birne/, not: /granatapfel|apfelessig|erdapfel|gluehbirne/g},
  {id: "steinobst", label: "Steinobst", emoji: "🍑", re: /kirsch|pflaume|zwetsch|aprikose|pfirsich|nektarine|mirabelle|reneklode/, not: /kirschtomate/g},
  {id: "pilze", label: "Pilze", emoji: "🍄", re: /pilz|champignon|pfifferling|shiitake|seitling|morchel|trueffel|portobello/},
  {id: "kohl", label: "Kohl", emoji: "🥦", re: /kohl|brokkoli|broccoli|wirsing|kraut|kimchi/, not: /kraeuter|kraut(?=er)|kohlenhydrat/g},
  {id: "lauch", label: "Lauch", emoji: "🥬", re: /lauch|porree/, not: /knoblauch|schnittlauch|baerlauch/g,
    swap: {to: "Frühlingszwiebel, nur das Grüne", label: "Frühlingszwiebel (nur Grün)", from: "Lauch", short: "Frühlingszwiebel (nur Grün)", factor: 0.5}},
  {id: "honig", label: "Honig & Sirup", emoji: "🍯", re: /honig|agave|dicksaft|sirup/, not: /honigmelone|ahornsirup|reissirup/g,
    swap: {to: "Ahornsirup", label: "Ahornsirup", from: "Honig", short: "Ahornsirup", factor: 1}},
  {id: "nuesse", label: "Nüsse", emoji: "🥜", re: /nuss|nuesse|mandel|cashew|pistazie|pekann|macadamia/, not: /erdnuss|erdnuesse|muskatnuss|kokosnuss/g, flag: "N", skip: /erdnuss|erdnuesse/},
  {id: "scharf", label: "Scharfes", emoji: "🌶️", re: /chili|peperoni|sriracha|harissa|jalapeno|sambal|scharf|cayenne|tabasco/},
  {id: "beeren", label: "Beeren", emoji: "🫐", re: /beere|(erd|him|heidel|blau|johannis|brom|stachel|preisel)beer|cranberr|holunder|aronia/, not: /weinbeere/g},
  {id: "kaffee", label: "Kaffee", emoji: "☕", re: /kaffee|espresso|cappuccino|latte macchiato|flat white/},
  // Ohne eigene Kachel – über die Suche oder aus der alten Notiz
  {id: "eier", label: "Eier", emoji: "🥚", hidden: true, re: /(^| )eier?( |$|,)|eiweiss|omelett|ruehrei|spiegelei/, group: "ei", flag: "E"},
  {id: "fleisch", label: "Fleisch", emoji: "🥩", hidden: true, group: "fleisch", flag: "T"},
  {id: "fisch", label: "Fisch", emoji: "🐟", hidden: true, group: "fisch", flag: "FK"},
  {id: "alkohol", label: "Alkohol", emoji: "🍷", hidden: true, re: /wein|bier|(^| )sekt( |$|\/)|likoer|schnaps|prosecco/, not: /weinbeere|weintraube|weinessig|weinstein|schwein/g, skip: /alkoholfrei/}
];
const AVOID_FAM = Object.fromEntries(AVOID_CATALOG.map(f => [f.id, f]));
const AVOID_STATES = {
  meiden: {emoji: "🚫", label: "meiden", rank: 3},
  wenig: {emoji: "🟡", label: "wenig", rank: 2},
  gerne: {emoji: "💚", label: "gerne", rank: 0},
  ok: {emoji: "✓", label: "darf ich", rank: 0}
};
// Typische FODMAP-Gruppen für den Start. Mengen: Monash-Angaben für „low FODMAP“ je Mahlzeit
// (Kichererbsen und Linsen aus der Dose, abgespült; fester Tofu; Sojasauce 2 EL) – nur Beispiele zum Abgleichen.
const FODMAP_START = {
  "huelsen.bohnen": {s: "meiden"}, "huelsen.erbsen": {s: "meiden"}, "huelsen.kichererbsen": {s: "wenig", g: 42},
  "huelsen.linsen": {s: "wenig", g: 46}, "huelsen.tofu": {s: "wenig", g: 170}, "huelsen.sojasauce": {s: "wenig", g: 42},
  "huelsen.soja": {s: "meiden"}, "huelsen.erdnuesse": {s: "ok"}, "huelsen.lupinen": {s: "meiden"},
  zwiebeln: {s: "meiden"}, knoblauch: {s: "meiden"}, lauch: {s: "meiden"}, weizen: {s: "wenig"}, brot: {s: "wenig"},
  milch: {s: "meiden"}, aepfel: {s: "meiden"}, steinobst: {s: "meiden"}, pilze: {s: "meiden"}, honig: {s: "meiden"}
};
const AVOID_KEY = "mein-tag-meiden";

// Alle Prüfer in der Reihenfolge, in der sie greifen: bei Gruppen mit Sorten zählt die erste passende Sorte.
const AVOID_MATCHERS = AVOID_CATALOG.flatMap(fam => fam.subs
  ? fam.subs.map(sub => ({...sub, key: `${fam.id}.${sub.id}`, fam, sub: true, skip: fam.skip}))
  : [{...fam, key: fam.id, fam, sub: false}]);

function avoidTextOf(food, label) {
  const parts = [];
  if (food) parts.push(food.group === "gericht" && !(typeof RECIPES !== "undefined" && RECIPES[food.n]) ? (food.hay || food.nameNorm || normalizeSearchText(food.n)) : (food.nameNorm || normalizeSearchText(food.n)));
  if (label) parts.push(normalizeSearchText(label));
  return parts.join(" ");
}

function matcherHitsText(m, text, ignoreSkip) {
  if (!m.re) return false;
  if (!ignoreSkip && m.skip && m.skip.test(text)) return false;
  const t = m.not ? text.replace(m.not, " ") : text;
  return m.re.test(t);
}

function hasFlag(food, flags) {
  return [...flags].some(f => String(food.flags || "").includes(f));
}

function matcherHitsFood(m, food, text) {
  const name = food ? (food.nameNorm || normalizeSearchText(food.n)) : text;
  if (m.skip && m.skip.test(name)) return false;
  if (food && m.group && food.group === m.group) return true;
  // Bei Gerichten zählen nur Fleisch und Fisch sicher; Mehl, Milch, Ei und Nüsse prüft hiddenAvoidLabels
  if (food && m.flag && (food.group !== "gericht" || /[TF]/.test(m.flag)) && hasFlag(food, m.flag)) return true;
  return matcherHitsText(m, text, true);
}

// Welche Prüfer ein Lebensmittel trifft (je Gruppe höchstens einer)
function avoidMatchersFor(food, label) {
  const text = avoidTextOf(food, label);
  const hits = [];
  const seenFam = new Set();
  AVOID_MATCHERS.forEach(m => {
    if (seenFam.has(m.fam.id)) return;
    if (matcherHitsFood(m, food, text)) { hits.push(m); seenFam.add(m.fam.id); }
  });
  // Hülsenfrüchte ohne passende Sorte (z. B. ein Gericht mit viel Hülsenfrüchten)
  if (!seenFam.has("huelsen") && food && !AVOID_FAM.huelsen.skip.test(food.nameNorm || normalizeSearchText(food.n))) {
    const share = food.group === "gericht" && typeof DISH_SHARES !== "undefined" && DISH_SHARES[food.n] ? (DISH_SHARES[food.n].huelsen || 0) : 0;
    if (food.group === "huelsen" || share >= 0.15) hits.push({key: "huelsen.*", label: "Hülsenfrüchte", fam: AVOID_FAM.huelsen, sub: true, any: true});
  }
  return hits;
}

// ---- Gespeicherter Stand ----
let avoidStateCache = {raw: undefined, note: undefined, state: null, version: 0};

function avoidStemWord(word) {
  const w = normalizeSearchText(word);
  for (const end of ["en", "n", "e", "s"]) if (w.length > 4 && w.endsWith(end)) return w.slice(0, -end.length);
  return w;
}

const AVOID_LEGACY = {zwiebeln: "zwiebeln", knoblauch: "knoblauch", pilze: "pilze", lauch: "lauch", brot: "brot", weizen: "weizen",
  kohl: "kohl", huelsenfruechte: "huelsen", milchprodukte: "milch", eier: "eier", fleisch: "fleisch", fisch: "fisch", nuesse: "nuesse",
  aepfel: "aepfel", scharfes: "scharf", alkohol: "alkohol", kaffee: "kaffee"};
const AVOID_STOP = new Set(["meiden", "vermeiden", "weglassen", "keine", "kein", "ohne", "nicht", "vorsichtig", "testen", "probieren",
  "erstmal", "gerade", "momentan", "weile", "bitte", "wieder", "darf", "essen", "esse", "trinken", "roh", "rohe", "frisch", "gekocht",
  "fett", "fettig", "natur", "light", "sorte", "sorten", "menge", "mengen", "kleine", "grosse", "alle", "alles", "nur", "auch", "und", "oder"]);

// Ein Wort (aus der alten Notiz oder Liste) → Schlüssel
function avoidKeysForWord(word) {
  const w = normalizeSearchText(word).trim();
  if (w.length < 3 || AVOID_STOP.has(w)) return [];
  if (AVOID_LEGACY[w]) return famKeys(AVOID_LEGACY[w]);
  if (/^huelsenfr/.test(w)) return famKeys("huelsen");
  if (/^milchprod|^laktos|^lactos/.test(w)) return ["milch"];
  if (/^scharf|^chili/.test(w)) return ["scharf"];
  const m = AVOID_MATCHERS.find(x => !x.fam.hidden && matcherHitsText(x, w)) || AVOID_MATCHERS.find(x => matcherHitsText(x, w));
  if (m) return [m.key];
  const stem = avoidStemWord(w);
  if (stem.length < 4) return [];
  return FOODS.some(f => f.nameNorm.includes(stem)) ? ["w:" + stem] : [];
}

function famKeys(famId) {
  const fam = AVOID_FAM[famId];
  return fam && fam.subs ? fam.core.map(id => `${famId}.${id}`) : [famId];
}

// Alte Liste {meiden: [Wörter], vorsichtig: [Wörter]} oder die alte Notiz → neue Form
function importLegacyAvoid(list, note) {
  const items = {};
  const put = (word, s) => avoidKeysForWord(word).forEach(key => {
    items[key] = {s};
    if (key.startsWith("w:")) items[key].label = word.charAt(0).toUpperCase() + word.slice(1);
  });
  if (list) {
    (list.meiden || []).forEach(w => put(w, "meiden"));
    (list.vorsichtig || []).forEach(w => put(w, "wenig"));
  } else if (note) {
    String(note).split(/[.!?;\n]+/).forEach(sentence => {
      const s = normalizeSearchText(sentence);
      if (/\bdarf\b|erlaubt|vertraeglich|geht gut|kein problem/.test(s) && !/meid|kein |ohne/.test(s)) return;
      const state = /vorsicht|testen|probier|wenig|ab und zu|kleine/.test(s) ? "wenig" : "meiden";
      (sentence.match(/[A-Za-zÄÖÜäöüß]+/g) || []).forEach(word => put(word, state));
    });
  }
  return {v: 2, items, fleischWeniger: false};
}

function avoidState() {
  const raw = readStoredValue(AVOID_KEY);
  const note = (profile && profile.healthNote) || "";
  if (avoidStateCache.raw === raw && avoidStateCache.note === note && avoidStateCache.state) return avoidStateCache.state;
  let parsed = null;
  try { parsed = raw ? JSON.parse(raw) : null; } catch (e) { parsed = null; }
  let state;
  if (parsed && parsed.v === 2 && parsed.items && typeof parsed.items === "object") {
    state = {v: 2, items: parsed.items, fleischWeniger: !!parsed.fleischWeniger};
  } else if (parsed && Array.isArray(parsed.meiden)) {
    state = importLegacyAvoid(parsed, null);
  } else {
    state = importLegacyAvoid(null, note);
  }
  avoidStateCache = {raw, note, state, version: avoidStateCache.version + 1};
  avoidFoodCache = new WeakMap();
  return state;
}

function keyLabel(key, entry) {
  if (key.startsWith("f:") || key.startsWith("w:")) return (entry && entry.label) || key.slice(2);
  const [famId, subId] = key.split(".");
  const fam = AVOID_FAM[famId];
  if (!fam) return key;
  if (!subId) return fam.label;
  const sub = fam.subs.find(s => s.id === subId);
  return sub ? sub.label : fam.label;
}

function writeAvoidState(state) {
  const legacy = {meiden: [], vorsichtig: []};
  Object.entries(state.items).forEach(([key, e]) => {
    if (e.s === "meiden") legacy.meiden.push(keyLabel(key, e));
    if (e.s === "wenig") legacy.vorsichtig.push(keyLabel(key, e));
  });
  const value = {v: 2, items: state.items, fleischWeniger: !!state.fleischWeniger, geaendert: Date.now(),
                 meiden: [...new Set(legacy.meiden)], vorsichtig: [...new Set(legacy.vorsichtig)]};
  writeStoredValue(AVOID_KEY, JSON.stringify(value));
}

function avoidKey() {
  const s = avoidState();
  return JSON.stringify(s.items) + (s.fleischWeniger ? "|fw" : "");
}

function fleischWeniger() { return !!avoidState().fleischWeniger; }

// Für die KI: nur die Liste (keine Notiz), Sorten mit Erklärung, 🟡 mit Höchstmenge
function avoidListFor(s) {
  return Object.entries(avoidState().items).filter(([, e]) => e.s === s).map(([key, e]) => {
    const [famId, subId] = key.split(".");
    const sub = subId && AVOID_FAM[famId] && AVOID_FAM[famId].subs.find(x => x.id === subId);
    const name = keyLabel(key, e) + (sub ? ` (${AVOID_FAM[famId].label}${sub.hint && !/^\d/.test(sub.hint) ? ": " + sub.hint : ""})` : "");
    return s === "wenig" && e.g ? `${name} bis ${e.g} g` : name;
  });
}

// Zustand einer Sorte „huelsen.*“: die strengste gesetzte Sorte gilt als Vorsicht
function anyLegumeState(items) {
  const states = AVOID_FAM.huelsen.core.map(id => items[`huelsen.${id}`]).filter(Boolean).map(e => e.s);
  return states.includes("meiden") || states.includes("wenig") ? {s: "wenig"} : null;
}

// Fertige Gerichte und Süßes aus der Liste: auch das finden, was nicht im Namen steht (Zwiebeln in der Suppe,
// Milch im Kuchen). Mit Rezept zählt jede Zutat, sonst die Kennzeichen des Lebensmittels.
// Kleine Mengen sind nur eine Vorsicht (🟡); passt das ganze Rezept nicht, gilt es als gemieden (🚫).
const HIDDEN_FLAGS = [
  {id: "weizen", flag: "G", group: "getreide", min: .15}, {id: "milch", flag: "M"},
  {id: "nuesse", flag: "N", strong: true}, {id: "eier", flag: "E", group: "ei", min: .1}
];
function hiddenAvoidLabels(food, items) {
  const out = {meiden: [], wenig: []};
  if (!food || Array.isArray(food.zutaten) || food.src !== "liste") return out;
  const recipe = food.group === "gericht" && typeof RECIPES !== "undefined" ? RECIPES[food.n] : null;
  if (recipe) {
    const unfit = recipeAdapt(recipe, food.n).unfit;
    recipeItems(recipe).forEach(item => {
      const hits = avoidHits(item.food);
      hits.meiden.forEach(l => (unfit ? out.meiden : out.wenig).push(l));
      hits.wenig.forEach(w => out.wenig.push(w.label));
    });
    return out;
  }
  if (["milch", "fleisch", "fisch", "ei"].includes(food.group)) return out;
  const shares = (food.group === "gericht" && typeof DISH_SHARES !== "undefined" && DISH_SHARES[food.n]) || {};
  HIDDEN_FLAGS.forEach(h => {
    const entry = items[h.id];
    if (!entry || !["meiden", "wenig"].includes(entry.s) || !hasFlag(food, h.flag)) return;
    if (AVOID_FAM[h.id].skip && AVOID_FAM[h.id].skip.test(food.nameNorm)) return;
    const strong = entry.s === "meiden" && (h.strong || (h.group && num(shares[h.group]) >= h.min));
    out[strong ? "meiden" : "wenig"].push(AVOID_FAM[h.id].label);
  });
  return out;
}

// Was gilt für ein Lebensmittel? {meiden: [Namen], wenig: [{label, g}], vorsichtig: [Text], gerne: [Namen], matchers}
let avoidFoodCache = new WeakMap();
function avoidHits(food, label) {
  const state = avoidState();
  const cacheable = food && !label;
  if (cacheable && avoidFoodCache.has(food)) return avoidFoodCache.get(food);
  const items = state.items;
  const out = {meiden: [], wenig: [], vorsichtig: [], gerne: [], meidenMatchers: []};
  const add = (entry, lbl, m) => {
    if (!entry) return;
    if (entry.s === "meiden") { out.meiden.push(lbl); if (m) out.meidenMatchers.push(m); }
    else if (entry.s === "wenig") out.wenig.push({label: lbl, g: entry.g || null});
    else if (entry.s === "gerne") out.gerne.push(lbl);
  };
  const own = food && items["f:" + (food.nameNorm || normalizeFoodName(food.n))];
  if (own) add(own, food.n, null);
  else {
    const texts = [avoidTextOf(food, label)];
    if (food && Array.isArray(food.zutaten)) food.zutaten.forEach(z => texts.push(normalizeSearchText(z.n)));
    const seen = new Set();
    const consider = (f, l) => avoidMatchersFor(f, l).forEach(m => {
      if (seen.has(m.key)) return;
      seen.add(m.key);
      if (m.any) add(anyLegumeState(items), "Hülsenfrüchte", null);
      else add(items[m.key], m.label, m);
    });
    consider(food, label);
    if (food && Array.isArray(food.zutaten)) food.zutaten.forEach(z => consider(foodByName(z.n) || {n: z.n, nameNorm: normalizeSearchText(z.n)}, null));
    Object.entries(items).forEach(([key, e]) => {
      if (!key.startsWith("w:")) return;
      const stem = key.slice(2);
      if (texts.some(t => t.includes(stem))) add(e, e.label || stem, {key, label: e.label || stem, re: new RegExp(stem), fam: {}});
    });
  }
  if (food && !own && !label && Object.keys(items).length) {
    const hidden = hiddenAvoidLabels(food, items);
    out.meiden.push(...hidden.meiden);
    [...new Set(hidden.wenig)].forEach(l => {
      if (!out.meiden.includes(l) && !out.wenig.some(w => w.label === l)) out.wenig.push({label: l, g: null});
    });
  }
  out.meiden = [...new Set(out.meiden)];
  out.gerne = [...new Set(out.gerne)];
  out.vorsichtig = out.wenig.map(w => w.g ? `${w.label} bis ${w.g} g` : w.label);
  // Bei fertigen Gerichten gilt die Grammzahl für die Zutat, nicht fürs ganze Gericht
  if (food && (food.group === "gericht" || Array.isArray(food.zutaten))) out.wenig = out.wenig.map(w => ({...w, g: null}));
  if (cacheable) avoidFoodCache.set(food, out);
  return out;
}

// Kleinste erlaubte Menge (g je Mahlzeit) oder null
function wenigLimit(hits) {
  const caps = hits.wenig.filter(w => w.g).map(w => w.g);
  return caps.length ? Math.min(...caps) : null;
}

function shortFoodName(food) {
  return food.n.replace(/\s*\(.*\)$/, "").replace(/,\s.*$/, "");
}

// Tausch für eine gemiedene Zutat (z. B. Zwiebel → Frühlingszwiebel-Grün), nur wenn der Ersatz selbst passt
function swapFor(matchers, food) {
  const text = food.nameNorm || normalizeFoodName(food.n);
  for (const m of matchers) {
    const fam = m.fam || {};
    const options = fam.swaps || (fam.swap ? [fam.swap] : []);
    const opt = options.find(o => !o.when || o.when.test(text));
    if (!opt) return null; // eine Gruppe ohne Tausch → Zutat fliegt raus
    const target = foodByName(opt.to);
    if (!target || avoidHits(target).meiden.length || foodConflicts(target).length) return null;
    if (matchers.length > 1 && matchers.some(x => x !== m && !(x.fam && (x.fam.swap || x.fam.swaps)))) return null;
    return {...opt, food: target};
  }
  return null;
}

// Rezept-Zutaten anpassen: erst tauschen, dann Menge kürzen (🟡). Gemiedenes ohne Tausch bleibt drin und wird
// rot markiert (🔴 „nur wenig“) – in kleinen Mengen geht es oft trotzdem. In „removed“ stehen diese Zutaten
// weiterhin, damit ein Rezept ausgeblendet wird, wenn die Hauptzutat oder mehr als ein Drittel davon gemieden wird.
function adaptRecipeItems(items, portions = 1, recipeName = "") {
  const kept = [], removed = [], removedTerms = new Set(), cautionTerms = new Set(), swaps = [], reduced = [], gerne = new Set();
  let removedMain = false;
  // Hauptzutat = was vorne im Namen steht („Linsensuppe“, „Kichererbsen-Pilz-Salat mit Feta“ → Kichererbsen, Pilz)
  const nameText = normalizeSearchText(recipeName).split(/ mit | und | in | auf |\(/)[0];
  const per = Math.max(1, portions || 1);
  items.forEach(item => {
    const hits = avoidHits(item.food, item.label || item.anzeige);
    hits.gerne.forEach(g => gerne.add(g));
    if (hits.meiden.length) {
      const swap = swapFor(hits.meidenMatchers, item.food);
      if (swap) {
        const grams = Math.max(1, Math.round(item.grams * swap.factor));
        kept.push({...item, food: swap.food, grams, label: swap.label, anzeige: swap.label, swapped: true, swapFrom: item.food.n});
        const text = `${swap.from || shortFoodName(item.food)} → ${swap.label}`;
        if (!swaps.includes(text)) swaps.push(text);
        return;
      }
      removed.push(item);
      kept.push({...item, avoid: hits.meiden});
      hits.meiden.forEach(t => removedTerms.add(t));
      if (nameText && hits.meidenMatchers.some(m => m.re && matcherHitsText(m, nameText))) removedMain = true;
      return;
    }
    const limit = wenigLimit(hits);
    let grams = item.grams;
    if (limit && item.grams / per > limit + 0.5) {
      grams = Math.round(limit * per);
      reduced.push({label: shortFoodName(item.food), g: limit, from: Math.round(item.grams / per)});
    }
    hits.wenig.filter(w => !w.g).forEach(w => cautionTerms.add(w.label));
    kept.push({...item, grams, vorsichtig: hits.vorsichtig, reduced: grams !== item.grams});
  });
  const total = items.reduce((s, x) => s + x.grams, 0) || 1;
  const removedGrams = removed.reduce((s, x) => s + x.grams, 0);
  return {kept, removed, removedTerms: [...removedTerms], cautionTerms: [...cautionTerms], swaps, reduced, gerne: [...gerne],
          removedShare: removedGrams / total,
          changed: removed.length + swaps.length + reduced.length > 0,
          unfit: removedMain || removedGrams / total > 0.34};
}

// In Schritten Gemiedenes durchstreichen und den Tausch dazuschreiben (Text wird vorher maskiert).
function strikeAvoided(stepHtml, adapt) {
  const items = avoidState().items;
  const active = AVOID_MATCHERS.filter(m => m.re && items[m.key] && items[m.key].s === "meiden");
  const words = Object.entries(items).filter(([k, e]) => k.startsWith("w:") && e.s === "meiden").map(([k]) => k.slice(2));
  if (!active.length && !words.length) return stepHtml;
  let prev = "";
  return stepHtml.replace(/[A-Za-zÄÖÜäöüß]+/g, word => {
    const w = normalizeSearchText(word);
    const pair = prev ? `${prev} ${w}` : w;
    prev = w;
    const m = active.find(x => matcherHitsText(x, w) && matcherHitsText(x, pair));
    if (!m && !words.some(s => w.includes(s))) return word;
    const fam = m && m.fam;
    const opts = fam ? (fam.swaps || (fam.swap ? [fam.swap] : [])) : [];
    const opt = opts.find(o => !o.when || o.when.test(w + " trocken") || o.when.test(w));
    const swapped = opt && adapt && adapt.swaps.some(s => s.endsWith(opt.label));
    // Getauscht → durchstreichen und Ersatz dazu; sonst bleibt die Zutat und wird nur rot markiert
    return swapped ? `<s class="avoid-strike">${word}</s> <b class="swap-in">${escapeHtml(opt.short)}</b>` : `<span class="avoid-red">${word}</span>`;
  });
}

function adaptNoteHtml(adapt) {
  const pills = [];
  adapt.reduced.forEach(r => pills.push(`<span class="mv-pill wenig">🟡 ${escapeHtml(r.label)}: ${r.g} g statt ${r.from} g</span>`));
  adapt.swaps.forEach(s => pills.push(`<span class="mv-pill swap">🔄 ${escapeHtml(s)}</span>`));
  if (adapt.removed.length && !adapt.unfit) pills.push(`<span class="mv-pill meiden">🔴 ${escapeHtml(adapt.removedTerms.join(", "))}: nur wenig</span>`);
  adapt.cautionTerms.forEach(t => pills.push(`<span class="mv-pill wenig">🟡 ${escapeHtml(t)}: wenig</span>`));
  const parts = [];
  if (adapt.unfit) parts.push(`<p class="recipe-warn">🔴 Passt eigentlich nicht: ${escapeHtml(adapt.removedTerms.join(", "))} meidest du – rot markiert, höchstens wenig davon.</p>`);
  if (pills.length) parts.push(`<div class="mv-adapt">${pills.join("")}<small>pro Portion${adapt.swaps.length || adapt.reduced.length ? " · Werte schon angepasst" : ""}</small></div>`);
  return parts.join("");
}

function recipeAdapt(recipe, name) {
  return adaptRecipeItems(recipeItems(recipe), recipe.portionen, name || "");
}

function recipeNameOf(recipe) {
  return typeof RECIPES === "undefined" ? "" : (Object.keys(RECIPES).find(n => RECIPES[n] === recipe) || "");
}

function recipeFits(recipe) {
  if (recipeAdapt(recipe, recipeNameOf(recipe)).unfit) return false;
  // Ernährungsweise und Allergien: z. B. keine Fisch- oder Fleischrezepte für Vegetarier
  return !recipeItems(recipe).some(({food}) => food && foodConflicts(food).some(r => !r.startsWith("meiden: ")));
}

// Allergien/Ernährungsweise passen, nur die Hauptzutat wird gemieden (fürs Sicherheitsnetz)
function recipeFitsDiet(recipe) {
  return !recipeItems(recipe).some(({food}) => food && foodConflicts(food).some(r => !r.startsWith("meiden: ")));
}

// ---- Ändern ----
function avoidEntryState(items, key) {
  const fam = AVOID_FAM[key];
  if (fam && fam.subs) {
    const states = fam.subs.filter(s => !s.extra || items[`${key}.${s.id}`]).map(s => items[`${key}.${s.id}`]).map(e => e ? e.s : "");
    const set = states.filter(Boolean);
    if (!set.length) return {s: "", mixed: false};
    const strict = set.sort((a, b) => AVOID_STATES[b].rank - AVOID_STATES[a].rank)[0];
    const uniform = states.every(s => s === states[0]);
    return {s: strict, mixed: !uniform};
  }
  const e = items[key];
  return {s: e ? e.s : "", g: e && e.g, mixed: false};
}

function setAvoidKey(key, mode) {
  const state = avoidState();
  const items = {...state.items};
  const fam = AVOID_FAM[key];
  if (fam && fam.subs) {
    const keys = famKeys(key);
    const all = keys.every(k => items[k] && items[k].s === mode);
    keys.forEach(k => {
      if (all) delete items[k];
      else items[k] = mode === "wenig" && items[k] && items[k].s === "wenig" ? items[k] : {s: mode};
    });
  } else if (items[key] && items[key].s === mode) {
    delete items[key];
  } else {
    const prev = items[key] || {};
    items[key] = {s: mode};
    if (mode === "wenig" && prev.g) items[key].g = prev.g;
    if (prev.label) items[key].label = prev.label;
  }
  saveAvoidItems(items, state.fleischWeniger);
}

function saveAvoidItems(items, fw) {
  writeAvoidState({items, fleischWeniger: !!fw});
  avoidChanged();
}

let avoidRenderTimer = null;
function avoidChanged() {
  renderAvoidCard();
  renderMeidenSheet();
  clearTimeout(avoidRenderTimer);
  avoidRenderTimer = setTimeout(() => {
    render();
    renderFoodList(document.getElementById("search").value);
    renderSavedRecipes();
    if (kochMood) renderMoodList();
    if (selectedFood) selectFood(selectedFood);
  }, 250);
}

// ---- Profil-Karte „Was ich meide & mag“ ----
function avoidSummaryPills(limit = 8) {
  const items = avoidState().items;
  const pills = [];
  const famDone = new Set();
  Object.entries(items).forEach(([key, e]) => {
    const famId = key.split(".")[0];
    const fam = AVOID_FAM[famId];
    if (fam && fam.subs) {
      if (!famDone.has(famId)) {
        famDone.add(famId);
        const agg = avoidEntryState(items, famId);
        if (agg.s === "meiden" || !agg.mixed) pills.push({s: agg.s, text: fam.label});
        if (!agg.mixed) return;
      }
      if (e.s === "meiden" || e.s === "ok") return; // steckt in „🚫 Hülsenfrüchte“
    }
    pills.push({s: e.s, text: keyLabel(key, e) + (e.s === "wenig" && e.g ? ` · ${e.g} g` : "")});
  });
  const order = {meiden: 0, wenig: 1, gerne: 2, ok: 3};
  const all = pills.filter(p => p.s !== "ok").sort((a, b) => order[a.s] - order[b.s]);
  // von jeder Art etwas zeigen (🚫, 🟡, 💚), damit nicht nur Rotes zu sehen ist
  const per = Math.max(2, Math.floor(limit / new Set(all.map(p => p.s)).size));
  const shown = [];
  ["meiden", "wenig", "gerne"].forEach(s => shown.push(...all.filter(p => p.s === s).slice(0, per)));
  return {shown, more: Math.max(0, all.length - shown.length)};
}

function renderAvoidCard() {
  const box = document.getElementById("meidenPills");
  if (!box) return;
  const {shown, more} = avoidSummaryPills(9);
  box.innerHTML = shown.length
    ? shown.map(p => `<span class="mv-pill ${p.s}">${AVOID_STATES[p.s].emoji} ${escapeHtml(p.text)}</span>`).join("") + (more ? `<span class="mv-pill more">+${more}</span>` : "")
    : '<span class="mv-empty">Noch nichts eingestellt – antippen, um Gruppen auszuwählen.</span>';
  if (fleischWeniger()) box.innerHTML += '<span class="mv-pill gerne">🥩 Fleisch reduzieren</span>';
}

// ---- Blatt „Was verträgst du?“ ----
let meidenView = "auswahl"; // auswahl · detail:<famId> · essen
let meidenMode = "meiden";
let meidenQuery = "";

function openMeiden(view = "auswahl") {
  meidenView = view;
  meidenQuery = "";
  openSheet("meidenSheet");
  renderMeidenSheet();
}

function stateClass(s) { return s ? `s-${s}` : ""; }

function renderMeidenSheet() {
  const sheet = document.getElementById("meidenSheet");
  const body = document.getElementById("meidenBody");
  if (!sheet || !body || sheet.hidden) return;
  const items = avoidState().items;
  const title = document.getElementById("meidenTitle");
  const back = document.getElementById("meidenBack");
  back.hidden = meidenView === "auswahl";
  if (meidenView.startsWith("detail:")) {
    const fam = AVOID_FAM[meidenView.slice(7)];
    title.textContent = fam.label;
    body.innerHTML = meidenDetailHtml(fam, items);
    return;
  }
  if (meidenView === "essen") {
    title.textContent = "Was ich essen kann";
    body.innerHTML = meidenEssenHtml(items);
    return;
  }
  title.textContent = "Was verträgst du?";
  const focused = document.activeElement && document.activeElement.id === "mvSearch";
  const resultsOnly = focused && body.querySelector("#mvResults");
  if (resultsOnly) { body.querySelector("#mvResults").innerHTML = meidenSearchHtml(items); refreshMeidenTiles(body, items); return; }
  body.innerHTML = meidenAuswahlHtml(items);
}

function meidenSegHtml() {
  return `<div class="mv-seg" role="group" aria-label="Was tippst du an?">
    ${["meiden", "wenig", "gerne"].map(m => `<button type="button" class="${meidenMode === m ? "on " + m : ""}" data-mv-mode="${m}" aria-pressed="${meidenMode === m}">${AVOID_STATES[m].emoji} ${m === "meiden" ? "Meiden" : m === "wenig" ? "Wenig" : "Gerne"}</button>`).join("")}
  </div>`;
}

function meidenTileHtml(fam, items) {
  const st = avoidEntryState(items, fam.id);
  const small = st.mixed ? "gemischt" : st.s === "wenig" && st.g ? `bis ${st.g} g` : "";
  return `<button type="button" class="mv-tile ${stateClass(st.s)}${st.mixed ? " mixed" : ""}" data-mv-key="${fam.id}" aria-pressed="${!!st.s}">
    ${st.s ? `<span class="mv-badge">${AVOID_STATES[st.s].emoji}</span>` : ""}
    <span class="mv-em" aria-hidden="true">${fam.emoji}</span><span class="mv-lb">${escapeHtml(fam.label)}</span>${small ? `<small>${small}</small>` : ""}
  </button>`;
}

function refreshMeidenTiles(body, items) {
  const grid = body.querySelector(".mv-grid");
  if (grid) grid.innerHTML = AVOID_CATALOG.filter(f => !f.hidden).map(f => meidenTileHtml(f, items)).join("");
  const own = body.querySelector("#mvOwn");
  if (own) own.innerHTML = meidenOwnHtml(items);
}

function meidenSearchHtml(items) {
  const q = normalizeSearchText(meidenQuery).trim();
  if (q.length < 2) return "";
  const rows = [];
  AVOID_MATCHERS.forEach(m => {
    const famLabel = normalizeSearchText(m.fam.label);
    if (normalizeSearchText(m.label).includes(q) || (!m.sub && famLabel.includes(q)) || matcherHitsText(m, q)) {
      rows.push({key: m.sub ? m.key : m.fam.id, label: m.sub ? `${m.label} (${m.fam.label})` : m.label, emoji: m.fam.emoji});
    }
  });
  const foods = FOODS.filter(f => f.group !== "gericht" && f.nameNorm.includes(q))
    .sort((a, b) => a.nameNorm.indexOf(q) - b.nameNorm.indexOf(q) || a.n.length - b.n.length).slice(0, 6);
  foods.forEach(f => rows.push({key: "f:" + f.nameNorm, label: f.n, emoji: foodEmoji(f.n, f.group), food: f}));
  if (!rows.length) return '<p class="mv-hint">Nichts gefunden.</p>';
  return rows.slice(0, 9).map(r => {
    const e = items[r.key];
    const s = e ? e.s : (AVOID_FAM[r.key] ? avoidEntryState(items, r.key).s : "");
    return `<button type="button" class="mv-res ${stateClass(s)}" data-mv-key="${escapeHtml(r.key)}" data-mv-label="${escapeHtml(r.label)}">
      <span aria-hidden="true">${r.emoji}</span><span>${escapeHtml(r.label)}</span><b>${s ? AVOID_STATES[s].emoji : "+"}</b></button>`;
  }).join("");
}

// Eingestelltes ohne eigene Kachel (einzelne Lebensmittel, Eier, Fleisch …) und 🟡-Mengen
function meidenOwnHtml(items) {
  const own = Object.entries(items).filter(([key]) => {
    const famId = key.split(".")[0];
    return key.startsWith("f:") || key.startsWith("w:") || (AVOID_FAM[famId] && AVOID_FAM[famId].hidden);
  });
  const mengen = Object.entries(items).filter(([key, e]) => e.s === "wenig" && !key.includes("."));
  let html = "";
  if (own.length) {
    html += `<div class="mv-sub">Einzeln eingestellt</div><div class="mv-chips">${own.map(([key, e]) =>
      `<button type="button" class="mv-pill ${e.s}" data-mv-remove="${escapeHtml(key)}" aria-label="${escapeHtml(keyLabel(key, e))} entfernen">${AVOID_STATES[e.s].emoji} ${escapeHtml(keyLabel(key, e))} ✕</button>`).join("")}</div>`;
  }
  if (mengen.length) {
    html += `<div class="mv-sub">🟡 Deine Mengen <span>pro Mahlzeit, leer = nur wenig</span></div>` + mengen.map(([key, e]) =>
      `<label class="mv-menge"><span>${escapeHtml(keyLabel(key, e))}</span><span class="mv-g"><input type="number" inputmode="numeric" min="1" max="999" data-mv-gram="${escapeHtml(key)}" value="${e.g || ""}" placeholder="–" aria-label="Gramm für ${escapeHtml(keyLabel(key, e))}"> g</span></label>`).join("");
  }
  return html;
}

function meidenAuswahlHtml(items) {
  const legumes = AVOID_FAM.huelsen.subs.filter(s => !s.extra).length;
  return `${meidenSegHtml()}
    <p class="mv-hint">Erst oben wählen, dann unten antippen.</p>
    <div class="mv-search"><input type="search" id="mvSearch" placeholder="🔍 Einzelnes suchen: Mango, Avocado …" value="${escapeHtml(meidenQuery)}" autocomplete="off" enterkeyhint="search"></div>
    <div class="mv-results" id="mvResults">${meidenSearchHtml(items)}</div>
    <div class="mv-start"><div><b>🌿 FODMAP-Start</b><p>Markiert die typischen Gruppen. Danach stellst du jede nach deiner FODMAP-App ein – auch mit Menge.</p></div><button type="button" class="link-btn" data-mv-fodmap>Starten</button></div>
    <div class="mv-grid">${AVOID_CATALOG.filter(f => !f.hidden).map(f => meidenTileHtml(f, items)).join("")}</div>
    <button type="button" class="mv-link" data-mv-view="detail:huelsen">🫘 <span><b>Hülsenfrüchte:</b> ${legumes} Sorten · mit Mengen einstellen</span></button>
    <div id="mvOwn">${meidenOwnHtml(items)}</div>
    <p class="mv-foot">Noch einmal antippen hebt es auf.</p>
    <button type="button" class="mv-link green" data-mv-view="essen">✅ <span><b>Was ich essen kann</b> · und Fleisch reduzieren</span></button>
    <button type="button" class="btn mv-done" data-mv-close>Fertig</button>`;
}

function meidenDetailHtml(fam, items) {
  const count = {meiden: 0, wenig: 0, ok: 0, gerne: 0};
  fam.subs.forEach(s => { const e = items[`${fam.id}.${s.id}`]; if (e) count[e.s]++; });
  const row = s => {
    const key = `${fam.id}.${s.id}`;
    const e = items[key];
    const st = e ? e.s : "";
    const pill = st ? AVOID_STATES[st].emoji : "·";
    return `<div class="mv-row">
      <div class="mv-rt"><b>${escapeHtml(s.label)}</b>${s.hint ? `<small>${escapeHtml(s.hint)}</small>` : ""}</div>
      ${st === "wenig" ? `<span class="mv-g"><input type="number" inputmode="numeric" min="1" max="999" data-mv-gram="${key}" value="${e.g || ""}" placeholder="–" aria-label="Gramm für ${escapeHtml(s.label)}"> g</span>` : ""}
      <button type="button" class="mv-state ${stateClass(st)}" data-mv-cycle="${key}" aria-label="${escapeHtml(s.label)}: ${st ? AVOID_STATES[st].label : "offen"}">${pill}</button>
    </div>`;
  };
  return `<div class="mv-head ${count.meiden || count.wenig ? "s-wenig" : ""}">
      <span class="mv-em big" aria-hidden="true">${fam.emoji}</span>
      <div><b>${escapeHtml(fam.label)}</b><div class="mv-chips">
        <span class="mv-pill meiden">🚫 ${count.meiden}</span><span class="mv-pill wenig">🟡 ${count.wenig} mit Menge</span><span class="mv-pill ok">✓ ${count.ok}</span>
      </div></div>
    </div>
    <p class="mv-hint">Antippen: 🚫 ganz meiden · 🟡 bis zu einer Menge · ✓ darf ich. Die Grammzahl trägst du aus deiner FODMAP-App ein.</p>
    <div class="mv-rows">${fam.subs.filter(s => !s.extra).map(row).join("")}</div>
    <p class="mv-note">Beispielwerte – bitte mit deiner FODMAP-App abgleichen. Lupinen, grüne Bohnen und Zuckerschoten stellst du genauso ein.</p>
    <div class="mv-rows">${fam.subs.filter(s => s.extra).map(row).join("")}</div>
    <button type="button" class="btn mv-done" data-mv-view="auswahl">Fertig</button>`;
}

const GROUP_ORDER_EDIBLE = ["ei", "fisch", "huelsen", "milch", "fleisch", "getreide", "gemuese", "obst"];
// „Was ich essen kann“: aus allem, was nicht gemieden wird – Gerne und Häufiges zuerst
function edibleChips(filter, limit) {
  const seen = new Set();
  const list = FOODS.filter(f => f.group !== "gericht" && filter(f) && !foodConflicts(f).length && !/trocken|pulver|mehl|oel\b|öl\b/i.test(f.n))
    .map(f => ({f, h: avoidHits(f)}))
    .sort((a, b) => (b.h.gerne.length - a.h.gerne.length) || ((freqMap[b.f.n] || 0) - (freqMap[a.f.n] || 0)) ||
      (a.h.wenig.length - b.h.wenig.length) || (a.f.co2 - b.f.co2));
  // abwechselnd aus den Gruppen ziehen (Eier, Fisch, Hülsenfrüchte … statt nur einer Sorte)
  const byGroup = {};
  list.forEach(x => (byGroup[x.f.group] = byGroup[x.f.group] || []).push(x));
  const groups = Object.keys(byGroup).sort((a, b) => (GROUP_ORDER_EDIBLE.indexOf(a) + 99) % 99 - (GROUP_ORDER_EDIBLE.indexOf(b) + 99) % 99);
  const mixed = [];
  for (let i = 0; mixed.length < list.length; i++) groups.forEach(g => { if (byGroup[g][i]) mixed.push(byGroup[g][i]); });
  const out = [];
  for (const {f, h} of mixed) {
    const word = shortFoodName(f).split(" ")[0];
    if (seen.has(word)) continue;
    seen.add(word);
    const limitG = wenigLimit(h);
    out.push({f, s: h.gerne.length ? "gerne" : h.wenig.length ? "wenig" : "ok", g: limitG});
    if (out.length >= limit) break;
  }
  return out;
}

function meidenEssenHtml(items) {
  const fw = fleischWeniger();
  const chip = c => `<span class="mv-pill ${c.s === "ok" ? "gerne soft" : c.s}">${c.s === "gerne" ? "💚 " : c.s === "wenig" ? "🟡 " : ""}${escapeHtml(shortFoodName(c.f))}${c.g ? ` · ${c.g} g` : ""}</span>`;
  const proteinFilter = f => (["huelsen", "ei", "fisch", "milch"].includes(f.group) || (!fw && f.group === "fleisch")) && f.p100 >= 7;
  const cards = [
    {t: "💪 Eiweiß", list: edibleChips(proteinFilter, 12)},
    {t: "🍚 Sattmacher", list: edibleChips(f => f.group === "getreide", 10)},
    {t: "🥕 Gemüse & Obst", list: edibleChips(f => ["gemuese", "obst"].includes(f.group), 14)}
  ];
  if (fw) cards[0].list.sort((a, b) => ({ei: 0, fisch: 0, huelsen: 1}[a.f.group] ?? 2) - ({ei: 0, fisch: 0, huelsen: 1}[b.f.group] ?? 2));
  return cards.map(c => `<div class="mv-card-e"><b>${c.t}</b><div class="mv-chips">${c.list.length ? c.list.map(chip).join("") : '<span class="mv-empty">Gerade nichts – lockere eine Gruppe.</span>'}</div></div>`).join("") +
    `<button type="button" class="mv-toggle${fw ? " on" : ""}" data-mv-fleisch aria-pressed="${fw}">
      <span class="mv-em" aria-hidden="true">🥩</span><span><b>Fleisch reduzieren</b><small>Vorschläge holen das Eiweiß dann zuerst aus Eiern, Fisch und Tofu.</small></span><i aria-hidden="true"></i>
    </button>
    <div class="mv-safe">🛟 <span><b>Sicherheitsnetz:</b> Passen nur noch wenige Rezepte, zeigt die App sie angepasst statt eine leere Liste.</span></div>
    <p class="mv-foot">Die Liste entsteht aus deiner Auswahl: Gemiedenes fehlt, 🟡 steht mit Menge da, 💚 kommt zuerst.</p>
    <button type="button" class="btn mv-done" data-mv-view="auswahl">Fertig</button>`;
}

function cycleAvoidKey(key) {
  const state = avoidState();
  const items = {...state.items};
  const order = ["", "meiden", "wenig", "ok"];
  const cur = items[key] ? items[key].s : "";
  const next = order[(order.indexOf(cur) + 1) % order.length] || "";
  if (!next) delete items[key];
  else items[key] = next === "wenig" && items[key] && items[key].g ? {s: next, g: items[key].g} : {s: next};
  saveAvoidItems(items, state.fleischWeniger);
}

function setupMeiden() {
  const sheet = document.getElementById("meidenSheet");
  if (!sheet) return;
  document.getElementById("meidenCard").addEventListener("click", () => openMeiden("auswahl"));
  document.getElementById("meidenClose").addEventListener("click", closeSheets);
  document.getElementById("meidenBack").addEventListener("click", () => { meidenView = "auswahl"; renderMeidenSheet(); sheet.scrollTop = 0; });
  sheet.addEventListener("click", e => {
    const t = e.target.closest("button");
    if (!t || !sheet.contains(t)) return;
    if (t.dataset.mvMode) { meidenMode = t.dataset.mvMode; sheet.querySelectorAll("[data-mv-mode]").forEach(b => { const on = b.dataset.mvMode === meidenMode; b.className = on ? "on " + meidenMode : ""; b.setAttribute("aria-pressed", on); }); return; }
    if (t.dataset.mvKey) {
      const key = t.dataset.mvKey;
      if (key.startsWith("f:")) {
        const state = avoidState();
        const items = {...state.items};
        if (items[key] && items[key].s === meidenMode) delete items[key];
        else items[key] = {s: meidenMode, label: t.dataset.mvLabel || key.slice(2), ...(items[key] && items[key].g && meidenMode === "wenig" ? {g: items[key].g} : {})};
        saveAvoidItems(items, state.fleischWeniger);
      } else setAvoidKey(key, meidenMode);
      return;
    }
    if (t.dataset.mvRemove) { const state = avoidState(); const items = {...state.items}; delete items[t.dataset.mvRemove]; saveAvoidItems(items, state.fleischWeniger); return; }
    if (t.dataset.mvCycle) { cycleAvoidKey(t.dataset.mvCycle); return; }
    if (t.dataset.mvView) { meidenView = t.dataset.mvView; renderMeidenSheet(); sheet.scrollTop = 0; return; }
    if (t.hasAttribute("data-mv-close")) { closeSheets(); return; }
    if (t.hasAttribute("data-mv-fleisch")) { const state = avoidState(); saveAvoidItems({...state.items}, !state.fleischWeniger); return; }
    if (t.hasAttribute("data-mv-fodmap")) {
      const state = avoidState();
      saveAvoidItems({...FODMAP_START, ...state.items}, state.fleischWeniger); // Eigenes bleibt, nur Fehlendes kommt dazu
      showToast("🌿 FODMAP-Gruppen markiert – jetzt mit deiner App abgleichen.", "");
    }
  });
  sheet.addEventListener("input", e => {
    if (e.target.id === "mvSearch") { meidenQuery = e.target.value; document.getElementById("mvResults").innerHTML = meidenSearchHtml(avoidState().items); }
  });
  sheet.addEventListener("change", e => {
    const key = e.target.dataset && e.target.dataset.mvGram;
    if (!key) return;
    const state = avoidState();
    const items = {...state.items};
    const g = Math.round(parseFloat(e.target.value));
    items[key] = {...(items[key] || {}), s: "wenig"};
    if (g > 0) items[key].g = Math.min(999, g); else delete items[key].g;
    saveAvoidItems(items, state.fleischWeniger);
  });
}


// ---------- Wochenration ----------
function weeklyTargetFor(group) {
  let amount = group.base;
  const energyScale = Math.min(1.4, Math.max(0.75, targets.kcal / 1800));
  const proteinScale = Math.min(1.45, Math.max(0.75, targets.prot / 60));
  if (["getreide", "obst", "nuesse"].includes(group.id)) amount *= energyScale;
  if (group.id === "gemuese") amount *= Math.min(1.2, Math.max(0.85, energyScale));
  if (["huelsen", "milch", "fisch", "fleisch", "ei"].includes(group.id)) amount *= proteinScale;
  if (prefs.includes(group.id)) amount *= 1.18;
  if (!prefs.includes(group.id) && ["fleisch", "milch", "fisch", "ei"].includes(group.id)) amount *= 0.7;
  if (group.id === "fleisch" && targets.co2 <= 1800) amount *= 0.55;
  if (group.id === "milch" && targets.co2 <= 1800) amount *= 0.75;
  if (group.id === "huelsen" && !prefs.includes("fleisch")) amount *= 1.25;
  if (group.id === "fleisch" && fleischWeniger()) amount *= 0.5;
  return Math.round(amount / 10) * 10;
}

function groupAllowed(groupId) {
  if (profile.diet === "vegan") return !["fleisch", "fisch", "milch", "ei"].includes(groupId);
  if (profile.diet === "vegetarisch") return !["fleisch", "fisch"].includes(groupId);
  if (profile.diet === "pescetarisch") return groupId !== "fleisch";
  return true;
}

// Woraus sich eine Gruppe diese Woche zusammensetzt: Lebensmittel und Gerichte (nur ihr Anteil), größte zuerst
function weeklyGroupSources(groupId) {
  const map = {};
  const start = startOfWeek(currentDate);
  for (let offset = 0; offset < 7; offset++) {
    const d = new Date(start);
    d.setDate(start.getDate() + offset);
    readDayEntries(d).forEach(e => {
      const grams = entryGroupGrams(e)[groupId] || 0;
      if (grams < 0.5) return;
      const name = baseEntryName(e.n);
      const row = map[name] || (map[name] = {name, grams: 0, times: 0, dish: e.group === "gericht" || !!e.anteile, group: e.group});
      row.grams += grams;
      row.times++;
    });
  }
  return Object.values(map).sort((a, b) => b.grams - a.grams);
}

let weeklyOpen = null; // aufgeklappte Gruppe in der Wochenration
function weeklySourcesHtml(groupId) {
  const rows = weeklyGroupSources(groupId);
  if (!rows.length) return '<div class="r-src"><p class="r-src-empty">Diese Woche noch nichts eingetragen.</p></div>';
  return `<div class="r-src">${rows.map(r => `
    <div class="r-src-row"><span class="r-src-em" aria-hidden="true">${foodEmoji(r.name, r.group)}</span>
      <span class="r-src-name">${escapeHtml(r.name)}${r.times > 1 ? ` <small>${r.times}×</small>` : ""}${r.dish ? ' <small class="r-src-dish">Anteil aus Gericht</small>' : ""}</span>
      <b>${gCO2(r.grams)} g</b></div>`).join("")}</div>`;
}

// Einträge der Woche, die (ganz oder teilweise) keiner Gruppe zugeordnet sind, z. B. „Abendessen 800 g“
function weeklyUnassigned() {
  const out = [];
  const start = startOfWeek(currentDate);
  for (let offset = 0; offset < 7; offset++) {
    const d = new Date(start);
    d.setDate(start.getDate() + offset);
    readDayEntries(d).forEach(e => {
      const rest = entryGroupGrams(e).gericht || 0;
      if (rest >= 1) out.push({e, rest, d});
    });
  }
  return out;
}

function weeklyUnassignedHtml() {
  const list = weeklyUnassigned();
  if (!list.length) return "";
  const day = d => d.toLocaleDateString("de-DE", {weekday: "short"});
  return `<div class="r-unassigned"><b>❔ Keiner Gruppe zugeordnet</b>
    <p>Zählt oben noch nicht mit. Antippen und eintragen, wie viel Gemüse, Fleisch usw. dabei war.</p>
    ${list.map(({e, rest, d}) => `<button type="button" class="r-src-row" data-split-day="${dateKey(d).slice(KEY_PREFIX.length)}" data-split-id="${escapeHtml(String(e.id))}">
      <span class="r-src-em" aria-hidden="true">${foodEmoji(e.n, e.group)}</span>
      <span class="r-src-name">${escapeHtml(baseEntryName(e.n))} <small>${day(d)}</small></span><b>${gCO2(rest)} g</b></button>`).join("")}
  </div>`;
}

async function openEntrySplit(iso, id) {
  await openDayFromTrend(iso);
  const i = entries.findIndex(x => String(x.id) === String(id));
  if (i < 0) return;
  editingEntryId = null;
  openEntryEdit(i);
  const split = document.querySelector(".entry-edit .entry-split");
  if (split) { split.open = true; split.scrollIntoView({behavior: "smooth", block: "center"}); }
}

function renderWeeklyPlan() {
  const plan = document.getElementById("weeklyPlan");
  if (!plan) return;
  const unassigned = document.getElementById("weeklyUnassigned");
  if (unassigned) unassigned.innerHTML = weeklyUnassignedHtml();
  const totals = weeklyTotals();
  plan.innerHTML = FOOD_GROUPS.map(g => {
    const eaten = totals[g.id] || 0;
    if (!groupAllowed(g.id)) {
      return `
      <div class="ration-card ${eaten > 0 ? "high" : ""}${weeklyOpen === g.id ? " open" : ""}" role="button" tabindex="0" data-ration="${g.id}" aria-expanded="${weeklyOpen === g.id}">
        <div class="r-top"><div class="r-name">${escapeHtml(g.label)}</div><div class="r-amount">–</div></div>
        <div class="bar"><span style="width:${eaten > 0 ? 100 : 0}%"></span></div>
        <div class="r-note">${gCO2(eaten)} g diese Woche · passt nicht zu deiner Ernährungsweise</div>
        <div class="r-more">${weeklyOpen === g.id ? "Weniger" : "Woher?"}</div>
        ${weeklyOpen === g.id ? weeklySourcesHtml(g.id) : ""}
      </div>`;
    }
    const target = weeklyTargetFor(g);
    const pct = Math.min(100, Math.round((eaten / target) * 100));
    const high = eaten > target * 1.15;
    return `
      <div class="ration-card ${high ? "high" : ""}${weeklyOpen === g.id ? " open" : ""}" role="button" tabindex="0" data-ration="${g.id}" aria-expanded="${weeklyOpen === g.id}">
        <div class="r-top">
          <div class="r-name">${escapeHtml(g.label)}</div>
          <div class="r-amount">${gCO2(target)} g</div>
        </div>
        <div class="bar"><span style="width:${pct}%"></span></div>
        <div class="r-note">${gCO2(eaten)} g diese Woche · ca. ${gCO2(target / 7)} g/Tag · ${escapeHtml(g.note)}</div>
        <div class="r-more">${weeklyOpen === g.id ? "Weniger" : "Woher?"}</div>
        ${weeklyOpen === g.id ? weeklySourcesHtml(g.id) : ""}
      </div>`;
  }).join("");
}

// ---------- Auswertung der letzten Wochen (feste Regeln, keine KI) ----------
function renderLongTermAnalysis() {
  const grid = document.getElementById("analysisGrid");
  const range = document.getElementById("analysisRange");
  if (!grid || !range) return;
  const analysis = buildNutritionAnalysis(28);
  range.textContent = analysis.rangeText;
  grid.innerHTML = analysis.cards.map(card => `
    <div class="analysis-card ${card.tone || ""}">
      <strong>${escapeHtml(card.title)}</strong>
      <p>${escapeHtml(card.text)}</p>
      ${card.ideas && card.ideas.length ? `<div class="idea-list">${card.ideas.map(i => `<span>${escapeHtml(i)}</span>`).join("")}</div>` : ""}
    </div>`).join("");
}

// Lässt nur Ideen stehen, die zu Allergien und Ernährungsweise passen.
function allowedIdeas(ideas) {
  return ideas.filter(idea => {
    const target = idea.includes("→") ? idea.split("→")[1] : idea;
    const food = bestLocalMatch(target.trim());
    return !food || foodConflicts(food).length === 0;
  });
}

// Welche „Farben“ und Quellen in einem Eintrag stecken. Bei Gerichten mit bekannten Zutaten zählen die Zutaten
// (ab etwa 15 g pro Portion, Nüsse ab 5 g), sonst der Name.
const SIGNAL_NOT = /kichererbse\w*|sojabohne\w*|kakaobohne\w*|(nudel|kartoffel|linsen|obst|reis|thunfisch|couscous)[ -]?salat|muskatnuss|kokosnuss|erdapfel|kokosmilch|hafermilch|sojamilch|kohlenhydrat\w*|kohlensaeure|gemuesebruehe\S*|kirschtomate|orangensaft|seitan/g;
const SIGNALS = [
  ["greens", /spinat|brokkoli|salat|zucchini|gurke|kohl|rucola|mangold|erbsen|gruene bohne|zuckerschote|spargel|lauch(?!zwiebel)|pak choi|fenchel|gemuese/, /knoblauch|schnittlauch|proteinpulver|gewuerzgurke|gemuese(bruehe|saft)/],
  ["orange", /karotte|moehre|suesskartoffel|paprika|tomate|kuerbis|rote[ -]bete|gemuese/, /kuerbiskern|paprikapulver|ketchup|gemuese(bruehe|saft)/],
  ["fruit", /apfel|banane|beere|(erd|him|heidel)beer|orange|mandarine|birne|traube|kiwi|mango(?!ld)|ananas|pfirsich|pflaume|aprikose|kirsche|melone|obst/, /saft|schorle|nektar|marmelade|wein|bananenbluete|kartoffel|kuchen|sirup/],
  ["legumes", /linse|kicher|bohne|tofu|hummus|tempeh|falafel|sojaschnetzel|veganes hack|veggie-burger|edamame|chili (sin|con)|lobio|\bdal\b/, /gruene bohne|kaffeebohne/],
  ["nuts", /mandel|walnuss|walnuesse|nuss|nuesse|cashew|pistazie|kerne|samen|tahin/, /drink|schoko|nougat|marzipan/],
  ["fish", /lachs|forelle|hering|thunfisch|fisch|makrele|sardine|kabeljau/, /tintenfisch/],
  ["dairy", /joghurt|quark|skyr|milch|kaese|feta|mozzarella|ricotta/, /soja|kokos|mandel|hafer|vegan|leberkaes|schoko/],
  ["redMeat", /rind|steak|hackfleisch|frikadelle|lamm|gulasch|burger|bolognese|roastbeef|pulled beef|chili con carne/, /veg|veggie|soja|linse|tofu|haehn|pute|huhn/]
];
function signalsOfText(name) {
  const t = normalizeSearchText(name);
  const clean = t.replace(SIGNAL_NOT, " ");
  return SIGNALS.filter(([id, re, not]) => re.test(["legumes", "fish", "fruit"].includes(id) ? t : clean) && !not.test(t)).map(([id]) => id);
}
function nutrientSignalsFor(name) {
  const food = foodForEntryName(name);
  const parts = dishIngredients(food);
  if (!parts.length) return signalsOfText(food ? food.n : name);
  const recipe = food.zutaten ? null : RECIPES[food.n];
  const portions = Math.max(1, num(food.port) || num(recipe && recipe.portionen) || 1);
  const found = new Set();
  parts.forEach(({name: n, grams}) => signalsOfText(n).forEach(id => {
    if (grams / portions * dryFactor(n) >= (id === "nuts" ? 5 : 15)) found.add(id);
  }));
  return [...found];
}

function buildNutritionAnalysis(days) {
  const history = getEntriesForLastDays(days);
  const activeDays = history.filter(day => day.entries.length > 0);
  if (activeDays.length < 3) {
    return {
      rangeText: `${activeDays.length} ${activeDays.length === 1 ? "gespeicherter Tag" : "gespeicherte Tage"} in den letzten ${days} Tagen.`,
      cards: [
        {
          title: "Noch zu wenig Verlauf",
          text: "Für echte Muster braucht die App ein paar Tage mehr. Ab etwa 7 gespeicherten Tagen werden Vorschläge deutlich sinnvoller; nach 2 bis 4 Wochen erkennt man Gewohnheiten.",
          ideas: ["3 Tage eintragen", "Lieblingsessen merken", "Neues entdecken"]
        },
        {
          title: "Was später ausgewertet wird",
          text: "Die App schaut auf Energie, Protein, CO₂, Lebensmittelgruppen und Vielfalt. Daraus entstehen Vorschläge wie: mehr Hülsenfrüchte, Käse reduzieren, mehr grünes Gemüse oder Beeren ergänzen.",
          ideas: ["Vielfalt", "Bedarf", "CO₂-Treiber"]
        }
      ]
    };
  }

  const totals = {k: 0, p: 0, c: 0};
  const groups = {};
  const names = {};
  const co2ByName = {};
  const nutrientSignals = {greens: 0, orange: 0, fruit: 0, legumes: 0, nuts: 0, fish: 0, dairy: 0, redMeat: 0};
  activeDays.forEach(day => day.entries.forEach(e => {
    const name = baseEntryName(e.n);
    totals.k += e.k;
    totals.p += e.p;
    totals.c += e.c;
    addGroupGrams(groups, e);
    names[name] = (names[name] || 0) + 1;
    co2ByName[name] = (co2ByName[name] || 0) + e.c;
    nutrientSignalsFor(name).forEach(signal => nutrientSignals[signal]++);
  }));

  const avgK = totals.k / activeDays.length;
  const avgP = totals.p / activeDays.length;
  const avgC = totals.c / activeDays.length;
  const topGroup = Object.entries(groups).filter(([g]) => FOOD_GROUPS.some(x => x.id === g)).sort((a, b) => b[1] - a[1])[0];
  const topFoods = Object.entries(names).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name);
  const topDrivers = Object.entries(co2ByName).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const distinct = Object.keys(names).length;
  const cards = [];

  cards.push({
    title: "Dein Muster",
    text: `In ${activeDays.length} gespeicherten Tagen liegst du im Schnitt bei ${gCO2(avgK)} kcal, ${Math.round(avgP)} g Protein und ${gCO2(avgC)} g CO₂ pro Tag. Am stärksten vertreten ist ${groupLabel(topGroup ? topGroup[0] : "gemuese")}; insgesamt waren es ${distinct} verschiedene Lebensmittel.`,
    ideas: topFoods.length ? topFoods : ["mehr Tage sammeln"],
    tone: avgC <= targets.co2 && avgP >= targets.prot * 0.8 ? "good" : ""
  });

  if (avgP < targets.prot * 0.8) {
    cards.push({
      title: "Protein sanft auffüllen",
      text: "Dein Durchschnitt liegt noch unter deinem Proteinrahmen. Klimafreundlich lässt sich das vor allem mit Hülsenfrüchten und Sojaprodukten lösen.",
      ideas: allowedIdeas(["Linsen", "Kichererbsen", "Tofu", "Skyr", "Tempeh"]).slice(0, 4),
      tone: "warning"
    });
  } else {
    cards.push({
      title: "Protein ist nah am Ziel",
      text: "Deine Proteinversorgung wirkt im Verlauf solide. Jetzt lohnt sich eher die Frage, aus welchen Quellen sie kommt und ob genug Pflanzenvielfalt dabei ist.",
      ideas: allowedIdeas(["Bohnen", "Haferflocken", "Nussmischung", "Naturjoghurt"]),
      tone: "good"
    });
  }

  const vitaminIdeas = [];
  if (nutrientSignals.greens < activeDays.length * 0.45) vitaminIdeas.push("Spinat", "Brokkoli");
  if (nutrientSignals.orange < activeDays.length * 0.35) vitaminIdeas.push("Karotten", "Süßkartoffel");
  if (nutrientSignals.fruit < activeDays.length * 0.6) vitaminIdeas.push("Beeren", "Orange");
  if (nutrientSignals.nuts < activeDays.length * 0.35) vitaminIdeas.push("Walnüsse", "Leinsamen");
  const safeVitaminIdeas = allowedIdeas([...new Set(vitaminIdeas)]).slice(0, 5);
  cards.push({
    title: "Vielfalt & Farben",
    text: safeVitaminIdeas.length
      ? "Dein Verlauf wirkt noch etwas schmal. Ein einfacher Hebel ist Farbe: grün, orange/rot, Obst und kleine Mengen Nüsse oder Samen über die Woche verteilen. Vitamine rechnet die App nicht einzeln aus."
      : "Deine Lebensmittelauswahl zeigt schon mehrere gute Vielfalt-Signale. Halte den Farbenmix über die Woche bei.",
    ideas: safeVitaminIdeas.length ? safeVitaminIdeas : ["grün", "orange", "rot", "Samen"],
    tone: safeVitaminIdeas.length ? "warning" : "good"
  });

  if (avgC > targets.co2 || nutrientSignals.redMeat > 0) {
    const swapIdeas = topDrivers
      .map(([name]) => {
        const food = foodByName(name);
        const alt = food ? alternativesFor(food)[0] : null;
        return alt ? `${name} → ${alt.n}` : null;
      })
      .filter(Boolean);
    cards.push({
      title: "CO₂-Treiber austauschen",
      text: `Am meisten CO₂ kam in diesem Zeitraum von: ${topDrivers.map(([name, c]) => `${name} (${gCO2(c)} g)`).join(", ")}. Du musst nichts streichen — kleine Austauschschritte reichen.`,
      ideas: swapIdeas.length ? swapIdeas : allowedIdeas(["Rind → Linsen", "Käse → Hummus", "Butter → Olivenöl"]),
      tone: "warning"
    });
  } else {
    cards.push({
      title: "Planet-Budget stabil",
      text: "Dein durchschnittlicher CO₂-Wert bleibt im gewählten Budget. Für mehr Abwechslung kannst du jetzt vor allem Gemüse, Hülsenfrüchte und Vollkorn variieren.",
      ideas: allowedIdeas(["Brokkoli", "Bohnen", "Vollkornbrot", "Quinoa"]),
      tone: "good"
    });
  }

  cards.push({
    title: "Nächste Ration-Idee",
    text: "Zwei bis drei kleine Ergänzungen, die zu deinem Muster passen — statt eines komplett neuen Plans.",
    ideas: nextRationIdeas(groups, nutrientSignals, activeDays.length),
    tone: ""
  });

  return {rangeText: `${activeDays.length} ${activeDays.length === 1 ? "gespeicherter Tag" : "gespeicherte Tage"} in den letzten ${days} Tagen ausgewertet.`, cards};
}

// Ideen für die nächste Woche: Die Mengen der gespeicherten Tage werden auf 7 Tage umgerechnet,
// damit sie zum Wochenziel passen. Vorgeschlagen wird nur, was zu Ernährungsweise, Allergien und „Meiden“ passt.
function nextRationIdeas(groups, signals, dayCount) {
  const perWeek = value => (value || 0) * 7 / Math.max(1, dayCount);
  const target = id => weeklyTargetFor(FOOD_GROUPS.find(g => g.id === id));
  const ok = name => { const f = foodByName(name); return !!f && foodConflicts(f).length === 0; };
  const firstOk = list => list.find(([name]) => ok(name));
  const ideas = [];
  if (perWeek(groups.huelsen) < target("huelsen") * 0.5) {
    const hit = firstOk([["Linsen, gekocht", "2 Linsen-Mahlzeiten"], ["Kichererbsen, gekocht", "2 Kichererbsen-Mahlzeiten"], ["Tofu, natur", "2 Tofu-Mahlzeiten"], ["Tempeh", "2 Tempeh-Mahlzeiten"]]);
    if (hit) ideas.push(hit[1]);
  }
  if (perWeek(signals.greens) < 3) ideas.push("3 Portionen grünes Gemüse");
  if (perWeek(signals.fruit) < 4) {
    const fruit = [["Beeren (gemischt)", "Beeren"], ["Orange", "Orange"], ["Banane", "Banane"], ["Kiwi", "Kiwi"]].filter(([name]) => ok(name)).slice(0, 2).map(x => x[1]);
    if (fruit.length) ideas.push(fruit.join(" oder "));
  }
  if (perWeek(signals.nuts) < 2) {
    if (ok("Walnüsse")) ideas.push("kleine Nuss-Portionen");
    else if (ok("Kürbiskerne")) ideas.push("ein paar Kürbiskerne");
  }
  if (perWeek(groups.fleisch) > target("fleisch")) ideas.push("1 Fleischgericht tauschen");
  return ideas.length ? ideas.slice(0, 4) : ["Gemüse variieren", "Hülsenfrüchte halten", "Vollkorn ergänzen"];
}

// ---------- Suche ----------
function searchTermsOf(query) {
  const terms = normalizeSearchText(query).split(/[^a-z0-9%]+/).filter(Boolean);
  const important = terms.filter(t => !["mit", "und", "oder", "in", "auf"].includes(t));
  return important.length ? important : terms;
}

function termMatches(hay, term) {
  // Kurze Wörter nur am Wortanfang: "ei" soll Eier finden, aber nicht "Reis" oder "Weiße Bohnen".
  if (term.length <= 3) return new RegExp(`(^|[^a-z0-9])${term.replace(/[^a-z0-9]/g, "")}`).test(hay);
  if (hay.includes(term)) return true;
  if (term.length < 5) return false;
  // einfache Mehrzahl-/Endungs-Toleranz: "tomaten" findet "tomate", "kartoffeln" findet "kartoffel"
  const stem = term.replace(/(en|n|e|s)$/, "");
  if (hay.includes(stem)) return true;
  // zusammengeschriebene Wörter: "bananenbluetencurry" findet "Bananenblüten-Curry"
  const compact = hay.replace(/[\s\-,()/]+/g, "");
  return compact.includes(term) || compact.includes(stem);
}

function searchScore(food, queryNorm, terms) {
  if (!terms.every(term => termMatches(food.hay, term))) return 0;
  let score = 20;
  if (food.nameNorm === queryNorm) score = 100;
  else if (food.nameNorm.startsWith(queryNorm)) score = 80;
  // Wortanfang oder Wortende zählen gleich: „Joghurt“ findet „Naturjoghurt“ so weit oben wie „Griechischer Joghurt“.
  else if (food.nameNorm.split(/[^a-z0-9]+/).some(word => word.startsWith(terms[0]) || (terms[0].length >= 4 && word.endsWith(terms[0])))) score = 60;
  else if (terms.every(term => termMatches(food.nameNorm, term))) score = 40;
  score += Math.min(10, (freqMap[food.n] || 0) * 2);
  if (food.saved) score += 5;
  return score;
}

function rankFoods(list, query) {
  const queryNorm = normalizeFoodName(query);
  const terms = searchTermsOf(query);
  if (!terms.length) return [];
  return list
    .map((food, index) => ({food, index, score: searchScore(food, queryNorm, terms)}))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(item => item.food);
}

function bestLocalMatch(text) {
  const pool = [...customFoods, ...FOODS];
  const ranked = rankFoods(pool, text);
  if (ranked.length) return ranked[0];
  // Bei längeren Beschreibungen („veganer Proteinshake mit Kollagen und Kreatin“) gewinnt das
  // Lebensmittel, das die meisten Wörter enthält; bei Gleichstand zählt ein Treffer im Namen mehr.
  const terms = searchTermsOf(text).filter(t => t.length >= 4);
  if (terms.length) {
    let best = null;
    let bestScore = 0;
    pool.forEach(food => {
      // Lange, genaue Wörter („linsensuppe“) zählen mehr als kurze, allgemeine („brot“).
      const matched = terms.filter(t => termMatches(food.hay, t));
      if (!matched.length) return;
      const inName = terms.filter(t => termMatches(food.nameNorm, t)).length;
      const score = matched.reduce((sum, t) => sum + t.length, 0) * 10 + inName;
      if (score > bestScore) { best = food; bestScore = score; }
    });
    if (best) return best;
  }
  const q = normalizeFoodName(text);
  return pool.find(f => {
    const first = f.nameNorm.split(/[ ,(]/)[0];
    return first.length >= 4 && q.includes(first);
  }) || null;
}

function categoryMatches(food) {
  if (activeCategory === "alle") return true;
  if (activeCategory === "oft") return !!freqMap[food.n];
  if (activeCategory === "meine") return !!food.saved;
  return food.group === activeCategory;
}

function renderCategoryChips() {
  const row = document.getElementById("catChips");
  if (!row) return;
  const cats = [{id: "alle", label: "Alle"}];
  if (Object.keys(freqMap || {}).length) cats.push({id: "oft", label: "⭐ Oft"});
  if (customFoods.length) cats.push({id: "meine", label: "Meine"});
  cats.push(...[...OTHER_GROUPS.slice(0, 1), ...FOOD_GROUPS, ...OTHER_GROUPS.slice(1)]);
  if (!cats.some(c => c.id === activeCategory)) activeCategory = "alle";
  row.innerHTML = cats.map(c => `
    <button type="button" class="pref-chip ${c.id === activeCategory ? "active" : ""}" data-cat="${c.id}">${escapeHtml(c.label)}</button>`).join("");
}

function renderFoodList(query) {
  const q = String(query || "").trim();
  const localPool = [...customFoods, ...FOODS].filter(categoryMatches);
  let list;
  let frequentCount = 0;
  if (q) {
    let local = rankFoods(localPool, q);
    // Nichts in der gewählten Kategorie? Dann in allen Bereichen suchen – sonst wirkt es, als fehle das Lebensmittel.
    let widened = false;
    if (!local.length && activeCategory !== "alle") {
      local = rankFoods([...customFoods, ...FOODS], q);
      widened = local.length > 0;
    }
    const seen = new Set(local.map(f => f.nameNorm));
    const online = onlineFoods.filter(f => {
      if (seen.has(f.nameNorm) || (!widened && !categoryMatches(f))) return false;
      seen.add(f.nameNorm);
      return true;
    });
    list = [...local, ...online];
  } else {
    const frequent = localPool
      .filter(f => freqMap[f.n])
      .sort((a, b) => freqMap[b.n] - freqMap[a.n])
      .slice(0, 6);
    frequentCount = frequent.length;
    const rest = localPool.filter(f => !frequent.includes(f));
    list = [...frequent, ...rest];
  }
  // Gemiedenes steht unten (nach „Oft gegessen“)
  const avoided = f => avoidHits(f).meiden.length > 0;
  list = [...list.slice(0, frequentCount), ...list.slice(frequentCount).filter(f => !avoided(f)), ...list.slice(frequentCount).filter(avoided)];
  currentList = list.slice(0, 80);
  const div = document.getElementById("foodList");
  if (!currentList.length) {
    div.innerHTML = `<div class="food-empty">Noch nichts gefunden.${q.length >= 3 && onlineSearching ? " Ich suche online weiter …" : ""}<br><button type="button" class="link-btn" data-tab-go="free">Frei eintragen</button></div>`;
    return;
  }
  const row = (f, i) => {
    const conflicts = foodConflicts(f);
    const hits = avoidHits(f);
    const off = hits.meiden.length > 0;
    const badges = [];
    if (conflicts.length) {
      const label = off ? "🚫 meidest du" : conflicts.some(c => !/^(nicht|enthält)/.test(c)) ? "Allergie" : conflicts[0];
      badges.push(`<span class="warn-tag" title="${escapeHtml(conflictText(conflicts))}">${escapeHtml(label)}</span>`);
    } else if (hits.wenig.length) {
      const lim = wenigLimit(hits);
      badges.push(`<span class="warn-tag soft" title="für dich nur wenig: ${escapeHtml(hits.vorsichtig.join(", "))}">🟡 ${lim ? `bis ${lim} g` : "wenig"}</span>`);
    } else if (hits.gerne.length) badges.push('<span class="like-tag" title="magst du">💚</span>');
    if (f.src === "online") badges.push(`<span class="food-source">${f.saved ? "gemerkt" : "online"}</span>`);
    if (f.src === "eigen") badges.push('<span class="food-source">eigen</span>');
    if (f.src === "rezept") badges.push('<span class="food-source">mein Gericht</span>');
    const heavy = f.group === "gericht" && (/T/.test(f.flags || "") || f.co2 * f.g >= HEAVY_CO2);
    if (heavy) badges.push('<span class="food-source heavy">viel CO₂</span>');
    const grams = f.co2 * f.g;
    return `
    <div class="food-item${off ? " fi-off" : ""}" data-i="${i}">
      <span class="fi-em" aria-hidden="true">${foodEmoji(f.n, f.group)}</span>
      <div class="fi-text">
        <div class="name">${escapeHtml(f.n)}${badges.join("")}</div>
        <div class="meta">${escapeHtml(f.u)} · ${gCO2(f.k100 * f.g / 100)} kcal · ${dec1((f.p100 * f.g / 100))} g P${co2InfoButton(f)}</div>
        ${co2InfoText(f)}
      </div>
      <span class="co2-pill ${heavy ? "bad" : co2Class(f.co2)}"${f.co2est ? ' title="CO₂ geschätzt"' : ""}>${f.co2est ? "≈" : ""}${co2Amount(grams)}</span>
      <span class="add" aria-hidden="true">+</span>
    </div>`;
  };
  const block = (title, from, to) => {
    const items = currentList.slice(from, to);
    if (!items.length) return "";
    return `${title ? `<div class="list-head">${title}</div>` : ""}<div class="food-card">${items.map((f, j) => row(f, from + j)).join("")}</div>`;
  };
  div.innerHTML = !q && frequentCount && activeCategory !== "oft"
    ? block("Oft gegessen", 0, frequentCount) + block("Alle", frequentCount, currentList.length)
    : block(!q && activeCategory === "oft" ? "Oft gegessen" : "", 0, currentList.length);
}

let onlineSearching = false;
function defaultFoodStatus() {
  return ""; // Die Online-Suche läuft von selbst – dazu braucht es keinen Erklärsatz.
}

// Suchfeld, Auswahl und Online-Treffer zurücksetzen.
function clearFoodSearch() {
  const search = document.getElementById("search");
  search.value = "";
  document.getElementById("searchClear").style.display = "none";
  selectedFood = null;
  document.getElementById("portionPanel").classList.remove("active");
  handleFoodSearch("");
}

function handleFoodSearch(value) {
  const query = value.trim();
  foodSearchRun += 1;
  const runId = foodSearchRun;
  onlineFoods = [];
  renderFoodList(query);
  const status = document.getElementById("foodStatus");
  clearTimeout(foodSearchTimer);
  if (query.length < 3) {
    status.textContent = defaultFoodStatus();
    return;
  }
  status.textContent = "Suche auch online …";
  onlineSearching = true;
  // Ohne eigenen Server etwas länger warten: Open Food Facts begrenzt die Zahl der Suchanfragen pro Minute.
  foodSearchTimer = setTimeout(() => fetchOnlineFoods(query, runId), STATIC_HOSTING ? 800 : 500);
}

// ---------- Online-Suche (Open Food Facts) ----------
const OFF_FIELDS = "product_name,product_name_de,brands,nutriments,categories_tags,allergens_tags,serving_quantity,ecoscore_data";
const OFF_ALLERGENS = {
  "en:gluten": "G", "en:milk": "M", "en:eggs": "E", "en:nuts": "N", "en:peanuts": "P", "en:soybeans": "S",
  "en:fish": "F", "en:crustaceans": "K", "en:molluscs": "K", "en:sesame-seeds": "X"
};

function offProductToFood(product) {
  const nutriments = product.nutriments || {};
  const name = String(product.product_name_de || product.product_name || "").trim();
  const kcal = Number(nutriments["energy-kcal_100g"]);
  if (!name || !Number.isFinite(kcal)) return null;
  const brand = Array.isArray(product.brands) ? product.brands[0] : String(product.brands || "").split(",")[0];
  const cats = (product.categories_tags || []).join(" ");
  const text = `${name} ${cats}`;
  const group = inferGroup(text);
  const known = Number((((product.ecoscore_data || {}).agribalyse) || {}).co2_total);
  const hasCo2 = Number.isFinite(known) && known > 0;
  let flags = (product.allergens_tags || []).map(tag => OFF_ALLERGENS[tag] || "").join("");
  if (group === "milch" && !flags.includes("M")) flags += "M";
  if (group === "ei" && !flags.includes("E")) flags += "E";
  if (group === "fisch" && !/[FK]/.test(flags)) flags += "F";
  if (group === "fleisch") flags += "T";
  const serving = Number(product.serving_quantity);
  const grams = Number.isFinite(serving) && serving >= 5 && serving <= 1000 ? Math.round(serving) : 100;
  const food = makeCustomFood({
    n: brand && brand.trim() ? `${name} · ${brand.trim()}` : name,
    group, k100: kcal, p100: num(nutriments.proteins_100g),
    co2: hasCo2 ? known : estimateCO2PerKg(text), co2est: !hasCo2, flags, g: grams, src: "online"
  });
  food.saved = false;
  food.hay += ` ${normalizeSearchText(cats)}`;
  return food;
}

// Weg 1 (mit eigenem Server, z. B. lokal): echte Textsuche über /api/suche.
// Weg 2 (ohne Server, z. B. GitHub Pages): Open Food Facts erlaubt aus dem Browser nur
// Kategorie-Abfragen. Darum erst die passende Kategorie (oder Marke) zum Suchwort holen,
// dann die in Deutschland bekanntesten Produkte dieser Kategorie.
// Übertragen wird in beiden Fällen nur der Suchbegriff, nie das Tagebuch.
const OFF_BASE = "https://world.openfoodfacts.org";

async function offSuggestions(tagtype, query) {
  const url = `${OFF_BASE}/api/v3/taxonomy_suggestions?tagtype=${tagtype}&string=${encodeURIComponent(query)}&lc=de&limit=5`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Open Food Facts nicht erreichbar");
  return (await res.json()).suggestions || [];
}

async function offProductsBy(param, value) {
  const tag = String(value).toLowerCase().trim().replace(/\s+/g, "-");
  const url = `${OFF_BASE}/api/v2/search?${param}=${encodeURIComponent(tag)}&countries_tags_en=germany` +
    `&sort_by=unique_scans_n&page_size=15&fields=${OFF_FIELDS}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Open Food Facts nicht erreichbar");
  return (await res.json()).products || [];
}

async function requestOnlineProducts(query) {
  if (proxyAvailable) {
    try {
      const res = await fetch(`./api/suche?q=${encodeURIComponent(query)}`);
      if (res.status === 404 || res.status === 501) proxyAvailable = false; // einfacher Dateiserver ohne Suche
      else if (res.ok) return {products: (await res.json()).products || [], via: "text"};
    } catch (e) { /* unten über Kategorien versuchen */ }
  }
  const categories = await offSuggestions("categories", query);
  if (categories.length) {
    const products = await offProductsBy("categories_tags_de", categories[0]);
    if (products.length) return {products, via: "kategorie", label: categories[0]};
  }
  const brands = await offSuggestions("brands", query);
  if (brands.length) {
    const products = await offProductsBy("brands_tags", brands[0]);
    if (products.length) return {products, via: "marke", label: brands[0]};
  }
  return {products: [], via: "kategorie"};
}

// Suchergebnisse für die Dauer der Sitzung merken: spart Anfragen bei Open Food Facts
// (dort sind nur wenige Suchen pro Minute erlaubt) und macht Wiederholungen sofort sichtbar.
const ONLINE_CACHE_KEY = "pt-online-suche";

function slimOffProduct(p) {
  const n = p.nutriments || {};
  const co2 = ((p.ecoscore_data || {}).agribalyse || {}).co2_total;
  return {
    product_name: p.product_name, product_name_de: p.product_name_de, brands: p.brands,
    nutriments: {"energy-kcal_100g": n["energy-kcal_100g"], proteins_100g: n.proteins_100g},
    categories_tags: (p.categories_tags || []).slice(0, 12), allergens_tags: p.allergens_tags || [],
    serving_quantity: p.serving_quantity, ecoscore_data: {agribalyse: {co2_total: co2}}
  };
}

function readOnlineCache(key) {
  if (onlineCache.has(key)) return onlineCache.get(key);
  try {
    const stored = JSON.parse(sessionStorage.getItem(ONLINE_CACHE_KEY) || "{}");
    if (stored[key]) onlineCache.set(key, stored[key]);
    return stored[key] || null;
  } catch (e) { return null; }
}

function writeOnlineCache(key, result) {
  const slim = {...result, products: result.products.map(slimOffProduct)};
  onlineCache.set(key, slim);
  try {
    const stored = JSON.parse(sessionStorage.getItem(ONLINE_CACHE_KEY) || "{}");
    stored[key] = slim;
    const keys = Object.keys(stored);
    keys.slice(0, Math.max(0, keys.length - 30)).forEach(k => delete stored[k]); // höchstens 30 Suchen
    sessionStorage.setItem(ONLINE_CACHE_KEY, JSON.stringify(stored));
  } catch (e) { /* ohne Zwischenspeicher weiter */ }
  return slim;
}

async function fetchOnlineFoods(query, runId) {
  const status = document.getElementById("foodStatus");
  const key = normalizeFoodName(query);
  try {
    let result = readOnlineCache(key);
    if (!result) result = writeOnlineCache(key, await requestOnlineProducts(query));
    if (runId !== foodSearchRun) return;
    onlineSearching = false;
    const terms = searchTermsOf(query).filter(t => t.length >= 3 && !["mit", "und", "der", "die", "das"].includes(t));
    onlineFoods = result.products
      .map(offProductToFood)
      .filter(Boolean)
      // Bei Kategorie- und Markentreffern passt das Produkt schon über die Kategorie,
      // auch wenn der Name anders lautet (z. B. „Creamy Yogurt Strawberry“ bei Erdbeerjoghurt).
      .filter(food => result.via !== "text" || !terms.length || terms.some(term => termMatches(food.hay, term)))
      .slice(0, 15);
    renderFoodList(query);
    const where = result.via === "kategorie" ? ` aus der Kategorie „${result.label}“`
      : result.via === "marke" ? ` der Marke „${result.label}“` : "";
    status.textContent = onlineFoods.length
      ? `+ ${onlineFoods.length} online gefunden${where}`
      : "";
  } catch (e) {
    if (runId !== foodSearchRun) return;
    onlineSearching = false;
    onlineFoods = [];
    renderFoodList(query);
    status.textContent = "Online gerade nicht erreichbar – versuch es gleich noch einmal.";
  }
}

// ---------- Auswahl, Portionen, Tauschideen ----------
function alternativesFor(food) {
  if (!food || !food.alt || food.co2 < 2) return [];
  const names = ALT_ROLES[food.alt] || food.alt.split("|");
  return names
    .map(name => foodByName(name))
    .filter(alt => alt && alt.n !== food.n && alt.co2 <= food.co2 * 0.7 && foodConflicts(alt).length === 0)
    .slice(0, 3);
}

function selectFood(food) {
  selectedFood = food;
  const unit = food.liquid ? "ml" : "g";
  document.getElementById("portionPanel").classList.add("active");
  document.getElementById("portionName").textContent = food.n;
  const why = document.getElementById("portionWhy");
  const reason = co2Reason(food);
  why.innerHTML = reason ? `<span class="co2-info" aria-hidden="true">i</span> <b>Warum so viel CO₂?</b> ${escapeHtml(reason)}` : "";
  why.style.display = reason ? "" : "none";
  document.getElementById("portionGrams").value = food.g;
  document.getElementById("portionUnit").textContent = food.liquid ? "ml getrunken" : "Gramm gegessen";
  const conflicts = foodConflicts(food);
  const warn = document.getElementById("portionWarn");
  const hits = avoidHits(food);
  const limit = wenigLimit(hits);
  if (!conflicts.length && limit && food.g > limit) document.getElementById("portionGrams").value = limit;
  warn.textContent = conflicts.length ? `Achtung: ${conflictText(conflicts)}. Bitte prüfe im Zweifel die Packung.`
    : limit ? `🟡 Für dich bis ${limit} g pro Mahlzeit (${hits.wenig.map(w => w.label).join(", ")}).`
    : hits.wenig.length ? (food.group === "gericht" || food.group === "suess"
      ? `🟡 Enthält ${hits.vorsichtig.join(", ")} – für dich nur wenig.`
      : `🟡 Für dich nur wenig: ${hits.vorsichtig.join(", ")}. Lieber eine kleine Menge.`) : "";
  warn.style.display = conflicts.length || hits.wenig.length ? "" : "none";

  const chips = food.portions.map(p => `<button type="button" class="pref-chip" data-grams="${p.g}">${escapeHtml(p.short)}</button>`);
  chips.push('<button type="button" class="pref-chip" data-factor="0.5">halbe Menge</button>');
  chips.push('<button type="button" class="pref-chip" data-factor="2">doppelte Menge</button>');
  document.getElementById("portionChips").innerHTML = chips.join("");

  const alts = alternativesFor(food);
  const altBox = document.getElementById("portionAlt");
  if (alts.length) {
    altBox.style.display = "";
    altBox.innerHTML = `
      <div class="alt-title">Leichter für die Erde — ${escapeHtml(food.n)} liegt bei ${gCO2(food.co2 * 100)} g CO₂ je 100 ${unit}:</div>
      ${alts.map(a => `
        <button type="button" class="alt-item" data-alt="${escapeHtml(a.n)}">
          <span class="alt-name">${escapeHtml(a.n)}</span>
          <span class="alt-meta">${gCO2(a.co2 * 100)} g CO₂ je 100 ${a.liquid ? "ml" : "g"} · ${a.p100.toFixed(0)} g Protein</span>
        </button>`).join("")}`;
  } else {
    altBox.style.display = "none";
    altBox.innerHTML = "";
  }
  document.getElementById("forgetFood").style.display = food.saved ? "" : "none";
  document.getElementById("portionRecipe").innerHTML = recipeHtml(food.n) || myDishHtml(food, true);
  updatePortionPreview();
}

function updatePortionPreview() {
  if (!selectedFood) return;
  const grams = parseFloat(document.getElementById("portionGrams").value) || selectedFood.g;
  const unit = selectedFood.liquid ? "ml" : "g";
  const source = selectedFood.src === "online"
    ? (selectedFood.co2est ? " · Nährwerte laut Open Food Facts, CO₂ geschätzt" : " · Werte laut Open Food Facts")
    : selectedFood.src === "rezept"
      ? " · mein Gericht"
      : "";
  document.getElementById("portionPreview").textContent = `${Math.round(grams)} ${unit}: ${formatFoodValues(selectedFood, grams)}${source}`;
}

// ---------- Eintrag nachträglich ändern ----------
// Eintrag antippen → Name, Menge, kcal, Protein und CO₂ lassen sich ändern.
// Kennung und Zeitpunkt bleiben; „m“ (geändert am) sorgt beim Abgleich dafür, dass die neuere Fassung gilt.
let editingEntryId = null;

// „9,5“ und „9.5“ verstehen
function decimalValue(text) {
  const n = parseFloat(String(text || "").trim().replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

function entryUnit(e) {
  return /\bml\b/.test(String(e.u || "")) || e.group === "getraenk" ? "ml" : "g";
}

function entryEditHtml(e, i) {
  const unit = entryUnit(e);
  const field = (name, label, value, step) =>
    `<label>${label}<input type="text" inputmode="decimal" data-edit-field="${name}" value="${String(value).replace(".", ",")}"></label>`;
  return `
    <div class="entry-edit" data-edit-index="${i}">
      <label class="wide">Name<input type="text" data-edit-field="n" value="${escapeHtml(e.n)}"></label>
      ${field("grams", `Menge (${unit})`, Math.round(e.grams || 0), 1)}
      ${field("k", "kcal", Math.round(e.k), 1)}
      ${field("p", "Protein (g)", Math.round(e.p * 10) / 10, 0.1)}
      ${field("c", "CO₂ (g)", Math.round(e.c), 1)}
      <div class="hint wide">Änderst du nur die Menge, rechnet die App kcal, Protein und CO₂ passend um. Du kannst die Werte aber auch selbst eintragen.</div>
      ${entrySplitHtml(e)}
      <div class="wide edit-actions">
        <button type="button" class="btn" data-edit-save>Speichern</button>
        <button type="button" class="btn ghost" data-edit-cancel>Abbrechen</button>
      </div>
    </div>`;
}

// Gemischte Mahlzeiten (Meze, Teller vom Buffet …): wie viel Gramm zählen in der Woche bei Fleisch, Gemüse usw.?
function entrySplitHtml(e) {
  const now = entryGroupGrams(e);
  const inputs = FOOD_GROUPS.map(g =>
    `<label>${escapeHtml(g.label)} (g)<input type="text" inputmode="decimal" data-split-group="${g.id}" value="${Math.round(now[g.id] || 0)}"></label>`).join("");
  const rest = Math.round(now.gericht || 0);
  return `
      <details class="wide entry-split">
        <summary>Aufteilung für die Woche${e.anteile ? " (selbst aufgeteilt)" : ""}</summary>
        <div class="hint">Bei gemischten Mahlzeiten trägst du hier ein, wie viel davon Fleisch, Gemüse, Brot usw. war. Das ändert nur die Wochenübersicht, nicht kcal, Protein oder CO₂.${rest ? ` Gerade zählen ${rest} g keiner Gruppe.` : ""}</div>
        <div class="split-grid">${inputs}</div>
      </details>`;
}

function openEntryEdit(i) {
  const e = entries[i];
  if (!e) return;
  editingEntryId = editingEntryId === e.id ? null : e.id;
  render();
  const box = document.querySelector(".entry-edit");
  if (box) box.scrollIntoView({behavior: "smooth", block: "nearest"});
}

// Menge geändert → Werte im selben Verhältnis mitrechnen (solange sie nicht selbst geändert wurden)
function onEntryEditInput(ev) {
  const box = ev.target.closest(".entry-edit");
  const field = ev.target.dataset.editField;
  if (!box || (!field && !ev.target.dataset.splitGroup)) return;
  if (ev.target.dataset.splitGroup) { box.dataset.splitTouched = "1"; return; }
  if (field !== "grams") { ev.target.dataset.touched = "1"; return; }
  const e = entries[parseInt(box.dataset.editIndex)];
  const grams = decimalValue(ev.target.value);
  if (!e || !(grams > 0) || !(e.grams > 0)) return;
  const f = grams / e.grams;
  const set = (name, value) => {
    const input = box.querySelector(`[data-edit-field="${name}"]`);
    if (input && !input.dataset.touched) input.value = value;
  };
  set("k", Math.round(e.k * f));
  set("p", String(Math.round(e.p * f * 10) / 10).replace(".", ","));
  set("c", Math.round(e.c * f));
}

async function saveEntryEdit(box) {
  const i = parseInt(box.dataset.editIndex);
  const old = entries[i];
  if (!old) return;
  const val = name => box.querySelector(`[data-edit-field="${name}"]`).value;
  const grams = Math.max(0, decimalValue(val("grams")));
  const unit = entryUnit(old);
  const free = /frei eingegeben/.test(String(old.u || ""));
  const gramsChanged = Math.round(grams) !== Math.round(old.grams || 0);
  const updated = {
    ...old,
    n: val("n").trim() || old.n,
    grams,
    k: Math.max(0, decimalValue(val("k"))),
    p: Math.max(0, decimalValue(val("p"))),
    c: Math.max(0, decimalValue(val("c"))),
    u: free ? `${Math.round(grams)} ${unit} · frei eingegeben` : gramsChanged ? `${Math.round(grams)} ${unit}` : old.u,
    m: Date.now()
  };
  if (box.querySelector('[data-edit-field="c"]').dataset.touched) updated.est = false;
  if (box.dataset.splitTouched && grams > 0) {
    // Selbst eingetragene Aufteilung als Anteile speichern (so passt sie auch bei geänderter Menge).
    const shares = {};
    box.querySelectorAll("[data-split-group]").forEach(input => {
      const g = Math.max(0, decimalValue(input.value));
      if (g > 0) shares[input.dataset.splitGroup] = Math.round(g / grams * 1000) / 1000;
    });
    const groups = Object.keys(shares);
    if (groups.length) {
      updated.anteile = shares;
      if (groups.length > 1 && updated.group !== "gericht") updated.group = "gericht";
      if (groups.length === 1 && FOOD_GROUPS.some(g => g.id === updated.group) && updated.group !== groups[0]) updated.group = groups[0];
    } else {
      delete updated.anteile;
    }
  }
  entries[i] = updated;
  editingEntryId = null;
  await saveDay(currentDate, entries);
  render();
  showToast(`✓ ${updated.n} geändert`);
}

async function addEntry(entry) {
  entries.push(entry);
  await saveDay(currentDate, entries);
  render();
  showToast(`✓ ${entry.n} eingetragen (${entry.u.replace(/ · .*$/, "")})`);
}

// ---------- Schnellleiste und Bestätigung ----------
let toastTimer = null;
function showToast(text, go = "teller") {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerHTML = `<span>${escapeHtml(text)}</span>` + (go ? `<button type="button" data-go="${go}">Ansehen</button>` : "");
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
}

// ---------- Untere Leiste: immer nur einen Bereich zeigen ----------
// Heute · Kochen · Einkauf · Fortschritt · Mehr. Profil und Sync & Sicherung liegen hinter „Mehr“.
const VIEW_KEY = "pt-bereich";
const VIEWS = ["heute", "kochen", "einkauf", "fortschritt", "mehr", "profil", "einstellungen"];
// Alte Namen (gemerkter Bereich, Knöpfe) zeigen auf die neuen Bereiche
const VIEW_ALIAS = {entdecken: "kochen", woche: "fortschritt", auswertung: "fortschritt"};
const VIEW_TITLES = {kochen: "Kochen", einkauf: "Einkauf", fortschritt: "Fortschritt", mehr: "Mehr", profil: "Profil & Ziele", einstellungen: "Sync & Sicherung"};
const VIEW_TAB = {profil: "mehr", einstellungen: "mehr"};
const THEMA_KEY = "pt-thema";
const THEMEN = ["verlauf", "woche", "naehrstoffe", "co2"];
let currentView = "heute";
let currentThema = "verlauf";
try { const t = localStorage.getItem(THEMA_KEY); if (THEMEN.includes(t)) currentThema = t; } catch (e) { /* Standard */ }

function showView(view, scroll) {
  if (VIEW_ALIAS[view]) {
    if (view === "woche") currentThema = "woche";
    view = VIEW_ALIAS[view];
  }
  if (!VIEWS.includes(view)) view = "heute";
  currentView = view;
  document.querySelectorAll("[data-bereich]").forEach(el => { el.style.display = el.dataset.bereich === view ? "" : "none"; });
  if (view === "fortschritt") applyThema();
  if (view === "kochen") closeMood();
  if (view === "einstellungen") document.querySelectorAll('details[data-bereich="einstellungen"]').forEach(d => { d.open = true; });
  const tab = VIEW_TAB[view] || view;
  document.querySelectorAll("#tabbar [data-view-go]").forEach(b => {
    const on = b.dataset.viewGo === tab;
    b.classList.toggle("on", on);
    if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  document.getElementById("viewHead").hidden = false;
  document.getElementById("viewTitle").textContent = view === "heute" ? heuteTitle : (VIEW_TITLES[view] || "");
  document.getElementById("viewTitle").classList.toggle("to-today-title", view === "heute" && dateKey(currentDate) !== dateKey(new Date()));
  const back = document.getElementById("viewBack");
  back.textContent = "‹ Mehr";
  back.hidden = !VIEW_TAB[view];
  try { localStorage.setItem(VIEW_KEY, view); } catch (e) { /* ohne Merken weiter */ }
  renderRings(); // Ringe, Bögen und (im Fortschritt) der Verlauf
  if (view === "einstellungen") renderBackupInfo();
  if (view === "einkauf") renderShop();
  if (scroll) window.scrollTo({top: 0, behavior: "smooth"});
}

// Fortschritt: oben Themen zum Antippen, darunter nur das gewählte Thema
function applyThema() {
  document.querySelectorAll("[data-thema]").forEach(el => { el.style.display = el.dataset.thema === currentThema ? "" : "none"; });
  document.querySelectorAll("#topicChips [data-thema-go]").forEach(b => b.classList.toggle("on", b.dataset.themaGo === currentThema));
  const chips = document.getElementById("topicChips");
  const on = chips.querySelector(".on");
  if (on) chips.scrollLeft = on.offsetLeft - chips.offsetLeft - (chips.clientWidth - on.offsetWidth) / 2; // gewähltes Thema ganz sichtbar
  renderFortschrittCards();
}

function renderFortschrittCards() {
  if (currentView !== "fortschritt") return;
  if (currentThema === "verlauf") renderWeekDots();
  if (currentThema === "naehrstoffe") renderAvgBars();
  if (currentThema === "co2") renderCO2Groups();
}

function dayEntriesFor(d) {
  return dateKey(d) === dateKey(currentDate) ? entries : readDayEntries(d);
}

// Meine Woche: Mo–So als farbige Punkte (Farbe nach CO₂ des Tages)
function renderWeekDots() {
  const box = document.getElementById("weekDots");
  if (!box) return;
  const start = startOfWeek(new Date());
  const todayKey = dateKey(new Date());
  box.innerHTML = Array.from({length: 7}, (_, i) => {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const list = dayEntriesFor(d);
    const c = list.reduce((sum, e) => sum + (e.c || 0), 0);
    const isToday = dateKey(d) === todayKey;
    const rate = list.length ? rateValue("c", c, isToday) : "";
    const label = d.toLocaleDateString("de-DE", {weekday: "short"}).replace(".", "");
    const title = list.length ? `${label}: ${gCO2(c)} g CO₂, ${RATE_LABEL[rate] || ""}` : `${label}: keine Einträge`;
    return `<button type="button" class="${isToday ? "today" : ""}" data-open-day="${dateKey(d).slice(KEY_PREFIX.length)}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}"><i class="${rate === "idle" ? "" : rate}"></i>${label}</button>`;
  }).join("");
}

// Nährstoffe: Durchschnitt der letzten 7 abgeschlossenen Tage im Verhältnis zum Ziel
function renderAvgBars() {
  const box = document.getElementById("avgBars");
  if (!box) return;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = [];
  for (let i = 1; i <= 7; i++) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    const list = dayEntriesFor(d);
    if (list.length) days.push(list.reduce((t, e) => ({k: t.k + e.k, p: t.p + e.p, c: t.c + e.c}), {k: 0, p: 0, c: 0}));
  }
  if (!days.length) {
    box.innerHTML = '<div class="trend-empty">Noch keine Tage mit Einträgen in der letzten Woche.</div>';
    return;
  }
  const avg = m => days.reduce((s, d) => s + d[m], 0) / days.length;
  const rows = [
    ["k", "🔥 Energie", avg("k"), targets.kcal, v => `${Math.round(v).toLocaleString("de-DE")} von ${Number(targets.kcal).toLocaleString("de-DE")} kcal`],
    ["p", "💪 Protein", avg("p"), targets.prot, v => `${Math.round(v)} von ${targets.prot} g`],
    ["c", "🌍 CO₂", avg("c"), targets.co2, v => `${gCO2(v)} von ${gCO2(targets.co2)} g`]
  ];
  box.innerHTML = rows.map(([m, label, v, target, text]) => {
    const pct = target ? v / target : 0;
    const rate = rateValue(m, v, false);
    return `<div class="hbar"><span class="hb-name">${label} <small>${text(v)}</small></span><span class="hb-val">${Math.round(pct * 100)} %</span>
      <span class="hb-track"><i style="width:${Math.min(100, pct * 100).toFixed(1)}%;background:var(--${rate === "idle" ? "ok" : rate})"></i></span></div>`;
  }).join("") + `<div class="week-dots-note">Aus ${days.length} ${days.length === 1 ? "Tag" : "Tagen"} mit Einträgen. Balkenfarbe wie bei den Bögen.</div>`;
}

// CO₂ nach Lebensmittelgruppen (letzte 7 Tage inkl. heute). Gerichte werden nach Zutaten aufgeteilt,
// gewichtet mit dem typischen CO₂ der Gruppe.
let groupCO2Cache = null;
function groupAvgCO2() {
  if (groupCO2Cache) return groupCO2Cache;
  const sums = {};
  FOODS.forEach(f => { if (f.group !== "gericht") { sums[f.group] = sums[f.group] || [0, 0]; sums[f.group][0] += f.co2; sums[f.group][1]++; } });
  groupCO2Cache = Object.fromEntries(Object.entries(sums).map(([g, [sum, n]]) => [g, sum / n]));
  return groupCO2Cache;
}

function entryCO2ByGroup(e) {
  // Gericht mit bekannten Zutaten: genau nach dem CO₂ der Zutaten aufteilen (außer es wurde von Hand aufgeteilt)
  const known = e.m ? null : foodForEntryName(e.n);
  if (known && known.group === "gericht") {
    const sums = {};
    let all = 0;
    dishIngredients(known).forEach(({name, grams}) => {
      const f = foodByName(name);
      const co2 = (f ? f.co2 : estimateCO2PerKg(name)) * grams;
      const group = f ? f.group : inferGroup(name);
      sums[group] = (sums[group] || 0) + co2;
      all += co2;
    });
    if (all > 0) return Object.fromEntries(Object.entries(sums).map(([g, c]) => [g, e.c * c / all]));
  }
  const grams = entryGroupGrams(e);
  const avg = groupAvgCO2();
  const weights = Object.entries(grams).map(([g, amount]) => [g, amount * (avg[g] || 1)]);
  const total = weights.reduce((s, [, w]) => s + w, 0);
  if (!total) return {[e.group]: e.c};
  return Object.fromEntries(weights.map(([g, w]) => [g, e.c * w / total]));
}

const ANIMAL_GROUPS = ["fleisch", "milch", "fisch", "ei"];
function renderCO2Groups() {
  const box = document.getElementById("co2Groups");
  if (!box) return;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const byGroup = {}, byFood = {};
  let total = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    dayEntriesFor(d).forEach(e => {
      total += e.c;
      Object.entries(entryCO2ByGroup(e)).forEach(([g, c]) => { byGroup[g] = (byGroup[g] || 0) + c; });
      const name = e.n.replace(/ \((Vorschlag|Foto bestätigt)\)$/, "");
      byFood[name] = byFood[name] || {c: 0, grams: 0, group: e.group};
      byFood[name].c += e.c; byFood[name].grams += e.grams || 0;
    });
  }
  const lead = document.getElementById("co2Lead");
  if (!total) {
    lead.textContent = "";
    box.innerHTML = '<div class="trend-empty">In den letzten 7 Tagen gibt es noch keine Einträge.</div>';
    document.getElementById("co2Top").innerHTML = "";
    return;
  }
  const animal = ANIMAL_GROUPS.reduce((s, g) => s + (byGroup[g] || 0), 0);
  lead.textContent = `Letzte 7 Tage: ${gCO2(total)} g CO₂. Davon ${Math.round(animal / total * 100)} % aus Fleisch, Fisch, Milch und Eiern.`;
  const rows = Object.entries(byGroup).filter(([, c]) => c >= 1).sort((a, b) => b[1] - a[1]);
  const max = rows[0][1];
  box.innerHTML = rows.map(([g, c]) => `<div class="hbar"><span class="hb-name">${GROUP_EMOJI[g] || "🍽️"} ${escapeHtml(groupLabel(g))}</span><span class="hb-val">${co2Amount(c)}</span>
    <span class="hb-track"><i style="width:${(c / max * 100).toFixed(1)}%;background:${ANIMAL_GROUPS.includes(g) ? "var(--bad)" : g === "gericht" || g === "suess" || g === "getraenk" ? "var(--ok)" : "var(--good)"}"></i></span></div>`).join("");
  const top = Object.entries(byFood).sort((a, b) => b[1].c - a[1].c).slice(0, 5);
  document.getElementById("co2Top").innerHTML = top.map(([name, f]) => `<div class="top-row"><span class="tr-e" aria-hidden="true">${foodEmoji(name, f.group)}</span><span class="tr-n">${escapeHtml(name)}<small>${gCO2(f.grams)} g in 7 Tagen</small></span>${co2PillHtml(f.c, f.grams ? f.c / f.grams : 6, false)}</div>`).join("");
}

function showThema(thema) {
  if (!THEMEN.includes(thema)) return;
  currentThema = thema;
  try { localStorage.setItem(THEMA_KEY, thema); } catch (e) { /* ohne Merken weiter */ }
  applyThema();
  if (thema === "verlauf") renderTrend();
}

// Erklärtexte unter den Überschriften zuklappen: ein ⓘ neben der Überschrift öffnet sie
function foldLeads() {
  document.querySelectorAll(".section > p.lead").forEach((lead, i) => {
    const h2 = lead.parentElement.querySelector("h2");
    if (!h2 || h2.querySelector(".lead-info")) return;
    lead.classList.add("folded");
    lead.id = lead.id || `lead${i}`;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "co2-info lead-info";
    button.textContent = "i";
    button.setAttribute("aria-label", "Erklärung zeigen");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", lead.id);
    button.addEventListener("click", () => {
      const open = lead.classList.toggle("folded") === false;
      button.setAttribute("aria-expanded", String(open));
    });
    h2.appendChild(button);
  });
}

// Auf den heutigen Tag springen (z. B. wenn vorher ältere Tage angesehen wurden
// oder die App über Nacht offen war) und nach oben zu den Ringen.
let shownToday = null; // welcher Tag beim letzten Anzeigen „heute“ war
// ---------- Tag wechseln durch Wischen über die drei Kreise ----------
// Nach rechts wischen = Tag davor, nach links = Tag danach (wie Seiten umblättern).
let dayChanging = false;
async function changeDayBy(step) {
  if (dayChanging || !step) return;
  dayChanging = true;
  const el = document.getElementById("ringsSwipe");
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    if (!reduce) {
      el.style.transition = "transform .15s ease-in, opacity .15s ease-in";
      el.style.transform = `translateX(${step > 0 ? -70 : 70}px)`;
      el.style.opacity = "0";
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    currentDate.setDate(currentDate.getDate() + step);
    await refreshDay();
    if (!reduce) {
      el.style.transition = "none";
      el.style.transform = `translateX(${step > 0 ? 70 : -70}px)`;
      void el.offsetWidth; // Startlage übernehmen, dann hineingleiten
      el.style.transition = "transform .22s ease-out, opacity .22s ease-out";
    }
    el.style.transform = "";
    el.style.opacity = "";
  } finally {
    dayChanging = false;
  }
}

function setupDaySwipe() {
  const el = document.getElementById("ringsSwipe");
  if (!el) return;
  let start = null;
  let dx = 0;
  let horizontal = null;
  el.addEventListener("pointerdown", e => {
    if (dayChanging || (e.pointerType === "mouse" && e.button !== 0)) return;
    start = {x: e.clientX, y: e.clientY, id: e.pointerId};
    dx = 0;
    horizontal = null;
    el.classList.remove("swipe-hint");
  });
  el.addEventListener("pointermove", e => {
    if (!start || e.pointerId !== start.id) return;
    const mx = e.clientX - start.x;
    const my = e.clientY - start.y;
    if (horizontal === null && Math.abs(mx) + Math.abs(my) > 8) {
      horizontal = Math.abs(mx) > Math.abs(my) * 1.2;
      if (horizontal) { try { el.setPointerCapture(e.pointerId); } catch (err) { /* egal */ } }
    }
    if (!horizontal) return;
    dx = mx;
    el.style.transition = "none";
    el.style.transform = `translateX(${dx * 0.6}px)`;
    el.style.opacity = String(1 - Math.min(Math.abs(dx) / 500, 0.4));
  });
  const end = e => {
    if (!start || (e && e.pointerId !== start.id)) return;
    start = null;
    if (!horizontal) return;
    if (Math.abs(dx) > 50) { changeDayBy(dx < 0 ? 1 : -1); return; }
    el.style.transition = "transform .2s ease-out, opacity .2s ease-out"; // zurückfedern
    el.style.transform = "";
    el.style.opacity = "";
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
  // Am Rechner: Pfeiltasten wechseln den Tag
  document.addEventListener("keydown", e => {
    if (currentView !== "heute" || e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable)) return;
    if (document.body.classList.contains("sheet-open") || document.querySelector("dialog[open]")) return;
    if (e.key === "ArrowLeft") changeDayBy(-1);
    else if (e.key === "ArrowRight") changeDayBy(1);
  });
  // Überschrift „Gestern“/Datum antippen = zurück zu heute
  document.getElementById("viewTitle").addEventListener("click", () => {
    if (currentView === "heute" && dateKey(currentDate) !== dateKey(new Date())) jumpToToday();
  });
  // Einmal kurz zeigen, dass sich die Kreise wischen lassen
  let shown = false;
  try { shown = localStorage.getItem("mein-tag-wisch-hinweis") === "1"; } catch (err) { shown = true; }
  if (!shown) {
    el.classList.add("swipe-hint");
    el.addEventListener("animationend", () => el.classList.remove("swipe-hint"), {once: true});
    try { localStorage.setItem("mein-tag-wisch-hinweis", "1"); } catch (err) { /* egal */ }
  }
}

async function jumpToToday() {
  if (dateKey(currentDate) !== dateKey(new Date())) {
    currentDate = new Date();
    await refreshDay();
  }
  showView("heute");
  window.scrollTo(0, 0);
  document.getElementById("toast").classList.remove("show");
}

function goTo(target) {
  document.getElementById("toast").classList.remove("show");
  if (target === "eintragen" || target === "gericht") {
    showTab(target === "gericht" ? "dish" : "search");
    return;
  }
  closeSheets();
  if (target === "heute") { jumpToToday(); return; }
  if (["kochen", "einkauf", "fortschritt"].includes(target)) { showView(target, true); return; }
  const ids = {teller: "tellerSection", woche: "weeklySection"};
  const section = document.getElementById(ids[target]);
  if (!section) return;
  showView(target === "woche" ? "woche" : "heute");
  section.scrollIntoView({behavior: "smooth", block: "start"});
  section.classList.remove("flash");
  void section.offsetWidth; // Animation neu starten
  section.classList.add("flash");
}

// ---------- Frei eintragen ----------
function updateFreePreview() {
  const name = document.getElementById("fName").value.trim();
  const grams = parseFloat(document.getElementById("fGrams").value) || 100;
  const match = name ? bestLocalMatch(name) : null;
  const preview = document.getElementById("freePreview");
  const ownKcal = Number.isFinite(parseFloat(document.getElementById("fKcal").value));
  if (match && ownKcal && normalizeFoodName(name) !== match.nameNorm) {
    preview.textContent = `„${name}“ wird mit deinen Werten gemerkt.`;
  } else if (match) {
    preview.textContent = `✓ ${match.n} · ${Math.round(grams)} g: ${formatFoodValues(match, grams)}`;
  } else if (name && ownKcal) {
    preview.textContent = `„${name}“ wird mit deinen Werten gemerkt.`;
  } else if (name) {
    preview.textContent = `„${name}“ kenne ich noch nicht – bitte Kalorien und Protein eintragen.`;
  } else {
    preview.textContent = "";
  }
}

function freeFoodFrom(name, group, grams, kcal, protein, co2Grams, manualCo2) {
  return prepareFood({
    n: name, group, k100: kcal / grams * 100, p100: (Number.isFinite(protein) ? protein : 0) / grams * 100,
    co2: co2Grams / grams, co2est: !manualCo2, flags: "", g: Math.round(grams), src: "eigen"
  });
}

// „Nur in meine Liste speichern“: Werte merken, ohne etwas als gegessen einzutragen
// (z. B. selbst gebackene Zitronenwaffeln, Werte je 100 g).
function saveFreeFoodOnly() {
  const name = document.getElementById("fName").value.trim();
  const status = document.getElementById("freeSaveStatus");
  const kInput = parseFloat(document.getElementById("fKcal").value);
  if (!name || !Number.isFinite(kInput)) {
    status.textContent = "Bitte mindestens Name und kcal eintragen (bei leerer Grammzahl gelten die Werte für 100 g).";
    return;
  }
  const grams = parseFloat(document.getElementById("fGrams").value) || 100;
  const pInput = parseFloat(document.getElementById("fProt").value);
  const cInput = parseFloat(document.getElementById("fCO2").value);
  const manualCo2 = Number.isFinite(cInput);
  const co2Grams = manualCo2 ? cInput : estimateCO2PerKg(name) * grams;
  const food = freeFoodFrom(name, inferGroup(name), grams, kInput, pInput, co2Grams, manualCo2);
  if (!saveOwnFood(food)) {
    status.textContent = `„${name}“ gibt es schon in der App-Liste oder als eigenes Gericht – bitte einen anderen Namen wählen, z. B. „${name} (selbst gemacht)“.`;
    return;
  }
  renderCategoryChips();
  renderFoodList(document.getElementById("search").value);
  ["fName", "fGrams", "fKcal", "fProt", "fCO2"].forEach(id => { document.getElementById(id).value = ""; });
  updateFreePreview();
  status.textContent = `✓ „${name}“ gespeichert (je 100 g: ${gCO2(food.k100)} kcal · ${dec1(food.p100)} g Protein · ${gCO2(food.co2 * 100)} g CO₂). Du findest es unter „Aus Liste“ und bei „Meine“.`;
  showToast(`✓ ${name} in deiner Liste gespeichert`);
}

async function addFreeEntry() {
  document.getElementById("freeSaveStatus").textContent = "";
  const name = document.getElementById("fName").value.trim();
  if (!name) return;
  const grams = parseFloat(document.getElementById("fGrams").value) || 100;
  const match = bestLocalMatch(name);
  const scaled = match ? scaleFood(match, grams) : null;
  const kInput = parseFloat(document.getElementById("fKcal").value);
  const pInput = parseFloat(document.getElementById("fProt").value);
  const cInput = parseFloat(document.getElementById("fCO2").value);
  const manualCo2 = Number.isFinite(cInput);
  const sameName = match && normalizeFoodName(name) === match.nameNorm;
  // Eigene kcal zu einem neuen Namen („Zitronenwaffel“) = eigenes Lebensmittel, nicht das ähnliche aus der Liste.
  const own = Number.isFinite(kInput) && !sameName;
  const group = match && !own ? match.group : inferGroup(name);
  // Eigener Name mit eigenen kcal: CO₂ vom ähnlichen Listen-Lebensmittel nur, wenn es dasselbe ist
  // („Zuckerschoten vom Markt“ → Zuckerschoten), sonst geschätzt („Pho mit Rind“ ist kein Rindersteak).
  const matchCore = match ? normalizeFoodName(match.n.split(/[,(\/]/)[0]) : "";
  const borrowCo2 = !!scaled && (!own || (matchCore.length > 2 && normalizeFoodName(name).includes(matchCore) && group === match.group));
  const entry = {
    n: own ? name : (match && !sameName ? `${name} (${match.n})` : (match ? match.n : name)),
    u: `${Math.round(grams)} g · frei eingegeben`,
    k: Number.isFinite(kInput) ? kInput : (scaled ? scaled.k : 0),
    p: Number.isFinite(pInput) ? pInput : (scaled ? scaled.p : 0),
    c: manualCo2 ? cInput : (borrowCo2 ? scaled.c : estimateCO2PerKg(name) * grams),
    group, grams, v: ENTRY_VERSION, src: "frei"
  };
  if (manualCo2) entry.man = 1;
  else if (!match || own) entry.est = 1;
  // Lebensmittel mit eigenen Werten für die nächste Suche merken.
  if (own && grams > 0) {
    saveOwnFood(freeFoodFrom(name, group, grams, kInput, pInput, entry.c, manualCo2));
    renderCategoryChips();
    renderFoodList(document.getElementById("search").value);
  }
  ["fName", "fGrams", "fKcal", "fProt", "fCO2"].forEach(id => { document.getElementById(id).value = ""; });
  updateFreePreview();
  await addEntry(entry);
}

// ---------- Eigenes Gericht zusammenstellen ----------
// Ein Gericht ist ein gemerktes Lebensmittel (src "rezept") mit Zutatenliste.
// Seine Werte je 100 g ergeben sich aus den Zutaten; eine Portion = Gesamtmenge ÷ Portionen.
// Gespeichert wird es mit den übrigen eigenen Lebensmitteln (mein-tag-foods) und darum
// auch gesichert und zwischen den Geräten abgeglichen.
let dishItems = [];      // [{food, grams}]
let dishEditing = null;  // nameNorm des Gerichts, das gerade bearbeitet wird

function dishTotals(items) {
  return items.reduce((t, {food, grams}) => ({
    g: t.g + grams,
    k: t.k + food.k100 * grams / 100,
    p: t.p + food.p100 * grams / 100,
    c: t.c + food.co2 * grams,
    est: t.est || !!food.co2est
  }), {g: 0, k: 0, p: 0, c: 0, est: false});
}

function dishFlags(items) {
  const set = new Set();
  items.forEach(({food}) => String(food.flags || "").replace(/l/g, "").split("").forEach(f => set.add(f)));
  if (items.some(({food}) => food.group === "milch")) set.add("M");
  if (items.some(({food}) => food.group === "ei")) set.add("E");
  if (items.some(({food}) => food.group === "fleisch")) set.add("T");
  if (items.some(({food}) => food.group === "fisch" && !/K/.test(food.flags || ""))) set.add("F"); // Garnelen und Tintenfisch zählen als „K“
  return [...set].join("");
}

// cooked = Gewicht des fertigen Gerichts (optional). Ist es angegeben, beziehen sich die Werte
// je 100 g und die Portion auf das gekochte Gericht – so passt es zum gewogenen Teller.
function buildDish(name, items, portionsCount, cooked) {
  const t = dishTotals(items);
  const total = Math.max(1, cooked > 0 ? cooked : t.g);
  return makeCustomFood({
    n: name, src: "rezept",
    k100: t.k / total * 100, p100: t.p / total * 100, co2: t.c / total, co2est: t.est,
    flags: dishFlags(items), g: Math.round(total / portionsCount),
    zutaten: items.map(({food, grams}) => ({n: food.n, g: grams})), port: portionsCount,
    gekocht: cooked > 0 ? cooked : undefined
  });
}

function dishPortionsCount() {
  return Math.min(20, Math.max(1, parseInt(document.getElementById("dishPortions").value) || 1));
}

function dishCookedWeight() {
  return Math.max(0, Math.round(parseFloat(document.getElementById("dishCooked").value) || 0));
}

// „1 Stück = 60 g“, wenn das Lebensmittel eine Stück-Angabe hat
function pieceHint(food) {
  const piece = (food.portions || []).find(p => /^1 (Stück|Scheibe|Ei|Zehe|Päckchen|Becher|Dose)/.test(p.label || ""));
  return piece ? ` · ${piece.short || piece.label.replace(/\s*\(.*\)$/, "")} = ${piece.g} ${food.liquid ? "ml" : "g"}` : "";
}

function renderDishBuilder() {
  const list = document.getElementById("dishItems");
  list.innerHTML = dishItems.map(({food, grams}, i) => `
    <div class="dish-item">
      <div>
        <div class="d-name">${escapeHtml(food.n)}</div>
        <div class="d-meta">${gCO2(food.k100 * grams / 100)} kcal · ${dec1((food.p100 * grams / 100))} g P · ${gCO2(food.co2 * grams)} g CO₂${pieceHint(food)}</div>
      </div>
      <input type="number" min="1" step="1" value="${Math.round(grams)}" data-dish-grams="${i}" aria-label="Menge ${escapeHtml(food.n)}">
      <span class="d-unit">${food.liquid ? "ml" : "g"}</span>
      <button type="button" class="del" data-dish-remove="${i}" title="Zutat entfernen">×</button>
    </div>`).join("");
  updateDishPreview();
  renderDishList();
}

function updateDishPreview() {
  const preview = document.getElementById("dishPreview");
  const warn = document.getElementById("dishWarn");
  if (!dishItems.length) {
    preview.textContent = "Noch keine Zutaten. Suche oben eine Zutat und tippe sie an.";
    warn.style.display = "none";
    return;
  }
  const t = dishTotals(dishItems);
  const n = dishPortionsCount();
  const cooked = dishCookedWeight();
  const weight = cooked || t.g;
  const est = t.est ? "≈ " : "";
  preview.textContent = `Ganzes Gericht: ${Math.round(t.g)} g Zutaten${cooked ? `, fertig ${cooked} g` : ""} · ${gCO2(t.k)} kcal · ${dec1(t.p)} g Protein · ${est}${gCO2(t.c)} g CO₂. ` +
    `1 Portion (${Math.round(weight / n)} g): ${gCO2(t.k / n)} kcal · ${dec1((t.p / n))} g Protein · ${est}${gCO2(t.c / n)} g CO₂. ` +
    `Je 100 g${cooked ? " fertiges Gericht" : ""}: ${gCO2(t.k / weight * 100)} kcal · ${dec1((t.p / weight * 100))} g Protein · ${est}${gCO2(t.c / weight * 100)} g CO₂.`;
  const conflicts = foodConflicts({group: "gericht", flags: dishFlags(dishItems)});
  warn.textContent = conflicts.length ? `Hinweis: ${conflictText(conflicts)}.` : "";
  warn.style.display = conflicts.length ? "" : "none";
}

function renderDishResults(query) {
  const box = document.getElementById("dishResults");
  const q = String(query || "").trim();
  if (q.length < 2) { box.style.display = "none"; box.innerHTML = ""; return; }
  const pool = [...customFoods.filter(f => f.nameNorm !== dishEditing), ...FOODS];
  const hits = rankFoods(pool, q).slice(0, 8);
  box.style.display = "";
  box.innerHTML = hits.length
    ? hits.map(f => `
      <div class="food-item" data-dish-add="${escapeHtml(f.n)}">
        <div>
          <div class="name">${escapeHtml(f.n)}</div>
          <div class="meta">je 100 ${f.liquid ? "ml" : "g"}: ${gCO2(f.k100)} kcal · ${dec1(f.p100)} g P · ${gCO2(f.co2 * 100)} g CO₂${pieceHint(f)}</div>
        </div>
        <div class="add">+</div>
      </div>`).join("")
    : '<div class="food-item none"><div><div class="name">Keine passende Zutat</div><div class="meta">Lege sie zuerst unter „Frei eintragen“ mit Werten von der Packung an – dann steht sie hier zur Wahl.</div></div></div>';
}

function renderDishList() {
  const box = document.getElementById("dishList");
  const dishes = customFoods.filter(f => f.src === "rezept");
  if (!dishes.length) {
    box.className = "entries empty";
    box.innerHTML = '<div class="e-empty">Noch keine Gerichte</div>';
    return;
  }
  box.className = "entries";
  // Ganze Karte antippen = auf- und zuklappen (ohne Pfeile)
  box.innerHTML = dishes.map(f => {
    const n = Math.max(1, f.port || 1);
    return `
    <details class="dish-card">
      <summary>
        <span class="dc-text">
          <span class="e-name">${escapeHtml(f.n)}</span>
          <span class="e-meta">1 Portion ${f.g} g · ${gCO2(f.k100 * f.g / 100)} kcal · ${dec1((f.p100 * f.g / 100))} g P · ${gCO2(f.co2 * f.g)} g CO₂</span>
          <span class="dc-tags"><span>${f.zutaten.length} Zutaten</span><span>${n} ${n === 1 ? "Portion" : "Portionen"}</span></span>
        </span>
        <button type="button" class="del" data-dish-delete="${escapeHtml(f.n)}" title="Gericht löschen" aria-label="${escapeHtml(f.n)} löschen">×</button>
      </summary>
      <div class="dc-body">${myDishBody(f, true)}</div>
    </details>`;
  }).join("");
}

function resetDish(message) {
  dishItems = [];
  dishEditing = null;
  document.getElementById("dishName").value = "";
  document.getElementById("dishSearch").value = "";
  document.getElementById("dishPortions").value = kochPortionen();
  document.getElementById("dishCooked").value = "";
  document.getElementById("dishStatus").textContent = message || "";
  renderDishResults("");
  renderDishBuilder();
}

function editDish(food) {
  const missing = [];
  dishItems = food.zutaten.map(z => {
    const ingredient = foodByName(z.n);
    if (!ingredient) missing.push(z.n);
    return ingredient ? {food: ingredient, grams: z.g} : null;
  }).filter(Boolean);
  dishEditing = food.nameNorm;
  document.getElementById("dishName").value = food.n;
  document.getElementById("dishPortions").value = food.port || 1;
  document.getElementById("dishCooked").value = food.gekocht || "";
  document.getElementById("dishStatus").textContent = missing.length
    ? `„${food.n}“ wird bearbeitet. Nicht mehr gefunden: ${missing.join(", ")} – bitte neu hinzufügen.`
    : `„${food.n}“ wird bearbeitet. Ändere Zutaten oder Mengen und speichere dann.`;
  renderDishBuilder();
  document.getElementById("dishName").scrollIntoView({behavior: "smooth", block: "center"});
}

async function saveDish(addPortion) {
  const status = document.getElementById("dishStatus");
  let name = document.getElementById("dishName").value.trim();
  if (!name) { status.textContent = "Bitte gib dem Gericht einen Namen."; return; }
  if (!dishItems.length) { status.textContent = "Bitte füge mindestens eine Zutat hinzu."; return; }
  // Gleicher Name wie ein Eintrag der festen Liste? Dann eindeutig machen.
  if (FOOD_BY_NAME.has(normalizeFoodName(name))) name += " (mein Gericht)";
  const dish = buildDish(name, dishItems, dishPortionsCount(), dishCookedWeight());
  const replaced = customFoods.some(f => f.nameNorm === dish.nameNorm || f.nameNorm === dishEditing);
  customFoods = [dish, ...customFoods.filter(f => f.nameNorm !== dish.nameNorm && f.nameNorm !== dishEditing)];
  persistCustomFoods();
  renderCategoryChips();
  renderFoodList(document.getElementById("search").value);
  if (addPortion) await addEntry(scaleFood(dish, dish.g));
  resetDish(`„${dish.n}“ ${replaced ? "aktualisiert" : "gespeichert"}${addPortion ? ` und 1 Portion (${dish.g} g) eingetragen` : ""}. Du findest es unter „Aus Liste“.`);
}

// ---------- Rezepte zu den vorgeschlagenen Gerichten (Daten in recipes.js) ----------
function recipeFor(name) {
  return (typeof RECIPES !== "undefined" && RECIPES[name]) || null;
}

// Gewicht des fertigen Rezepts: Nudeln und Reis quellen, Suppen bekommen Wasser (Angabe „gekocht“ in recipes.js).
// Fehlt die Angabe, gilt die Summe der Zutaten. Fallen Zutaten weg (Meiden), wird anteilig gekürzt.
function recipeCooked(recipe, items) {
  const raw = items.reduce((sum, item) => sum + num(item.grams), 0);
  if (!recipe.gekocht) return raw;
  const all = recipe.zutaten.reduce((sum, z) => sum + num(z[1]), 0);
  return Math.round(recipe.gekocht * raw / Math.max(1, all));
}

function recipeItems(recipe) {
  return recipe.zutaten
    .map(([n, grams, label]) => ({food: foodByName(n), grams, label}))
    .filter(item => item.food);
}

// Ein Rezept, in dem dieses Lebensmittel vorkommt und das zu Allergien/Ernährungsweise passt.
function recipeUsing(foodName) {
  if (typeof RECIPES === "undefined") return null;
  // Auch ähnliche Zutaten zählen: „Pasta, gekocht“ findet Rezepte mit „Pasta (trocken)“.
  const firstWord = name => normalizeFoodName(name).split(/[ ,(\/]/)[0];
  const key = firstWord(foodName);
  const hit = Object.entries(RECIPES).find(([dish, recipe]) =>
    recipe.zutaten.some(z => z[0] === foodName || (key.length >= 4 && firstWord(z[0]) === key)) &&
    foodConflicts({group: "gericht", flags: dishFlags(recipeItems(recipe))}).length === 0 &&
    recipeFits(recipe) && !freqMap[dish]);
  return hit ? hit[0] : null;
}

// Für wie viele Portionen gekocht wird (Einstellung im Profil, Standard 2).
// Rezepte für genau 1 Portion (Frühstück im Glas usw.) bleiben, wie sie sind; alle anderen auf „Ich koche für“.
function recipePortionen(recipe) {
  return recipe && recipe.portionen === 1 ? 1 : kochPortionen();
}
function kochPortionen() {
  return Math.min(12, Math.max(1, parseInt(profile && profile.kochPortionen) || 2));
}

// „1 rote Paprika“ × 2 → „2 rote Paprika“, „½ Gurke“ × 2 → „1 Gurke“, „1 Dose Tomaten“ × 2 → „2 Dosen Tomaten“.
const PLURALS = {Zwiebel: "Zwiebeln", Zehe: "Zehen", Karotte: "Karotten", Dose: "Dosen", Gurke: "Gurken",
  Kartoffel: "Kartoffeln", Aubergine: "Auberginen", Ei: "Eier", Apfel: "Äpfel", Avocado: "Avocados",
  Zitrone: "Zitronen", Tomate: "Tomaten", Scheibe: "Scheiben", Packung: "Packungen", Banane: "Bananen",
  Süßkartoffel: "Süßkartoffeln", Stange: "Stangen", Kugel: "Kugeln", Champignon: "Champignons", Croissant: "Croissants",
  Wrap: "Wraps", Tortilla: "Tortillas", Fladenbrot: "Fladenbrote", Lachsfilet: "Lachsfilets", Kirschtomate: "Kirschtomaten"};
function scaleLabel(label, factor) {
  if (!label || factor === 1) return label;
  const range = label.match(/^(\d+)–(\d+)(?=\s)/); // „6–8 Erdbeeren“
  if (range) {
    const [from, to] = [range[1], range[2]].map(v => Math.max(1, Math.round(v * factor)));
    return (from === to ? from : `${from}–${to}`) + label.slice(range[0].length);
  }
  const match = label.match(/^(Saft\s+)?(\d+)?\s*([½¼¾])?(?=\s|$)/);
  if (!match || (!match[2] && !match[3])) return label;
  const fractions = {"½": 0.5, "¼": 0.25, "¾": 0.75};
  const value = (match[2] ? parseInt(match[2]) : 0) + (match[3] ? fractions[match[3]] : 0);
  const scaled = Math.round(value * factor * 4) / 4;
  const whole = Math.floor(scaled);
  const rest = {0: "", 0.25: "¼", 0.5: "½", 0.75: "¾"}[Math.round((scaled - whole) * 100) / 100] ?? "";
  const text = whole === 0 && rest ? rest : `${whole}${rest}`;
  let tail = label.slice(match[0].length);
  // Gramm und Milliliter ohne Bruchteile: „100 g“ × ⅔ → „67 g“ statt „66¾ g“
  if (/^\s*(g|ml)\b/.test(tail)) return (match[1] || "") + Math.max(1, Math.round(value * factor)) + tail;
  if (scaled > 1 && value <= 1) {
    // erstes Hauptwort (nach z. B. „kleine“, „rote“) in die Mehrzahl setzen
    tail = tail.replace(/^(\s+(?:kleine|große|rote|gelbe|mittlere)?\s*)([A-ZÄÖÜ][a-zäöüß]+)\b/, (all, pre, word) => pre + (PLURALS[word] || word));
  } else if (scaled <= 1 && value > 1) {
    // umgekehrt: „2 Zwiebeln“ halbiert → „1 Zwiebel“
    tail = tail.replace(/^(\s+)(kleine\s+|große\s+|rote\s+|gelbe\s+|mittlere\s+)?([A-ZÄÖÜ][a-zäöüß]+)\b/, (all, gap, adj, word) => {
      const single = Object.keys(PLURALS).find(k => PLURALS[k] === word);
      return single ? gap + (adj || "") + single : all;
    });
  }
  return (match[1] || "") + text + tail;
}
// Werte je 100 g (für den gewogenen Teller)
function per100Text(k, p, c, grams) {
  if (!grams) return "";
  return `je 100 g: ${gCO2(k / grams * 100)} kcal · ${dec1((p / grams * 100))} g Protein · ${gCO2(c / grams * 100)} g CO₂`;
}

// Eigenes Gericht: Zutaten mit Mengen, so wie du es gekocht hast – zum Nachkochen, mit „Bearbeiten“.
function myDishHtml(food, open) {
  const body = myDishBody(food, false);
  if (!body) return "";
  const n = Math.max(1, food.port || 1);
  return `
    <details class="recipe my-dish"${open ? " open" : ""}>
      <summary>📖 ${food.zutaten.length} Zutaten · ${n} ${n === 1 ? "Portion" : "Portionen"}</summary>
      ${body}
    </details>`;
}

// Inhalt eines eigenen Gerichts: Zutatenliste, Gewicht, Werte und Knöpfe
function myDishBody(food, withUse) {
  if (!food || food.src !== "rezept" || !Array.isArray(food.zutaten) || !food.zutaten.length) return "";
  const n = Math.max(1, food.port || 1);
  const sum = food.zutaten.reduce((total, z) => total + num(z.g), 0);
  const total = food.gekocht > 0 ? food.gekocht : sum;
  const rows = food.zutaten.map(z => {
    const ingredient = foodByName(z.n);
    const unit = ingredient && ingredient.liquid ? "ml" : "g";
    return `<li><b>${Math.round(num(z.g))} ${unit}</b> ${escapeHtml(z.n)}${ingredient ? "" : ' <span class="recipe-amount">(nicht mehr in der Liste)</span>'}</li>`;
  }).join("");
  return `
      <ul class="recipe-ing my-dish-ing">${rows}</ul>
      <p class="recipe-values">${food.gekocht > 0 ? `Fertig gewogen ${Math.round(food.gekocht)} g` : `Zusammen ${Math.round(sum)} g`} · 1 Portion ≈ ${Math.round(total / n)} g<br>je 100 g: ${gCO2(food.k100)} kcal · ${dec1(food.p100)} g P · ${gCO2(food.co2 * 100)} g CO₂</p>
      <div class="recipe-actions">
        ${withUse ? `<button type="button" class="btn" data-dish-use="${escapeHtml(food.n)}">Eintragen</button>` : ""}
        <button type="button" class="btn ghost" data-my-dish-edit="${escapeHtml(food.n)}">✏️ Bearbeiten</button>
      </div>`;
}

function openMyDishEditor(name) {
  const food = foodByName(name);
  if (!food || food.src !== "rezept") return;
  showTab("dish");
  editDish(food);
}

function recipeHtml(name) {
  const recipe = recipeFor(name);
  if (!recipe) return "";
  const adapt = recipeAdapt(recipe, name);
  const items = adapt.kept;
  const t = dishTotals(items);
  const cooked = recipeCooked(recipe, items);
  const n = recipe.portionen;
  const kp = recipePortionen(recipe);
  const factor = kp / n;
  const conflicts = foodConflicts({group: "gericht", flags: dishFlags(items)});
  const line = ({food, grams, label, vorsichtig, reduced, swapped, avoid}) => {
    const amount = `${Math.round(grams * factor)} ${food.liquid ? "ml" : "g"}`;
    if (avoid) return `<span class="avoid-red">${label ? `${escapeHtml(scaleLabel(label, factor))} <span class="recipe-amount">(${amount})</span>` : `${amount} ${escapeHtml(food.n)}`}</span> <span class="avoid-tag" title="du meidest: ${escapeHtml(avoid.join(", "))}">🔴 nur wenig</span>`;
    if (reduced) return `${amount} ${escapeHtml(shortFoodName(food))} <span class="caution-tag">🟡 gekürzt</span>`;
    if (swapped) return `${amount} ${escapeHtml(label)} <span class="swap-tag">🔄 getauscht</span>`;
    // Steht im Rezept nur eine Menge („1 Zehe“, „1½ EL“), den Namen der Zutat ergänzen.
    const onlyAmount = label && /^[\d½¼¾\s]+(EL|TL|Zehen?|Stück)?$/.test(label.trim());
    const shortName = food.n.replace(/\s*\(.*\)$/, "").replace(/,\s.*$/, "");
    const scaledLabel = scaleLabel(label, factor);
    const text = onlyAmount ? `${scaledLabel} ${shortName}` : scaledLabel;
    const caution = vorsichtig && vorsichtig.length ? ' <span class="caution-tag">🟡 wenig</span>' : "";
    // Steht die Menge schon vorne („117 g Hähnchenbrust“), nicht noch einmal in Klammern
    const sameAmount = label && text.startsWith(amount);
    return (label ? `${escapeHtml(text)}${sameAmount ? "" : ` <span class="recipe-amount">(${amount})</span>`}` : `${amount} ${escapeHtml(food.n)}`) + caution;
  };
  const saved = isRecipeSaved(name);
  return `
    <details class="recipe">
      <summary>Rezept ansehen · für ${kp} ${kp === 1 ? "Portion" : "Portionen"} · ${escapeHtml(recipe.zeit)}</summary>
      ${recipe.art ? `<p class="recipe-note">${escapeHtml(recipe.art)}</p>` : ""}
      ${factor !== 1 ? `<p class="recipe-note">Umgerechnet von ${n} auf ${kp} Portionen. Mengenangaben in den Schritten beziehen sich auf das Originalrezept für ${n}.</p>` : ""}
      ${adaptNoteHtml(adapt)}
      <div class="recipe-head">Zutaten</div>
      <ul class="recipe-ing">${items.map(item => `<li>${line(item)}</li>`).join("")}</ul>
      <div class="recipe-head">So geht's</div>
      <ol class="recipe-steps">${recipe.schritte.map(step => `<li>${strikeAvoided(escapeHtml(step), adapt)}</li>`).join("")}</ol>
      ${recipe.tipp ? `<p class="recipe-note">Tipp: ${escapeHtml(recipe.tipp)}</p>` : ""}
      <p class="recipe-values">1 Portion (ca. ${Math.round(cooked / n)} g): ${gCO2(t.k / n)} kcal · ${(t.p / n).toFixed(0)} g Protein · ${gCO2(t.c / n)} g CO₂<br>${per100Text(t.k, t.p, t.c, cooked)}</p>
      ${conflicts.length ? `<p class="recipe-warn">Hinweis: ${escapeHtml(conflictText(conflicts))}.</p>` : ""}
      <div class="recipe-actions">
        <button type="button" class="btn ghost ${saved ? "saved-on" : ""}" data-recipe-save="${escapeHtml(name)}">${saved ? "★ Gemerkt" : "☆ Für später merken"}</button>
        <button type="button" class="btn ghost" data-recipe-adopt="${escapeHtml(name)}">Als mein Gericht übernehmen</button>
      </div>
    </details>`;
}

// ---------- Rezepte für später merken (abgeglichen über mein-tag-merkliste) ----------
// {liste: {Name: Zeitpunkt}, entfernt: {Name: Zeitpunkt}} – die jeweils letzte Aktion gilt.
const MERK_KEY = "mein-tag-merkliste";
const lastRecipeListKey = {saved: "", all: ""};

function readMerkliste() {
  const m = readJson(MERK_KEY, null);
  return {liste: (m && m.liste) || {}, entfernt: (m && m.entfernt) || {}};
}

function isRecipeSaved(name) {
  const m = readMerkliste();
  return !!m.liste[name] && (!m.entfernt[name] || m.liste[name] > m.entfernt[name]);
}

function toggleRecipeSaved(name) {
  const m = readMerkliste();
  const now = Date.now();
  if (isRecipeSaved(name)) m.entfernt[name] = now;
  else m.liste[name] = now;
  writeStoredValue(MERK_KEY, JSON.stringify(m));
  const saved = isRecipeSaved(name);
  document.querySelectorAll("[data-recipe-save]").forEach(button => {
    if (button.dataset.recipeSave !== name) return;
    button.textContent = saved ? "★ Gemerkt" : "☆ Für später merken";
    button.classList.toggle("saved-on", saved);
  });
  renderRecipeLists();
  showToast(saved ? `★ „${name}“ für später gemerkt` : `„${name}“ nicht mehr gemerkt`);
}

// ---------- Rezepte und Vorschläge ausblenden („Koche ich nie“), abgeglichen über mein-tag-ausgeblendet ----------
// {aus: {Name: Zeitpunkt}, ein: {Name: Zeitpunkt}} – die jeweils letzte Aktion gilt, nichts wird endgültig gelöscht.
const HIDE_KEY = "mein-tag-ausgeblendet";

function readHidden() {
  const h = readJson(HIDE_KEY, null);
  return {aus: (h && h.aus) || {}, ein: (h && h.ein) || {}};
}

function isHidden(name) {
  const h = readHidden();
  return !!h.aus[name] && (!h.ein[name] || h.aus[name] > h.ein[name]);
}

function hiddenNames() {
  const h = readHidden();
  return Object.keys(h.aus).filter(isHidden).sort((a, b) => h.aus[b] - h.aus[a]);
}

function setHidden(name, hide) {
  const h = readHidden();
  (hide ? h.aus : h.ein)[name] = Date.now();
  writeStoredValue(HIDE_KEY, JSON.stringify(h));
  if (hide && openRecipeCard === name) openRecipeCard = null;
  if (kochMood) renderMoodList();
  renderRecipeLists();
  renderBalanceSuggestions();
  if (hide) showUndoToast(`🙈 „${name}“ ausgeblendet`, name);
  else showToast(`👀 „${name}“ ist wieder da`, null);
}

function showUndoToast(text, name) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerHTML = `<span>${escapeHtml(text)}</span><button type="button" data-unhide="${escapeHtml(name)}">Rückgängig</button>`;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 5000);
}

function renderHiddenBox() {
  const box = document.getElementById("hiddenBox");
  if (!box) return;
  const names = hiddenNames();
  const key = JSON.stringify(names);
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  const wasOpen = !!box.querySelector("details[open]");
  box.innerHTML = names.length ? `<details class="hidden-list"${wasOpen ? " open" : ""}>
      <summary>🙈 Ausgeblendet (${names.length})</summary>
      <p class="hidden-note">Kommt in Vorschlägen nicht mehr vor. Eintragen kannst du es weiter über die Suche.</p>
      ${names.map(n => `<div class="hidden-row"><span>${foodEmoji(n, "gericht")} ${escapeHtml(n)}</span><button type="button" class="btn ghost" data-unhide="${escapeHtml(n)}">↩︎ Zurückholen</button></div>`).join("")}
    </details>` : "";
}

function recipeListItem(name) {
  const recipe = recipeFor(name);
  const sub = recipe ? `${escapeHtml(recipe.zeit)}${recipe.art ? " · " + escapeHtml(recipe.art) : ""}` : "";
  return `<div class="recipe-list-item"><strong>${escapeHtml(name)}</strong><div class="recipe-sub">${sub}</div>${recipeHtml(name)}</div>`;
}

// ---------- Kochen: Kacheln nach Stimmung, Rezeptkarten, Vorrat als Chips ----------
const MOODS = {
  schnell: {label: "⚡ Schnell", ai: "schnell, höchstens 20 Minuten", note: "Bis 20 Minuten, vom Schneiden bis zum Teller."},
  warm: {label: "🍲 Warm & gemütlich", ai: "warm und gemütlich", note: "Etwas Warmes, das satt und zufrieden macht."},
  protein: {label: "💪 Viel Protein", ai: "viel Protein, mindestens 25 g pro Portion", note: "Mindestens 18 g Protein pro Portion – aus Fisch, Hähnchen, Eiern, Quark oder Hülsenfrüchten."},
  reste: {label: "♻️ Reste verwerten", ai: "Reste verwerten, möglichst nur mit dem Vorrat", note: "Zuerst die Rezepte, die am besten zu deinem Vorrat passen."},
  leicht: {label: "🥗 Leicht", ai: "leicht, höchstens 450 kcal pro Portion", note: "Höchstens 450 kcal pro Portion."},
  gaeste: {label: "👥 Für Gäste", ai: "für Gäste, schön zum Teilen", note: "Gerichte, die man gut teilen kann und die Eindruck machen."},
  alle: {label: "Alle Rezepte", ai: "", note: ""}
};
const GUEST_RECIPES = ["Chili sin Carne", "Chili sin Carne mit Tofu", "Gemüsecurry mit Reis", "Kichererbsen-Curry mit Reis", "Linsen-Dal mit Reis", "Ratatouille",
  "Sushi vegetarisch", "Couscous-Salat / Taboulé", "Falafel im Brot", "Kürbissuppe (mit Sahne)", "Nudelsalat mit Essig-Öl", "Bananenblüten-Curry (ohne Reis)",
  "Zucchini-Lasagne mit Hähnchenhack", "Gefüllte Paprika mit Hähnchenhack und Basilikum", "Lachs-Brokkoli-Quiche ohne Boden", "Hähnchen in Pilz-Sahne-Sauce",
  "Zucchini-Lasagne mit Tofu-Hack", "Gefüllte Paprika mit Tofu und Basilikum", "Tofu in Pilz-Sahne-Sauce",
  "Bulgur-Plov mit Hähnchen und Kichererbsen", "Salade Niçoise mit Süßkartoffel", "Lobio – georgischer Bohnentopf", "Ofenlachs mit buntem Ofengemüse",
  "Hähnchen-Pilz-Auflauf mit Ofen-Süßkartoffeln", "Erdbeer-Galette mit Ricotta",
  "Thunfisch-Tatar", "Rinder-Tatar"];
const COLD_RE = /salat|sushi|wrap|brot mit|muesli|taboul/;
const THUMB_COLORS = [["#fde2c4", "#f6b44b"], ["#fbd3d0", "#ec7d6b"], ["#d6e6fb", "#5b8def"], ["#e3defd", "#8b7cf6"], ["#d5f3e6", "#36b98f"], ["#fff0c2", "#f2c14e"]];
let kochMood = null;
let openRecipeCard = null;

// Text an Komma, Strichpunkt oder Zeilenumbruch teilen – das Komma in „3,5 %“ trennt nicht
function splitItems(text) {
  return String(text || "").replace(/(\d),(?=\d)/g, "$1\u0001").split(/[,;\n]+/).map(x => x.replace(/\u0001/g, ",").trim()).filter(Boolean);
}
// Reine Mengen („35 ml“, „½ Zehe“) sind kein Vorrat – sie blieben früher beim Übernehmen aus der Einkaufsliste übrig
const ONLY_AMOUNT_RE = /^[\d.,\s½¼¾⅓⅔]+(g|kg|ml|l|EL|TL|Zehen?|Stück|Stk\.?|Prisen?|Bund|Dosen?)?$/i;
function pantryList() {
  return splitItems(readJson(PANTRY_KEY, "")).filter(x => !ONLY_AMOUNT_RE.test(x));
}
// Vorratswörter zum Vergleichen, ohne Menge („3 Tomaten“ → „tomaten“)
function pantryWords() {
  return pantryList().map(x => normalizeSearchText(x.replace(SHOP_AMOUNT_RE, ""))).filter(w => w.length >= 3);
}
// Was aus der Einkaufsliste in den Vorrat kommt: der Name ohne Menge
function shopItemName(item) {
  const food = item.k && foodByName(item.k);
  if (food) return shortFoodName(food);
  return item.n.replace(SHOP_AMOUNT_RE, "").replace(/,\s.*$/, "").trim() || item.n;
}

function savePantryList(list) {
  const value = list.join(", ");
  writeStoredValue(PANTRY_KEY, JSON.stringify(value));
  const field = document.getElementById("pantryIn");
  if (field) field.value = value;
  renderPantryChips();
}

function renderPantryChips() {
  const box = document.getElementById("pantryChips");
  if (!box) return;
  const list = pantryList();
  box.innerHTML = list.map((item, i) => `<span class="chip">${foodEmoji(item)} ${escapeHtml(item)}<button type="button" data-pantry-del="${i}" aria-label="${escapeHtml(item)} entfernen">×</button></span>`).join("") +
    `<button type="button" class="chip add" id="pantryAddOpen">+ hinzufügen</button>`;
  const ai = document.getElementById("aiPantry");
  if (ai) ai.textContent = list.length ? `Dein Vorrat: ${list.join(", ")}` : "Dein Vorrat ist noch leer. Füge oben ein paar Sachen hinzu.";
}

// Werte pro Portion aus den Zutaten (ohne gemiedene Zutaten)
function recipeStats(name) {
  const recipe = recipeFor(name);
  if (!recipe) return null;
  const adapt = recipeAdapt(recipe, name);
  const items = adapt.kept;
  const t = dishTotals(items);
  const n = recipe.portionen || 1;
  const minutes = parseInt(recipe.zeit) || 30;
  return {name, recipe, items, adapt, meat: items.some(({food}) => food.group === "fleisch"),
          minutes, k: t.k / n, p: t.p / n, c: t.c / n, perKg: t.g ? t.c / recipeCooked(recipe, items) : 0, est: t.est};
}

// Klingt ähnlich, ist aber etwas anderes: Milch im Vorrat ersetzt keine Kokosmilch, Reis keinen Reisessig
const PANTRY_OTHER_RE = /(kokos|butter|hafer|mandel|soja|reis)milch|milchreis|erdnussbutter|(frisch|schmelz)kaese|suesskartoffeln?|reis(essig|waffeln?|drink)|paprikapulver|fruehlingszwiebeln?|tomatenmark/g;
function inPantry(word, text) {
  return (word.match(PANTRY_OTHER_RE) ? text : text.replace(PANTRY_OTHER_RE, " ")).includes(word);
}

function pantryHits(stats) {
  const words = pantryWords();
  return stats.items.filter(({food, label}) => {
    const text = normalizeSearchText(`${food.n} ${label || ""}`);
    return words.some(w => inPantry(w, text) || inPantry(normalizeSearchText(shortFoodName(food)), w));
  }).length;
}

function moodRecipes(mood) {
  if (typeof RECIPES === "undefined") return [];
  const names = Object.keys(RECIPES).filter(name => !isHidden(name));
  let all = names.filter(name => recipeFits(RECIPES[name])).map(recipeStats).filter(Boolean);
  // Sicherheitsnetz: passen nur noch wenige, die am wenigsten veränderten angepasst dazunehmen
  if (all.length < 8 && Object.keys(avoidState().items).length) {
    const extra = names.filter(n => !recipeFits(RECIPES[n]) && recipeFitsDiet(RECIPES[n])).map(recipeStats)
      .filter(r => r && r.items.length).sort((a, b) => a.adapt.removedShare - b.adapt.removedShare).slice(0, 8 - all.length);
    all = all.concat(extra.map(r => ({...r, safety: true})));
  }
  const sorted = moodSort(mood, all);
  // Fleisch reduzieren: Fleischrezepte nach hinten; bei „Alle“ kommt zuerst, was du gerne isst
  const liked = mood === "alle" || !MOODS[mood] ? sorted.filter(r => r.adapt.gerne.length) : [];
  const rest = sorted.filter(r => !liked.includes(r));
  const ordered = [...liked, ...rest];
  return fleischWeniger() ? [...ordered.filter(r => !r.meat), ...ordered.filter(r => r.meat)] : ordered;
}

function moodSort(mood, all) {
  const byCO2 = (a, b) => a.c - b.c;
  switch (mood) {
    case "schnell": return all.filter(r => r.minutes <= 20).sort((a, b) => a.minutes - b.minutes || byCO2(a, b));
    case "warm": return all.filter(r => r.recipe.kalt === undefined ? !COLD_RE.test(normalizeSearchText(r.name)) : !r.recipe.kalt).sort(byCO2);
    case "protein": return all.filter(r => r.p >= 18).sort((a, b) => b.p - a.p);
    case "leicht": return all.filter(r => r.k <= 450).sort((a, b) => a.k - b.k);
    case "gaeste": return all.filter(r => GUEST_RECIPES.includes(r.name)).sort(byCO2);
    case "reste": return all.map(r => ({...r, hits: pantryHits(r)})).filter(r => r.hits > 0).sort((a, b) => b.hits - a.hits || byCO2(a, b));
    default: return all.sort((a, b) => a.name.localeCompare(b.name, "de"));
  }
}

// Rezepte mit Fleisch (oder sehr viel CO₂, z. B. Garnelen) rot markieren – man soll es sofort sehen.
const HEAVY_CO2 = 1500; // g CO₂ je Portion
function heavyLabel(foodName) {
  const n = normalizeSearchText(foodName);
  if (/haehnchen|huhn|pute|gefluegel/.test(n)) return "Hähnchen";
  if (/rind/.test(n)) return "Rind";
  if (/schwein|speck|schinken/.test(n)) return "Schwein";
  return foodName.replace(/\s*\(.*\)$/, "").replace(/,\s.*$/, "");
}
function recipeHeavy(stats) {
  if (!stats) return "";
  const meat = stats.items.filter(({food}) => food.group === "fleisch");
  if (!meat.length && stats.c < HEAVY_CO2) return "";
  const pool = meat.length ? meat : stats.items;
  const top = pool.reduce((a, b) => b.food.co2 * b.grams > a.food.co2 * a.grams ? b : a);
  return heavyLabel(top.food.n);
}
// Fleischrezept ↔ Tofu-Variante (Feld „tofu“ im Fleischrezept)
function recipeTwin(name) {
  const r = recipeFor(name);
  if (r && r.tofu && RECIPES[r.tofu]) return {meat: name, tofu: r.tofu};
  const meat = typeof RECIPES === "undefined" ? null : Object.keys(RECIPES).find(n => RECIPES[n].tofu === name);
  return meat ? {meat, tofu: name} : null;
}
function twinSwitchHtml(name) {
  const twin = recipeTwin(name);
  if (!twin || !recipeFits(RECIPES[twin.meat]) || !recipeFits(RECIPES[twin.tofu]) || isHidden(twin.meat) || isHidden(twin.tofu)) return "";
  const meat = recipeStats(twin.meat), tofu = recipeStats(twin.tofu);
  const label = recipeHeavy(meat) || "Fleisch";
  const save = Math.round((meat.c - tofu.c) / 50) * 50;
  return `<div class="twin-switch" role="group" aria-label="Fleisch oder Tofu">
      <button type="button" class="${name === twin.meat ? "on meat" : ""}" data-twin="${escapeHtml(twin.meat)}" aria-pressed="${name === twin.meat}">${label === "Hähnchen" ? "🍗" : "🥩"} Mit ${escapeHtml(label)}</button>
      <button type="button" class="${name === twin.tofu ? "on tofu" : ""}" data-twin="${escapeHtml(twin.tofu)}" aria-pressed="${name === twin.tofu}">🌱 Mit Tofu</button>
    </div>
    ${save > 0 ? `<p class="twin-save">🌱 Mit Tofu ca. ${gCO2(save)} g weniger CO₂ pro Portion</p>` : ""}`;
}

function recipeCardHtml(name, stats) {
  const r = stats || recipeStats(name);
  if (!r) return "";
  const heavy = recipeHeavy(r);
  const twin = recipeTwin(name);
  const tofuHint = twin && twin.meat === name && recipeFits(RECIPES[twin.tofu]) && !isHidden(twin.tofu);
  const pill = `<span class="co2-pill ${heavy ? "bad" : co2Class(r.perKg)}"${r.est ? ' title="CO₂ geschätzt"' : ""}>${r.est ? "≈" : ""}${co2Amount(r.c)} CO₂</span>`;
  const tags = heavy ? `<span class="heavy-tag">Viel CO₂ · ${escapeHtml(heavy)}</span>` : "";
  const hint = (tofuHint ? '<span class="tofu-tag">🌱 auch mit Tofu</span>' : "") +
    (r.safety ? '<span class="adapt-tag">🛟 stark angepasst</span>' : r.adapt && r.adapt.changed ? '<span class="adapt-tag">🔄 angepasst</span>' : "") +
    (r.adapt && r.adapt.gerne.length ? '<span class="like-tag">💚 magst du</span>' : "");
  const [c1, c2] = THUMB_COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % THUMB_COLORS.length];
  const open = openRecipeCard === name;
  const food = foodByName(name);
  return `<div class="rcard${heavy ? " heavy" : ""}" data-rcard="${escapeHtml(name)}">
    <button type="button" class="rcard-head" data-rcard-open="${escapeHtml(name)}" aria-expanded="${open}">
      <span class="thumb" style="background:linear-gradient(135deg,${c1},${c2})" aria-hidden="true">${foodEmoji(name, "gericht")}</span>
      <span class="rc-text"><b>${escapeHtml(name)}</b><small>⏱ ${r.minutes} Min${/über Nacht/.test(RECIPES[name].zeit) ? " + Nacht" : ""} · ${gCO2(r.k)} kcal · ${Math.round(r.p)} g P${r.hits ? ` · ${r.hits} aus dem Vorrat` : ""}</small><span class="rc-tags">${pill}${tags}${hint}</span></span>
    </button>
    ${open ? `<div class="rcard-body">
      ${twinSwitchHtml(name)}
      ${recipeHtml(name).replace('<details class="recipe">', '<details class="recipe" open>')}
      <div class="rcard-actions">
        ${food ? `<button type="button" class="btn" data-recipe-eat="${escapeHtml(name)}">🍽️ Eintragen</button>` : ""}
        <button type="button" class="btn ghost" data-recipe-shop="${escapeHtml(name)}">🛒 Auf die Einkaufsliste</button>
        <button type="button" class="btn ghost hide-btn" data-hide="${escapeHtml(name)}">🙈 Koche ich nie</button>
      </div>
    </div>` : ""}
  </div>`;
}

function renderMoodList() {
  const box = document.getElementById("moodCards");
  if (!box || !kochMood) return;
  const list = moodRecipes(kochMood);
  const mood = MOODS[kochMood];
  const note = (mood.note ? `<p class="mood-note">${escapeHtml(mood.note)}</p>` : "") +
    (Object.keys(avoidState().items).length ? '<p class="mv-banner">🔄 Erst tauschen, dann Menge kürzen – ausgeblendet wird ein Rezept nur, wenn nichts davon hilft.</p>' : "");
  box.innerHTML = note + (list.length
    ? list.map(r => recipeCardHtml(r.name, r)).join("")
    : `<div class="shop-empty"><b>🤔</b>${kochMood === "reste" ? "Zu deinem Vorrat passt noch kein Rezept. Trag ihn bei „Kochen“ ein oder frag die KI." : "Hier passt gerade kein Rezept zu deinen Angaben."}</div>`);
  document.getElementById("moodAi").textContent = kochMood === "alle" ? "✨ Mehr Ideen mit KI" : `✨ Mehr Ideen mit KI: ${mood.label.replace(/^\S+\s/, "")}`;
}

function openMood(mood) {
  if (!MOODS[mood]) return;
  kochMood = mood;
  openRecipeCard = null;
  document.getElementById("kochenHome").hidden = true;
  document.getElementById("moodList").hidden = false;
  document.getElementById("cookSection").hidden = true;
  document.getElementById("viewTitle").textContent = MOODS[mood].label;
  const back = document.getElementById("viewBack");
  back.textContent = "‹ Kochen";
  back.hidden = false;
  renderMoodList();
  window.scrollTo(0, 0);
}

function closeMood() {
  kochMood = null;
  openRecipeCard = null;
  document.getElementById("kochenHome").hidden = false;
  document.getElementById("moodList").hidden = true;
  document.getElementById("cookSection").hidden = true;
}

function openAiIdeas() {
  const section = document.getElementById("cookSection");
  const wish = document.getElementById("cookWish");
  if (kochMood && MOODS[kochMood].ai && !wish.value.trim()) wish.value = MOODS[kochMood].ai;
  renderPantryChips();
  section.hidden = false;
  section.scrollIntoView({behavior: "smooth", block: "start"});
}

// Zutaten eines Rezepts auf die Einkaufsliste – ohne Gewürze, Wasser und was schon im Vorrat ist
function recipeToShop(name) {
  const r = recipeStats(name);
  if (!r) return;
  const factor = recipePortionen(r.recipe) / (r.recipe.portionen || 1);
  const pantry = pantryWords();
  const texts = r.items.filter(({food}) => !/gewuerze|wasser|salz|pfeffer/.test(normalizeSearchText(food.n))).filter(({food, label}) => {
    const t = normalizeSearchText(`${food.n} ${label || ""}`);
    return !pantry.some(w => inPantry(w, t));
  }).map(({food, grams, label, reduced, swapped}) => {
    const shortName = shortFoodName(food);
    const g = Math.round(grams * factor);
    let n = `${shortName}, ${g} ${food.liquid ? "ml" : "g"}`;
    if (label && !reduced && !swapped) {
      const scaled = scaleLabel(label, factor);
      n = /^[\d½¼¾\s]+(EL|TL|Zehen?|Stück)?$/.test(label.trim()) ? `${shortName}, ${scaled}` : scaled;
      if (!/[\d½¼¾⅓⅔]|handvoll|bund|prise|dose|glas/i.test(label)) {
        // Beschreibung ohne Menge („Tellerlinsen“, „zum Dippen“): Menge ergänzen, notfalls den Namen nehmen
        const plain = label.replace(/\s*\(.*\)/, "").replace(/,\s.*$/, "").replace(/^(viel|einige|etwas|ein paar)\s+/i, "").trim();
        n = `${/^[A-ZÄÖÜ]/.test(plain) ? plain : shortName}, ${g} ${food.liquid ? "ml" : "g"}`;
      }
    }
    return {n, k: food.n, g};
  });
  // Kurzer Name nur, wenn er eindeutig ist – sonst gälten zwei verschiedene „Quinoa-Salate“ als derselbe
  const shortOf = n => n.replace(/\s*\(.*\)$/, "").replace(/ mit .*$/, "");
  const unique = Object.keys(RECIPES).filter(n => shortOf(n) === shortOf(name)).length <= 1;
  showShopToast(addShopEntries(texts, unique ? shortOf(name) : name));
}

function setupKochen() {
  document.getElementById("moodGrid").addEventListener("click", e => {
    const tile = e.target.closest("[data-mood]");
    if (tile) openMood(tile.dataset.mood);
  });
  document.querySelector("[data-mood-all]").addEventListener("click", () => openMood("alle"));
  document.querySelectorAll("[data-ai-open]").forEach(b => b.addEventListener("click", openAiIdeas));
  const kochenClick = e => {
    const head = e.target.closest("[data-rcard-open]");
    const eat = e.target.closest("[data-recipe-eat]");
    const shop = e.target.closest("[data-recipe-shop]");
    const twin = e.target.closest("[data-twin]");
    if (twin && !twin.classList.contains("on")) {
      // Fleisch ↔ Tofu: dieselbe Karte, andere Variante, offen lassen
      const name = twin.dataset.twin;
      openRecipeCard = name;
      const holder = document.createElement("div");
      holder.innerHTML = recipeCardHtml(name);
      twin.closest(".rcard").replaceWith(holder.firstElementChild);
      return;
    }
    if (head) {
      const name = head.dataset.rcardOpen;
      openRecipeCard = openRecipeCard === name ? null : name;
      const card = head.closest(".rcard");
      card.outerHTML = recipeCardHtml(name, kochMood === "reste" ? moodRecipes("reste").find(r => r.name === name) : null);
      const fresh = document.querySelector(`[data-rcard="${CSS.escape(name)}"]`);
      if (fresh && openRecipeCard) fresh.scrollIntoView({behavior: "smooth", block: "start"});
    }
    if (eat) {
      const food = foodByName(eat.dataset.recipeEat);
      if (food) openFoodInList(food);
    }
    if (shop) recipeToShop(shop.dataset.recipeShop);
  };
  document.getElementById("moodCards").addEventListener("click", kochenClick);
  document.getElementById("savedRecipesBox").addEventListener("click", kochenClick);
  document.getElementById("pantryChips").addEventListener("click", e => {
    const del = e.target.closest("[data-pantry-del]");
    if (del) {
      const list = pantryList();
      list.splice(Number(del.dataset.pantryDel), 1);
      savePantryList(list);
    }
    if (e.target.closest("#pantryAddOpen")) {
      const form = document.getElementById("pantryAdd");
      form.hidden = false;
      document.getElementById("pantryAddIn").focus();
    }
  });
  document.getElementById("pantryAdd").addEventListener("submit", e => {
    e.preventDefault();
    const input = document.getElementById("pantryAddIn");
    const list = pantryList();
    const have = new Set(list.map(normalizeSearchText));
    splitItems(input.value).filter(x => !have.has(normalizeSearchText(x))).forEach(x => list.push(x));
    input.value = "";
    savePantryList(list);
  });
  renderPantryChips();
}

// ---------- Diktieren: Spracherkennung des Geräts ----------
// Schreibt Gesprochenes in ein Textfeld. Kein eigener Server und keine Kosten; je nach Gerät
// wandelt aber der Browser-Anbieter (Google, Apple) die Sprache um.
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
const DICTATE_HELP = "Diktieren klappt hier gerade nicht. Tipp: Nimm das Mikrofon auf der Tastatur.";
// Das iPhone beendet die Erkennung nach jeder kurzen Pause von selbst und verträgt keinen Neustart,
// solange die alte Aufnahme noch läuft. Darum besteht ein Diktat aus mehreren kurzen Runden: je Runde ein
// neues Erkennungs-Objekt, und die nächste beginnt erst, wenn die vorige ihr Ende gemeldet hat.
const DICTATE_SILENT_ROUNDS = 2; // so viele Runden ohne ein Wort, dann ist Schluss
let dictation = null;   // laufendes Diktat {field, button, rec, timer, heard, silent, stopping}
let speechOpen = null;  // Erkennung, die ihr Ende noch nicht gemeldet hat (das Mikrofon kann noch an sein)
let speechFreed = null; // wird aufgerufen, sobald sie zu Ende ist

function releaseSpeech(rec) {
  if (speechOpen !== rec) return;
  speechOpen = null;
  const next = speechFreed;
  speechFreed = null;
  if (next) next();
}

// Ruft next auf, wenn das Mikrofon frei ist. Meldet das Gerät kein Ende, geht es nach 1 Sekunde trotzdem weiter.
function whenSpeechFree(next) {
  if (!speechOpen) { next(); return; }
  const rec = speechOpen;
  speechFreed = next;
  try { rec.abort(); } catch (e) { /* war schon beendet */ }
  setTimeout(() => releaseSpeech(rec), 1000);
}

function micOff(session) {
  clearTimeout(session.timer);
  session.button.classList.remove("listening");
  session.button.setAttribute("aria-pressed", "false");
}

// Beendet das Diktat sofort; was schon im Feld steht, bleibt stehen.
function stopDictation(message) {
  const session = dictation;
  if (!session) return;
  dictation = null;
  micOff(session);
  // Nur abbrechen, was noch läuft: Ein Abbruch nach dem Ende kann das Mikrofon auf dem iPhone blockieren.
  if (speechOpen && speechOpen === session.rec) whenSpeechFree(() => {});
  if (message) showToast(message, null);
}

function dictationRound(session) {
  if (dictation !== session) return;
  const rec = new SpeechRec();
  const {field} = session;
  const before = field.value.trim();
  let heardNow = false;
  let done = false;
  session.rec = rec;
  rec.lang = "de-DE";
  rec.interimResults = true;
  const active = () => dictation === session && !done;
  const wait = (ms, then) => { clearTimeout(session.timer); session.timer = setTimeout(() => { if (active()) then(); }, ms); };
  const finish = () => {
    if (!active()) return;
    done = true;
    clearTimeout(session.timer);
    session.silent = heardNow ? 0 : session.silent + 1;
    if (session.stopping || session.silent >= DICTATE_SILENT_ROUNDS) {
      stopDictation(session.heard ? "" : "Ich habe nichts verstanden. Tippe nochmal auf 🎤.");
      return;
    }
    // Kurze Pause, damit das Gerät das Mikrofon freigeben kann
    session.timer = setTimeout(() => whenSpeechFree(() => dictationRound(session)), 250);
  };
  rec.onstart = () => { if (active() && !session.stopping) wait(8000, finish); };
  rec.onresult = e => {
    if (!active()) return;
    const spoken = Array.from(e.results).map(res => res[0].transcript.trim()).filter(Boolean).join(" ");
    if (!spoken) return;
    heardNow = session.heard = true;
    const text = before ? before + " " + spoken : spoken;
    field.value = field.maxLength > 0 ? text.slice(0, field.maxLength) : text;
    field.scrollLeft = field.scrollWidth;
    field.scrollTop = field.scrollHeight;
    field.dispatchEvent(new Event("input", {bubbles: true}));
    // Manche iPhones liefern nach dem ersten Satz nichts mehr, ohne ein Ende zu melden: dann neue Runde
    if (!session.stopping) wait(4000, finish);
  };
  rec.onerror = e => {
    if (!active()) return;
    if (e.error === "no-speech" || e.error === "aborted") { finish(); return; }
    stopDictation(e.error === "not-allowed" ? "Das Mikrofon ist nicht erlaubt. Bitte in den Einstellungen freigeben."
      : e.error === "network" ? "Zum Diktieren brauchst du Internet." : DICTATE_HELP);
  };
  rec.onend = () => { releaseSpeech(rec); finish(); };
  // Startet gar nichts, nicht stumm hängen bleiben. Lang genug für die Mikrofon-Frage.
  wait(15000, () => stopDictation(DICTATE_HELP));
  speechOpen = rec;
  try { rec.start(); } catch (e) { releaseSpeech(rec); stopDictation(DICTATE_HELP); }
}

function toggleDictation(field, button) {
  const running = dictation;
  if (running && running.button === button && !running.stopping) {
    // Zweites Tippen: Knopf gleich aus, die letzten Wörter dürfen noch ankommen
    micOff(running);
    running.stopping = true;
    if (!speechOpen || speechOpen !== running.rec) { stopDictation(); return; }
    running.timer = setTimeout(() => { if (dictation === running) stopDictation(); }, 1500);
    try { running.rec.stop(); } catch (e) { stopDictation(); }
    return;
  }
  stopDictation();
  const session = {field, button, rec: null, timer: 0, heard: false, silent: 0, stopping: false};
  dictation = session;
  button.classList.add("listening");
  button.setAttribute("aria-pressed", "true");
  whenSpeechFree(() => dictationRound(session));
}

function setupDictation() {
  // Jedes andere Tippen (Senden, Ausrechnen, Schließen …) und eigenes Schreiben beendet das Diktat.
  document.addEventListener("click", e => {
    if (dictation && !dictation.button.contains(e.target)) stopDictation();
  }, true);
  document.addEventListener("input", e => { if (dictation && e.isTrusted && e.target === dictation.field) stopDictation(); }, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopDictation(); });
  const mic = document.getElementById("chatMic");
  mic.hidden = !SpeechRec;
  mic.addEventListener("click", () => toggleDictation(document.getElementById("chatIn"), mic));
}

// ---------- Chat mit der kleinen Planet-Figur ----------
// Verlauf bleibt nur auf diesem Gerät (Schlüssel beginnt nicht mit „mein-tag“, wird also nicht abgeglichen).
const CHAT_KEY = "pt-chat";
const CHAT_MAX = 40;
const CHAT_STARTERS = ["Was koche ich heute Abend?", "Was fehlt mir heute noch?", "Warum hat Käse so viel CO₂?"];
let chatBusy = false;

function planetSvg(size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="pc${size}"><circle cx="20" cy="20" r="17"/></clipPath></defs><circle cx="20" cy="20" r="17" fill="#5aa6e8"/><g clip-path="url(#pc${size})" fill="#36b98f"><path d="M2 14c6-4 10 2 15-1s4-9 9-8 4 6 10 5v4c-6 3-9-1-13 3s-11 1-21 3z"/><path d="M14 32c4-3 9-2 13 0s8 1 12-1v9H8z"/></g><circle cx="20" cy="20" r="17" fill="none" stroke="#fff" stroke-width="2"/><circle cx="14.5" cy="20" r="2.4" fill="#12302a"/><circle cx="25.5" cy="20" r="2.4" fill="#12302a"/><circle cx="15.2" cy="19.2" r=".8" fill="#fff"/><circle cx="26.2" cy="19.2" r=".8" fill="#fff"/><circle cx="11" cy="25" r="2.2" fill="#f0845c" opacity=".6"/><circle cx="29" cy="25" r="2.2" fill="#f0845c" opacity=".6"/><path d="M16.5 25.5q3.5 3 7 0" fill="none" stroke="#12302a" stroke-width="1.8" stroke-linecap="round"/></svg>`;
}

function readChat() {
  try { const list = JSON.parse(localStorage.getItem(CHAT_KEY) || "[]"); return Array.isArray(list) ? list : []; } catch (e) { return []; }
}
function writeChat(list) {
  try { localStorage.setItem(CHAT_KEY, JSON.stringify(list.slice(-CHAT_MAX))); } catch (e) { /* nur für diese Sitzung */ }
}

function renderChat(typing) {
  const box = document.getElementById("chatMsgs");
  const list = readChat();
  const hello = `<div class="msg planet">Hallo! 🌍 Frag mich alles rund ums Essen: was du heute noch kochen kannst, was dir fehlt oder warum etwas viel CO₂ hat.</div>`;
  const starters = list.length ? "" : `<div class="chat-chips">${CHAT_STARTERS.map(q => `<button type="button" data-chat-ask="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join("")}</div>`;
  box.innerHTML = hello + list.map(m => {
    const chips = (m.rezepte || []).map(name => `<button type="button" data-chat-recipe="${escapeHtml(name)}">📖 ${escapeHtml(name)}</button><button type="button" data-recipe-shop="${escapeHtml(name)}">🛒 Auf die Liste</button>`).join("");
    return `<div class="msg ${m.rolle === "ich" ? "me" : "planet"}${m.fehler ? " err" : ""}">${escapeHtml(m.text)}</div>${chips ? `<div class="chat-chips">${chips}</div>` : ""}`;
  }).join("") + starters + (typing ? `<div class="msg planet"><span class="typing" aria-label="Planet Plate schreibt"><i></i><i></i><i></i></span></div>` : "");
  box.scrollTop = box.scrollHeight;
}

function chatContext() {
  const ctx = cookContext();
  ctx.vorrat = pantryList();
  ctx.heute_gegessen = entries.map(e => `${e.n} (${e.u}, ${Math.round(e.k)} kcal, ${dec1(e.p)} g Protein, ${Math.round(e.c)} g CO₂)`).slice(0, 25);
  ctx.portionen_beim_kochen = kochPortionen();
  return ctx;
}

async function sendChat(text) {
  const question = String(text || "").trim().slice(0, 500);
  if (!question || chatBusy) return;
  const list = readChat();
  list.push({rolle: "ich", text: question});
  writeChat(list);
  if (!(window.PlanetSync && PlanetSync.client && PlanetSync.user)) {
    list.push({rolle: "planet", text: "Für den Chat musst du angemeldet sein. Das geht unter „Mehr“ → „Sync & Sicherung“ → „Mac & Handy abgleichen“.", fehler: 1});
    writeChat(list);
    renderChat();
    return;
  }
  chatBusy = true;
  document.querySelector("#chatForm button[type=submit]").disabled = true;
  renderChat(true);
  try {
    const rezepte = typeof RECIPES === "undefined" ? [] : Object.keys(RECIPES).filter(n => recipeFits(RECIPES[n]) && !isHidden(n)).map(n => {
      const r = recipeStats(n);
      return `${n} | ${r.minutes} Min | ${Math.round(r.k)} kcal | ${Math.round(r.p)} g Protein | ${Math.round(r.c)} g CO₂`;
    });
    const {data, error} = await PlanetSync.client.functions.invoke("planet-chat", {
      body: {verlauf: list.filter(m => !m.fehler).slice(-10).map(m => ({rolle: m.rolle, text: m.text})), kontext: chatContext(), rezepte}
    });
    if (error) {
      let message = "Der Chat ist gerade nicht erreichbar. Falls er neu ist: Die Funktion „planet-chat“ muss in Supabase noch angelegt werden.";
      try { const detail = await error.context.json(); if (detail && detail.fehler) message = detail.fehler; } catch (e) { /* Standardtext */ }
      throw new Error(message);
    }
    list.push({rolle: "planet", text: String(data.antwort || "").trim() || "Hm, dazu fällt mir gerade nichts ein.", rezepte: Array.isArray(data.rezepte) ? data.rezepte.filter(n => recipeFor(n) && !isHidden(n)) : []});
  } catch (err) {
    list.push({rolle: "planet", text: err.message || String(err), fehler: 1});
  } finally {
    writeChat(list);
    chatBusy = false;
    document.querySelector("#chatForm button[type=submit]").disabled = false;
    renderChat();
  }
}

function openChat() {
  document.getElementById("chatSheet").hidden = false;
  document.body.style.overflow = "hidden";
  renderChat(chatBusy);
}
function closeChat() {
  stopDictation();
  document.getElementById("chatSheet").hidden = true;
  document.body.style.overflow = "";
}

function setupChat() {
  setupDictation();
  document.querySelectorAll(".planet-fig").forEach(el => { el.innerHTML = planetSvg(parseInt(el.dataset.size) || 36); });
  document.getElementById("fabChat").addEventListener("click", openChat);
  document.getElementById("chatClose").addEventListener("click", closeChat);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !document.getElementById("chatSheet").hidden) closeChat(); });
  document.getElementById("chatForm").addEventListener("submit", e => {
    e.preventDefault();
    stopDictation();
    const input = document.getElementById("chatIn");
    const text = input.value;
    input.value = "";
    sendChat(text);
  });
  document.getElementById("chatMsgs").addEventListener("click", e => {
    const ask = e.target.closest("[data-chat-ask]");
    const recipe = e.target.closest("[data-chat-recipe]");
    const shop = e.target.closest("[data-recipe-shop]");
    if (ask) sendChat(ask.dataset.chatAsk);
    if (shop) recipeToShop(shop.dataset.recipeShop);
    if (recipe) {
      closeChat();
      showView("kochen");
      openMood("alle");
      openRecipeCard = recipe.dataset.chatRecipe;
      renderMoodList();
      const card = document.querySelector(`[data-rcard="${CSS.escape(openRecipeCard)}"]`);
      if (card) card.scrollIntoView({block: "start"});
    }
  });
}

// Gemerkte Rezepte oben in „Neues entdecken“ und die Liste aller Rezepte unten.
function renderRecipeLists() {
  const box = document.getElementById("savedRecipesBox");
  const all = document.getElementById("allRecipesList");
  if (typeof RECIPES === "undefined") return;
  renderHiddenBox();
  const names = Object.keys(RECIPES).filter(n => !isHidden(n));
  // Nur neu zeichnen, wenn sich etwas geändert hat – sonst klappen offene Rezepte zu.
  const baseKey = JSON.stringify([kochPortionen(), profile && profile.avoid, profile && profile.diet, customFoods.length, avoidKey()]);
  const m = readMerkliste();
  const saved = names.filter(isRecipeSaved).sort((a, b) => (m.liste[b] || 0) - (m.liste[a] || 0));
  const savedKey = baseKey + JSON.stringify(saved);
  if (box && savedKey !== lastRecipeListKey.saved) {
    lastRecipeListKey.saved = savedKey;
    box.innerHTML = saved.length
      ? `<div class="saved-recipes"><div class="field-title">⭐ Gemerkt (${saved.length})</div><div class="rcards">${saved.map(name => recipeCardHtml(name)).join("")}</div></div>`
      : "";
  }
  if (all && baseKey !== lastRecipeListKey.all) {
    lastRecipeListKey.all = baseKey;
    document.querySelector("#allRecipes > summary").textContent = `Alle Rezepte ansehen (${names.length})`;
    all.innerHTML = names.slice().sort((a, b) => a.localeCompare(b, "de")).map(recipeListItem).join("");
  }
  // Merken-Knöpfe aktuell halten (z. B. nach dem Abgleich mit dem anderen Gerät)
  document.querySelectorAll("[data-recipe-save]").forEach(button => {
    const on = saved.includes(button.dataset.recipeSave);
    if (button.classList.contains("saved-on") === on) return;
    button.textContent = on ? "★ Gemerkt" : "☆ Für später merken";
    button.classList.toggle("saved-on", on);
  });
}

// Lädt ein Rezept in „Gericht“, damit man Zutaten und Mengen an die eigene Zubereitung anpassen kann.
function adoptRecipe(name) {
  const recipe = recipeFor(name);
  if (!recipe) return;
  const factor = recipePortionen(recipe) / recipe.portionen;
  const kept = recipeAdapt(recipe, name).kept;
  dishItems = kept.map(({food, grams}) => ({food, grams: Math.round(grams * factor)}));
  dishEditing = null;
  document.getElementById("dishName").value = name.replace(/ \(ohne Reis\)$/, "");
  document.getElementById("dishPortions").value = recipePortionen(recipe);
  document.getElementById("dishCooked").value = recipe.gekocht ? Math.round(recipeCooked(recipe, kept) * factor) : "";
  showTab("dish");
  document.getElementById("dishStatus").textContent =
    "Rezept übernommen. Passe Zutaten und Mengen an deine Zubereitung an und speichere es – danach findest du es unter „Aus Liste“.";
}

// ---------- Was koche ich heute? (KI-Rezepte aus dem Vorrat) ----------
// Geschickt werden: Vorrat, Wunsch, offene Tageswerte, Ernährungsweise, Allergien, Vorlieben,
// Lücken der Wochenration und die Namen der zuletzt häufigsten Lebensmittel.
// Nicht geschickt werden: Gesundheitsnotiz, Körperdaten, einzelne Tagebucheinträge.
const PANTRY_KEY = "mein-tag-vorrat";

// ---------- Einkaufsliste ----------
// Liegt unter „mein-tag-einkauf“ und wird darum mit Mac und Handy abgeglichen.
// Einträge: {id, n: Text, d: abgehakt, src: Rezeptname (optional), t: Zeitpunkt}
const SHOP_KEY = "mein-tag-einkauf";
const SHOP_AREAS = [
  {id: "frisch", label: "🥬 Obst & Gemüse", groups: ["gemuese", "obst"]},
  {id: "kuehl", label: "🧊 Kühlregal & Frische", groups: ["milch", "ei", "fleisch", "fisch"]},
  {id: "vorrat", label: "🫙 Vorrat & Trockenes", groups: ["getreide", "huelsen", "nuesse"]},
  {id: "getraenk", label: "🥤 Getränke", groups: ["getraenk"]},
  {id: "suess", label: "🍫 Süßes & Snacks", groups: ["suess"]},
  {id: "sonst", label: "🛒 Sonstiges", groups: []}
];

function loadShop() {
  const list = readJson(SHOP_KEY, []);
  return Array.isArray(list) ? list.filter(i => i && typeof i.n === "string").map(fixCutShopName) : [];
}
// Früher wurde der Name am ersten Komma abgeschnitten: „Laktosefreier Joghurt 3, 200 g“ → wieder „3,5 %“
function fixCutShopName(item) {
  const m = item.n.match(/^(.*\d), (\d+ (?:g|ml))$/);
  if (!m) return item;
  const food = FOODS.find(f => f.n.startsWith(`${m[1]},`));
  return food ? {...item, n: `${shortFoodName(food)}, ${m[2]}`} : item;
}
function saveShop(list) { writeStoredValue(SHOP_KEY, JSON.stringify(list)); }

// Menge vorne weglassen („2 Paprika“, „500 g Mehl“), dann die Gruppe raten
const SHOP_AMOUNT_RE = /^\s*[\d.,½¼¾\/-]+\s*(kg|g|gramm|ml|l|liter|stk\.?|stück|pck\.?|packung(en)?|dose(n)?|glas|gläser|bund|el|tl|becher|flasche(n)?)?\.?\s+/i;
// Wo etwas im Laden steht, wenn die Lebensmittelgruppe dafür nicht reicht (Kartoffeln liegen beim Gemüse,
// Dosentomaten im Vorrat, Tofu im Kühlregal). Der erste Treffer gilt.
const SHOP_AREA_RULES = [
  [/zahnpasta|zahncreme|zahnbuerste/, "sonst"],
  [/chips|knoedel|pueree|kartoffelsalat|kartoffelmehl/, null],
  [/^hefe, frisch|frische hefe|tofu|tempeh|seitan|hummus|veganes hack|veggie-burger|vegane (brat)?wurst|sojajoghurt|margarine|veganer kaese/, "kuehl"],
  [/kartoffel|zwiebel|knoblauch(?!oel)|ingwer(?!-shot)|kraeuter|zitrone|limette/, "frisch"],
  [/\(dose\)|\bdosen?\b|\(glas\)|passata|apfelmus|getrocknet|rosinen|trockenobst|essig|\bsenf|gewuerze|sojasauce|currypaste|gemuesebruehe|nori|\bzimt$|backpulver|hefe\b|ketchup|pesto|kapern|^oliven|kochcreme|proteinpulver|kollagen|kreatin/, "vorrat"]
];
function shopAreaRule(norm) {
  const hit = SHOP_AREA_RULES.find(([re]) => re.test(norm));
  return hit ? hit[1] : null;
}
function shopArea(text, key) {
  const exact = key && foodByName(key);
  if (exact) return shopAreaRule(exact.nameNorm) || areaOfGroup(exact.group);
  const name = text.replace(SHOP_AMOUNT_RE, "").replace(/,\s.*$/, "");
  const norm = normalizeSearchText(name);
  const special = shopAreaRule(normalizeSearchText(text));
  if (special) return special;
  const known = foodByName(name);
  if (known) return areaOfGroup(known.group);
  // Erst das Hauptwort in der Liste suchen („Thunfisch im eigenen Saft“ ist Fisch, kein Saft)
  const first = norm.split(" ")[0];
  const head = first.length >= 4 && rankFoods(FOODS, first)[0];
  if (head && normalizeSearchText(head.n).startsWith(first) && head.group !== "gericht") return areaOfGroup(head.group);
  const hit = rankFoods(FOODS, name)[0];
  let group = inferGroup(name);
  if (group === "sonst" || group === "gericht") {
    if (hit && normalizeSearchText(hit.n).startsWith(norm.slice(0, 5))) group = hit.group;
  }
  return areaOfGroup(group);
}
function areaOfGroup(group) {
  return (SHOP_AREAS.find(a => a.groups.includes(group)) || SHOP_AREAS[SHOP_AREAS.length - 1]).id;
}

// ---- Gleiche Zutaten aus mehreren Rezepten zusammenzählen ----
// Einträge aus Rezepten tragen k (Name in der Lebensmittelliste) und parts {Rezept: {g, n}}.
function shopItemKey(item) {
  if (item.k) return {k: item.k, g: item.parts ? null : item.g};
  // Ältere Einträge: „Frühlingszwiebel, 25 g“ oder „300 g Tofu“
  const m = item.n.match(/^(.+?),\s*(\d+)\s*(g|ml)$/i) || item.n.match(/^(\d+)\s*(g|ml)\s+(.+)$/i);
  if (!m) return null;
  const [name, g] = /^\d/.test(m[1]) ? [m[3], m[1]] : [m[1], m[2]];
  let food = foodByName(name);
  if (!food) {
    const hit = rankFoods(FOODS, name)[0];
    if (hit && normalizeSearchText(hit.n).startsWith(normalizeSearchText(name))) food = hit;
  }
  return food ? {k: food.n, g: parseInt(g)} : null;
}

function shopMergedText(key, parts) {
  const list = Object.values(parts);
  if (list.length === 1) return list[0].n;
  const food = foodByName(key);
  const raw = list.reduce((sum, p) => sum + (p.g || 0), 0);
  const total = raw > 50 ? Math.round(raw / 5) * 5 : Math.round(raw);
  const unit = food && food.liquid ? "ml" : "g";
  const name = food ? shortFoodName(food) : key;
  const piece = food && !food.liquid && food.portions.find(p => p.short === "1 Stück");
  if (piece && total >= piece.g * 0.75) return `${name}, ca. ${Math.round(total / piece.g)} Stück (${total} ${unit})`;
  return `${name}, ${total} ${unit}`;
}

function shopSources(item) {
  return item.parts ? Object.keys(item.parts).filter(Boolean) : (item.src ? [item.src] : []);
}

// entries: Texte oder {n, k, g}. Antwort: {added, merged}
function addShopEntries(entries, src) {
  const list = loadShop();
  const have = new Set(list.filter(i => !i.d).map(i => normalizeSearchText(i.n)));
  const result = {added: 0, merged: 0};
  const touched = new Set(); // in diesem Durchgang schon angefasst (Zutat kommt im Rezept zweimal vor)
  entries.map(e => typeof e === "string" ? {n: e} : e).map(e => ({...e, n: String(e.n || "").trim()})).filter(e => e.n).forEach(entry => {
    if (entry.k && entry.g > 0) {
      const same = list.find(i => !i.d && (shopItemKey(i) || {}).k === entry.k);
      if (same) {
        if (!same.parts) {
          const old = shopItemKey(same);
          if (!old || !old.g) return; // ohne Menge nicht zusammenzählbar – steht schon drauf
          same.parts = {[same.src || ""]: {g: old.g, n: same.n}};
          same.k = entry.k;
        }
        const mine = same.parts[src || ""];
        if (mine && !touched.has(same.id)) return; // dieses Rezept steht schon drauf
        const food = foodByName(entry.k);
        same.parts[src || ""] = mine
          ? {g: mine.g + entry.g, n: `${food ? shortFoodName(food) : entry.k}, ${mine.g + entry.g} ${food && food.liquid ? "ml" : "g"}`}
          : {g: entry.g, n: entry.n};
        touched.add(same.id);
        same.n = shopMergedText(entry.k, same.parts).slice(0, 80);
        same.src = shopSources(same).join(" + ");
        same.t = Date.now();
        if (!mine) result.merged++;
        return;
      }
    }
    if (have.has(normalizeSearchText(entry.n))) return;
    have.add(normalizeSearchText(entry.n));
    const item = {id: `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, n: entry.n.slice(0, 80), d: false, src: src || "", t: Date.now()};
    if (entry.k && entry.g > 0) Object.assign(item, {k: entry.k, parts: {[src || ""]: {g: entry.g, n: entry.n}}});
    list.push(item);
    touched.add(item.id);
    result.added++;
  });
  if (result.added || result.merged) saveShop(list);
  return result;
}

function addShopItems(texts, src) {
  const r = addShopEntries(texts, src);
  return r.added + r.merged;
}

function showShopToast({added, merged}) {
  const total = added + merged;
  if (!total) { showToast("Alles schon auf der Liste oder im Vorrat", null); return; }
  showToast(`🛒 ${total} ${total === 1 ? "Zutat" : "Zutaten"} auf der Einkaufsliste${merged ? ` · ${merged} zusammengezählt` : ""}`, "einkauf");
}

// Rezept von der Liste nehmen: zusammengezählte Zutaten nur um seinen Anteil kürzen
function removeShopSource(src) {
  const list = [];
  loadShop().forEach(item => {
    if (item.d) { list.push(item); return; }
    if (item.parts && item.parts[src]) {
      delete item.parts[src];
      if (!Object.keys(item.parts).length) return;
      item.n = shopMergedText(item.k, item.parts).slice(0, 80);
      item.src = shopSources(item).join(" + ");
      list.push(item);
      return;
    }
    if (!item.parts && item.src === src) return;
    list.push(item);
  });
  saveShop(list);
}

// ---- Liste in die Erinnerungen vom iPhone übernehmen ----
// Web-Apps dürfen nicht direkt in die Erinnerungen schreiben: entweder kopieren und einsetzen
// oder den Text an einen selbst angelegten Kurzbefehl mit genau diesem Namen geben.
const SHOP_SHORTCUT = "Planet Plate";

// Alles Offene, eine Sache pro Zeile, in der Reihenfolge der Bereiche im Laden
function shopExportLines() {
  const order = SHOP_AREAS.map(a => a.id);
  return loadShop().filter(i => !i.d)
    .map(i => ({n: i.n.replace(/\s+/g, " ").trim(), t: i.t, area: order.indexOf(shopArea(i.n, i.k))}))
    .filter(i => i.n)
    .sort((a, b) => (a.area - b.area) || (a.t - b.t))
    .map(i => i.n);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) { // ältere Browser oder ohne https
    const area = document.createElement("textarea");
    area.value = text;
    area.readOnly = true;
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { /* bleibt false */ }
    area.remove();
    return ok;
  }
}

function shopShortcutUrl(lines) {
  return `shortcuts://run-shortcut?name=${encodeURIComponent(SHOP_SHORTCUT)}&input=text&text=${encodeURIComponent(lines.join("\n"))}`;
}

function renderShop() {
  const box = document.getElementById("shopList");
  if (!box) return;
  const list = loadShop();
  document.getElementById("shopActions").hidden = !list.some(i => i.d);
  document.getElementById("shopExport").hidden = !list.some(i => !i.d);
  const sources = [...new Set(list.filter(i => !i.d).flatMap(shopSources))];
  document.getElementById("shopRecipes").innerHTML = sources.map(src => `<span class="chip">${foodEmoji(src, "gericht")} ${escapeHtml(src)}<button type="button" data-shop-src="${escapeHtml(src)}" aria-label="Zutaten von ${escapeHtml(src)} entfernen">×</button></span>`).join("");
  if (!list.length) {
    box.innerHTML = `<div class="shop-empty"><b>🛒</b>Deine Liste ist leer.<br>Schreib oben, was du brauchst.</div>`;
    return;
  }
  const byArea = new Map(SHOP_AREAS.map(a => [a.id, []]));
  list.forEach(item => byArea.get(shopArea(item.n, item.k)).push(item));
  box.innerHTML = SHOP_AREAS.filter(a => byArea.get(a.id).length).map(area => {
    const items = byArea.get(area.id).sort((a, b) => (a.d - b.d) || (a.t - b.t));
    return `<div class="shop-group">${area.label}</div>` + items.map(item => `
      <div class="shop-item${item.d ? " done" : ""}">
        <label><input type="checkbox" data-shop-toggle="${escapeHtml(item.id)}"${item.d ? " checked" : ""}><span class="shop-txt">${escapeHtml(item.n).replace(/(\d) (g|ml|Stück)\b/g, "$1&nbsp;$2")}${item.src ? `<small>${shopSources(item).map(escapeHtml).join(" · ")}</small>` : ""}</span></label>
        <button type="button" class="shop-del" data-shop-del="${escapeHtml(item.id)}" aria-label="${escapeHtml(item.n)} löschen">×</button>
      </div>`).join("");
  }).join("");
}

function setupShop() {
  const input = document.getElementById("shopInput");
  document.getElementById("shopAdd").addEventListener("submit", e => {
    e.preventDefault();
    // Mehrere Sachen auf einmal: mit Komma oder Zeilenumbruch trennen
    const added = addShopItems(splitItems(input.value));
    input.value = "";
    if (added) renderShop();
  });
  document.getElementById("shopList").addEventListener("change", e => {
    const box = e.target.closest("[data-shop-toggle]");
    if (!box) return;
    const list = loadShop();
    const item = list.find(i => i.id === box.dataset.shopToggle);
    if (!item) return;
    item.d = box.checked;
    saveShop(list);
    renderShop();
  });
  document.getElementById("shopList").addEventListener("click", e => {
    const del = e.target.closest("[data-shop-del]");
    if (!del) return;
    saveShop(loadShop().filter(i => i.id !== del.dataset.shopDel));
    renderShop();
  });
  document.getElementById("shopRecipes").addEventListener("click", e => {
    const chip = e.target.closest("[data-shop-src]");
    if (!chip) return;
    removeShopSource(chip.dataset.shopSrc);
    renderShop();
  });
  document.getElementById("shopClear").addEventListener("click", () => {
    saveShop(loadShop().filter(i => !i.d));
    renderShop();
  });
  // Erinnerungen und Kurzbefehle gibt es nur bei Apple (das iPad meldet sich als Macintosh)
  if (!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) {
    document.querySelectorAll("#shopExport [data-apple]").forEach(el => { el.hidden = true; });
  }
  document.getElementById("shopCopy").addEventListener("click", async () => {
    const lines = shopExportLines();
    if (!lines.length) return;
    const ok = await copyText(lines.join("\n"));
    showToast(ok ? `📋 ${lines.length} ${lines.length === 1 ? "Sache" : "Sachen"} kopiert` : "Kopieren hat nicht geklappt", null);
  });
  document.getElementById("shopReminders").addEventListener("click", () => {
    const lines = shopExportLines();
    if (lines.length) location.href = shopShortcutUrl(lines);
  });
  // Gekauftes wandert in den Vorrat (Feld bei „Kochen“)
  document.getElementById("shopToPantry").addEventListener("click", () => {
    const list = loadShop();
    const bought = list.filter(i => i.d).map(shopItemName);
    if (!bought.length) return;
    const pantry = pantryList();
    const have = new Set(pantry.map(normalizeSearchText));
    bought.forEach(n => {
      if (have.has(normalizeSearchText(n))) return;
      have.add(normalizeSearchText(n));
      pantry.push(n);
    });
    savePantryList(pantry);
    saveShop(list.filter(i => !i.d));
    renderShop();
    showToast(`✓ ${bought.length} ${bought.length === 1 ? "Sache" : "Sachen"} im Vorrat`, null);
  });
}
let cookRecipes = []; // [{titel, warum, zeit, portionen, items: [{food, grams, anzeige, vorhanden}], schritte, dish}]
let cookBusy = false;

function updateCookHint() {
  const hint = document.getElementById("cookHint");
  const button = document.getElementById("cookGo");
  if (!hint) return;
  const ready = window.PlanetSync && PlanetSync.client && PlanetSync.user;
  button.disabled = !ready || cookBusy;
  hint.textContent = ready
    ? "Dafür gehen dein Vorrat, dein Wunsch, deine offenen Tageswerte, Ernährungsweise, Allergien, Vorlieben und die Namen deiner häufigsten Lebensmittel an Anthropic (Claude) – nicht deine Gesundheitsnotiz oder Körperdaten. Kosten: etwa 2–4 Cent pro Vorschlag."
    : "Für die Rezeptvorschläge bitte unter „Mehr“ → „Sync & Sicherung“ anmelden.";
}

function cookContext() {
  const t = dayTotals();
  const weekly = weeklyTotals();
  const dayOfWeek = (new Date(currentDate).getDay() + 6) % 7 + 1; // Montag = 1
  const gaps = FOOD_GROUPS
    // Fleisch und Fisch nicht als „Lücke“ melden – die App soll dazu nicht extra anregen.
    .filter(g => groupAllowed(g.id) && !["fleisch", "fisch"].includes(g.id) &&
      (weekly[g.id] || 0) < weeklyTargetFor(g) * dayOfWeek / 7 * 0.6)
    .map(g => g.label);
  const often = Object.entries(freqMap).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name]) => name);
  const diets = {alles: "isst alles", pescetarisch: "kein Fleisch, aber Fisch", vegetarisch: "vegetarisch", vegan: "vegan"};
  return {
    offen_kcal_heute: Math.max(0, Math.round(targets.kcal - t.k)),
    offen_protein_g_heute: Math.max(0, Math.round(targets.prot - t.p)),
    co2_rest_g_heute: Math.round(targets.co2 - t.c),
    tagesziele: {kcal: targets.kcal, protein_g: targets.prot, co2_g: targets.co2},
    ernaehrungsweise: diets[profile.diet] || "isst alles",
    meiden_allergien: (profile.avoid || []).map(id => (ALLERGENS.find(a => a.id === id) || {}).label).filter(Boolean),
    meiden_streng_auch_alle_sorten: avoidListFor("meiden"),
    nur_wenig_hoechstens_pro_mahlzeit: avoidListFor("wenig"),
    vertraegt_gut: avoidListFor("ok"),
    isst_gerne: avoidListFor("gerne"),
    fleisch_reduzieren: fleischWeniger(),
    vorlieben: prefs.map(groupLabel),
    luecken_diese_woche: gaps,
    zuletzt_oft_gegessen: often
  };
}

// Gespeicherte KI-Rezepte: {rezepte: [{id, datum, titel, warum, zeit_minuten, portionen, zutaten, schritte}], geloescht: {id: Zeitpunkt}}
// Der Schlüssel beginnt mit „mein-tag“ und wird darum gesichert und zwischen den Geräten abgeglichen.
const RECIPE_STORE_KEY = "mein-tag-ki-rezepte";
const RECIPE_STORE_MAX = 40;
const cookById = new Map(); // id → aufbereitetes Rezept (für die Knöpfe)

function readRecipeStore() {
  const store = readJson(RECIPE_STORE_KEY, null);
  return {
    rezepte: store && Array.isArray(store.rezepte) ? store.rezepte : [],
    geloescht: store && store.geloescht && typeof store.geloescht === "object" ? store.geloescht : {}
  };
}

function writeRecipeStore(store) {
  writeStoredValue(RECIPE_STORE_KEY, JSON.stringify({rezepte: store.rezepte.slice(0, RECIPE_STORE_MAX), geloescht: store.geloescht}));
}

// Macht aus einem gespeicherten KI-Rezept eines mit Lebensmitteln und berechneten Werten.
function prepareCookRecipe(raw) {
  const items = (raw.zutaten || []).map(z => {
    const food = foodByName(z.name) || makeCustomFood({
      n: String(z.name || "Zutat"), group: inferGroup(z.name), k100: num(z.kcal_pro_100g), p100: num(z.protein_pro_100g),
      co2: estimateCO2PerKg(z.name), co2est: true, g: 100, src: "eigen"
    });
    return {food, grams: Math.max(1, Math.round(num(z.gramm) || 100)), anzeige: String(z.anzeige || ""), vorhanden: z.vorhanden !== false, neu: !foodByName(z.name)};
  });
  const portionen = Math.max(1, Math.round(num(raw.portionen) || 2));
  const titel = String(raw.titel || "Rezept");
  const adapt = adaptRecipeItems(items, portionen, titel); // Gemiedenes tauschen, kürzen oder rot markieren
  const kept = adapt.kept.length ? adapt.kept : items;
  const recipe = {id: raw.id, datum: raw.datum, titel, warum: String(raw.warum || ""), zeit: Math.round(num(raw.zeit_minuten)),
                  portionen, items: kept, adapt, schritte: (raw.schritte || []).map(String), dish: buildDish(titel, kept, portionen)};
  cookById.set(recipe.id, recipe);
  return recipe;
}

// Der eigene Wunsch plus die Portionenzahl aus dem Profil (Mengen fürs ganze Rezept).
function cookWishText() {
  const own = document.getElementById("cookWish").value.trim().slice(0, 150);
  const kp = kochPortionen();
  return `${own ? own + ". " : ""}Rezept für ${kp} ${kp === 1 ? "Portion" : "Portionen"}.`;
}

async function suggestRecipes() {
  const box = document.getElementById("cookResults");
  const pantryText = document.getElementById("pantryIn").value.trim();
  if (pantryText.length < 3) {
    box.innerHTML = '<div class="cook-error">Bitte schreib kurz auf, was du zu Hause hast.</div>';
    return;
  }
  if (cookBusy || !(window.PlanetSync && PlanetSync.user)) return;
  writeStoredValue(PANTRY_KEY, JSON.stringify(pantryText));
  cookBusy = true;
  updateCookHint();
  box.innerHTML = '<div class="pr-head"><span class="spinner"></span>Die KI überlegt sich zwei Rezepte für dich … (dauert meist 20–40 Sekunden)</div>';
  try {
    const namen = [...new Set([...FOODS, ...customFoods.filter(f => f.src !== "rezept")].map(f => f.n))];
    const {data, error} = await PlanetSync.client.functions.invoke("rezept-vorschlag", {
      body: {vorrat: pantryText, wunsch: cookWishText(), kontext: cookContext(), namen}
    });
    if (error) {
      let message = "Die Rezeptvorschläge sind gerade nicht erreichbar.";
      try { const detail = await error.context.json(); if (detail && detail.fehler) message = detail.fehler; } catch (e) { /* Standardtext */ }
      throw new Error(message);
    }
    // Neue Vorschläge sofort speichern – so sind sie auch auf dem anderen Gerät da.
    const now = new Date().toISOString();
    const fresh = (data.rezepte || []).map(r => ({
      id: newEntryId(), datum: now, titel: r.titel, warum: r.warum, zeit_minuten: r.zeit_minuten,
      portionen: r.portionen, zutaten: r.zutaten || [], schritte: r.schritte || []
    }));
    if (fresh.length) {
      const store = readRecipeStore();
      store.rezepte = [...fresh, ...store.rezepte];
      writeRecipeStore(store);
    }
    cookRecipes = fresh.map(prepareCookRecipe);
    renderCookRecipes(data);
    renderSavedRecipes();
  } catch (err) {
    box.innerHTML = `<div class="cook-error">${escapeHtml(err.message || String(err))}</div>`;
  } finally {
    cookBusy = false;
    updateCookHint();
  }
}

function cookCardHtml(r, withDelete) {
  const d = r.dish;
  const conflicts = foodConflicts(d);
  const missing = r.items.filter(item => !item.vorhanden && !(r.adapt && r.adapt.removed.includes(item)));
  return `
    <div class="cook-card">
      <h3>${escapeHtml(r.titel)}</h3>
      <div class="cook-meta">${r.zeit ? `ca. ${r.zeit} Min. · ` : ""}${r.portionen} ${r.portionen === 1 ? "Portion" : "Portionen"}${missing.length ? ` · ${missing.length} Zutat${missing.length === 1 ? "" : "en"} einkaufen` : " · alles im Vorrat"}</div>
      ${r.warum ? `<div>${escapeHtml(r.warum)}</div>` : ""}
      ${r.adapt ? adaptNoteHtml(r.adapt) : ""}
      <div class="recipe-head">Zutaten</div>
      <ul>${r.items.map(item => `<li>${escapeHtml(item.anzeige || item.food.n)} <span class="recipe-amount">(${item.grams} ${item.food.liquid ? "ml" : "g"})</span>${item.vorhanden ? "" : ' <span class="buy">– einkaufen</span>'}${item.avoid ? ' <span class="avoid-tag">🔴 nur wenig</span>' : item.vorsichtig && item.vorsichtig.length ? ' <span class="caution-tag">🟡 wenig</span>' : ""}</li>`).join("")}</ul>
      <div class="recipe-head">So geht's</div>
      <ol>${r.schritte.map(step => `<li>${strikeAvoided(escapeHtml(step), r.adapt)}</li>`).join("")}</ol>
      <div class="cook-values">1 Portion (${d.g} g): ${gCO2(d.k100 * d.g / 100)} kcal · ${(d.p100 * d.g / 100).toFixed(0)} g Protein · ${d.co2est ? "≈ " : ""}${gCO2(d.co2 * d.g)} g CO₂<br>je 100 g: ${gCO2(d.k100)} kcal · ${dec1(d.p100)} g Protein · ${d.co2est ? "≈ " : ""}${gCO2(d.co2 * 100)} g CO₂</div>
      ${conflicts.length ? `<div class="cook-warn">Achtung: ${escapeHtml(conflictText(conflicts))} – bitte prüfen.</div>` : ""}
      <div class="gram-entry" style="margin-top:10px;">Auf meinem Teller:
        <input type="number" class="cook-grams" min="1" step="5" value="${d.g}" data-cook-grams="${escapeHtml(r.id)}" aria-label="Gramm auf dem Teller"> g
        <button type="button" class="btn" data-cook-add="${escapeHtml(r.id)}">Eintragen</button>
      </div>
      <div class="backup-row">
        <button type="button" class="btn ghost" data-cook-adopt="${escapeHtml(r.id)}">Als mein Gericht übernehmen</button>
        ${withDelete ? `<button type="button" class="btn ghost" data-cook-delete="${escapeHtml(r.id)}">Löschen</button>` : ""}
      </div>
    </div>`;
}

function renderCookRecipes(data) {
  const box = document.getElementById("cookResults");
  if (!cookRecipes.length) {
    box.innerHTML = '<div class="cook-error">Dazu ist der KI nichts eingefallen. Ergänze deinen Vorrat oder versuche einen anderen Wunsch.</div>';
    return;
  }
  const cost = num(data.kosten_usd);
  box.innerHTML = cookRecipes.map(r => cookCardHtml(r, false)).join("") +
  `<div class="pr-meta">${escapeHtml(data.hinweis || "")}${cost ? ` Dieser Vorschlag kostete etwa ${dec1((cost * 100))} US-Cent.` : ""} Werte sind aus den Zutaten berechnet; bei Zutaten außerhalb deiner Liste hat die KI geschätzt. Die Rezepte sind unten unter „Meine Rezeptvorschläge“ gespeichert – auch auf deinen anderen Geräten.</div>`;
}

// Liste aller gespeicherten Vorschläge (neueste zuerst), jeweils zum Aufklappen.
function renderSavedRecipes() {
  const box = document.getElementById("cookSaved");
  if (!box) return;
  const store = readRecipeStore();
  const list = store.rezepte.filter(r => r && r.id && !store.geloescht[r.id]);
  document.getElementById("cookSavedTitle").style.display = list.length ? "" : "none";
  box.innerHTML = list.map(raw => {
    const r = prepareCookRecipe(raw);
    const when = raw.datum ? new Date(raw.datum).toLocaleDateString("de-DE", {day: "numeric", month: "numeric"}) : "";
    return `
    <details class="saved-recipe">
      <summary><span>${escapeHtml(r.titel)}</span><span class="saved-meta">${escapeHtml(when)}${r.zeit ? ` · ${r.zeit} Min.` : ""}</span></summary>
      ${cookCardHtml(r, true)}
    </details>`;
  }).join("");
}

async function addCookPortion(id, grams) {
  const r = cookById.get(id);
  if (!r) return;
  const g = grams > 0 ? Math.round(grams) : r.dish.g;
  await addEntry({...scaleFood(r.dish, g), src: "rezept-ki"});
}

function deleteSavedRecipe(id) {
  const r = cookById.get(id);
  if (!confirm(`„${r ? r.titel : "Rezept"}“ aus deinen Rezeptvorschlägen löschen? Das gilt auch für deine anderen Geräte.`)) return;
  const store = readRecipeStore();
  store.rezepte = store.rezepte.filter(x => x.id !== id);
  store.geloescht[id] = Date.now(); // damit es beim Abgleich nicht zurückkommt
  writeRecipeStore(store);
  renderSavedRecipes();
}

// Lädt den KI-Vorschlag in „Gericht“; dort lässt er sich anpassen und speichern.
// Zutaten, die nicht in der Liste stehen, werden als eigene Lebensmittel gemerkt.
function adoptCookRecipe(id) {
  const r = cookById.get(id);
  if (!r) return;
  r.items.filter(item => item.neu).forEach(item => rememberFood(item.food));
  dishItems = r.items.map(item => ({food: foodByName(item.food.n) || item.food, grams: item.grams}));
  dishEditing = null;
  document.getElementById("dishName").value = r.titel;
  document.getElementById("dishPortions").value = r.portionen;
  document.getElementById("dishCooked").value = "";
  renderCategoryChips();
  showTab("dish");
  document.getElementById("dishStatus").textContent = "Rezept übernommen. Passe Mengen an und speichere es – danach findest du es unter „Aus Liste“.";
}

// ---------- Foto mit KI-Erkennung ----------
// Ablauf: Foto wählen und/oder beschreiben, was und wie viel → an die Supabase-Funktion „foto-erkennung“
// schicken (nur angemeldet) → Vorschläge prüfen → bestätigen. Gemischte Gerichte kommen in Zutaten aus der
// Liste zerlegt zurück: kcal, Protein und CO₂ rechnen wir mit unseren Werten. Eingetragen wird nur, was angehakt ist.
let photoFile = null;
let photoSuggestions = []; // [{name, food, grams, k100, p100, co2, est, on, sicherheit, hinweis, anteile, parts}]
let photoBusy = false;
let photoMode = "foto";   // „foto“: Foto (mit oder ohne Text) · „text“: nur beschreiben
let photoStep = "compose"; // compose → busy → result (oder login/error)
let photoEdit = false;     // „Etwas ändern“: Häkchen und Grammfelder zeigen
let photoSave = true;      // „Als eigenes Gericht merken“
let photoNote = "";
let photoUrl = null;
let photoUsedPhoto = false; // wurde für das Ergebnis ein Foto geschickt?
let photoRezept = {name: "", portionen: 0}; // erkennt die KI ein Rezept, kommen hier Name und Portionen
let photoDone = false;      // Ergebnis schon eingetragen oder als Gericht übernommen?
const PHOTO_NOTE_MAX = 1000;
// Das letzte Ergebnis bleibt auf diesem Gerät gespeichert, damit es nach dem Schließen nicht verloren ist
// (jede Erkennung kostet KI-Guthaben). Nur lokal, nicht im Abgleich.
const PHOTO_LAST_KEY = "planet-photo-last";
const PHOTO_LAST_DAYS = 7;
// Farben der Wochengruppen für den Aufteilungsbalken
const GROUP_COLOR = {getreide: "#e2b95b", fleisch: "#c4503c", gemuese: "#5aa469", nuesse: "#9b7b52", obst: "#e8875b",
  huelsen: "#8a6bb0", milch: "#7fb4d6", ei: "#efc94c", fisch: "#4a90a4"};

// Zur Anmeldung (Sync & Sicherung)
function openSyncSettings() {
  showView("einstellungen");
  const target = document.getElementById("syncDetails");
  if (target) setTimeout(() => target.scrollIntoView({behavior: "smooth", block: "start"}), 50);
}

// Alles zurücksetzen: Foto, Text und Vorschläge verschwinden, nichts wird eingetragen.
function resetPhoto() {
  photoSuggestions = [];
  photoFile = null;
  photoNote = "";
  photoMode = "foto";
  photoStep = "compose";
  photoEdit = false;
  photoSave = true;
  photoUsedPhoto = false;
  photoRezept = {name: "", portionen: 0};
  photoDone = false;
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = null;
  document.getElementById("photoInput").value = "";
  document.getElementById("photoResult").innerHTML = "";
  setPhotoTitle("Was hast du gegessen?");
}

function photoReady() {
  return !!(window.PlanetSync && PlanetSync.client && PlanetSync.user);
}

function setPhotoTitle(text) {
  const title = document.getElementById("photoTitle");
  if (title) title.textContent = text;
}

// 📷 antippen: Das Handy fragt selbst „Kamera oder Fotos“. Danach geht das Foto-Blatt auf.
function startPhoto() {
  if (photoBusy) { openSheet("photoSheet"); return; }
  closeSheets();
  // Gibt es ein letztes Ergebnis, erst das Blatt zeigen – dort lässt es sich wieder öffnen.
  if (loadLastPhoto()) {
    resetPhoto();
    openSheet("photoSheet");
    renderPhotoCompose();
    return;
  }
  pickPhoto();
}

// ---------- Letztes Ergebnis merken und wieder öffnen ----------
function saveLastPhoto() {
  if (!photoSuggestions.length) return;
  const plain = item => ({...item, food: item.food ? item.food.n : null,
    parts: item.parts ? item.parts.map(part => ({...part, food: part.food ? part.food.n : null})) : null});
  try {
    localStorage.setItem(PHOTO_LAST_KEY, JSON.stringify({t: Date.now(), usedPhoto: photoUsedPhoto, rezept: photoRezept,
      note: photoNote, done: photoDone, items: photoSuggestions.map(plain)}));
  } catch (e) { /* ohne Speicher geht es auch */ }
}

function loadLastPhoto() {
  let last = null;
  try { last = JSON.parse(localStorage.getItem(PHOTO_LAST_KEY) || "null"); } catch (e) { last = null; }
  if (!last || !Array.isArray(last.items) || !last.items.length) return null;
  if (Date.now() - num(last.t) > PHOTO_LAST_DAYS * 86400000) return null;
  return last;
}

function restoreLastPhoto() {
  const last = loadLastPhoto();
  if (!last) { renderPhotoCompose(); return; }
  const food = name => (name ? foodByName(name) : null);
  photoSuggestions = last.items.map(item => ({...item, food: food(item.food),
    parts: Array.isArray(item.parts) ? item.parts.map(part => ({...part, food: food(part.food)})) : null}));
  photoUsedPhoto = !!last.usedPhoto;
  photoRezept = last.rezept && typeof last.rezept === "object" ? {name: String(last.rezept.name || ""), portionen: num(last.rezept.portionen)} : {name: "", portionen: 0};
  photoNote = String(last.note || "");
  photoDone = !!last.done;
  photoEdit = false;
  renderPhotoSuggestions();
}

function lastPhotoLinkHtml() {
  const last = loadLastPhoto();
  if (!last) return "";
  const when = new Date(num(last.t));
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = when >= today ? "heute" : when.toLocaleDateString("de-DE", {weekday: "short", day: "numeric", month: "numeric"});
  const time = when.toLocaleTimeString("de-DE", {hour: "2-digit", minute: "2-digit"});
  const names = last.rezept && last.rezept.name ? last.rezept.name : last.items.map(item => item.name).slice(0, 3).join(", ") + (last.items.length > 3 ? " …" : "");
  return `<button type="button" class="photo-last" data-photo="last"><span class="pl-ic" aria-hidden="true">↩︎</span><span><b>Letztes Ergebnis öffnen</b><small>${escapeHtml(names)} · ${day} ${time}${last.done ? " · schon übernommen" : ""}</small></span></button>`;
}

function pickPhoto() {
  const input = document.getElementById("photoInput");
  input.value = "";
  input.click();
}

// Ohne Foto: gleich das Blatt zum Beschreiben öffnen (z. B. aus „Frei eintragen“).
function startDescribe(text) {
  if (photoBusy) { openSheet("photoSheet"); return; }
  closeSheets();
  resetPhoto();
  photoMode = "text";
  photoNote = String(text || "").slice(0, PHOTO_NOTE_MAX);
  openSheet("photoSheet");
  renderPhotoCompose();
  setTimeout(() => { const area = document.getElementById("photoNoteIn"); if (area) area.focus(); }, 250);
}

function photoPlanet(text, busy) {
  return `<div class="found${busy ? " busy" : ""}"><span class="planet-fig wobble">${planetSvg(30)}</span>${escapeHtml(text)}</div>`;
}

function renderPhotoLogin() {
  photoStep = "login";
  document.getElementById("photoResult").innerHTML = `
    ${photoPlanet("Zum Ausrechnen erst anmelden")}
    <button type="button" class="btn go" data-photo="login">Anmelden</button>
    <button type="button" class="link-btn center" data-photo="manual">Selbst eintragen</button>`;
}

function renderPhotoError(text) {
  photoStep = "error";
  document.getElementById("photoResult").innerHTML = `
    ${photoPlanet(text)}
    <button type="button" class="btn go" data-photo="retry">Nochmal versuchen</button>
    <button type="button" class="link-btn center" data-photo="back">✏️ Text ändern</button>
    <button type="button" class="link-btn center" data-photo="manual">Selbst eintragen</button>`;
}

// Schritt ①: Foto oder ohne Foto, dazu erzählen, was und wie viel.
function renderPhotoCompose() {
  photoStep = "compose";
  setPhotoTitle("Was hast du gegessen?");
  const withPhoto = photoMode === "foto";
  const shot = !withPhoto ? "" : photoUrl
    ? `<div class="photo-shot"><img src="${photoUrl}" alt="Dein Foto"><button type="button" class="shot-change" data-photo="pick">Anderes Foto</button></div>`
    : `<button type="button" class="photo-shot photo-pick" data-photo="pick"><span aria-hidden="true">📷</span>Foto aufnehmen oder wählen</button>`;
  document.getElementById("photoResult").innerHTML = `
    <div class="chip-row photo-mode" role="tablist">
      <button type="button" class="pref-chip${withPhoto ? " active" : ""}" data-photo-mode="foto" aria-pressed="${withPhoto}">📷 Mit Foto</button>
      <button type="button" class="pref-chip${withPhoto ? "" : " active"}" data-photo-mode="text" aria-pressed="${!withPhoto}">✏️ Nur beschreiben</button>
    </div>
    ${shot}
    <label class="photo-label" for="photoNoteIn">Erzähl kurz, was und wie viel</label>
    <div class="photo-ta">
      <textarea id="photoNoteIn" maxlength="${PHOTO_NOTE_MAX}" rows="4" placeholder="z. B. Brot mit ca. 70 g Lammfleisch, Gurken und Mayo. Dazu ⅔ Schale Pommes.">${escapeHtml(photoNote)}</textarea>
      <button type="button" class="photo-mic" data-photo="mic" aria-label="${SpeechRec ? "Diktieren" : "Diktieren: Mikrofon der Tastatur nutzen"}">🎤</button>
    </div>
    <div class="photo-hint">${withPhoto ? "Freiwillig. Was du schreibst, gilt mehr als das Foto." : "Mit Mengen wird es genauer, z. B. 70 g, ⅔ Schale, 2 Stück."}</div>
    <button type="button" class="btn go" id="photoGo" data-photo="go">✨ Ausrechnen</button>
    ${withPhoto && photoUrl ? `<button type="button" class="link-btn center" data-photo="quick">Ohne Text gleich erkennen</button>` : ""}
    ${lastPhotoLinkHtml()}`;
  updatePhotoGo();
}

function updatePhotoGo() {
  const go = document.getElementById("photoGo");
  if (!go) return;
  const area = document.getElementById("photoNoteIn");
  const text = area ? area.value.trim() : photoNote.trim();
  go.disabled = !text && !(photoMode === "foto" && photoFile);
}

function onPhotoChosen(file) {
  const keepNote = photoStep === "compose" ? photoNote : "";
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoSuggestions = [];
  photoFile = file;
  photoUrl = URL.createObjectURL(file);
  photoMode = "foto";
  photoNote = keepNote;
  openSheet("photoSheet");
  renderPhotoCompose();
}

// Verkleinert das Foto auf höchstens 1280 px an der langen Seite (spart Daten und Kosten).
function shrinkPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL("image/jpeg", 0.82).split(",")[1]);
    };
    img.onerror = () => reject(new Error("Das Foto konnte nicht gelesen werden."));
    img.src = URL.createObjectURL(file);
  });
}

// Eine Zeile der KI (Lebensmittel oder Zutat) → Werte aus unserer Liste, sonst die Schätzung der KI.
function photoPart(raw) {
  const food = raw.aus_liste ? foodByName(raw.name) : null;
  const name = food ? food.n : String(raw.name || "Unbekannt");
  return {
    name, food,
    grams: Math.max(0, Math.round(num(raw.gramm) || (food ? food.g : 100))),
    k100: food ? food.k100 : num(raw.kcal_pro_100g),
    p100: food ? food.p100 : num(raw.protein_pro_100g),
    co2: food ? food.co2 : estimateCO2PerKg(name, null),
    est: !food || !!food.co2est
  };
}

function photoItemFromAi(item) {
  const base = photoPart(item);
  const parts = !base.food && Array.isArray(item.zutaten) && item.zutaten.length
    ? item.zutaten.map(photoPart).filter(part => part.grams > 0) : null;
  const out = {
    ...base,
    co2: base.food ? base.food.co2 : estimateCO2PerKg(base.name, item.anteile),
    on: true,
    sicherheit: item.sicherheit || "mittel",
    hinweis: item.hinweis || "",
    anteile: base.food ? null : cleanShares(item.anteile),
    parts: parts && parts.length ? parts : null
  };
  if (out.parts) out.grams = out.parts.reduce((sum, part) => sum + part.grams, 0);
  return out;
}

async function recognizePhoto(withText) {
  const box = document.getElementById("photoResult");
  if (photoBusy) return;
  const area = document.getElementById("photoNoteIn");
  if (area) photoNote = area.value.trim().slice(0, PHOTO_NOTE_MAX);
  const note = withText === false ? "" : photoNote;
  const usePhoto = photoMode === "foto" && !!photoFile;
  if (!usePhoto && !note) { renderPhotoCompose(); return; }
  if (!photoReady()) { renderPhotoLogin(); return; }
  photoBusy = true;
  photoStep = "busy";
  photoEdit = false;
  setPhotoTitle("Dein Essen");
  box.innerHTML = photoPlanet(usePhoto ? "Ich schaue mir deinen Teller an …" : "Ich rechne dein Essen aus …", true);
  try {
    const body = {notiz: note, namen: [...new Set([...FOODS, ...customFoods].map(f => f.n))]};
    if (usePhoto) { body.bild = await shrinkPhoto(photoFile); body.media_type = "image/jpeg"; }
    const {data, error} = await PlanetSync.client.functions.invoke("foto-erkennung", {body});
    if (error) {
      let message = "Die Erkennung ist gerade nicht erreichbar.";
      try { const detail = await error.context.json(); if (detail && detail.fehler) message = detail.fehler; } catch (e) { /* Standardtext */ }
      throw new Error(message);
    }
    photoUsedPhoto = usePhoto;
    photoDone = false;
    photoRezept = {name: String(data.rezept_name || "").trim(), portionen: Math.max(0, Math.round(num(data.portionen)))};
    photoSuggestions = (data.lebensmittel || []).map(photoItemFromAi);
    renderPhotoSuggestions();
    saveLastPhoto();
  } catch (err) {
    renderPhotoError(err.message || String(err));
  } finally {
    photoBusy = false;
  }
}

function photoItemValues(item) {
  if (item.parts) {
    return item.parts.reduce((sum, part) => ({
      k: sum.k + part.k100 * part.grams / 100, p: sum.p + part.p100 * part.grams / 100, c: sum.c + part.co2 * part.grams
    }), {k: 0, p: 0, c: 0});
  }
  return {k: item.k100 * item.grams / 100, p: item.p100 * item.grams / 100, c: item.co2 * item.grams};
}

// Gramm je Wochengruppe (Getreide, Fleisch …) für ein Gericht aus Zutaten
function photoPartGroups(item) {
  const out = {};
  (item.parts || []).forEach(part => {
    if (!(part.grams > 0)) return;
    const food = part.food;
    const pseudo = food
      ? {n: food.n, group: food.group, grams: part.grams, anteile: food.anteile}
      : {n: part.name, group: inferGroup(part.name), grams: part.grams};
    Object.entries(entryGroupGrams(pseudo)).forEach(([group, grams]) => {
      if (FOOD_GROUPS.some(g => g.id === group)) out[group] = (out[group] || 0) + grams;
    });
  });
  return out;
}

function photoItemShares(item) {
  if (!item.parts) return item.anteile;
  const total = item.parts.reduce((sum, part) => sum + part.grams * dryFactor(part.name), 0);
  if (!total) return null;
  const groups = photoPartGroups(item);
  const shares = {};
  Object.entries(groups).forEach(([group, grams]) => { shares[group] = grams / total; });
  return cleanShares(shares);
}

function photoItemConflicts(item) {
  const foods = item.parts ? item.parts.map(part => part.food).filter(Boolean) : (item.food ? [item.food] : []);
  return [...new Set(foods.flatMap(food => foodConflicts(food)))];
}

function photoSplitHtml(item) {
  const groups = photoPartGroups(item);
  const order = FOOD_GROUPS.map(g => g.id).filter(id => groups[id] >= 1).sort((x, y) => groups[y] - groups[x]);
  if (!order.length) return "";
  return `
    <div class="pr-split" aria-hidden="true">${order.map(id => `<span style="flex:${groups[id].toFixed(1)};background:${GROUP_COLOR[id] || "#9bb5ad"}"></span>`).join("")}</div>
    <div class="pr-legend">${order.map(id => `${GROUP_EMOJI[id]} ${Math.round(groups[id])} g`).join(" · ")}</div>`;
}

function photoMetaText(item) {
  const v = photoItemValues(item);
  const unit = item.food && item.food.liquid ? "ml" : "g";
  const source = item.parts ? "" : item.food ? " · aus der Liste" : " · geschätzt";
  return `${Math.round(item.grams)} ${unit} · ${gCO2(v.k)} kcal${source}`;
}

// Schritt ②: prüfen und eintragen
function renderPhotoSuggestions() {
  const box = document.getElementById("photoResult");
  if (!photoSuggestions.length) {
    renderPhotoError(photoUsedPhoto ? "Auf dem Foto finde ich nichts zu essen." : "Daraus kann ich kein Essen ausrechnen.");
    return;
  }
  photoStep = "result";
  setPhotoTitle("Dein Essen");
  const newOnes = photoSuggestions.some(item => !item.food);
  // Rezept (z. B. Screenshot eines Rezepts): Zutaten einzeln prüfen, dann als ein Gericht speichern
  const asDish = !!photoRezept.name;
  const dishOffer = photoSuggestions.length >= 2 || photoSuggestions.some(item => item.parts);
  box.innerHTML = `
    ${asDish ? `<div class="photo-recipe">📖 Rezept erkannt: <b>${escapeHtml(photoRezept.name)}</b>${photoRezept.portionen ? ` · ${photoRezept.portionen} Portionen` : ""}<small>Prüfe die Zutaten und speichere es dann als Gericht – die App rechnet alles pro 100 g und pro Portion.</small></div>` : ""}
    <div class="pr-sum" id="photoSum"></div>
    <div class="pr-cards${photoEdit ? " editing" : ""}">
      ${photoSuggestions.map((item, i) => {
        const conflicts = photoItemConflicts(item);
        const unsure = item.sicherheit === "niedrig" ? '<span class="warn-tag soft">unsicher</span>' : "";
        const warn = conflicts.length ? `<span class="warn-tag" title="${escapeHtml(conflictText(conflicts))}">${conflicts.some(c => c.startsWith("meiden: ")) ? "meiden" : "Achtung"}</span>` : "";
        const amount = !item.parts && photoEdit
          ? `<label class="amt"><input type="number" min="0" step="5" inputmode="numeric" value="${item.grams}" data-pr-grams="${i}" aria-label="Gramm ${escapeHtml(item.name)}">${item.food && item.food.liquid ? "ml" : "g"}</label>` : "";
        const parts = item.parts ? `
          <div class="pr-parts">${item.parts.map((part, j) => photoEdit
            ? `<label class="pr-part edit"><input type="number" min="0" step="5" inputmode="numeric" value="${part.grams}" data-pr-part="${i}:${j}" aria-label="Gramm ${escapeHtml(part.name)}">g ${escapeHtml(part.name)}</label>`
            : `<span class="pr-part"><b>${part.grams} g</b> ${escapeHtml(part.name)}</span>`).join("")}</div>
          <div data-pr-split="${i}">${photoSplitHtml(item)}</div>` : "";
        return `
        <div class="pr-card pr-row${item.on ? "" : " off"}" data-pr-row="${i}">
          <div class="pr-head">
            ${photoEdit ? `<button type="button" class="chk" data-pr-check="${i}" aria-pressed="${item.on}" aria-label="${escapeHtml(item.name)} ${item.on ? "abwählen" : "auswählen"}">✓</button>` : ""}
            <span class="fi-em" aria-hidden="true">${foodEmoji(item.name, item.food ? item.food.group : (item.parts ? "gericht" : null))}</span>
            <div class="fi-text"><div class="name">${escapeHtml(item.name)}${unsure}${warn}</div><div class="meta" data-pr-meta="${i}">${escapeHtml(photoMetaText(item))}</div>${item.hinweis ? `<div class="meta">${escapeHtml(item.hinweis)}</div>` : ""}</div>
            ${amount}
            <span class="co2-pill" data-pr-co2="${i}"></span>
          </div>${parts}
        </div>`;
      }).join("")}
    </div>
    ${photoDone ? `<div class="photo-done">✓ Schon übernommen – erneut eintragen zählt doppelt.</div>` : ""}
    ${newOnes && !asDish ? `<label class="pr-save"><input type="checkbox" id="photoSave" ${photoSave ? "checked" : ""}><span class="tog" aria-hidden="true"></span>Als eigenes Gericht merken</label>` : ""}
    ${asDish
      ? `<button type="button" class="btn go" data-photo="dish">📖 Als Gericht speichern</button>
         <button type="button" class="btn ghost wide" id="photoAddAll">Einzeln eintragen</button>`
      : `<button type="button" class="btn go" id="photoAddAll">Eintragen</button>
         ${dishOffer ? `<button type="button" class="btn ghost wide" data-photo="dish">📖 Alles als ein Gericht speichern</button>` : ""}`}
    ${photoEdit
      ? `<button type="button" class="link-btn center" data-photo="edit">✓ Fertig</button>
         <button type="button" class="link-btn center soft" data-photo="back">Text ändern und neu ausrechnen</button>`
      : `<button type="button" class="link-btn center" data-photo="edit">✏️ Etwas ändern</button>`}`;
  updatePhotoTotals();
}

function updatePhotoTotals() {
  let count = 0;
  const sum = {k: 0, p: 0, c: 0};
  photoSuggestions.forEach((item, i) => {
    const v = photoItemValues(item);
    const perKg = item.grams > 0 ? v.c / item.grams : item.co2;
    const pill = document.querySelector(`[data-pr-co2="${i}"]`);
    if (pill) {
      const est = item.parts ? item.parts.some(part => part.est) : item.est;
      pill.className = `co2-pill ${co2Class(perKg)}`;
      pill.textContent = `${est ? "≈" : ""}${co2Amount(v.c)}`;
    }
    const meta = document.querySelector(`[data-pr-meta="${i}"]`);
    if (meta) meta.textContent = photoMetaText(item);
    const split = document.querySelector(`[data-pr-split="${i}"]`);
    if (split && item.parts) split.innerHTML = photoSplitHtml(item);
    if (item.on && item.grams > 0) {
      count++;
      sum.k += v.k; sum.p += v.p; sum.c += v.c;
    }
  });
  saveLastPhoto();
  const total = document.getElementById("photoSum");
  if (total) {
    total.innerHTML = `<div><b>${Math.round(sum.k).toLocaleString("de-DE")}</b>kcal</div><div><b>${Math.round(sum.p)} g</b>Protein</div><div><b>${co2Amount(sum.c)}</b>CO₂</div>`;
  }
  const button = document.getElementById("photoAddAll");
  if (button) button.disabled = !count;
}

// Ein Eintrag aus einem Vorschlag; Neues wird auf Wunsch unter „Meine“ gemerkt.
function photoEntryFor(item, learned) {
  const v = photoItemValues(item);
  const grams = item.grams;
  const shares = photoItemShares(item);
  const est = item.parts ? item.parts.some(part => part.est) : item.est;
  let food = item.food || foodByName(item.name);
  if (!food && photoSave) {
    rememberFood(makeCustomFood({
      n: item.name, group: item.parts ? "gericht" : inferGroup(item.name),
      k100: v.k / grams * 100, p100: v.p / grams * 100, co2: v.c / grams,
      co2est: est, g: Math.round(grams), src: "eigen",
      anteile: shares || nameGroupShares(item.name)
    }));
    food = foodByName(item.name);
    if (food) learned.push(item.name);
  }
  let entry;
  if (food && !item.parts) {
    entry = scaleFood(food, grams);
  } else {
    // Werte aus den Zutaten (auch wenn es den Namen schon gibt: Die Mengen von heute zählen)
    entry = {
      n: item.name, u: `${Math.round(grams)} g`, k: v.k, p: v.p, c: v.c,
      group: item.parts || (shares && Object.keys(shares).length > 1) ? "gericht" : (food ? food.group : inferGroup(item.name)),
      grams, v: ENTRY_VERSION, src: food ? (food.src || "eigen") : "eigen"
    };
    if (est) entry.est = 1;
    if (shares) entry.anteile = shares;
  }
  return {...entry, n: photoUsedPhoto ? `${entry.n} (Foto bestätigt)` : entry.n, src: "foto"};
}

async function addPhotoSuggestions() {
  const chosen = photoSuggestions.filter(item => item.on && item.grams > 0);
  if (!chosen.length) return;
  const saveBox = document.getElementById("photoSave");
  if (saveBox) photoSave = saveBox.checked;
  const learned = [];
  chosen.forEach(item => entries.push(photoEntryFor(item, learned)));
  await saveDay(currentDate, entries);
  if (learned.length) {
    renderCategoryChips();
    renderFoodList(document.getElementById("search").value);
  }
  render();
  photoDone = true;
  saveLastPhoto();
  closeSheets();
  resetPhoto();
  showToast(`✓ ${chosen.length} eingetragen` + (learned.length ? ` · gemerkt unter „Meine“: ${learned.join(", ")}` : ""));
}

// Alles Erkannte als ein Gericht in „Gericht“ übernehmen: Zutaten aus der Liste, Neues wird gemerkt.
// Dort stehen Name, Portionen und „Fertig gewogen“ – die App rechnet pro 100 g und pro Portion.
function adoptPhotoAsDish() {
  const chosen = photoSuggestions.filter(item => item.on && item.grams > 0);
  if (!chosen.length) return;
  const rows = chosen.flatMap(item => item.parts ? item.parts : [item]).filter(row => row.grams > 0);
  const items = [];
  rows.forEach(row => {
    let food = row.food || foodByName(row.name);
    if (!food) {
      food = makeCustomFood({n: row.name, group: inferGroup(row.name), k100: row.k100, p100: row.p100, co2: row.co2,
        co2est: true, g: Math.round(row.grams), src: "eigen"});
      rememberFood(food);
      food = foodByName(row.name) || food;
    }
    const same = items.find(x => x.food.nameNorm === food.nameNorm);
    if (same) same.grams += Math.round(row.grams);
    else items.push({food, grams: Math.round(row.grams)});
  });
  const name = photoRezept.name || (chosen.length === 1 ? chosen[0].name : "");
  const portions = photoRezept.portionen || kochPortionen();
  photoDone = true;
  saveLastPhoto();
  closeSheets();
  resetPhoto();
  showTab("dish");
  dishItems = items;
  dishEditing = null;
  document.getElementById("dishName").value = name;
  document.getElementById("dishPortions").value = portions;
  document.getElementById("dishCooked").value = "";
  renderCategoryChips();
  renderDishBuilder();
  document.getElementById("dishStatus").textContent = name
    ? "Aus dem Foto übernommen. Prüfe Portionen und Mengen und tippe auf „Nur speichern“ – oder gleich 1 Portion eintragen."
    : "Aus dem Foto übernommen. Gib dem Gericht noch einen Namen und speichere es.";
  if (!name) setTimeout(() => document.getElementById("dishName").focus(), 300);
}

function setupPhoto() {
  const input = document.getElementById("photoInput");
  input.addEventListener("change", e => {
    const file = e.target.files && e.target.files[0];
    if (file) onPhotoChosen(file);
  });
  document.getElementById("photoClose").addEventListener("click", () => { closeSheets(); if (!photoBusy) resetPhoto(); });
  const box = document.getElementById("photoResult");
  box.addEventListener("input", e => {
    if (e.target.id === "photoNoteIn") { photoNote = e.target.value; updatePhotoGo(); return; }
    if (e.target.id === "photoSave") { photoSave = e.target.checked; return; }
    const field = e.target.closest("[data-pr-grams]");
    if (field) {
      const item = photoSuggestions[parseInt(field.dataset.prGrams)];
      if (item) item.grams = Math.max(0, parseFloat(field.value) || 0);
      updatePhotoTotals();
      return;
    }
    const partField = e.target.closest("[data-pr-part]");
    if (partField) {
      const [i, j] = partField.dataset.prPart.split(":").map(n => parseInt(n));
      const item = photoSuggestions[i];
      if (!item || !item.parts[j]) return;
      item.parts[j].grams = Math.max(0, parseFloat(partField.value) || 0);
      item.grams = item.parts.reduce((sum, part) => sum + part.grams, 0);
      updatePhotoTotals();
    }
  });
  box.addEventListener("change", e => {
    if (e.target.id === "photoSave") photoSave = e.target.checked;
  });
  box.addEventListener("click", e => {
    const check = e.target.closest("[data-pr-check]");
    if (check) {
      const item = photoSuggestions[parseInt(check.dataset.prCheck)];
      if (!item) return;
      item.on = !item.on;
      check.setAttribute("aria-pressed", String(item.on));
      check.closest(".pr-row").classList.toggle("off", !item.on);
      updatePhotoTotals();
      return;
    }
    if (e.target.closest("#photoAddAll")) { addPhotoSuggestions(); return; }
    const mode = e.target.closest("[data-photo-mode]");
    if (mode) {
      const area = document.getElementById("photoNoteIn");
      if (area) photoNote = area.value;
      photoMode = mode.dataset.photoMode;
      renderPhotoCompose();
      if (photoMode === "foto" && !photoFile) pickPhoto();
      return;
    }
    const action = e.target.closest("[data-photo]");
    if (!action) return;
    const what = action.dataset.photo;
    if (what === "pick") {
      const area = document.getElementById("photoNoteIn");
      if (area) photoNote = area.value;
      pickPhoto();
    }
    if (what === "mic") {
      const area = document.getElementById("photoNoteIn");
      if (SpeechRec) toggleDictation(area, action);
      else area.focus(); // ohne Spracherkennung: Tastatur öffnen, dort gibt es ein Mikrofon
    }
    if (what === "go") recognizePhoto(true);
    if (what === "quick") recognizePhoto(false);
    if (what === "retry") recognizePhoto(true);
    if (what === "edit") {
      const saveBox = document.getElementById("photoSave");
      if (saveBox) photoSave = saveBox.checked;
      photoEdit = !photoEdit;
      renderPhotoSuggestions();
    }
    if (what === "back") { photoEdit = false; renderPhotoCompose(); }
    if (what === "manual") { resetPhoto(); showTab("search"); }
    if (what === "last") restoreLastPhoto();
    if (what === "dish") adoptPhotoAsDish();
    if (what === "login") { closeSheets(); resetPhoto(); openSyncSettings(); }
  });
  const describe = document.getElementById("freeDescribe");
  if (describe) describe.addEventListener("click", () => startDescribe(document.getElementById("fName").value.trim()));
}

// ---------- Tagesvorschlag ausgleichen ----------
const BALANCE_MEALS = [
  {title: "Protein-Frühstück", note: "Gut, wenn dir Protein fehlt und du noch genug Kalorien offen hast.",
    items: [["Haferflocken", 70], ["Beeren (gemischt)", 150], ["Chia-Samen", 15], ["Mandeldrink", 200], ["Skyr", 150]]},
  {title: "Linsen-Kartoffel-Teller", note: "Sättigend, pflanzlich und meistens sehr freundlich fürs CO₂-Budget.",
    items: [["Linsen, gekocht", 200], ["Kartoffeln, gekocht", 250], ["Gemüse gemischt, gekocht", 250], ["Olivenöl", 10]]},
  {title: "Tofu-Vollkorn-Abend", note: "Bringt viel Protein, Ballaststoffe und Gemüse in einem ruhigen CO₂-Rahmen.",
    items: [["Tofu, natur", 150], ["Vollkornbrot", 100], ["Gemüse gemischt, gekocht", 250], ["Walnüsse", 20]]},
  {title: "Hüttenkäse-Brot-Teller", note: "Ein schneller Ausgleich, wenn du eher leicht gegessen hast.",
    items: [["Hüttenkäse", 200], ["Vollkornbrot", 100], ["Tomaten", 150], ["Olivenöl", 5]]},
  {title: "Ei-Kartoffel-Gemüse", note: "Praktisch, wenn du etwas Warmes willst und noch moderat Protein brauchst.",
    items: [["Ei, gebraten mit Öl", 65], ["Kartoffeln, gekocht", 250], ["Gemüsepfanne mit Olivenöl", 250]]},
  {title: "Quark-Bananen-Boost", note: "Kompakt für fehlende Kalorien und Protein, ohne viel Kochen.",
    items: [["Magerquark", 150], ["Banane", 120], ["Mandeln", 20]]},
  {title: "Hafer-Frühstück pflanzlich", note: "Rein pflanzlich, schnell gemacht und lange sättigend.",
    items: [["Haferflocken", 60], ["Sojadrink", 200], ["Banane", 120], ["Walnüsse", 20]]},
  {title: "Kichererbsen-Quinoa-Schale", note: "Bunt, pflanzlich und mit vollwertigem Protein.",
    items: [["Kichererbsen, gekocht", 150], ["Quinoa, gekocht", 150], ["Gemüse gemischt, roh", 200], ["Tahin (Sesammus)", 15]]},
  {title: "Erdnuss-Brot mit Apfel", note: "Ein kleiner, schneller Ausgleich für zwischendurch.",
    items: [["Vollkornbrot", 100], ["Erdnussbutter", 30], ["Apfel", 180]]},
  {title: "Bohnen-Reis-Teller", note: "Bohnen und Reis ergänzen sich beim Protein besonders gut.",
    items: [["Kidneybohnen (Dose)", 150], ["Reis, gekocht", 180], ["Gemüsepfanne mit Olivenöl", 200]]},
  {title: "Linsen-Pasta", note: "Wie Bolognese, nur mit roten Linsen statt Hackfleisch.",
    items: [["Vollkornpasta, gekocht", 200], ["Linsen rot, gekocht", 150], ["Tomaten (Dose) / Passata", 150], ["Olivenöl", 10]]},
  {title: "Räuchertofu-Kartoffel-Pfanne", note: "Herzhaft und warm, mit viel Protein aus Soja.",
    items: [["Räuchertofu", 100], ["Kartoffeln, gekocht", 250], ["Brokkoli, gegart", 200], ["Olivenöl", 10]]}
];

function roundPortion(food, grams) {
  const piece = food.portions[0];
  if (/Stück|Scheibe/.test(piece.short)) return Math.max(1, Math.round(grams / piece.g)) * piece.g;
  if (food.g <= 20) return Math.max(5, Math.round(grams / 5) * 5);
  return Math.max(10, Math.round(grams / 10) * 10);
}

function buildMealSuggestion(meal, factor) {
  const foods = meal.items.map(([name, grams]) => ({food: foodByName(name), grams}));
  if (foods.some(item => !item.food || foodConflicts(item.food).length)) return null;
  // 🟡 Mengen aus „Meiden & Vorlieben“ einhalten
  const items = foods.map(({food, grams}) => {
    const limit = wenigLimit(avoidHits(food));
    const g = roundPortion(food, grams * factor);
    return scaleFood(food, limit && g > limit ? Math.max(5, Math.floor(limit / 5) * 5) : g);
  });
  const gerne = foods.filter(({food}) => avoidHits(food).gerne.length).length;
  const meat = foods.some(({food}) => food.group === "fleisch");
  const totals = items.reduce((sum, item) => ({k: sum.k + item.k, p: sum.p + item.p, c: sum.c + item.c}), {k: 0, p: 0, c: 0});
  return {...meal, items, gerne, meat, ...totals};
}

function buildBalanceSuggestions() {
  const current = dayTotals();
  const need = {
    k: Math.max(0, targets.kcal - current.k),
    p: Math.max(0, targets.prot - current.p),
    c: targets.co2 - current.c
  };
  if (need.k < 150 && need.p < 8) return {need, meals: [], done: true};
  const meals = BALANCE_MEALS.filter(meal => !isHidden(meal.title)).map(meal => {
    const base = buildMealSuggestion(meal, 1);
    if (!base) return null;
    // Portionen an den offenen Bedarf anpassen (halbe bis knapp anderthalbfache Menge);
    // eine einzelne Mahlzeit soll aber höchstens rund 40 % des Tagesziels füllen.
    const mealGoal = Math.min(need.k, targets.kcal * 0.4);
    const factor = need.k < 150 ? 0.5 : Math.min(1.4, Math.max(0.5, mealGoal / base.k));
    const scaled = buildMealSuggestion(meal, factor);
    const kFit = mealGoal ? 1 - Math.min(1, Math.abs(scaled.k - mealGoal) / mealGoal) : 0;
    const pFit = need.p ? Math.min(scaled.p / need.p, 1) : 0.5;
    const liked = scaled.items.filter(item => prefs.includes(item.group)).length / scaled.items.length;
    const fits = need.c > 0 && scaled.c <= need.c;
    const score = pFit * 3 + kFit * 2 + liked * 0.5 + (scaled.gerne / scaled.items.length) * 1.5 - scaled.c / 1500 - (scaled.meat && fleischWeniger() ? 3 : 0);
    return {...scaled, fits, over: Math.round(scaled.c - Math.max(0, need.c)), score};
  }).filter(Boolean);
  meals.sort((a, b) => (b.fits - a.fits) || (b.score - a.score));
  return {need, meals: meals.slice(0, 5), done: false};
}

const BALANCE_EMOJI = {"Protein-Frühstück": "🥣", "Linsen-Kartoffel-Teller": "🥔", "Tofu-Vollkorn-Abend": "🥢", "Hüttenkäse-Brot-Teller": "🥪",
  "Ei-Kartoffel-Gemüse": "🍳", "Quark-Bananen-Boost": "🍌", "Hafer-Frühstück pflanzlich": "🥣", "Kichererbsen-Quinoa-Schale": "🥙",
  "Erdnuss-Brot mit Apfel": "🍎", "Bohnen-Reis-Teller": "🌯", "Linsen-Pasta": "🍝", "Räuchertofu-Kartoffel-Pfanne": "🍳"};

// „Was passt heute noch?“: Kacheln zum Wischen, passen sich nach jedem Eintrag an
function renderBalanceSuggestions() {
  const container = document.getElementById("balanceSuggestions");
  if (!container) return;
  const detail = document.getElementById("balanceDetail");
  const result = buildBalanceSuggestions();
  const before = currentSuggestions[balanceOpen];
  currentSuggestions = result.meals;
  balanceOpen = before ? currentSuggestions.findIndex(m => m.title === before.title) : -1;
  if (result.done || !result.meals.length) {
    container.innerHTML = result.done
      ? '<div class="tile-done"><b>Heute sieht es rund aus 🌿</b>Kalorien und Protein sind nah am Ziel.</div>'
      : '<div class="tile-done"><b>Gerade kein Vorschlag</b>Zu deinen Angaben passt gerade keine der Mahlzeiten.</div>';
    detail.hidden = true;
    return;
  }
  container.innerHTML = result.meals.map((meal, i) => {
    const [c1, c2] = THUMB_COLORS[[...meal.title].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % THUMB_COLORS.length];
    return `
    <div class="tile${i === balanceOpen ? " open" : ""}" role="button" tabindex="0" data-tile="${i}" aria-expanded="${i === balanceOpen}">
      <div class="tp" style="background:linear-gradient(135deg,${c1},${c2})" aria-hidden="true">${BALANCE_EMOJI[meal.title] || "🍽️"}</div>
      <div class="tb">
        <b>${escapeHtml(meal.title)}</b>
        <small>${gCO2(meal.k)} kcal · ${Math.round(meal.p)} g P</small>
        <span class="co2-pill ${meal.fits ? co2Class(meal.c / meal.items.reduce((g, x) => g + x.grams, 0)) : "bad"}">${co2Amount(meal.c)}</span>${meal.gerne ? '<span class="like-tag">💚 magst du</span>' : ""}
        <button type="button" class="tile-add add-suggestion" data-i="${i}">+ Eintragen</button>
      </div>
    </div>`;
  }).join("");
  renderBalanceDetail();
}

function renderBalanceDetail() {
  const detail = document.getElementById("balanceDetail");
  const meal = currentSuggestions[balanceOpen];
  if (!meal) { detail.hidden = true; return; }
  const howto = typeof BALANCE_HOWTO !== "undefined" && BALANCE_HOWTO[meal.title];
  detail.hidden = false;
  detail.innerHTML = `<b>${escapeHtml(meal.title)}</b>
    <ul>${meal.items.map(item => `<li>${escapeHtml(baseEntryName(item.n))} · ${escapeHtml(item.u)}</li>`).join("")}</ul>
    ${howto ? `<div><b style="font-size:14px">So geht's</b><br>${escapeHtml(howto)}</div>` : ""}
    ${meal.fits ? "" : `<div class="recipe-warn">${meal.over} g über deinem CO₂-Rest</div>`}
    <div class="rcard-actions">
      <button type="button" class="btn add-suggestion" data-i="${balanceOpen}">🍽️ Eintragen</button>
      <button type="button" class="btn ghost" data-balance-shop="${balanceOpen}">🛒 Auf die Einkaufsliste</button>
      <button type="button" class="btn ghost hide-btn" data-hide="${escapeHtml(meal.title)}">🙈 Esse ich nie</button>
    </div>`;
}

// ---------- Neues entdecken ----------
const DISCOVER_REASONS = {
  huelsen: "Pflanzliches Protein mit kleinem Fußabdruck.",
  gericht: "Ein ganzes Gericht mit wenig CO₂.",
  gemuese: "Bringt Farbe und Abwechslung auf den Teller.",
  obst: "Süß, einfach und leicht für die Erde.",
  getreide: "Sättigende Grundlage zur Abwechslung.",
  nuesse: "Kleine Menge, viele gute Fette."
};

function discoverPicks() {
  const candidates = FOODS.filter(f => {
    if (freqMap[f.n] || foodConflicts(f).length || isHidden(f.n)) return false;
    if (recipeFor(f.n) && !recipeFits(recipeFor(f.n))) return false; // Hauptzutat wird gerade gemieden
    if (f.k100 >= 700 || /trocken|Proteinpulver/.test(f.n)) return false;
    if (f.group === "gericht") return f.co2 <= 1.5;
    return ["huelsen", "gemuese", "obst", "getreide", "nuesse"].includes(f.group) && f.co2 <= 2;
  });
  const dayNumber = Math.floor(new Date(currentDate).setHours(12, 0, 0, 0) / 86400000);
  const pick = (list, step) => list.length ? list[(dayNumber * step + discoverOffset) % list.length] : null;
  const proteins = candidates.filter(f => f.group === "huelsen");
  const dishes = candidates.filter(f => f.group === "gericht");
  const others = candidates.filter(f => !["huelsen", "gericht"].includes(f.group));
  return [pick(proteins, 1), pick(dishes, 3), pick(others, 7)].filter(Boolean);
}

function renderDiscover() {
  const grid = document.getElementById("discoverGrid");
  if (!grid) return;
  renderRecipeLists();
  const picks = discoverPicks();
  if (!picks.length) {
    grid.innerHTML = '<div class="analysis-card"><strong>Alles schon probiert</strong><p>Du hast in den letzten Wochen sehr abwechslungsreich gegessen — oder deine Einschränkungen lassen gerade nichts Neues aus der Liste zu.</p></div>';
    return;
  }
  grid.innerHTML = picks.map(f => {
    // Für ein Gericht sein eigenes Rezept, für eine Zutat ein Rezept, in dem sie vorkommt.
    const idea = recipeFor(f.n) ? null : recipeUsing(f.n);
    const quick = typeof QUICK_IDEAS !== "undefined" ? QUICK_IDEAS[f.n] : "";
    return `
    <div class="analysis-card discover-card">
      <strong>${escapeHtml(f.n)}</strong>
      <p>${escapeHtml(DISCOVER_REASONS[f.group] || "")}</p>
      <p class="discover-values">${escapeHtml(f.u)}: ${formatFoodValues(f, f.g)}</p>
      ${quick ? `<p class="recipe-note">Schnelle Idee: ${escapeHtml(quick)}</p>` : ""}
      ${idea ? `<p class="recipe-note">Rezeptidee damit: ${escapeHtml(idea)}</p>` : ""}
      ${recipeHtml(idea || f.n)}
      <button type="button" class="btn ghost discover-open" data-food="${escapeHtml(f.n)}">In der Liste ansehen</button>
    </div>`;
  }).join("");
}

function openFoodInList(food) {
  activeCategory = "alle";
  renderCategoryChips();
  showTab("search");
  document.getElementById("search").value = food.n;
  document.getElementById("searchClear").style.display = "";
  onlineFoods = [];
  renderFoodList(food.n);
  selectFood(food);
}

// Beim Runterscrollen gleiten alle drei Knöpfe weg (Chat, Kamera, +), beim Hochscrollen kommen sie wieder.
function setupFabScroll() {
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (y > lastY + 6 && y > 80) document.body.classList.add("fabs-min");
    else if (y < lastY - 6 || y <= 80) document.body.classList.remove("fabs-min");
    if (Math.abs(y - lastY) > 6) lastY = y;
  }, {passive: true});
}

// Blätter von unten: Eintragen und Foto. Der Hintergrund bleibt stehen, die Knöpfe verschwinden.
function openSheet(id) {
  document.querySelectorAll(".entry-sheet").forEach(el => {
    const wasHidden = el.hidden;
    el.hidden = el.id !== id;
    if (!el.hidden && wasHidden) { el.scrollTop = 0; el.scrollLeft = 0; el.style.transform = ""; }
  });
  document.getElementById("sheetShade").hidden = false;
  document.body.classList.add("sheet-open");
}
function closeSheets() {
  stopDictation();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  document.querySelectorAll(".entry-sheet").forEach(el => { el.hidden = true; el.style.transform = ""; el.classList.remove("dragging", "snap"); });
  document.getElementById("sheetShade").hidden = true;
  document.body.classList.remove("sheet-open");
}

function dismissSheets() {
  if (!photoBusy) resetPhoto();
  closeSheets();
}

// Nach unten wischen schließt das Blatt: am Kopf immer, im Inhalt nur, wenn er ganz oben steht.
function setupSheetSwipe() {
  document.querySelectorAll(".entry-sheet").forEach(sheet => {
    let startX = 0, startY = 0, dy = 0, active = false, decided = false;
    sheet.addEventListener("touchstart", e => {
      if (e.touches.length !== 1) return;
      const onTop = !!e.target.closest(".sheet-top, .grab, .photo-shot");
      if (!onTop && sheet.scrollTop > 0) return;
      if (e.target.closest("input, textarea, select, .chip-row, .tiles")) return;
      startX = e.touches[0].clientX; startY = e.touches[0].clientY; dy = 0;
      active = true; decided = false;
    }, {passive: true});
    sheet.addEventListener("touchmove", e => {
      if (!active) return;
      const mx = e.touches[0].clientX - startX, my = e.touches[0].clientY - startY;
      if (!decided) {
        if (Math.abs(mx) < 6 && Math.abs(my) < 6) return;
        decided = true;
        if (my <= 0 || Math.abs(mx) > Math.abs(my)) { active = false; return; }
        sheet.classList.add("dragging");
      }
      dy = Math.max(0, my);
      sheet.style.transform = `translateY(${dy}px)`;
      if (e.cancelable) e.preventDefault();
    }, {passive: false});
    const end = () => {
      if (!active) return;
      active = false;
      sheet.classList.remove("dragging");
      if (dy > 90) { dismissSheets(); return; }
      sheet.classList.add("snap");
      sheet.style.transform = "";
      setTimeout(() => sheet.classList.remove("snap"), 220);
    };
    sheet.addEventListener("touchend", end);
    sheet.addEventListener("touchcancel", end);
  });
}

function showTab(tab) {
  if (tab === "photo") { startPhoto(); return; }
  openSheet("inputSection");
  document.querySelectorAll("#inputSection .tab").forEach(x => x.classList.toggle("active", x.dataset.tab === tab));
  document.getElementById("tabSearch").style.display = tab === "search" ? "" : "none";
  document.getElementById("tabFree").style.display = tab === "free" ? "" : "none";
  document.getElementById("tabDish").style.display = tab === "dish" ? "" : "none";
  if (tab === "dish") renderDishBuilder();
  if (tab === "search") renderCategoryChips(); // „⭐ Oft“ braucht die aktuelle Häufigkeit
}

// ---------- Sicherung: Daten als Datei speichern und wieder einlesen ----------
function collectBackup() {
  const data = {};
  allStoredKeys().forEach(key => {
    if (key === BACKUP_INFO_KEY) return;
    const raw = readStoredValue(key);
    try { data[key] = JSON.parse(raw); } catch (e) { data[key] = raw; }
  });
  return {app: "planet-plate", format: 1, exportedAt: new Date().toISOString(), data};
}

function backupSummary(data) {
  const keys = Object.keys(data || {});
  const days = keys.filter(k => k.startsWith(KEY_PREFIX));
  const entryCount = days.reduce((sum, k) => sum + (Array.isArray(data[k]) ? data[k].length : 0), 0);
  const sorted = days.map(k => k.slice(KEY_PREFIX.length)).sort();
  return {
    days: days.length, entryCount,
    first: sorted[0] || null, last: sorted[sorted.length - 1] || null,
    hasProfile: keys.includes(PROFILE_KEY), hasSettings: keys.includes(SETTINGS_KEY),
    customFoods: Array.isArray(data[CUSTOM_KEY]) ? data[CUSTOM_KEY].length : 0,
    hasShop: Array.isArray(data[SHOP_KEY]) && data[SHOP_KEY].length > 0,
    hasPantry: Boolean(data[PANTRY_KEY]),
    aiRecipes: ((data[RECIPE_STORE_KEY] || {}).rezepte || []).length
  };
}

function formatDay(iso) {
  const [y, m, d] = String(iso).split("-");
  return `${d}.${m}.${y}`;
}

function summaryText(s) {
  if (!s.days && !s.hasProfile && !s.hasSettings && !s.customFoods && !s.hasShop && !s.hasPantry && !s.aiRecipes) return "keine Daten";
  const parts = [];
  parts.push(s.days ? `${s.days} ${s.days === 1 ? "Tag" : "Tage"} mit ${s.entryCount} Einträgen (${formatDay(s.first)} bis ${formatDay(s.last)})` : "keine Tage");
  if (s.hasProfile) parts.push("Profil");
  if (s.hasSettings) parts.push("Tagesziele");
  if (s.customFoods) parts.push(`${s.customFoods} gemerkte Lebensmittel`);
  if (s.hasShop) parts.push("Einkaufsliste");
  if (s.hasPantry) parts.push("Vorrat");
  if (s.aiRecipes) parts.push(`${s.aiRecipes} KI-${s.aiRecipes === 1 ? "Rezept" : "Rezepte"}`);
  return parts.join(", ");
}

function renderBackupInfo() {
  const el = document.getElementById("backupStatus");
  if (!el) return;
  const info = readJson(BACKUP_INFO_KEY, null);
  const here = summaryText(backupSummary(collectBackup().data));
  const last = info && info.at ? ` Letzte Sicherung: ${new Date(info.at).toLocaleString("de-DE")}.` : " Noch keine Sicherung aus diesem Browser.";
  el.textContent = `In diesem Browser gespeichert: ${here}.${last}`;
}

function exportBackup() {
  const backup = collectBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], {type: "application/json"});
  const stamp = dateKey(new Date()).slice(KEY_PREFIX.length);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `planet-plate-sicherung-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  writeStoredValue(BACKUP_INFO_KEY, JSON.stringify({at: backup.exportedAt}));
  renderBackupInfo();
}

function parseBackup(text) {
  const obj = JSON.parse(text);
  const data = obj && ["planet-plate", "planet-teller"].includes(obj.app) && obj.data ? obj.data : obj; // auch alte Sicherungen (vor der Umbenennung)
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Datei hat nicht das erwartete Format.");
  const clean = {};
  Object.keys(data).forEach(key => {
    if (!key.startsWith(ALL_KEYS_PREFIX) || key === BACKUP_INFO_KEY) return;
    const value = data[key];
    if (key.startsWith(KEY_PREFIX)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key.slice(KEY_PREFIX.length)) && Array.isArray(value)) clean[key] = value;
    } else if (value && (typeof value === "object" || (key === PANTRY_KEY && typeof value === "string"))) {
      clean[key] = value; // der Vorrat ist als Text gespeichert
    }
  });
  if (!Object.keys(clean).length) throw new Error("In der Datei sind keine Planet-Plate-Daten.");
  return clean;
}

function showImportPanel(data, fileName) {
  pendingImport = data;
  const panel = document.getElementById("importPanel");
  panel.style.display = "";
  document.getElementById("importSummary").textContent = `„${fileName}“ enthält: ${summaryText(backupSummary(data))}.`;
}

async function applyImport(replace) {
  if (!pendingImport) return;
  let added = 0;
  let skipped = 0;
  if (replace) {
    if (!confirm("Wirklich alle Daten in diesem Browser durch die Sicherung ersetzen? Was hier gespeichert ist und nicht in der Datei steht, geht verloren.")) return;
    allStoredKeys().forEach(removeStoredValue);
  }
  Object.keys(pendingImport).forEach(key => {
    if (!replace && readStoredValue(key) !== null) { skipped++; return; }
    writeStoredValue(key, JSON.stringify(pendingImport[key]));
    added++;
  });
  pendingImport = null;
  document.getElementById("importPanel").style.display = "none";
  document.getElementById("importFile").value = "";
  await loadState();
  renderAll();
  document.getElementById("importResult").textContent = replace
    ? `Sicherung eingelesen: ${added} Datensätze übernommen.`
    : `Sicherung eingelesen: ${added} Datensätze ergänzt, ${skipped} schon vorhandene unverändert gelassen.`;
}

// ---------- Bedienung ----------
function setupListeners() {
  document.getElementById("search").addEventListener("input", e => {
    handleFoodSearch(e.target.value);
    document.getElementById("searchClear").style.display = e.target.value ? "" : "none";
  });
  document.getElementById("searchClear").addEventListener("click", () => {
    clearFoodSearch();
    document.getElementById("search").focus(); // gleich das Nächste tippen
  });
  document.getElementById("runAnalysis").addEventListener("click", renderLongTermAnalysis);
  setupGaugesAndTrend();
  // ⓘ antippen: Erklärung auf- und zuklappen, ohne den Eintrag oder das Lebensmittel zu öffnen.
  document.addEventListener("click", e => {
    const button = e.target.closest("button.co2-info");
    const host = button && button.closest(".food-item, .entry");
    if (!host) return; // andere ⓘ (Bögen, Überschriften) haben eigene Klick-Funktionen
    e.stopPropagation();
    e.preventDefault();
    const why = host.querySelector(".co2-why");
    if (why) why.hidden = !why.hidden;
  }, true);

  document.getElementById("catChips").addEventListener("click", e => {
    const chip = e.target.closest("[data-cat]");
    if (!chip) return;
    activeCategory = chip.dataset.cat;
    renderCategoryChips();
    renderFoodList(document.getElementById("search").value);
  });

  document.getElementById("foodList").addEventListener("click", e => {
    const item = e.target.closest(".food-item[data-i]");
    if (!item) return;
    const food = currentList[parseInt(item.dataset.i)];
    if (food) selectFood(food);
  });

  document.getElementById("portionGrams").addEventListener("input", updatePortionPreview);
  document.getElementById("portionChips").addEventListener("click", e => {
    const chip = e.target.closest(".pref-chip");
    if (!chip || !selectedFood) return;
    const input = document.getElementById("portionGrams");
    if (chip.dataset.grams) input.value = chip.dataset.grams;
    else input.value = Math.max(1, Math.round((parseFloat(input.value) || selectedFood.g) * parseFloat(chip.dataset.factor)));
    updatePortionPreview();
  });
  document.getElementById("portionAlt").addEventListener("click", e => {
    const button = e.target.closest("[data-alt]");
    const food = button ? foodByName(button.dataset.alt) : null;
    if (food) selectFood(food);
  });
  document.getElementById("addPortion").addEventListener("click", async () => {
    if (!selectedFood) return;
    const grams = parseFloat(document.getElementById("portionGrams").value) || selectedFood.g;
    if (selectedFood.src === "online" && !selectedFood.saved) {
      rememberFood(selectedFood); // beim nächsten Mal sofort in der eigenen Liste
      renderCategoryChips();
    }
    await addEntry(scaleFood(selectedFood, grams));
    clearFoodSearch(); // Suchfeld leeren – bereit für das nächste Lebensmittel
  });
  document.getElementById("forgetFood").addEventListener("click", () => {
    if (!selectedFood || !selectedFood.saved) return;
    forgetFood(selectedFood);
    selectedFood = null;
    document.getElementById("portionPanel").classList.remove("active");
    renderCategoryChips();
    renderFoodList(document.getElementById("search").value);
  });

  ["fName", "fGrams", "fKcal"].forEach(id => document.getElementById(id).addEventListener("input", updateFreePreview));
  document.getElementById("addFree").addEventListener("click", addFreeEntry);
  document.getElementById("saveFreeOnly").addEventListener("click", saveFreeFoodOnly);

  document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => showTab(t.dataset.tab)));

  document.getElementById("entries").addEventListener("input", onEntryEditInput);
  document.getElementById("entries").addEventListener("click", async e => {
    const editBox = e.target.closest(".entry-edit");
    if (editBox) {
      if (e.target.closest("[data-edit-save]")) await saveEntryEdit(editBox);
      if (e.target.closest("[data-edit-cancel]")) { editingEntryId = null; render(); }
      return;
    }
    const button = e.target.closest(".del");
    if (!button) {
      const row = e.target.closest("[data-entry]");
      if (row) openEntryEdit(parseInt(row.dataset.entry));
      return;
    }
    const [removed] = entries.splice(parseInt(button.dataset.i), 1);
    rememberDeleted(removed); // damit der Eintrag auch auf dem anderen Gerät verschwindet
    await saveDay(currentDate, entries);
    render();
  });

  // Profil
  let goalTimer = null;
  const profileChanged = async e => {
    profile = readProfileForm();
    await saveProfile(profile);
    if (e && e.target) {
      // Ziele rechnen sich neu, sobald sich am Körper etwas ändert – ohne extra Knopf
      targets = calculateTargetsFromProfile(profile);
      updateCalculatedPreview(targets);
      document.getElementById("tKcalIn").value = targets.kcal;
      document.getElementById("tProtIn").value = targets.prot;
      document.getElementById("tCO2In").value = targets.co2;
      clearTimeout(goalTimer);
      goalTimer = setTimeout(async () => { await saveSettings(targets); render(); }, 400);
    }
  };
  document.getElementById("kochPortionenIn").addEventListener("change", async () => {
    profile = readProfileForm();
    await saveProfile(profile);
    renderDiscover(); // Rezepte auf die neue Portionenzahl umrechnen
  });
  document.getElementById("co2Mode").addEventListener("click", async e => {
    const btn = e.target.closest("[data-co2-mode]");
    if (!btn) return;
    const sel = document.getElementById("planetModeIn");
    sel.value = btn.dataset.co2Mode;
    syncCo2Mode();
    // Nur das CO₂-Ziel ändern – selbst eingetippte kcal/Protein bleiben
    profile = readProfileForm();
    await saveProfile(profile);
    targets = {...targets, co2: profile.planetMode};
    updateCalculatedPreview(targets);
    document.getElementById("tCO2In").value = targets.co2;
    await saveSettings(targets);
    render();
  });
  ["ageIn", "weightIn", "heightIn", "activityIn", "proteinFactorIn", "planetModeIn", "sexIn"].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener("input", profileChanged);
    el.addEventListener("change", profileChanged);
  });
  const restrictionsChanged = async () => {
    await saveProfile(profile);
    renderAvoidChips();
    renderProfileSummaries();
    render();
    renderFoodList(document.getElementById("search").value);
    if (selectedFood) selectFood(selectedFood);
  };
  document.getElementById("dietIn").addEventListener("change", async () => {
    profile = readProfileForm();
    await restrictionsChanged();
  });
  document.getElementById("avoidGrid").addEventListener("click", async e => {
    const chip = e.target.closest("[data-avoid]");
    if (!chip) return;
    const id = chip.dataset.avoid;
    profile.avoid = profile.avoid.includes(id) ? profile.avoid.filter(x => x !== id) : [...profile.avoid, id];
    await restrictionsChanged();
  });

  // Wochenration: Karte antippen zeigt, woraus die Gramm kommen
  const weeklyToggle = e => {
    const card = e.target.closest("[data-ration]");
    if (!card || (e.type === "keydown" && e.key !== "Enter" && e.key !== " ")) return;
    if (e.type === "keydown") e.preventDefault();
    weeklyOpen = weeklyOpen === card.dataset.ration ? null : card.dataset.ration;
    renderWeeklyPlan();
  };
  document.getElementById("weeklyPlan").addEventListener("click", weeklyToggle);
  document.getElementById("weeklyPlan").addEventListener("keydown", weeklyToggle);
  document.getElementById("weeklyUnassigned").addEventListener("click", e => {
    const b = e.target.closest("[data-split-day]");
    if (b) openEntrySplit(b.dataset.splitDay, b.dataset.splitId);
  });

  document.getElementById("prefGrid").addEventListener("click", async e => {
    const chip = e.target.closest("[data-group]");
    if (!chip) return;
    const group = chip.dataset.group;
    prefs = prefs.includes(group) ? prefs.filter(x => x !== group) : [...prefs, group];
    await savePrefs(prefs);
    renderPrefs();
    render();
  });

  // Untere Leiste, „Mehr“-Liste und Zurück-Knopf
  document.addEventListener("click", e => {
    const item = e.target.closest("[data-view-go]");
    if (!item) return;
    if (item.dataset.viewGo === "heute") jumpToToday();
    else showView(item.dataset.viewGo, true);
  });
  document.getElementById("viewBack").addEventListener("click", () => {
    if (currentView === "kochen") { closeMood(); showView("kochen", true); }
    else showView("mehr", true);
  });
  document.getElementById("gaugeInfo").addEventListener("click", e => {
    const text = document.getElementById("gaugeText");
    text.hidden = !text.hidden;
    e.currentTarget.setAttribute("aria-expanded", String(!text.hidden));
  });
  document.getElementById("inputClose").addEventListener("click", closeSheets);
  document.getElementById("sheetShade").addEventListener("click", dismissSheets);
  setupMeiden();
  setupSheetSwipe();
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("sheet-open")) closeSheets(); });
  // ⓘ in den Blättern: Erklärung auf- und zuklappen
  document.addEventListener("click", e => {
    const button = e.target.closest("[data-hint]");
    const text = button && document.getElementById(button.dataset.hint);
    if (!text) return;
    text.hidden = !text.hidden;
    button.setAttribute("aria-expanded", String(!text.hidden));
  });
  document.getElementById("foodList").addEventListener("click", e => {
    const go = e.target.closest("[data-tab-go]");
    if (go) showTab(go.dataset.tabGo);
  });
  setupFabScroll();
  document.getElementById("mehrSection").addEventListener("click", e => {
    const item = e.target.closest("[data-mehr-go]");
    if (!item) return;
    if (item.dataset.mehrGo === "gerichte") {
      showTab("dish");
      // Gleich zur Liste „Meine Gerichte“, solange nichts zusammengestellt wird
      const title = document.querySelector("#tabDish .dish-list-title");
      if (title && !dishItems.length) setTimeout(() => title.scrollIntoView({behavior: "smooth", block: "start"}), 250);
      return;
    }
    showView("einstellungen");
    const target = document.getElementById(item.dataset.mehrGo);
    if (target) setTimeout(() => target.scrollIntoView({behavior: "smooth", block: "start"}), 50);
  });
  document.getElementById("weekDots").addEventListener("click", e => {
    const day = e.target.closest("[data-open-day]");
    if (day) openDayFromTrend(day.dataset.openDay);
  });
  document.getElementById("topicChips").addEventListener("click", e => {
    const chip = e.target.closest("[data-thema-go]");
    if (chip) showThema(chip.dataset.themaGo);
  });
  foldLeads();
  setupShop();
  setupKochen();
  setupChat();

  // Kamera-Knopf: Das Handy fragt „Kamera oder Fotos“, danach erkennt die KI gleich
  document.getElementById("fabCam").addEventListener("click", startPhoto);
  let savedView = "heute";
  try { savedView = localStorage.getItem(VIEW_KEY) || "heute"; } catch (e) { /* Standard */ }
  showView(savedView);

  // Schnellleiste oben und „Ansehen“ in der Bestätigung
  document.addEventListener("click", e => {
    const button = e.target.closest("[data-go]");
    if (button) goTo(button.dataset.go);
    // Rezept oder Vorschlag ausblenden bzw. zurückholen
    const hide = e.target.closest("[data-hide]");
    const unhide = e.target.closest("[data-unhide]");
    if (hide) setHidden(hide.dataset.hide, true);
    if (unhide) {
      if (unhide.closest("#toast")) document.getElementById("toast").classList.remove("show");
      setHidden(unhide.dataset.unhide, false);
    }
  });

  // Was koche ich heute?
  const pantry = document.getElementById("pantryIn");
  pantry.value = readJson(PANTRY_KEY, "") || "";
  pantry.addEventListener("change", () => writeStoredValue(PANTRY_KEY, JSON.stringify(pantry.value.trim())));
  document.getElementById("cookGo").addEventListener("click", suggestRecipes);
  const cookClick = async e => {
    const add = e.target.closest("[data-cook-add]");
    const adopt = e.target.closest("[data-cook-adopt]");
    const del = e.target.closest("[data-cook-delete]");
    if (add) {
      const field = add.parentElement.querySelector("[data-cook-grams]");
      await addCookPortion(add.dataset.cookAdd, field ? parseFloat(field.value) : 0);
    }
    if (adopt) adoptCookRecipe(adopt.dataset.cookAdopt);
    if (del) deleteSavedRecipe(del.dataset.cookDelete);
  };
  document.getElementById("cookResults").addEventListener("click", cookClick);
  document.getElementById("cookSaved").addEventListener("click", cookClick);
  updateCookHint();

  // Rezept als eigenes Gericht übernehmen (Knopf steht in mehreren Bereichen)
  document.addEventListener("click", e => {
    const button = e.target.closest("[data-recipe-adopt]");
    if (button) adoptRecipe(button.dataset.recipeAdopt);
    const save = e.target.closest("[data-recipe-save]");
    if (save) toggleRecipeSaved(save.dataset.recipeSave);
    const myEdit = e.target.closest("[data-my-dish-edit]");
    if (myEdit) openMyDishEditor(myEdit.dataset.myDishEdit);
  });

  // Eigenes Gericht
  document.getElementById("dishSearch").addEventListener("input", e => renderDishResults(e.target.value));
  document.getElementById("dishResults").addEventListener("click", e => {
    const item = e.target.closest("[data-dish-add]");
    const food = item ? foodByName(item.dataset.dishAdd) : null;
    if (!food) return;
    const existing = dishItems.find(x => x.food.nameNorm === food.nameNorm);
    if (existing) existing.grams += food.g;
    else dishItems.push({food, grams: food.g});
    if (!dishEditing) document.getElementById("dishStatus").textContent = ""; // alte Meldung ausblenden
    document.getElementById("dishSearch").value = "";
    renderDishResults("");
    renderDishBuilder();
    document.getElementById("dishSearch").focus();
  });
  document.getElementById("dishItems").addEventListener("input", e => {
    const input = e.target.closest("[data-dish-grams]");
    if (!input) return;
    const item = dishItems[parseInt(input.dataset.dishGrams)];
    if (item) item.grams = Math.max(0, parseFloat(input.value) || 0);
    updateDishPreview();
  });
  document.getElementById("dishItems").addEventListener("change", e => {
    if (e.target.closest("[data-dish-grams]")) renderDishBuilder();
  });
  document.getElementById("dishItems").addEventListener("click", e => {
    const button = e.target.closest("[data-dish-remove]");
    if (!button) return;
    dishItems.splice(parseInt(button.dataset.dishRemove), 1);
    renderDishBuilder();
  });
  document.getElementById("dishPortions").addEventListener("input", updateDishPreview);
  document.getElementById("dishCooked").addEventListener("input", updateDishPreview);
  document.getElementById("dishSave").addEventListener("click", () => saveDish(false));
  document.getElementById("dishSaveAdd").addEventListener("click", () => saveDish(true));
  document.getElementById("dishReset").addEventListener("click", () => resetDish(""));
  document.getElementById("dishList").addEventListener("click", e => {
    const use = e.target.closest("[data-dish-use]");
    const edit = e.target.closest("[data-dish-edit]");
    const del = e.target.closest("[data-dish-delete]");
    if (del) e.preventDefault(); // × in der Karte: nicht aufklappen
    if (use) { const f = foodByName(use.dataset.dishUse); if (f) openFoodInList(f); }
    if (edit) { const f = foodByName(edit.dataset.dishEdit); if (f) editDish(f); }
    if (del) {
      const f = foodByName(del.dataset.dishDelete);
      if (!f || !confirm(`„${f.n}“ aus deinen Gerichten löschen? Bereits eingetragene Portionen bleiben im Tagebuch.`)) return;
      forgetFood(f);
      if (dishEditing === f.nameNorm) resetDish("");
      document.getElementById("dishStatus").textContent = `„${f.n}“ gelöscht.`;
      renderCategoryChips();
      renderFoodList(document.getElementById("search").value);
      renderDishList();
    }
  });

  setupPhoto();

  // Tagesvorschläge
  const balanceClick = async e => {
    const shop = e.target.closest("[data-balance-shop]");
    if (shop) {
      const meal = currentSuggestions[parseInt(shop.dataset.balanceShop)];
      if (!meal) return;
      showShopToast(addShopEntries(meal.items.map(item => {
        const food = foodByName(baseEntryName(item.n));
        return {n: `${baseEntryName(item.n).replace(/,\s.*$/, "")}, ${item.u}`, k: food ? food.n : "", g: Math.round(item.grams || 0)};
      }), meal.title));
      return;
    }
    const button = e.target.closest(".add-suggestion");
    const tile = e.target.closest("[data-tile]");
    if (!button && tile) {
      const i = parseInt(tile.dataset.tile);
      balanceOpen = balanceOpen === i ? -1 : i;
      document.querySelectorAll("#balanceSuggestions [data-tile]").forEach(t => {
        const on = parseInt(t.dataset.tile) === balanceOpen;
        t.classList.toggle("open", on);
        t.setAttribute("aria-expanded", String(on));
      });
      renderBalanceDetail();
      return;
    }
    if (!button) return;
    const meal = currentSuggestions[parseInt(button.dataset.i)];
    if (!meal) return;
    entries.push(...meal.items.map(item => ({...item, n: `${item.n} (Vorschlag)`, src: "vorschlag"})));
    await saveDay(currentDate, entries);
    render();
    showToast(`✓ ${meal.title} eingetragen (${meal.items.length} Lebensmittel)`);
  };
  document.getElementById("balanceSuggestions").addEventListener("click", balanceClick);
  document.getElementById("balanceDetail").addEventListener("click", balanceClick);
  document.getElementById("balanceSuggestions").addEventListener("keydown", e => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-tile]")) { e.preventDefault(); e.target.click(); }
  });

  // Neues entdecken
  document.getElementById("discoverMore").addEventListener("click", () => {
    discoverOffset += 1;
    renderDiscover();
  });
  document.getElementById("discoverGrid").addEventListener("click", e => {
    const button = e.target.closest(".discover-open");
    const food = button ? foodByName(button.dataset.food) : null;
    if (food) openFoodInList(food);
  });

  // Tageswechsel
  document.getElementById("prevDay").addEventListener("click", async () => {
    currentDate.setDate(currentDate.getDate() - 1);
    await refreshDay();
  });
  document.getElementById("nextDay").addEventListener("click", async () => {
    currentDate.setDate(currentDate.getDate() + 1);
    await refreshDay();
  });
  document.getElementById("toToday").addEventListener("click", jumpToToday);
  setupDaySwipe();

  // Tagesziele von Hand
  ["tKcalIn", "tProtIn", "tCO2In"].forEach(id => {
    document.getElementById(id).addEventListener("change", async () => {
      targets = {
        kcal: parseInt(document.getElementById("tKcalIn").value) || DEFAULT_TARGETS.kcal,
        prot: parseInt(document.getElementById("tProtIn").value) || DEFAULT_TARGETS.prot,
        co2: parseInt(document.getElementById("tCO2In").value) || DEFAULT_TARGETS.co2
      };
      await saveSettings(targets);
      updateCalculatedPreview(targets);
      render();
    });
  });

  // Sicherung
  document.getElementById("exportData").addEventListener("click", exportBackup);
  document.getElementById("importFile").addEventListener("change", e => {
    const file = e.target.files && e.target.files[0];
    const result = document.getElementById("importResult");
    result.textContent = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        showImportPanel(parseBackup(String(reader.result)), file.name);
      } catch (err) {
        pendingImport = null;
        document.getElementById("importPanel").style.display = "none";
        result.textContent = `Diese Datei konnte ich nicht einlesen: ${err.message}`;
      }
    };
    reader.onerror = () => { result.textContent = "Die Datei konnte nicht gelesen werden."; };
    reader.readAsText(file);
  });
  document.getElementById("backupDetails").addEventListener("toggle", renderBackupInfo);
  document.getElementById("importMerge").addEventListener("click", () => applyImport(false));
  document.getElementById("importReplace").addEventListener("click", () => applyImport(true));

  document.getElementById("foodStatus").textContent = defaultFoodStatus();
  document.getElementById("updateNow").addEventListener("click", () => location.reload());
}

// ---------- Neue Fassung erkennen ----------
// Eine geöffnete App (vor allem auf dem Handy-Startbildschirm) lädt Neuerungen nicht von selbst.
// Darum regelmäßig nachsehen, ob index.html auf eine neuere app.js verweist, und dann einen Knopf anbieten.
const LOADED_VERSION = (() => {
  const script = [...document.scripts].find(s => /app\.js\?v=/.test(s.src));
  return script ? script.src.match(/app\.js\?v=(\d+)/)[1] : "";
})();
let lastUpdateCheck = 0;

async function checkForUpdate() {
  if (location.protocol === "file:" || Date.now() - lastUpdateCheck < 60000) return;
  lastUpdateCheck = Date.now();
  try {
    const html = await (await fetch("./index.html", {cache: "no-store"})).text();
    const match = html.match(/app\.js\?v=(\d+)/);
    if (match && LOADED_VERSION && match[1] !== LOADED_VERSION) {
      document.getElementById("updateBanner").style.display = "";
    }
  } catch (e) { /* offline – später erneut */ }
}

function showVersion() {
  const el = document.getElementById("appVersion");
  if (el) el.textContent = `Fassung ${LOADED_VERSION || "?"}`;
}

document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState !== "visible") return;
  checkForUpdate();
  // Über Nacht offen gelassen? Wer „heute“ angesehen hat, landet am neuen Tag auch wieder auf heute.
  const today = dateKey(new Date());
  if (shownToday && shownToday !== today) {
    if (dateKey(currentDate) === shownToday) { currentDate = new Date(); await refreshDay(); }
    else updateDateLabel();
  }
});

init();
showVersion();
setTimeout(checkForUpdate, 3000);

// Offline-Unterstützung nur dort, wo der Browser sie erlaubt (https oder localhost).
if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js").catch(error => {
    console.warn("Service Worker konnte nicht registriert werden.", error);
  });
}

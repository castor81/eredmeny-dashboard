// Idézetek a belépő felülethez. hu = magyar szerző.
// Zrínyi eredeti (régies) helyesírással; a külföldi szövegek saját, tömörítő magyar fordítások.
const q = (hu, author, source, text) => ({ hu, author, source, text });
const Z = (source, text) => q(true, 'Zrínyi Miklós', source, text);
const S = (source, text) => q(false, 'Szun-ce', `A háború művészete, ${source}`, text);
const M = (source, text) => q(false, 'Niccolò Machiavelli', source, text);
const C = (source, text) => q(false, 'Carl von Clausewitz', `A háborúról, ${source}`, text);

export const QUOTES = [
  Z('Az török áfium ellen való orvosság', 'Ne bántsd a magyart!'),
  Z('Az török áfium ellen való orvosság', 'Fegyver, fegyver, fegyver kévántatik, és jó vitézi resolutio!'),
  Z('Az török áfium ellen való orvosság', 'Oltalmazzuk meg magunkat, avagy vitézül haljunk meg mindnyájan.'),
  Z('Az török áfium ellen való orvosság', '…oltalmat nézzünk magunknak magunk emberségében és vigyázásunkban Isten után.'),
  Z('prózai műveiből', 'Vigyázz azért, ha hadnagy, ha kapitány vagy, és ne mondjad kárvallásod után: Nem gondoltam volna.'),
  Z('prózai műveiből', 'Mit használ, ha jó a had, rossz a kapitány, ha jó a test és rossz a fő?'),
  Z('prózai műveiből', 'Kapitány a primum mobile és lelke a seregnek.'),
  Z('Vitéz hadnagy', '…az emberi elme … sohonnan annyi segítséget nem vészen, mint a tanulásbúl és a hystoria olvasásból.'),
  Z('Szigeti veszedelem', 'Édes az vitézség az ember szájában, de nagy s rettenetes halálos probában.'),
  Z('költeményeiből', 'Befed ez a kék ég, ha nem fed koporsó.'),
  Z('jelmondata', 'Sors bona, nihil aliud. (Jó szerencse, semmi más.)'),
  q(true, 'II. Rákóczi Ferenc', 'a szabadságharc zászlófelirata', 'Cum Deo pro patria et libertate. (Istennel a hazáért és a szabadságért.)'),

  S('I.', 'Minden hadviselés a megtévesztésen alapul.'),
  S('I.', 'Aki a csata előtt sokat számol, győz; aki keveset, veszít.'),
  S('II.', 'Nincs példa arra, hogy egy ország hasznot húzott volna az elhúzódó háborúból.'),
  S('II.', 'A háborúban a győzelem legyen a célod, ne a hosszú hadjárat.'),
  S('III.', 'A legfőbb kiválóság az ellenség ellenállását harc nélkül megtörni.'),
  S('III.', 'Ha ismered az ellenséget és ismered magad, száz csata eredményétől sem kell tartanod.'),
  S('IV.', 'A győztes előbb biztosítja a győzelmet, és csak azután keresi a csatát.'),
  S('VI.', 'Ne ismételd azt a fogást, amely egyszer győzelmet hozott.'),
  S('X.', 'Tekints katonáidra úgy, mint gyermekeidre, és követnek a legmélyebb völgybe is.'),

  M('A fejedelem, VI.', 'Nincs nehezebb és kétesebb sikerű vállalkozás, mint új rendet bevezetni.'),
  M('A fejedelem, XIV.', 'A fejedelem legfőbb gondja és tanulmánya a hadviselés, annak rendje és fegyelme legyen.'),
  M('A fejedelem, XXII.', 'Az uralkodó eszéről az első véleményt a körülötte lévő emberek alapján alkotjuk.'),
  M('A fejedelem, XXIII.', 'Aki maga nem bölcs, annak jó tanácsot sem lehet adni.'),
  M('A háború művészete, VII.', 'A természet kevés bátor embert szül; a szorgalom és a gyakorlás sokat teremt.'),

  C('I. könyv', 'A háború nem más, mint a politika folytatása más eszközökkel.'),
  C('I. könyv', 'A háború a bizonytalanság birodalma.'),
  C('I. könyv', 'A háborúban minden nagyon egyszerű, de a legegyszerűbb is nehéz.'),
  C('I. könyv', 'A háborús hírek nagy része ellentmondó, még több a hamis, és a legtöbb bizonytalan.'),
  C('I. könyv', 'Az államférfi és a hadvezér első és legfontosabb dolga felismerni, milyen háborúba kezd.'),
  C('III. könyv', 'A legjobb stratégia: mindig nagyon erősnek lenni.'),
  C('VIII. könyv', 'Senki ne kezdjen háborút, amíg nem tisztázta, mit akar vele elérni.'),

  q(false, 'Dwight D. Eisenhower', 'katonamondást idézve, 1957', 'A tervek mit sem érnek, de a tervezés minden.'),
  q(false, 'Dwight D. Eisenhower', 'beiktatási beszéd, 1953', 'A történelem nem bízza sokáig a szabadság őrzését a gyengékre és a félénkekre.'),
  q(false, 'Dwight D. Eisenhower', 'ottawai beszéd, 1946', 'Úgy gyűlölöm a háborút, ahogyan csak az a katona tudja, aki átélte.'),
  q(false, 'Bernard Montgomery', 'a vezetés meghatározása', 'Vezetés: képesség és akarat közös célra egyesíteni az embereket, bizalmat ébresztő jellemmel.'),
  q(false, 'Bernard Montgomery', 'Lordok Háza, 1962', 'A háború könyvének első szabálya: ne vonulj Moszkva ellen.'),
  q(false, 'Helmuth von Moltke', 'A stratégiáról, 1871', 'Egyetlen hadműveleti terv sem ér bizonyosan tovább az ellenség főerejével való első találkozásnál.'),
  q(false, 'Napóleon', 'feljegyzés a spanyol ügyekről, 1808', 'A háborúban a háromnegyed rész a morál dolga; az erőviszonyok csak a maradék negyed.'),
];

/** Magyar és külföldi szerző felváltva; egy csoporton belül nem ismétel, amíg a készlet el nem fogy. */
export function nextQuote(memory = {}, random = Math.random) {
  const hu = !memory.hu;
  const pool = QUOTES.map((x, i) => i).filter((i) => QUOTES[i].hu === hu);
  const key = hu ? 'seenHu' : 'seenOther';
  let seen = (memory[key] || []).filter((i) => pool.includes(i));
  let free = pool.filter((i) => !seen.includes(i));
  if (!free.length) { free = pool.filter((i) => i !== seen.at(-1)); seen = []; }
  const pick = free[Math.floor(random() * free.length)];
  return { quote: QUOTES[pick], memory: { ...memory, hu, [key]: [...seen, pick] } };
}

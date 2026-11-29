# Storyline beállítás (v1.0, 2026-11-24)

Projektváltozók (Triggers panel → Manage Project Variables), mind szöveg típusú:

| Változó | Szerep |
| --- | --- |
| `Name` | a hallgató beírt szövege (név, rendfokozat, szervezet) – az 1.1 dia szövegbevitele tölti |
| `rekordId` | a rekord azonosítója, a JavaScript tölti; alapértéke üres |
| `szazalek` | tartalék számváltozó, csak ha az eredmény dia változója más néven érhető el |

## 1.1 dia, „Tovább" gomb
Trigger: **Execute JavaScript** → `eredmeny-start_v1.2_2026-11-27.js`, a „Jump to slide" trigger mellett, when user clicks.

## Teszteredmény dia
Trigger: **Execute JavaScript** → `eredmeny-result_v1.2_2026-11-24.js`, When timeline starts on this slide.
Az eredmény dia változója `<dia neve>.ScorePercent` (alapból `Quiz1.ScorePercent`); ha a dia neve más, a kód `PCT_VARS` tömbjének első elemét át kell írni.

## Sorrend a kurzusban (v1.1, 2026-11-24)
A név megadása a teszt UTÁN van (Tesztkérdések → eredmény dia → „Oklevél - név/szervezet" → Oklevél). Ezért a nevet és a százalékot együtt az `eredmeny-start_v1.2` küldi el a név-dia „Tovább" gombjáról (előbb `start`, utána `result`). A százalékot a `szazalek`, majd a `Quiz2.ScorePercent` változóból olvassa. Az eredménydia triggere (`eredmeny-result`) ebben a sorrendben már nem szükséges.

## v1.2 (2026-11-27)
A százalékot a script több forrásból olvassa (`szazalek`, `Quiz2.ScorePercent`, `Quiz1.ScorePercent`, végül a `ScorePoints`/`PassPoints`/`PassPercent` változókból számolja). A kérés `dbg` mezője az n8n végrehajtási naplóban megmutatja, mit látott a script – hibakereséshez.

## szazalek-masolas v1.1 (2026-11-29)
Az 1.17 dián (alap réteg, timeline starts, a `Submit results` alatt) futó JavaScript másolja a kvíz százalékát a `szazalek` változóba. A `%Quiz2.ScorePercent%` hivatkozás Adjust variable triggerben NEM értékelődik ki (szó szerint a szöveg kerül a változóba), ezért ott nem használható.

## v1.3 (2026-11-29) – százalék a dián látható szövegből
A `GetVar("Quiz2.ScorePercent")` JavaScriptből null-t ad (az n8n napló bizonyítja), ezért:
- A név/szervezet dián (1.18) legyen egy látható szövegdoboz: `Teszteredmény: %Quiz2.ScorePercent%%` (a szövegben a hivatkozás működik).
- A „Tovább" gombon az `eredmeny-start_v1.3_2026-11-29.js` script ezt a szöveget olvassa ki és küldi el.
- A korábbi `szazalek-masolas` JS trigger és az Adjust variable trigger az 1.17 dián törölhető.

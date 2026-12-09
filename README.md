# eredmeny-dashboard

Szervezeti (HR) eredmény-dashboard a Storyline 360 tesztekhez. Verzió: **v1.0 (dashboard) / v1.1 (belépő oldal)**, 2026-11-24.

## Működés

1. **Storyline** – a hallgató megadja a nevét, rendfokozatát és szervezetét (1.1 dia), a továbblépés gombra egy JavaScript trigger elküldi az n8n `eredmeny-rogzites` webhookjának. A teszteredmény dián a százalékos eredményt ugyanide küldi.
2. **n8n** – a szervezetet a beírt szövegből illeszti (Data Table: `eredmeny_szervezetek`), az eredményt az `eredmeny_eredmenyek` táblában rögzíti.
3. **Belépés (`index.html`)** – gránátos belépő oldal; a szervezet nevét és jelszavát az n8n `eredmeny-api` webhook ellenőrzi szerver oldalon, majd munkamenet-tokent ad.
4. **Dashboard (`dashboard.html`)** – glassmorphism felület, csak a belépett szervezet eredményeit mutatja; XLSX és PDF export.

## Fájlok

| Fájl | Szerep |
| --- | --- |
| `index.html` | Gránátos belépő oldal (signin-grenade v1.1) |
| `dashboard.html` | Eredmény-dashboard v1.0 |
| `dashboard-lib.js` | Logika (statisztika, szűrés, export adatok), tesztelhető |
| `vendor/` | SheetJS 0.18.5 (XLSX), pdfmake 0.2.20 + Roboto (PDF) |
| `versions/` | Verziózott pillanatképek |

## Konfiguráció

Az n8n webhook-címek a fájlokban vannak: `dashboard.html` → `CONFIG.API_URL`, `index.html` → `De.API_URL`. Jelszavak nincsenek a tárolóban: az n8n Data Table-ben SHA-256 lenyomatként tárolódnak (`sha256(orgId:jelszó)`).

Új szervezet felvétele: sor az `eredmeny_szervezetek` táblába (`orgId`, `name`, `keywords` JSON-tömb, `pwhash`, `active`).

## Master szervezet (v1.1, 2026-11-24)
A `Master` belépéssel (szervezet: `Master`) minden szervezet eredménye látszik, külön „Szervezet" oszloppal a táblában, az XLSX-ben és a PDF-ben, az ismeretlen szervezetűek „Ismeretlen" címkével. A master sor az `eredmeny_szervezetek` táblában van (`orgId: master`), a rögzítés nem illeszt rá szervezetet.

## Soronkénti törlés (v1.2, 2026-11-24)
Minden sor végén „Törlés" gomb (megerősítéssel). Végpont: `POST /webhook/eredmeny-torles` `{action:"delete", token, rid}`. A szervezet csak a saját sorait törölheti, a Master bármelyiket; a törlés végleges (az n8n `eredmeny_eredmenyek` táblából).

## Jelszó módosítása (v1.3, 2026-12-07)
A dashboard fejlécében a „Jelszó módosítása" gomb ablakot nyit. Végpont: `POST /webhook/eredmeny-api` `{action:"changepw", token, oldPassword, newPassword, target?}`.
- Minden szervezet a saját jelszavát a jelenlegi jelszó megadásával módosíthatja (az új jelszó legalább 8 karakter).
- A Master bármely szervezet (THP, BTKK) jelszavát beállíthatja a jelenlegi jelszó nélkül, a sajátját a jelenlegivel.
- Szerver oldali ellenőrzés; a tárolt érték továbbra is `sha256(orgId:jelszó)`. A szervezetlista a `CONFIG.ORGS` tömbben van (`dashboard.html`).

## Belépő oldal v2.0 (2026-12-09)
A gránátos belépő (v1.1, három.js) helyét az OSCAR-FORESIGHT belépő felülete vette át: fotóháttér, forgó idézet (Zrínyi, Szun-ce, Machiavelli, Clausewitz), üvegpanel a HM és MH címerrel. A belépés logikája változatlan (`POST /webhook/eredmeny-api` `{action:"login"}`, munkamenet: `sessionStorage.ed_session`, átirányítás: `dashboard.html`).
Fájlok: `index.html`, `assets/` (login.jpg, címerek, `quotes.js`, betűtípusok). A régi gránátos oldal: `versions/index_v1.1_grenade_2026-11-24.html` és a git-előzmények (`5a6f5c0`). Az oldalon saját tartalombiztonsági irányelv (CSP) van, csak az n8n API-hoz csatlakozhat.

# Keel ja silumine

Avasin Chrome'is `keel.html` ja jooksutasin korduskontrollis Teamsi L03 originaalmõõteriista `language-tool.js`. Hoidla iseseisva käivituse jaoks jätsin eraldi õppeversiooni; originaalfaili hoidlasse ei kopeerinud.

## Ulatus

`scopeDemo(3)` andis `var_: [3, 3, 3]` ja `let_: [0, 1, 2]`. Esimeses massiivis loevad kõik funktsioonid sama muutujat. Teises on igal ringil oma muutuja. Originaali `hoisting()` andis `var_before: "undefined"`, `var_after: 18`, `let_before: "ReferenceError"` ja `let_after: 120`.

## Võrdlemine ja prototüübiahel

| Avaldis originaalmõõteriistas | Tulemus |
|---|---|
| `0 == ""` | true |
| `0 === ""` | false |
| `"6" == 6` | true |
| `null == undefined` | true |
| `null === undefined` | false |
| `NaN === NaN` | false |

Kahekordne võrdusmärk lubab tüübi teisendamist. NaN kontrolliks kasutan `Number.isNaN`. Väärad väärtused on false, 0, -0, 0n, "", null, undefined ja NaN.

| Originaalmõõteriista prototüübi katse | Tulemus |
|---|---|
| `Object.getPrototypeOf(Child.prototype) === Base.prototype` | true |
| `typeof Child` | function |
| Meetodi kutse koos objektiga | VIP |
| Sama meetod ilma objektita | TypeError |

`this` sõltub kutsumise kohast. Ostukorvi `add` ja `total` näevad sulundis massiivi `rows`. Kaks tavapiletit annavad kokku 36, aga `typeof cart.rows` on undefined. Tundmatu hinnaklass annab RangeErrori.

## Tingimuslik katkestuspunkt

Avan DevToolsi Sources-vaates `format.js` ja panen `price` tagastusreale tingimuse `tier === "vip"`. Vajutan lehel katsenuppu, mis kutsub järjest tava- ja VIP-pileti arvutust. Chrome'i silur peatus üks kord, ainult VIP-harus. F8 jätkab tööd. Rakenduse lähtekoodis ei ole enam `debugger`-lauset.

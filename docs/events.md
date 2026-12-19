# Sündmused ja delegeerimine

Korduskatse tegin Chrome'is Teamsi originaalvormi, reaehitaja ja `capture-tool.js`-iga. Üks tegevuskuulaja on `#events`-il; mõõteriista kuulajad on eraldi ainult faaside jälgimiseks. Rea nupu `data-action` on `select`. Pärast uuesti joonistamist leidis kuulaja ka uue nupu.

Originaali `readLog()` andis rea nuppu klõpsates:

1. capture #events
2. capture li
3. target button
4. bubble li
5. bubble #events

| Viis | Tegevuskuulajaid 100 nupu jaoks | Kas uus nupp töötab kohe? |
|---|---:|---|
| Igal nupul eraldi | 100 | ei |
| Loendil üks | 1 | jah |

`e.target` on klõpsatud element ja võib olla nupu sees olev `span`. `closest` leiab ka siis nupu. `e.currentTarget` on kuulaja omanik.

Sisestasin „tartu”. Kohe oli alles kolm tulemust, pärast 250 ms jäi üks. Uue nupu vajutus näitas „Teatriõhtu, Tartu, 18 €”. „Tühjenda” tõi tagasi kolm. Originaalvormis sain vabade kohtade kasvavas järjestuses read `3, 2, 1`; väljamüüdud rea nupp oli keelatud.

`submit` töötab ka Enteriga. `preventDefault` jätab lehe paigale. Täiendaval Piletikassa vormil jäi negatiivse kohtade arvuga eelmine tulemus alles; `checkValidity` andis false ja `reportValidity` näitas viga. Vabade kohtade märkeruut puudub märkimata kujul `FormData`-st, märgituna on seal olemas ja jätab alles kaks sündmust.

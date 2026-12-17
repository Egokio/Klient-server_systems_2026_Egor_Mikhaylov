# Sündmused ja delegeerimine

Tegin puuduva capture-tool.js ise. Katse kasutab loendi koopiat. Nii jääb päris loendile üks click-kuulaja. Chrome näitas katse nupul sellist järjekorda.

1. Hõive #events
2. Hõive li
3. Sihtmärk button
4. Mullitus li
5. Mullitus #events

| Viis | Kuulajaid 100 nupule | Kas uus nupp töötab kohe? |
|---|---:|---|
| Igal nupul eraldi | 100 | ei |
| Loendil üks | 1 | jah |

Klõpsatud element on e.target. See võib olla ka span. closest leiab siis nupu. e.currentTarget on loend, millel on kuulaja.

Kirjutasin tartu. Pärast 250 ms viivitust jäi kolmest üks tulemus. Uue nupu vajutamisel sain „Teatriõhtu, Tartu, 18 €”. Tühjendamine tõi tagasi kolm sündmust. Märkisin vabade kohtade kasti ja vajutasin Otsi. Alles jäid kontsert ja teatriõhtu. Märkimata kast puudub FormData objektist.

submit töötab ka Enteriga. preventDefault hoiab lehe paigal. checkValidity kontrollib välju ja reportValidity näitab viga.

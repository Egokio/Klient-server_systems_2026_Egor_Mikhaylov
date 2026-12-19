# Ex6. Hind ja valik

Parandasin arvutusliidese Teamsi ülesande järgi. Õppejõu check-choice.js: 38/38 kontrolli läbisid. Arvud on õppeandmed, mitte praegune hinnapakkumine.

| Teema | Firebase | Supabase |
|---|---|---|
| Andmed | Firestore’i dokumendid | PostgreSQL tabelid |
| Seosed | viited ja lisapäringud | SQL JOIN |
| Õigused | Security Rules | RLS |
| Muudatused | onSnapshot | Realtime |
| Server | Cloud Functions | Edge Functions |
| Kolimine | teisendan dokumendid | saan kasutada SQL-i eksporti |

Arvutus 30 päeva kohta. 100 dokumenti × 1000 vaatamist × 30 = 3 000 000 lugemist. Üks loendur annab 30 000 lugemist. Vahe on 100 korda. Ka tühi päring maksab vähemalt ühe lugemise.

Oletan, et muu koormus puudub ja tasuta kvoot on 50 000 lugemist päevas. Esimene variant ületab Spark-plaani päevapiiri. Blaze’i näites oleks tasulisi lugemisi 50 000 × 30 = 1 500 000. Oletuslikul hinnal 0,06 eurot 100 000 lugemise eest on kulu 0,90 eurot. Loenduri lugemine jääb tasuta piiri sisse. Hind on õppenäide. Kirjutamisi, indekseid, mahtu ja liiklust siin ei arvutanud. Eelarvehoiatus saadab teate ega peata teenust.

Valiksin väikese reaalajakuva jaoks Firebase’i ja seotud ostuaruannete jaoks Supabase’i. Hoian SDK eraldi andmekihis. Reeglid, kuulajad ja autentimine annavad minu skaalal sõltuvuse 3/3. Kolides ekspordin andmed, kontrollin koguseid, kirjutan õigused ja kuulajad uuesti ning testin neid. Paroole avatekstina ei vii üle. Kõige mahukam osa on koodi muutmine.

[Firestore’i hinnastus](https://firebase.google.com/docs/firestore/pricing)

Koodis arvutan enne tasuta kvooti tehtavad lugemised ja nende tingliku koguhinna eraldi. Näiteks 50 dokumenti × 1000 päringut × 30 päeva on 1 500 000 lugemist. Kui arvutuslik hind on 0,36 € miljoni lugemise eest, on koguhind enne kvooti 0,54 €. Ülal olev Blaze’i näide arvestab eraldi ainult päevakvooti ületanud lugemisi.

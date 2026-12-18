# 3. Neli olekut

Kasutasin slaidide põhjal tehtud õppenäiteid ja oma kontrolle. Algfaile ega õppejõu teste arhiivis ei olnud.

Käivitasin Node.js 26-ga projekti kaustas käsu node server/c05.js. Avasin Chrome'is http://localhost:3055/. Server ja sündmused on selle katse jaoks ise tehtud. Valisin vastuse ja vajutasin „Näita sündmusi“. Kehade suurused mõõtsin curliga teel /api/events.

| Olek | Katse | Tulemus |
| --- | --- | --- |
| loading | ?slow=900 | Nägin „Laadin…“, nimekiri tuli 916 ms pärast. |
| data | 200, 162 B | Sügiskontserdil oli 302 vaba kohta ja teatriõhtu oli välja müüdud. |
| empty | ?empty, 200, 2 B | Tühi massiiv [] andis „Ükski sündmus ei vasta“. |
| err | ?err, 500, 18 B | server, „Server ei vasta korralikult“ ja „Proovi uuesti“. |
| err | ?broken, 200, 1 B | format, „Vastuse vorming on vale“. |

404 ja 500 korral tuli vastus kohale, kuid response.ok oli väär. Katkise JSON-i korral oli ok tõene ja alles json() andis vea. Võrguvea TypeError asemel näitan „Kontrolli võrguühendust“. Valisin pärast vigast JSON-i tühja vastuse ning kordamisnupp töötas.

Lugesin Node.js-is tegelikke väljakutseid. Kaks samaaegset events() kutset tegid ühe GET-i. Kaks järjestikust tegid kaks. Pärast lõppu eemaldan lubaduse ka vea korral. Eraldi katkestussignaaliga päringuid ei liida.

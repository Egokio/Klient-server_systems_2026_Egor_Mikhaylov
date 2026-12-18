# 1. Kihiline arhitektuur

Algfaile ega õppejõu teste arhiivis ei olnud. Kasutasin slaidide põhjal loodud õppenäiteid ja oma katseid.

Näide: POST /api/v1/orders. Ruuter valib kontrolleri. Kontroller loeb keha ja annab andmed teenusele. Teenus küsib mälust sündmuse, kontrollib algusaega ja vabade kohtade arvu. Hoidla salvestab ostu ja muudab müüdud kohtade arvu. Nime ja e-posti ei salvestata. Kontroller saadab 201 ja Location-päise.

Teenus ei tunne Expressi ega SQL-i. Andsin talle testis ette hoidla ja kella. Ühe ostu ajal kutsuti findById üks kord, addOrder üks kord ja findAll null korda. Kella muutmisega saab kontrollida ka juba alanud sündmust.

ServiceError jõuab HTTP kihti. not_found annab 404, conflict 409, invalid 422, unauthenticated 401 ja forbidden 403. Sündmust tohib muuta korraldaja. Tundmatu viga läheb sama objektina edasi next(err) kaudu.

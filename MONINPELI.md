# Rosvokaupungin verkkopeli

Kutsulla toimiva kokeilu kaveriporukalle. Avaa palvelimen HTTPS-osoite, valitse **Luo uusi tili** ja syötä nimimerkki, yksilöllinen salasana ja ylläpitäjältä saatu kutsukoodi. Nimi näkyy muille pienillä kirjaimilla. Istunto kestää seitsemän päivää. Salasanan palautusta ei vielä ole. Käytä omalla laitteellasi salasananhallintaa.

## Kotiverkkotesti tällä Windows-koneella

Peli on osoitteessa https://192.168.1.186:8443 ja kutsu on tiedostossa %LOCALAPPDATA%\RosvoLAN\Kutsukoodi.txt. Käytä erillisiä testitilejä ja salasanoja. Paikallinen varmenne on itse allekirjoitettu. Tarkista selaimen varmennetiedoista SHA-256 ennen hyväksymistä. Älä asenna varmennetta yleiseksi juurivarmenteeksi.

`7E:36:A4:64:BB:0B:5A:C0:BC:BC:6D:A2:8B:FB:C3:94:86:B7:35:FC:71:89:A6:0C:48:91:5A:19:7E:E8:8F:60`

Käynnistä tarvittaessa projektin juuressa PowerShellillä `.\server\lan-start.ps1`. Sulje kaikki pelit ja käytä `.\server\lan-stop.ps1` ennen päivitystä. IP:n vaihtuessa palvelinasetukset, varmenne ja palomuurisääntö pitää päivittää. Tietokanta kuuntelee vain paikallisosoitteessa 127.0.0.1 portissa 55440.

Windowsin automaattinen esto koskee myös pelin omaa ohjelmaa. Aja järjestelmänvalvojan PowerShellissä kerran `& 'C:\Samuel\Pelit\Rosvokaupunki\server\lan-firewall.ps1'`. Sääntö sallii vain tämän ohjelman WLAN 2 -liittymässä TCP-portissa 8443 aliverkosta 192.168.1.0/24 ja poistaa käytöstä kyseisen ohjelman automaattisen TCP-eston. Palauta esto samalla komennolla lisäten -Undo. Älä tee porttiohjausta reitittimeen. Verkon asiakaseristys voi estää yhteyden.

## Yhteinen peli

H vaihtaa ohjeen näkyvyyttä. U avaa puhelimen. L vie jalan ilman etsintäkuulutusta oman kaupungin yhteiseen alahalliin. Palaa kadulle hissin vieressä E- tai L-näppäimellä. Uima-allas on lännessä ja suunnitteluhuone idässä. Hissillä B avaa moninpelin kerrosvalikon ja yksinpelissä vastaava näppäin on L. Kerroksissa −03, −04 ja −05 on jokaisessa seitsemän laitetta. Käytä niitä E:llä. Komentokeskuksessa on työkaluja, pelihallissa peliautomaatteja ja mediastudiossa musiikki- ja kuvatoimintoja. Nämä toiminnot avautuvat omalla laitteella.

Pöydän luona K avaa suunnittelupajan. Valitse auto tai vaatteet. Pyöritä esikatselua hiirellä. Verkkopelissä ensimmäinen auto maksaa 120 € ja oman auton muokkaus on ilmaista. Asu puetaan heti. Pöydän luona T avaa selainkohtaisen muistion ja O pelitietokoneen. Yhteyden uudelleenavaus palauttaa kadulle.

C vaihtaa kyykkyyn, X vatsalleen. Paina samaa näppäintä uudelleen noustaksesi. Shift + C vaihtaa kameran etäisyyttä ja Shift + X keskittää kameran. WASD liikuttaa, Shift juoksee tai jarruttaa, välilyönti hyppää ja E nousee ajoneuvoon tai poistuu pysähtyneestä ajoneuvosta. R ryöstää jalankulkijan läheltä. Poliisit lähtevät perään ja sakottavat kiinni saadessaan. Näppäimet 1 ja 2 ostavat auton tai moottoripyörän. Yksi oma ajoneuvo kerrallaan. T aloittaa lähettityön, kulje vähintään 60 m lähtöpisteestä ja lunasta palkka jalan T:llä. G antaa lähimmälle pelaajalle 10 € palkasta. V vaihtaa näkymää ja H piilottaa ohjeen.

Kokeile kahdella eri tilillä lahjoitusta, samaa ajoneuvoa ja samanaikaista ryöstöä. Yksi tili saa yhden yhteyden. Käytä Kirjaudu ulos -painiketta. Yksinpelin ja vanhan kokeilun tallennukset säilyvät erillään. Yhteinen peli alkaa uudella profiililla, koska aiemmat arvot tulivat selaimesta. Salasanan palautusta ei ole.

## Julkaisu yhdellä Linux-palvelimella

1. Aloita esimerkiksi 2 Gt:n virtuaalipalvelimella. Asenna Docker Engine ja Compose v2. Osoita oma DNS-nimi palvelimen julkiseen IP-osoitteeseen. Avaa TCP 80 ja 443, rajaa SSH ylläpitäjälle. Älä julkaise PostgreSQL- tai Node-portteja. Käytä omaa verkkotunnusta ilman muita sovelluksia samalla alkuperällä.
2. Pura julkaisupaketti palvelimelle. Aja seuraavat komennot sen juuressa uutena asennuksena. Korvaa esimerkkiosoite oikealla nimellä ilman protokollaa. Säilytä syntynyt .env turvallisesti. Älä luo sitä uudelleen päivityksissä.

```sh
umask 077
test ! -e .env && (
  echo DOMAIN=peli.example.org
  echo DB_ADMIN_PASSWORD=$(openssl rand -hex 32)
  echo APP_PASSWORD=$(openssl rand -hex 32)
  echo INVITE_CODE=$(openssl rand -hex 24)
) > .env
docker compose config --quiet
docker compose up -d --build
docker compose ps
curl -fsS https://peli.example.org/health
```

3. Caddy hankkii TLS-varmenteen ja välittää myös WebSocket-liikenteen. Tarkista tarvittaessa `docker compose logs --tail=60 edge app`. Jaa vain INVITE_CODE luotetuille pelaajille yksityisesti. Vaihda kutsukoodi muokkaamalla .env-tiedostoa ja ajamalla `docker compose up -d app`. Vaihto ei poista tilejä. Tietokannan roolit luodaan vain tyhjään tietokantaan. Tietokantasalasanojen vaihto vaatii myös roolien päivittämisen.
4. Varmista kahdella tilillä samassa kaupungissa, että nimet ja liike näkyvät ja uloskirjautumisen jälkeen edistyminen palautuu. Tarkista myös palvelimen uudelleenkäynnistyksen jälkeen.
5. Ajasta päivittäinen varmuuskopio ja ota sellainen ennen päivitystä. Esimerkiksi `docker compose exec -T db pg_dump -U postgres -Fc rosvo > rosvo-$(date +%F-%H%M%S).dump`. Säilytä kopiot salattuina erillään palvelimesta ja testaa palautus tyhjään testikantaan pg_restorella. Kopiot sisältävät myös istuntotiivisteet. Älä poista pgdata-taltiota. Päivitä kontit ja riippuvuudet säännöllisesti. Pidä .env ja varmuuskopiot poissa Gitistä.

## Rajat ja tietoturva

Node simuloi 30 askelta sekunnissa, lähettää lähialueen enintään 160 m päästä noin 15 kertaa sekunnissa ja tallentaa kaikkien tilien ja kaupunkien tilan PostgreSQL:n shared_world-tauluun yhtenä päivityksenä 1,5 sekunnin välein ja yhteyden päättyessä. Kaatuminen voi perua viimeiset tapahtumat. Vain yksi palvelinprosessi saa kirjoituslukon. Enintään 32 yhteyttä, ei kuormatestattu.

Asiakas ei saa kirjoittaa pelitilaa tai lähettää koordinaatteja. Palvelin hyväksyy vain numeroidut ohjaussyötteet, tarkistaa toiminnot ja määrää hinnat, nopeuden ja palkkiot. Käytä testiä vain luotettujen pelaajien kanssa. Automatisointia ja usean tilin yhteispeliä ei tunnisteta kattavasti. Törmäykset perustuvat rakennusten pohjiin ja hahmojen sekä ajoneuvojen yksinkertaistettuihin muotoihin. Pienet koristeet, vesi ja korkeuserot eivät ole fysiikassa. Liikenne, poliisit ja NPC:t käyttävät yksinkertaistettua tekoälyä. Muut sisätilat, alkuperäinen kauppavalikoima, osa puhelimesta, NPC-keskustelut, lentäminen, veneily ja muut yksinpelin lisätoiminnot eivät vielä ole mukana verkkopelissä.

Salasanoista tallennetaan suolattu Argon2id-tiiviste (32 MiB, 3 kierrosta). Satunnaisesta istuntotunnuksesta kantaan jää SHA-256-tiiviste. Tuotannossa eväste on Secure, HttpOnly ja SameSite Strict. Palvelin tarkistaa alkuperän, rajoittaa kutsutiheyttä ja rajoittaa WebSocket-syötteet 1536 tavuun. Pelitilanne on tietokannassa luettavaa JSON-dataa. Huolehdi levysalauksesta ja käytönvalvonnasta. Ennen yleisöjulkaisua järjestä tilien poistaminen, palautus, tietosuojainfo, seuranta, kuormitustestaus ja erillinen turvallisuusarvio.

## Kehittäjälle

Päivitä jaettu karttalogiikka komennolla `node tools/netmap.cjs` ja testaa `node server/world.test.js`. Lähdekoodissa kokoa peli komennolla `node tools/factory.cjs build`. Julkaisupaketissa index.html on valmiina. Testaa erillisellä paikallisella PostgreSQL-testikannalla ja Node 24:llä. Aseta PGHOST=127.0.0.1, PGPORT, PGDATABASE, PGUSER, PGPASSWORD, PORT=3087 ja PUBLIC_ORIGIN=http://127.0.0.1:3087. Käyttäjä tarvitsee taulujen luontioikeuden. Jätä INVITE_CODE pois vain paikallisessa kokeessa. Aja server-kansiossa `npm ci` ja `npm start`. Toisessa terminaalissa samoilla asetuksilla `npm test`. Projektin selaintesti `node tools/online.cjs` käyttää viereisen QwenTools/threeforge-projektin Playwrightia ja luo kaksi testitiliä. Käytä kertakäyttöistä testikantaa.

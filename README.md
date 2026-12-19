# Rosvokaupunki

[Moninpelin käyttöönotto ja palvelintallennus](MONINPELI.md) · Kutsupohjainen kokeilu omalle palvelimelle. Pages-versio toimii edelleen yksinpelinä.

[**Pelaa selaimessa**](https://samemanteri.github.io/Rosvokaupunki/) · [Radio](https://samemanteri.github.io/Rosvokaupunki/Radio.html) · [Pelin ohjeet](KEHITYS.md) · [Julkaisut](https://github.com/samemanteri/Rosvokaupunki/releases)

Rosvokaupunki on selaimessa pelattava avoimen maailman 3D-peli. Aloitat Helsingin keskustassa 150 euroa taskussa. Voit tutkia 31 kaupunkia jalan, autolla tai moottoripyörällä. Kahdeksan keskustaa perustuu oikeisiin karttoihin ja 23 kaupunkia on kuvitteellisia.

Miten tienaat ensimmäisen kotisi rahat? Voit tehdä keikkoja, striimata nähtävyyksiä tai kokeilla ryöstöä ja paeta poliisia. Säästöillä voit ostaa tontin, valita 66 talomallista ja rakentaa kotiin oman striimaamon.

Liiku **WASD**-näppäimillä ja käännä kameraa vetämällä hiirellä. **E** vie ajoneuvoon ja takaisin ulos. **U** avaa puhelimen, **N** kartan ja **J** päiväkirjan. Peli toimii parhaiten tietokoneella selaimessa, jossa on WebGL-tuki.

## Versio 1.2

Valitse **K → Lemmikkikauppa** ja nimeä koira, kissa tai kani. Koira kulkee mukana myös sisätiloissa. Vaatekaupassa voit sovittaa 76 tuotetta ja vaihtaa niiden värejä maksutta. Avaa kotona **F4** nähdäksesi huoneiden toiminnot ja käytä niitä **E**-näppäimellä. Yläkerran parvekkeelle pääsee kävelemällä avoimesta ovesta.

Vieraan pysäköidyn auton ovi rikkoutuu, kun nouset kyytiin. Hälytin soi 12 sekuntia ja saat yhden etsintätähden.

## Versio 1.1

Avaa **M** nähdäksesi kaupunkien yhteisen kartan. **F2** vaihtaa kuvakulmaa. Valitse **K → Tontit ja talot → Luksus** rakentaaksesi nelikerroksisen kartanon. Paina **F** hissin ovella tai **F3** kartanossa ja valitse kerros.

## Miten peli tallentuu?

**Peli tallentaa edistymisesi automaattisesti tämän laitteen selaimeen.** Kun avaat [pelin](https://samemanteri.github.io/Rosvokaupunki/) uudelleen samalla laitteella ja samalla selainprofiililla, jatkat tallennetusta tilanteesta. Esimerkiksi sijaintisi, rahasi, kotisi ja omistamasi ajoneuvot säilyvät. Voit tallentaa myös itse valitsemalla **U → Tallenna peli**.

Yksityisen selausikkunan sulkeminen tai sivuston tietojen tyhjentäminen voi poistaa tallennuksen. Jos näet ilmoituksen **Tallennus estetty**, salli sivuston tallentaa tietoja selaimeesi.

### Siirrä peli toiselle laitteelle tai paikallisesta pelistä nettiversioon

1. Avaa vanha peli. Valitse **J → Tallennus → Lataa varmuuskopio** ja säilytä ladattu JSON-tiedosto.
2. Avaa peli uudessa selaimessa tai [nettiversiossa](https://samemanteri.github.io/Rosvokaupunki/). Avaa **J → Tallennus** ja valitse tiedosto kohdassa **Palauta pelitilanne**.
3. Tarkista esikatselusta kaupunki ja rahamäärä. Valitse **Korvaa tallennus ja avaa peli**, kun haluat korvata tässä selaimessa olevan pelitilanteen.

Gallerian kuvat ja itse tuodut musiikkitiedostot säilyvät erikseen selaimessa. Ne eivät siirry JSON-varmuuskopion mukana.

## Kehitys ja julkaisu

Muokkaa tiedostoja kansiossa `src/`. Kokoa peli projektin juuressa Node.js 24:llä komennolla `node tools/factory.cjs build`. Voit avata `index.html`-tiedoston suoraan selaimessa. Pidä `music/` pelin vieressä. Windowsin kehitysympäristössä `factory.cmd test` ajaa myös selaintestin.

Jokainen `main`-haaran push käynnistää [GitHub Actions -työnkulun](.github/workflows/pages.yml). Se kokoaa pelin lähteistä, tarkistaa grafiikat ja mukana tulevat kappaleet sekä julkaisee hyväksytyn version GitHub Pagesissa. Voit käynnistää saman työnkulun käsin GitHubin Actions-välilehdeltä valitsemalla main-haaran. Pagesin julkaisulähde on GitHub Actions.

Julkaisuun kuuluvat vain peli, radio, soittolistan paikalliset MP3-tiedostot ja Three.js:n lisenssi. Jos kokoaminen tai tarkistus epäonnistuu, edellinen toimiva julkaisu pysyy käytössä.

Kartat perustuvat [OpenStreetMapin aineistoon](https://www.openstreetmap.org/copyright) ja [Mapzen Terrainin korkeustietoihin](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

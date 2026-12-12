# Rosvokaupunki

[**Pelaa selaimessa**](https://samemanteri.github.io/Rosvokaupunki/) · [Radio](https://samemanteri.github.io/Rosvokaupunki/Radio.html) · [Pelin ohjeet](KEHITYS.md) · [Julkaisut](https://github.com/samemanteri/Rosvokaupunki/actions/workflows/pages.yml)

Liiku näppäimillä WASD, käännä kameraa hiirellä ja avaa puhelin U-näppäimellä. Peli tarvitsee WebGL-tuen. Tallennukset ovat selain- ja sivustokohtaisia. Paikallisen tiedoston tallennukset eivät siirry automaattisesti nettiversioon.

## Kehitys ja julkaisu

Muokkaa tiedostoja kansiossa `src/`. Kokoa peli projektin juuressa Node.js 24:llä komennolla `node tools/factory.cjs build`. Voit avata `index.html`-tiedoston suoraan selaimessa. Pidä `music/` pelin vieressä. Windowsin kehitysympäristössä `factory.cmd test` ajaa myös selaintestin.

Jokainen `main`-haaran push käynnistää [GitHub Actions -työnkulun](.github/workflows/pages.yml). Se kokoaa pelin lähteistä, tarkistaa grafiikat ja mukana tulevat kappaleet sekä julkaisee hyväksytyn version GitHub Pagesissa. Voit käynnistää saman työnkulun käsin GitHubin Actions-välilehdeltä valitsemalla main-haaran. Pagesin julkaisulähde on GitHub Actions.

Julkaisuun kuuluvat vain peli, radio, soittolistan paikalliset MP3-tiedostot ja Three.js:n lisenssi. Jos kokoaminen tai tarkistus epäonnistuu, edellinen toimiva julkaisu pysyy käytössä.

Kartat perustuvat [OpenStreetMapin aineistoon](https://www.openstreetmap.org/copyright) ja [Mapzen Terrainin korkeustietoihin](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

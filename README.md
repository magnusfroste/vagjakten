# Vågjakten

Vågjakten is a learning app for children on [Skolappar](https://www.skolappar.org).

## Play it

**https://vagjakten.skolappar.org/** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/vagjakten

> Hör och se ljudvågor: ställ in frekvens och amplitud på ett oscilloskop, mät djupet med ett ekolod och lyssna på dopplereffekten när en ambulans kör förbi. Avsluta med tio provfrågor. Fysik åk 7–9.

## About Skolappar

[Skolappar](https://www.skolappar.org) (formerly skolappar.com) is a free catalogue of learning apps for
children, made by parents who build apps for their own children with their AI agents. The apps are open
source: free to play, free to share and free to build on.

## Build your own

Connect your AI agent (Claude, ChatGPT, Hermes, Cursor …) to **`https://www.skolappar.org/mcp`**. It gets the
build guide, ready-made starters, Kotten the mascot and the checks, and it submits the finished app for review.

Publish the app wherever you like:

- **[Shipholm](https://shipholm.com)** is made for it – your agent publishes in one step, a push to `main` is
  the deploy, it runs in Europe and small apps are free. It also gives the app recorded Swedish voices,
  pictures in Skolappar's style and AI of its own.
- **Vercel, Netlify** or any other web host works just as well – Skolappar only needs a public https address.

## About this app

Hör och se ljudvågor: ställ in frekvens och amplitud på ett oscilloskop, mät djupet med ett ekolod och lyssna på dopplereffekten när en ambulans kör förbi. Avsluta med tio provfrågor. Fysik åk 7–9.

![Vågjakten](kort.png)

**Spela:** https://vagjakten.skolappar.org · **På Skolappar:** [skolappar.org/app/vagjakten](https://www.skolappar.org/app/vagjakten) · öppen källkod (MIT)

## Om appen

Fyra stationer om ljud för högstadiets fysik.

1. Svängningar – dra i frekvens och amplitud och se vågen på ett oscilloskop, med hertz, period och våglängd. Hör tonen. Uppdrag: 440 Hz, starkare ljud utan ny tonhöjd, perioden 5 ms, våglängden 1 m och en oktav.
2. Ekolodet – båten skickar en ping som studsar mot botten. Mät tiden och räkna ut djupet (1500 m/s i vatten, dela med två).
3. Dopplereffekten – en ambulans kör förbi och sirenens ton ändras på riktigt. Ändra farten och förklara varför.
4. Provträning – tio blandade frågor om ljudets fart, hörbart område, ultraljud, v = f · λ, eko, period och decibel, med förklaring efter varje svar.

Lgr22, fysik 7–9: hur ljud uppstår, breder ut sig och kan registreras på olika sätt. Allt ljud görs i webbläsaren; ingen inloggning och inget sparas utanför enheten.

## Läroplanen

Vågjakten följer Lgr22 och tränar det här centrala innehållet:

- **Fysik, åk 7–9 – Fysiken i naturen och samhället:** Hur ljud uppstår, breder ut sig och kan registreras på olika sätt. (FY.7-9.1.7)

## Om Skolappar

Vågjakten är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Vågjakten körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Filer

```
app.js
icon.svg
index.html
kort.png
manifest.webmanifest
style.css
```

## Köra

Inga byggsteg – servera mappen som den är, t.ex. `python3 -m http.server`.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).

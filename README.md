# Tablut

Tablut is a learning app for children on [Skolappar](https://www.skolappar.org).

## Play it

**https://tablut.skolappar.org** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/tablut

> Tablut är brädspelet som Carl von Linné skrev ner i det lulesamiska området 1732. Kungen ska fly till kanten, anfallarna ska fånga honom. Lär dig steg för steg, spela mot Kotten eller en kompis. För åk 4–9, fungerar offline.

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

Tablut är brädspelet som Carl von Linné skrev ner i det lulesamiska området 1732. Kungen ska fly till kanten, anfallarna ska fånga honom. Lär dig steg för steg, spela mot Kotten eller en kompis. För åk 4–9, fungerar offline.

![Tablut](https://www.skolappar.org/images/e056e0df4c63bc3071c334d509b3d133.png)

**Spela:** https://tablut.skolappar.org · **På Skolappar:** [skolappar.org/app/tablut](https://www.skolappar.org/app/tablut) · öppen källkod (MIT)

## Läroplanen

Tablut är gjord efter svensk läroplan (Lgr22) men är ännu inte kopplad till ett visst centralt innehåll på Skolappar.

## Om Skolappar

Tablut är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Tablut körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

Det finns också en `Dockerfile` för att köra appen i en container.

## Rules as the app plays them

- 9 × 9 squares; king on the throne (centre) with 8 defenders; 16 attackers in four groups at the edges.
- Attackers begin (Linnaeus's notes do not settle who starts).
- Everyone moves like a rook. Only the king may stand on or pass the throne.
- Custodial capture: move so an enemy stands between two of yours, or between one of yours and the
  empty throne. The king helps capture. Moving between two enemies is safe.
- The king is taken by two attackers on opposite sides; next to the throne by attackers on his three
  other sides; on the throne by four (Linnaeus's original, not the 1811 translation).
- Defenders win when the king reaches any edge square. Attackers win when the king is taken.
  A side that cannot move loses. 75 moves each without a result: a draw.

## Test hook

```js
__tb.start('kotten', { mig: 1, niva: 'klurig' })  // mig 0 = attackers, 1 = defenders
__tb.state(), __tb.drag(), __tb.gor('76>49'), __tb.forslag('klurig'), __tb.tryck(cell),
__tb.lektionsDrag(), __tb.nasta()
```
Cells are 0–80 row by row; the throne is 40.

## AI levels

Negamax with alpha-beta (`ram.js`); evaluation in `spel.js`: material, attackers next to the king, the
king's free lines to the edge and his distance to it. Snäll: depth 1 with 40 % random moves. Klurig:
2 plies. Mästare: iterative deepening to 4 plies within 1.6 s.

## AI

The texts, rules and structure were written with AI (Claude) when the game was built, from the sources
on the teacher page, and ship ready in the app. Kotten's play is a plain game-tree search in the
browser; no AI service is called while a child plays and no child's data leaves the device.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).

# Tablut

The board game Carl Linnaeus wrote down in the Lule Sámi area of Lapland in 1732, as a school app in
the series **Världens spel**. Swedish text, for åk 4–9. Plain HTML/CSS/JS, no build step, no requests at
run time, works offline (`sw.js`). Meant for `https://tablut.skolappar.org/`.

The culture text is written carefully and marks what is uncertain (the name, the rules as
reconstructions, a record made by an outsider). **It has not been reviewed by a Sámi institution**; the
teacher page says it should be (Ájtte, Sametinget's education unit), and so should the Lule Sámi word
*gånågis*.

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

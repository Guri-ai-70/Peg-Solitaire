# Peg sparkle

The small amber sparkle that plays over a peg when it is jumped and removed. The game doesn't load anything from this
folder: it plays a sprite sheet embedded in `index.html` (`PEG_SPARKLE_SHEET`). This folder keeps the source and the
license so the sheet can be remade.

- `peg-sparkle.js`: the effect, a one-cell, 0.8 s version of pixelfx's `pickups/collect-burst`, in the
  amber palette of the Wood pegs.
- `LICENSE`, `NOTICE.md`: pixelfx's MIT license and attribution.

## Re-render the sheet

`peg-sparkle.js` imports pixelfx's core library, so it only runs inside a pixelfx checkout:

1. Copy `peg-sparkle.js` to `src/fx/pickups/peg-sparkle.js` in a pixelfx checkout.
2. `node tools/render.mjs pickups/peg-sparkle --sheet --all --zoom 4`
3. Look at `records/pickups/peg-sparkle/contact.png`, then base64-encode `peg-sparkle.png` and paste it into
   `PEG_SPARKLE_SHEET` in `index.html`.

If the frame count, frame size or column count changes, update `SPARK` in `index.html` to match
`records/pickups/peg-sparkle/peg-sparkle.json` (`meta.pixelfx`).

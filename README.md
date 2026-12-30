# Inkshift

Check a pair of colors in a browser, try a more readable shade, then test the same colors in a terminal. The app and command-line tool use one JavaScript module and have no external dependencies.

![Inkshift showing blue text on a pale alpine landscape with a 5.71 to 1 contrast ratio](preview.png)

## Try it in a minute

Open **index.html** in a current desktop browser. It works offline. No install or server is required.

1. Enter **#999999** as the foreground and **#FFFFFF** as the background. Normal text fails AA at 2.84 to 1.
2. Select **Adjust contrast** and choose the foreground option. The proposed **#767676** clears 4.5 to 1.
3. Use the pencil to try your own headline and copy. Swap the colors to reverse their roles.
4. Save a pair, then choose **Export**. Use CSS for a stylesheet or JSON for the command-line checker.

Saved pairs use browser-local storage when available. Moving the HTML file or clearing site data may make previously saved pairs unavailable. Export the combinations you want to keep. The app reads no remote resources. The link in the guide opens the W3C website if selected.

## Run a batch check

Use a current Node.js LTS release. Run these commands from the project directory.

```sh
node test/run.js
node check.js examples/pairs.json
node check.js examples/pairs.json --json
```

The example intentionally contains one failing caption. Replace its foreground with `#767676` and rerun to see all three pass. In a script, exit code **0** means all pairs pass, **1** means at least one falls short and **2** indicates invalid input or a file error.

The input is a nonempty JSON array. Each object needs a foreground and a background. The name is optional. The minimum defaults to 4.5 and accepts numbers from 1 to 21.

```json
[
  { "name": "Article body", "foreground": "#222", "background": "#fff", "minimum": 4.5 }
]
```

Suggestions in JSON are independent alternatives. Apply one change at a time and check again. A null suggestion means the target cannot be reached by changing only that side.

## What the numbers mean

| Text size | AA | AAA |
| --- | --- | --- |
| Normal | 4.5 to 1 | 7 to 1 |
| Large | 3 to 1 | 4.5 to 1 |

Large text starts at 18 pt (24 CSS px) or 14 pt bold (about 18.67 CSS px). Inkshift reports both sizes for the selected solid colors, independently of the sample text. The colored bar gives each threshold interval the same amount of space.

The engine converts 8-bit sRGB channels into linear light, calculates relative luminance and divides the lighter luminance plus 0.05 by the darker luminance plus 0.05. It tests the unrounded number and truncates the visible value to two decimal places. To find a suggestion, it samples the path toward white and black, then compares the first passing shades by squared RGB distance. It can miss visually closer colors outside those two paths.

Inkshift accepts opaque 3- or 6-digit hex colors. Gradients, alpha blending, images, actual font rendering and full-page accessibility require separate checks. The landscape is decorative.

See the W3C guidance on [minimum contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [enhanced contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html) and [relative luminance](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance).

## Explore the source

| File | Purpose |
| --- | --- |
| `contrast.js` | Hex parsing, luminance, contrast and color suggestions |
| `app.js` | Controls, live results, saved pairs and exports |
| `landscape.js` | Original SVG alpine illustration built from paths and seeded tree shapes |
| `index.html`, `styles.css`, `mark.svg` | Interface, responsive layout and logo |
| `check.js` | Batch input validation and terminal output |
| `test/run.js` | Engine and command-line regression tests |
| `bundle.js` | Portable HTML builder |

To create a standalone HTML copy after editing the source, run `node bundle.js demo.html`. Choose a new filename each time. The builder refuses to overwrite an existing file.

## Make it your own

Try adding a seventh preset in `app.js`. Choose a name and two hex colors, then check the new tile on a narrow screen. For an extension to the engine, add a regression case in `test/run.js` before changing the algorithm.

## License

[MIT](LICENSE)

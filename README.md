# Letterboxd Real Rating

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-f7df1e)
![No tracking](https://img.shields.io/badge/data%20collection-none-brightgreen)

A lightweight Chrome extension that shows the **unrounded Weighted Average** and the **real arithmetic average** on Letterboxd film pages, side by side.

![Screenshot of the extension on a Letterboxd film page](assets/screenshot.png)

## What it does

Letterboxd displays a single rating for each film, rounded to one decimal place. This extension adds a small block right below the ratings histogram with two numbers:

| Metric | Description |
|---|---|
| **Weighted Average** | Letterboxd's official rating, shown with two decimal places instead of being rounded. |
| **Real Average** | The plain arithmetic mean of all votes, calculated from the histogram. |

## Why it exists

Letterboxd's official rating is a *weighted* average, not a simple mean, and it is displayed rounded. The two numbers can differ noticeably, especially for films with polarized votes or an unusual distribution. This extension lets you see both at a glance.

## Installation

The extension is not on the Chrome Web Store, so you load it manually:

1. [Download the latest ZIP](https://github.com/souza-renan/letterboxd-real-rating/archive/refs/heads/main.zip) (or grab it from [Releases](https://github.com/souza-renan/letterboxd-real-rating/releases)) and extract it.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top-right corner).
4. Click **Load unpacked** and select the extracted folder (the one containing `manifest.json`).
5. Open any film page on [letterboxd.com](https://letterboxd.com) and look under the ratings histogram.

It should also work in other Chromium-based browsers such as Edge, Brave and Opera, using the same steps on their extensions page.

## How it works

The extension runs only on film pages (`/film/<slug>/`), not on subpages such as reviews or crew.

- **Weighted Average:** read from the tooltip of the rating link on the global ratings section (`Weighted average of X.XX`), falling back to the displayed text if the tooltip is missing.
- **Real Average:** the histogram has 10 bars, from 0.5★ to 5.0★ in steps of 0.5. The vote count of each bar is read from its tooltip, then calculated as:

  ```
  real average = Σ (votes × stars) / total votes
  ```

- Because the histogram loads dynamically, the script tries immediately and then watches the page with a `MutationObserver` until the data is available, then disconnects.
- The block is injected only once per page, and the script fails silently if the page layout is not what it expects.

## Project structure

```
letterboxd-real-rating/
├── manifest.json   # Manifest V3 configuration
├── content.js      # Content script: reads ratings, calculates, injects the block
├── styles.css      # Styles for the injected block (all classes prefixed with lrr-)
├── assets/         # Screenshot used in this README
├── LICENSE
└── README.md
```

## Privacy

- No data collection.
- No network requests.
- No extra permissions: the extension only runs a content script on `letterboxd.com`.
- No external libraries; everything is plain JavaScript.

## Limitations

- Depends on Letterboxd's current page structure. If the site changes its HTML, the extension may stop working until it is updated.
- If Letterboxd navigates between films without a full page reload, you may need to refresh the page to see the block.

## Contributing

Issues and pull requests are welcome. If the block stops showing up on a film page, please open an issue with the film URL and your browser version.

## Disclaimer

This is an unofficial project and is not affiliated with, endorsed by, or connected to Letterboxd.

## License

[MIT](LICENSE)

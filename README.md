# kittisakjitmon-tech.github.io

Source for my portfolio: **https://kittisakjitmon-tech.github.io**

[![Flip-dot sign that reads Kittisak Jitmon, full stack developer](public/og.png)](https://kittisakjitmon-tech.github.io)

A single page in Thai and English, built with Vite, [three.js](https://threejs.org) and [anime.js](https://animejs.com). No framework.

## What is on the page

- **Flip-dot board.** The sign at the top is a three.js `InstancedMesh` of two-sided discs, modelled on the flip-dot price signs at gas stations. Text is laid out with a 5x7 dot font, each disc flips on its diagonal, and the board reacts to the pointer (move to flip, click for a ripple). It renders only when something changes and pauses when off screen.
- **Ticker.** A second, thinner board scrolls the stack as one line of dots.
- **BOS illustration.** A drawn back-office dashboard and POS with sample data: tanks fill, the sale total counts up and the POS goes offline and syncs. The real screens are private.
- **Totalizer wheels.** The BOS numbers roll in like the mechanical counter on a fuel pump.
- **Architecture diagram and release pipeline** for BOS, the back-office and POS platform I build at KGH Logistics and Supply. The pipeline animation is an illustration, not a live build.
- **Receipt.** The contact section prints a POS receipt.
- **Timeline.** The experience rail fills as the page scrolls.

anime.js drives the DOM motion (page-load sequence, illustration, wheels, diagram, pipeline timeline, receipt) and supplies the easing for the disc flips.

## Project layout

```
index.html              page shell, theme and language bootstrapping
src/content.js          all copy, English and Thai
src/render.js           HTML templates
src/motion.js           anime.js animations
src/board/flipboard.js  the three.js flip-dot board
src/board/font5x7.js    dot font and text layout
src/styles.css          styles, light and dark themes
```

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes the static site to `dist/`.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages.

## Accessibility

Keyboard focus is visible, the board is hidden from assistive technology (the same information is in the page text), and `prefers-reduced-motion` turns the animations off.

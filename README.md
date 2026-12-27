# kittisakjitmon-tech.github.io

Source for my portfolio: **https://kittisakjitmon-tech.github.io**

[![Flip-dot sign that reads Kittisak Jitmon, full stack developer](public/og.png)](https://kittisakjitmon-tech.github.io)

A home page and a small blog in Thai and English, built with Vite, [three.js](https://threejs.org) and [anime.js](https://animejs.com). No framework.

## What is on the page

- **Flip-dot board.** The sign at the top is a three.js `InstancedMesh` of two-sided discs, modelled on the flip-dot price signs at gas stations. Text is laid out with a 5x7 dot font, each disc flips on its diagonal, and the board reacts to the pointer (move to flip, click for a ripple). It renders only when something changes and pauses when off screen.
- **Screenshot wall.** The Work section is one roadside sign in three.js. Screenshots are cut across square tiles that turn on their diagonal; scrolling flips the sign to the next project, brushing over it peeks at the next screen, and a click ripples the whole sign over. The dot strip under it spells the project name.
- **Blog.** Eight short posts about how the work was built. Each cover is laid out by hand in HTML and CSS.
- **Ticker.** A second, thinner board scrolls the stack as one line of dots.
- **BOS illustration.** A drawn back-office dashboard and POS with sample data: tanks fill, the sale total counts up and the POS goes offline and syncs. Screenshots of BOS, KodKhai and the orders app in the Work section are filled with sample data.
- **Totalizer wheels.** The BOS numbers roll in like the mechanical counter on a fuel pump.
- **Architecture diagram and release pipeline** for BOS, the back-office and POS platform I build at KGH Logistics and Supply. The pipeline animation is an illustration, not a live build.
- **Receipt.** The contact section prints a POS receipt.
- **Timeline.** The experience rail fills as the page scrolls.

anime.js drives the DOM motion (page-load sequence, illustration, wheels, diagram, pipeline timeline, receipt) and supplies the easing for the disc flips.

## Project layout

```
index.html              page shell, theme and language bootstrapping
src/content.js          all copy, English and Thai
src/work.js             projects in the Work section: text, links, screenshots
src/render.js           HTML templates for the home page
src/showcase.js         links scrolling and buttons to the screenshot wall
src/chrome.js           header shared by every page: language, theme, progress bar
src/motion.js           anime.js animations
src/board/flipboard.js  the three.js flip-dot board
src/board/flipwall.js   the three.js screenshot wall
src/board/font5x7.js    dot font and text layout
src/blog/posts.js       blog posts, both languages
src/blog/covers.js      one cover per post
scripts/blog-plugin.mjs Vite plugin that writes blog/ (gitignored), sitemap.xml and robots.txt
src/styles.css          base styles, light and dark themes
src/show.css            Work section and blog cards
public/shots            screenshots, 1440x900 WebP
public/og               share images, one per post
```

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes the static site to `dist/`.

## Add a blog post

1. Add the post to `src/blog/posts.js` in both languages.
2. Draw its cover in `src/blog/covers.js` and `src/blog/covers.css`.
3. Optional: put a share image at `public/og/<slug>.jpg`. Without one, the site image is used.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages.

## Accessibility

Keyboard focus is visible, the board is hidden from assistive technology (the same information is in the page text), and `prefers-reduced-motion` turns the animations off. With it on, or without WebGL, the screenshot wall becomes ordinary pictures with captions.

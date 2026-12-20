<p align="center">
  <img src="public/branding/favicon.svg" width="72" alt="SONIQ symbol">
</p>

<h1 align="center">SONIQ</h1>

<p align="center"><strong>Hear beyond ordinary.</strong></p>

<p align="center">
  An immersive storefront for a premium audio brand, built around one real-time 3D headphone.<br>
  Project 003 by <a href="https://www.instagram.com/harsh_design.studio/">Harsh Design Studio</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-09090B?logo=react&logoColor=00F5D4" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-8-09090B?logo=vite&logoColor=8B5CF6" alt="Vite 8">
  <img src="https://img.shields.io/badge/Three.js-r187-09090B?logo=threedotjs&logoColor=F5F5F7" alt="Three.js r187">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-09090B?logo=tailwindcss&logoColor=00F5D4" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/GSAP-3-09090B?logo=gsap&logoColor=F5F5F7" alt="GSAP 3">
</p>

![SONIQ homepage with the X1 headphones inside the headline Feel every frequency](social-media/soniq/source/assets/hero.jpg)

## Overview

One headphone travels through the whole homepage. It turns as you scroll, moves in for close-ups, comes apart into its components and changes colour on request. Behind it is a complete shopping experience, from discovery to an order summary.

The site is frontend only. There is no backend, database, API key or payment gateway to set up.

| | |
| --- | --- |
| ![X1 separated into labelled parts](social-media/soniq/source/assets/anatomy.jpg) | ![3D configurator with X1 in Electric Violet](social-media/soniq/source/assets/configurator.jpg) |
| **Exploded view.** Six assemblies, driven by scroll or by hand. | **Configurator.** Four colours, three finishes, two cushions and three lighting setups. |
| ![Live frequency spectrum and equaliser](social-media/soniq/source/assets/sound.jpg) | ![SONIQ product collection with filters](social-media/soniq/source/assets/shop.jpg) |
| **Sound.** A live spectrum and five-band equaliser over original audio. | **Shop.** Filters, search, comparison, wishlist, bag and checkout. |

## Features

- **Scroll-driven 3D story** that uses a single canvas for the whole homepage
- **Procedural models** for all eight products, with no downloaded 3D files
- **Interactive sound** made with the Web Audio API, which plays only when asked
- **Noise cancellation, transparency and standard modes**, illustrated in picture and sound
- **Full shopping flow** with the bag, wishlist and preferences saved on the device
- **Responsive layouts** composed separately for phones and desktops
- **Accessible by design**, with keyboard navigation, reduced motion and still images when WebGL is unavailable

## Getting started

You need [Node.js](https://nodejs.org/) 20.19 or later in the 20 series, or 22.12 and newer.

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Builds for production into `dist/` |
| `npm run preview` | Serves the production build |
| `npm test` | Tests pricing, search, filters, checkout and battery figures |
| `npm run render` | Renders the product images again from the 3D models; needs Google Chrome |

When you host `dist/`, send unknown paths to `index.html` so product links work on reload.

## Built with

| Area | Tools |
| --- | --- |
| Interface | React, React Router, Tailwind CSS, Lucide |
| 3D | Three.js, React Three Fiber, Drei, Postprocessing |
| Motion | GSAP ScrollTrigger, Motion, Lenis |
| State | Zustand with LocalStorage |
| Build | Vite |

## Project structure

```text
src/
  pages/        One file per route
  sections/     The homepage story, in order
  components/   Shared interface, product, shopping and animation components
  three/        Models, materials, lighting, scenes and camera
  data/         Product catalogue, specifications, FAQ and logo geometry
  store/        Bag, wishlist, configuration and preferences
  utils/        Audio engine, pricing, search and checkout logic
public/         Logos and rendered product images
scripts/        Tools that regenerate the logos and product images
social-media/   Instagram carousel and reel
```

To change products or prices, edit `src/data/products.js`. Every page reads from it. Prices are stored in paise.

## How it works

- **Models** are lofted and swept from profiles in `src/three/geometry.js`.
- **Homepage poses** live beside each section. `src/three/stage.js` blends between them from the scroll position, so jumping anywhere on the page lands correctly.
- **Lighting** is built from soft boxes in code. No HDR files are used.
- **Slower devices** get fewer triangles, a lower pixel ratio and no post-processing. Canvases stop drawing when they are off screen.

After changing a model or palette, run `npm run render` to refresh the images. Add a pattern to limit it, such as `npm run render -- "air-"`. After changing `src/data/brand.js`, run `node scripts/make-branding.mjs` to rewrite the logo files.

## Campaign

- [Instagram reel](social-media/soniq/reel): a 35-second film made with Remotion, using the same 3D model
- [Instagram carousel](social-media/soniq/instagram-carousel): ten slides, with a caption and alternative text

## Good to know

- SONIQ is a fictional brand. Its specifications are authored for this project and are not measurements.
- Sound and noise cancellation features are illustrations made with synthesised audio.
- Checkout saves an order summary on the device. It takes no payment and sends nothing.
- The newsletter form saves a preference on the device only.
- The footer's social links open each network's home page. Update `SOCIAL` in `src/components/layout/Footer.jsx`.
- Before launch, set the full address of the sharing image in `index.html`. Some networks do not accept relative paths.

## Credits

Designed and developed by **Harsh Gahankar**, [Harsh Design Studio](https://www.instagram.com/harsh_design.studio/).

The logos, 3D models, product images and audio are original to this project. Space Grotesk, Inter and IBM Plex Mono are used under the SIL Open Font License. Icons are from [Lucide](https://lucide.dev/) under the ISC licence.

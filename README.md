# ReMDX

Create beautiful minimalist presentations with React & MDX.

## Example Presentations

- [Building Scalable Applications](https://scalable-apps.nakazawa.dev): [source code](https://github.com/nkzw-tech/building-scalable-applications-talk)
- [Dev Velocity Presentation](https://dev-velocity.nakazawa.dev/): [source code](https://github.com/nkzw-tech/dev-velocity-talk)
- [Turn Based AI Presentation](https://turn-based-ai.nakazawa.dev/): [source code](https://github.com/nkzw-tech/turn-based-ai-talk)

## Setup

New presentations use [Apollo](https://design.nakazawa.tech/) by default. Slides follow the system appearance. Move the pointer to the top right or tab to Appearance to switch between System, Light and Dark.

```bash
npm init remdx
curl -fsSL https://vite.plus | bash
vp install
vp dev
```

### Custom Setup

See the [Example Deck](examples/tokyo) to get started with adding ReMDX to your project:

```bash
vp add @nkzw/design @nkzw/remdx @nkzw/vite-plugin-remdx
vp add -D @vitejs/plugin-react oxc-transform-react
```

`vite.config.ts`:

```js
import remdx from '@nkzw/vite-plugin-remdx';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  plugins: [remdx(), react({ compiler: true })],
});
```

`index.html`:

```html
<div id="app"></div>
<script type="module">
  import { render } from '@nkzw/design/remdx';

  void render(document.getElementById('app'), import('./slides.re.mdx'));
</script>
```

Then create your `slides.re.mdx` and start the dev server via `vp dev`.

To adopt Apollo in an existing presentation, install `@nkzw/design`, remove the `@nkzw/remdx/style.css` import and switch the renderer import as shown above. For a fixed appearance, pass `{ appearance: 'dark', appearancePicker: false }` as the third argument to `render`. You can keep using the standalone renderer from `@nkzw/remdx` with your own styles.

## Usage

- Individual slides are separated by three dashes: `---`.
- Front matter blocks can be inserted at the top of a slide and separated from the slide content by two dashes: `--`. The theme can be set via `theme: <name>`, and background images can be set via `image: <url>`, referring to images in the `public/` folder.
- You can export a set of HTML and custom components using `export { Components } from './Components'`. The `Components.tsx` file should export an object with component names mapping to their implementation as default export.
- Export `Themes` and `Transitions` from the deck to override Apollo’s defaults. Set `transition: none` in slide front matter to skip the reveal on that slide.
- Apollo uses Fira Code for code blocks and switches syntax highlighting with the presentation’s appearance.
- The inbuilt image component used for inline images via Markdown syntax (for example: `![Tokyo in the Dark](dark.jpg?height=60vh&borderRadius=20px)`) can be styled by passing CSS properties to the query string.
- If you are using ReMDX for presentations and you like it, please add a slide or note at the end saying "Made with [ReMDX](https://github.com/nkzw-tech/remdx)". If you can, share the source of your slide deck with the community.

### Slide URLs

Slides use paths such as `/slide-1` and `/slide-8`; slide numbers start at one. ReMDX keeps these paths in sync with navigation and browser back/forward. Opening the deck root selects the first slide; links beyond the deck's length select the last slide.

Old query and step links such as `?slideIndex=7&stepIndex=2` and `/slide-8/step-final` still open and are replaced with `/slide-8` without adding a history entry. Slides currently have no built-in reveal steps, so unsupported step positions normalize to zero before navigation. Decks hosted in a subdirectory keep their prefix, for example `/talk/slide-8`. Configure your host to serve the deck's `index.html` for slide paths so direct links and reloads work; Vite's SPA dev server handles this automatically.

### Presentation controls

Use Right, PageDown, or Space to advance; Left, PageUp, or Shift+Space to go back; Home and End to jump to the first and last slides. Presentation keys prevent page scrolling and leave inputs, editable content, buttons, links, and other interactive controls alone. Modified shortcuts and keys already handled by your components also keep their normal behavior.

Call `useDeck()` anywhere inside a `<Deck>`, including slide content and custom containers, to build your own navigation:

```tsx
import { useDeck } from '@nkzw/remdx';

function Navigation() {
  const { slideIndex, slideCount, previousSlide, nextSlide, goToSlide } = useDeck();
  return (
    <nav>
      <button disabled={slideIndex === 0} onClick={previousSlide}>
        Back
      </button>
      <button disabled={slideIndex === slideCount - 1} onClick={nextSlide}>
        Next
      </button>
      <button onClick={() => goToSlide(0)}>First slide</button>
    </nav>
  );
}
```

The hook also exposes navigation `direction` (`1`, `-1`, or `0`). `goToSlide()` takes a **zero-based index**, clamps indices to the deck bounds, and rejects values that are not safe integers. Custom navigation uses the same transitions and browser history as the keyboard controls.

### Slide lifecycle

Call `useSlide()` inside a slide or its custom container to control animations, media, and other work:

```tsx
import { useSlide } from '@nkzw/remdx';

function Demo() {
  const { isActive } = useSlide();
  return <Terminal running={isActive} />;
}
```

The hook returns the slide's zero-based `slideIndex`, `isActive`, `isEntering`, `isExiting`, and navigation `direction` (`1` forward, `-1` back, `0` on initial load). `isActive` becomes true as soon as the slide is selected, including during entry. The transition flags remain true only while their respective animations play; immediate switches and reduced motion leave both false. To keep a demo running through its departure, use `isActive || isExiting`.

Slides stay mounted when hidden, so pause timers, media, and rendering when inactive. Calling the hook outside a `<Slide>` throws an explanatory error.

### Directional slide animations

All transitions use the Web Animations API. Each phase has `keyframes` and optional timing `options`; keyframes can be shared or differ for forward and back navigation:

```tsx
import type { SlideTransition } from '@nkzw/remdx';

export const Transitions = {
  reveal: {
    enter: {
      keyframes: {
        forward: [
          { opacity: 0, transform: 'translateX(32px)' },
          { opacity: 1, transform: 'none' },
        ],
        back: [
          { opacity: 0, transform: 'translateX(-32px)' },
          { opacity: 1, transform: 'none' },
        ],
      },
      options: { duration: 500, easing: 'cubic-bezier(0.18, 0.8, 0.18, 1)' },
    },
    leave: {
      keyframes: [
        { opacity: 1, filter: 'blur(0)' },
        { opacity: 0, filter: 'blur(8px)' },
      ],
      options: { duration: 360, easing: 'cubic-bezier(0.4, 0, 0.7, 1)' },
    },
  },
} satisfies Record<string, SlideTransition>;
```

Export this object from your deck and select `transition: reveal` in a slide's front matter, or pass a transition directly to `<Deck>` or `<Slide>`. A slide transition replaces the deck transition completely. Use `{}` or `Transitions.none` for an immediate switch; omit a phase to skip that animation. The default timing is 500 ms with `cubic-bezier(0.18, 0.8, 0.18, 1)`. Playback uses `fill: both` and releases animated styles on completion, so keyframes should end at the slide's normal appearance.

The outgoing slide stays visible until its animation finishes. Incoming slides with an entrance animation appear above it; without an entrance animation, they appear beneath it so `leaveOnly` can reveal them. Inactive slides are hidden from assistive technology and cannot receive interaction. Navigation cancels interrupted animation; initial loading and reduced motion switch immediately, including when reduced motion is enabled during playback. Within-slide steps and transition object changes do not interrupt playback. Browser history determines direction from the destination. The built-in `default`, `transformRight`, `leaveOnly`, `opacity`, and `none` presets use this same engine.

This replaces the React Spring transition API. Move the old `from` and `enter` styles into `enter.keyframes`, and the departure styles into `leave.keyframes`. Directional keyframes belong under `keyframes.forward` and `keyframes.back`; timing belongs under each phase's `options`. The earlier nested `animation` wrapper is no longer used.

## Releasing

Update the root and package versions together, commit to `main`, and push a matching `vX.Y.Z` tag.
The [Publish workflow](.github/workflows/publish.yml) checks the versions, builds and tests the packages,
then publishes `create-remdx`, `@nkzw/remdx`, and `@nkzw/vite-plugin-remdx` to npm.

## Context & Decisions

### Prior Art

ReMDX was inspired by:

- [mdx-deck](https://github.com/jxnblk/mdx-deck)
- [Spectacle](https://github.com/FormidableLabs/spectacle)
- [Slidev](https://github.com/slidevjs/slidev/)

The core of ReMDX is a lean fork of Spectacle. `create-remdx` is based on Slidev. I'd like to thank the authors of the above tools for their awesome work.

### Why ReMDX?

All three of the above solutions fall short in some way. Some are a bit outdated, and some have too much cruft or are slow. Slidev is modern but only works with Vue instead of React. I wanted to build a fast MDX-based slide deck tool on top of Vite+ that uses React and only supports a minimal set of features.

### ReMDX does not have feature XYZ!

That's not a question. Fork it, build it, and submit a PR.

### Opinions

- **Basics:** React + Markdown together is a great way to make technical JavaScript presentations.
- **Minimal:** ReMDX has few features. If you'd like to add new features, please fork it and consider sending a Pull Request.
- **Composable:** ReMDX doesn't box you in. Bring your design system or use Tailwind to lay out your slides.

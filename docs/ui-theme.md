# ClassQuest UI theme

## Direction

ClassQuest and MathQuest share an Ocean Dawn visual language: trustworthy
deep-ocean blue/teal for primary actions, soft cool surfaces for reading, and
small warm amber moments for XP and achievement feedback. The palette is calm
enough for teacher workflows and still gives students a clear sense of progress.

## Responsive entry actions

The public landing page keeps the three most important paths visible:

- **Start Teaching** → `/register`
- **Join Class** → `/register`
- **Login** → `/login`

Desktop users see the three actions in the header and hero. On narrow screens,
Login stays in the header while the hero actions become full-width stacked
buttons so they remain easy to tap.

## Motion rules

- Hero and feature content uses a short fade-up entrance with staggered delays.
- The quest preview uses a restrained progress animation and a slow floating
  status badge.
- Cards lift only a few pixels on hover; motion does not communicate required
  information by itself.
- `prefers-reduced-motion: reduce` disables the CSS animations and hover
  transforms.

The Flutter app follows the same rule through `MotionFadeSlide` and
`MediaQuery.disableAnimations`.

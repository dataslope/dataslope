# Shared UI components

Buttons, inputs, tables and other shared pieces, together with the animated ones
that came from [Magic UI](https://magicui.design) (`Ripple`, `BorderBeam`,
`ShimmerButton`, …).

Each component is one `.tsx` file with a `.module.css` file beside it. There is
no Tailwind: every style is ordinary CSS.

## How the styles fit together

- **A component's own styles go in `@layer components { … }`.** Styles outside a
  layer always win over it, so a `className` passed in from a page overrides the
  component's defaults without `!important`.
- **`cn()`** (`@/lib/utils`) joins class names and skips the falsy ones.
- **Colors come from variables**: `--ds-*` for the brand and gray ramps
  (`app/brand.css`), `--ui-*` for roles such as `--ui-border` and `--ui-muted`
  (`app/tokens.css`). The `--ui-*` roles change with the theme by themselves;
  for anything else, write a `:global(.dark) .name` rule.
- **Keyframes live in the module that uses them**, with a
  `prefers-reduced-motion` rule that turns the animation off.

## The base reset

`app/reset.css` removes the browser's default margins, borders and form
styling, and the components expect it. A page outside the lessons imports it
once:

```tsx
import "@/app/reset.css";
```

The lessons get the same reset from Fumadocs (`app/docs.css`).

## Adding a Magic UI component

Magic UI publishes its components with Tailwind classes. Copy the markup from
<https://magicui.design>, move the classes into a `.module.css` file as plain
CSS, and add the component's `@keyframes` to the same file.

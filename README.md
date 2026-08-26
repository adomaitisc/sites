# Slides

A slide-deck gallery built with Vite and React.

## Getting Started

```bash
bun install
bun run dev
```

## Building For Production

```bash
bun run build
bun run preview
```

## Testing

This project uses [Vitest](https://vitest.dev/) for testing:

```bash
bun run test
```

## Styling

This project uses [Tailwind CSS](https://tailwindcss.com/) for styling.

## Linting & Formatting

This project uses [eslint](https://eslint.org/) and [prettier](https://prettier.io/):

```bash
bun run lint
bun run format
bun run check
```

## UI components

This project uses [Base UI](https://base-ui.com/react) for accessible primitives. Compose them in `src/components/ui/` or feature folders as needed.

## Structure

- `src/main.tsx` — app entry point, mounts `<View />` into `#root`.
- `src/components/gallery/` — the slide gallery (rail, minimap, frame) and the slides themselves, under `slides/`.
- `index.html` — the Vite entry HTML.

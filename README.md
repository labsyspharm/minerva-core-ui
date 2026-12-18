# Minerva

Minerva is a web app for viewing large microscopy images and building guided stories around them. A story is a sequence of views with text and annotations. Export it as static files and host it anywhere.

**[Open Minerva](https://app.minerva.im)** · [Example story](https://app.minerva.im/?src=https://lsp-private-data.s3.amazonaws.com/Minerva/CRC01/document.json)

[![Minerva editing a 40-channel CyCIF image of colorectal cancer](docs/screenshot.jpg)](https://app.minerva.im/?src=https://lsp-private-data.s3.amazonaws.com/Minerva/CRC01/document.json)

## Making a story

1. Open an OME-TIFF (file or URL) or a DICOMweb series.
2. Group channels and set their colors.
3. Add waypoints. Each one saves a view with text and annotations.
4. Press play to preview.
5. Export. Images are compressed into Minerva's own format. Host the folder anywhere (e.g. S3, Github Pages).

## Opening by URL

`?src=` opens a story, OME-TIFF or DICOMweb series:

```
https://app.minerva.im/?src=https://example.org/my-story/document.json
```

`src` must come last. Add `mode=present` before it to open the preview. Remote files need CORS.

## Development

```bash
pnpm install
pnpm dev       # https://localhost:5173
pnpm demo      # dev server with the example story
pnpm test      # Vitest
pnpm lint      # Biome
pnpm format    # Biome
pnpm pages     # build the app (dist/) and player (bundle/)
pnpm preview   # build and serve on port 2021
pnpm build     # library build (build/)
```

Git hooks run Biome on commit and `tsc` on push.

UI is in `src/components`, logic in `src/lib`, and the standalone player in `src/player`. The story format is defined in [`documentSchema.ts`](src/lib/stores/documentSchema.ts).

## Deploys

- `main` → [demo.minerva.im](https://demo.minerva.im)
- Pull requests → `demo.minerva.im/pr-preview/pr-<number>/`
- Date tags like `2026.12.17` → [app.minerva.im](https://app.minerva.im)

Exported stories load the player from npm at the `package.json` version, so publish that version first.

## License

MIT. Made at the [Laboratory of Systems Pharmacology](https://labsyspharm.org), Harvard Medical School.

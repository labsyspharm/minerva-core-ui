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

## 3D volumes (experimental)

Stories can also be built on a 3D Imaris volume: paste an `.ims` URL (served
with CORS and HTTP `Range` support) into **Image URL**, e.g.
`https://lsp-public-data.s3.amazonaws.com/yapp-2023-3d-melanoma/LSP22408.ims`,
open it with `?src=`, or choose or drop a local `.ims` file. Exporting a story
on a local file copies it into the story folder, so host that folder where
`Range` requests work.
[kiln-render](https://github.com/simonwarchol/kiln-render) renders it with
WebGPU. Waypoints save the 3D view (camera, clip box, render mode, density,
depth fade), and exporting a 3D story can train Gaussian splats (one PLY per
channel in `splats/`) that the published story plays without streaming voxels.

kiln-render comes from [the fork](https://github.com/simonwarchol/kiln-render)
at a pinned commit, built on install. To update it, push Kiln and change the
commit in `package.json` and in `pnpm-workspace.yaml`'s
`onlyBuiltDependencies`; to work on both at once, `pnpm link ../kiln-render`.
The 3D story player isn't on npm yet, so exports copy this build's player
(`bundle/`, set by `VITE_STORY_BUNDLE_URL` in `.env`): run `pnpm run pages`
after changing the app.

## License

MIT. Made at the [Laboratory of Systems Pharmacology](https://labsyspharm.org), Harvard Medical School.

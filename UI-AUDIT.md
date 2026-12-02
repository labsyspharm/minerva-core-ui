# UI consistency audit

Audit of every UI area against the conventions settled on the `drag-and-drop-rework` branch, looking for inconsistencies, chances to use shared components, redundant code and dead code. Eight read-only agents ran it on 2026-12-01: seven covered one area each, and one swept the whole app by pattern.

**173 findings.** The areas' own estimates add up to about 10,600 removable lines. Many issues were found by two to four agents, so the real total is well below that sum. Line counts are the auditors' estimates, and the line numbers in the details reflect the code at audit time.

## Branch scope: most of this pass is parked (2026-12-02)

The pass reached well beyond what `drag-and-drop-rework` is for. The branch's working tree now holds only drag and drop and the Images tab, plus the shared pieces those two use. Everything else was reverted to HEAD and is parked for its own branch. The Status section below describes the full pass as it ran. Results for the Story tab, annotations, title bar, library, player, viewer and app shell are **not on this branch any more**.

**Where the full pass is:** the local branch `ui-consistency-pass` (commit `cdffe175`, never pushed). It's one commit on top of `b59c5257` and holds the whole working tree as it was before the trim, this file included. To bring an area back on a new branch:

```bash
git checkout -b ui-consistency b59c5257
git checkout ui-consistency-pass -- <paths>
```

Or view one area's changes: `git diff b59c5257 ui-consistency-pass -- <paths>`.

**Kept here** (about +2,240 / −2,510 lines in `src` against HEAD):
- **Images tab:** `authoring/imagesTab/*`, including the new `ChannelMenu.tsx` and the removed `ChannelSearch`, `ImageEye.module.css`, and the tab's own `AnchoredPopover`/`MoreMenu`.
- **Drag and drop:**
  - `shared/DragDrop.*` (`onDrop` now gets dnd-kit's `over`; innermost-target collisions; the grip class)
  - `channelState.ts`'s `addToGroup(…, before)` and `moveInGroup`
- **Shared pieces the Images tab uses:**
  - `TruncatedName` (replaces `ScrollName`), `AnchoredPopover` and `MoreMenu`, all moved to `shared/`
  - `channel/ChannelEditor.*`, the merge of `ChannelRow` and `ChannelEditorPopover`; only the Images tab used them
  - `ChannelContrastEditor` and `NumberField`, used only by `ChannelEditor`
  - `ChannelVisibilitySwatch` (the 24px eye; see below)
  - `minervaTheme.quietRow`/`.bare` and the `--control-ink` hook
  - icons `eye`, `eye-off`, `trash`, `search`
- **Upload:** the version from before the pass's area packages. It keeps the image-row work you asked for in this session (order, the narrower name column, the eye last) and the shared foundation's tweaks.

**Small changes to otherwise-reverted files**, so they work with what's kept:
- `WaypointsList` and `ItemList`: their drop handlers take `over` instead of `overId` (the `DragDrop` API).
- `ChannelEditor`: uses HEAD's `ColorPickerPopover` (`position` from `colorPickerAnchorPosition`) and HEAD's `featureTableRowExtras`, and reads `useAuthorChannelNav` (the pass had renamed it `useChannelEditing`).
- `ImagesTab`: the image line's search and eye share Upload's `renderImageHeaderExtra` slot again, with the eye in `.imageEyeCell`.

**Kept, and used once outside the Images tab:** the shared eye (`ChannelVisibilitySwatch`) is now a 24px row button with SVG icons. With the legend and annotation list back at HEAD, they draw their own eyes again. The only other user is `FeatureTable`'s class rows, which show in the Images tab's mask editor and in the Story tab's waypoint class views.

**Parked on `ui-consistency-pass`**, by area (each finding's "Result" paragraph further down still describes it):

| Area | Paths | What's parked |
|---|---|---|
| Story tab | `authoring/waypoints/*`, `StoryAuthorOverflowMenu.tsx`, `shared/TabBar.tsx`, `shared/panel/CompactHeader.*` | Waypoint names on `TruncatedName`; Title field and Jump removed; Back as a text button; channel-group picker on `AnchoredPopover`; dead modes removed from `WaypointAnnotationEditor`/`WaypointContentEditor`; `TabBar` deleted |
| Title bar | `StoryTitleBar.*`, `DocumentUndoControls.*` | The title renames in place (`TruncatedName`); the undo controls folded in; the wrap fix for long titles |
| Annotations and drawing | `LayersPanel.*`, `ToolSubmenu.*`, `shared/common/ItemList.*`, `shared/tools/*`, `viewer/layers/DrawingOverlay.*` → `authoring/waypoints/` | `ItemList` folded into `LayersPanel`; drag by grip only; shared eye last; quiet rows; text as a second line; "Annotation group N"; two-click lines stored like dragged ones; `ToolSubmenu` on `AnchoredPopover`; `ActionButtons`/`EditableText`/`EditModeSwitcher` deleted |
| Legend and channels | `channel/ChannelLegend.*`, `ChannelGroups.*`, `ChannelPanel.*`, `FeatureTable.*`, `ColorPickerPopover.*` | Legend rows and feature-table rows on the shared eye and quiet rows; `ColorPickerPopover` on `AnchoredPopover` (callers keep no position or color state); `ChannelPanel` takes `shown` |
| Library | `library/*` | Titles on `TruncatedName`; build info as a row button; the always-visible "Delete story" trash |
| Player | `playback/*`, `player/*`, `shared/StorySpines.tsx` | The author view's layout reused; TOC restores the group; the narrow-viewer and "End" fixes |
| Viewer | `viewer/ImageViewer.*`, `ImageArrangeToolbar.*`, `viewer/layers/LoadingWidget.tsx` | Info panel on `AnchoredPopover`; `TileSpinner`; `NumberField` in the arrange toolbar; `LoadingWidget` deleted |
| App shell and loading | `Main.tsx`, `index.tsx`, `AuthorSidebar.*`, `shared/FileHandler.tsx`, `lib/persistence/useImageFileHandle.ts`, `router/appRouter.tsx`, `lib/stores/appStore.ts`, `lib/stores/documentUndo.ts`, `lib/imaging/viewerLayers.ts`, `lib/imaging/histogramLazy.ts`, `lib/sam2/*` | `FileHandler` → `useImageFileHandle`; `groupNames` removed; `AuthorChannelNav` → `ChannelEditing` provided by `Main`; store and layer dead code removed |
| Upload and import | `shared/Upload.*` (the pass's later version), `shared/ImportOverlay.*` | Add/replace/locate fly-outs on `AnchoredPopover`; the import dialog as a native `<dialog>` portaled to the body; the unused loaded-source summary and `fileName` label removed; "Delete image"; 13px names |
| Shared foundation | `PanelButtons.tsx`, `ChevronIcon.*`, `common/PlusIcon.tsx`, `common/TrashIcon.tsx`, `icons/close.svg`, `icons/info.svg`, `icons/table.svg`, `icons/toc.svg`, `icons/jump-to-view.svg`, `icons/minus.svg`, `panelShared.module.css`, `minervaTheme.global.css`, `shapes/shapeModel.ts` | `PanelButtons` on one base button; `ChevronIcon` as one class plus `rotate`; the one icon set; CSS trims; `lineToPolygon` deleted |

The "Needs your call" decisions further down still stand. Most of them are about the parked areas.

## Status

**Everything planned has run (2026-12-02); nothing is committed. Since then the branch has been trimmed: see "Branch scope" above.** The branch's working tree is about 5,400 lines smaller than HEAD (+6,170 / −11,530, counting new files), and this run accounts for about 4,800 of that. Type-check passes, and biome shows only the five old `composes` errors in `minervaTheme.module.css`.

**How it ran:**
1. The shared foundation, F1 and F2 (collapsed below).
2. Six area agents in parallel, each owning its files outright: Story tab; annotations and drawing; Images tab and Upload; channels and legend; playback and library; viewer and shell.
3. Two cross-area agents, one after the other.
4. Three read-only reviewers, diffing against a snapshot taken before the run.
5. One fixer for what the reviewers confirmed.

**The 95 planned findings:**
- 83 done
- 11 mostly done (an optional part left; see "Not done" below)
- 1 skipped: moving the image row out of Upload (high risk, and the plan allowed skipping it)

The 51 findings marked "Needs your call" were not touched.

**Checked in the browser pane.** This ran on your dev server with the test story; nothing in the story changed, and H&E is the open group again.
- **Images tab:**
  - group lines; "+N" opens and folds back
  - hover boxes; add-list tiles keep their ✓/+ under the pointer
  - the ⋯ menu and the color picker
  - contrast fields: text is selected on focus, and Escape restores
- **Story tab:**
  - waypoint rows and their name boxes
  - the detail header and the channel-group picker
  - the annotation list
  - the tool menus: arrow keys and Escape
- The story title's rename, Story preview with its legend, and the library.
- No console errors.

**Fixed after review.** From the reviewers (all 11 confirmed and fixed):
- The import dialog couldn't be clicked with the panel collapsed. Pressing Escape twice while busy force-closed it.
- On a waypoint row, the whole-name box opened anywhere on the row and could cover Update viewport.
- The waypoint detail's name couldn't be renamed from the keyboard.
- Hovering an add-list tile hid its ✓/+.
- A contrast field put back an old limit on blur after an auto-fit.
- The viewer info panel stole focus while open.
- In the player:
  - an empty band under a narrow viewer with no nav
  - "Couldn't" shown twice
  - the contents button didn't restore the current waypoint's group
  - "End" didn't line up with "Next"

From the browser pass:
- A menu whose items are all disabled (H&E's ⋯) ignored Escape. `AnchoredPopover` now focuses itself when it holds nothing to focus.
- The story title's hover box ran off the window and over ▶. It now wraps under the title, no wider than the title.
- `lineToPolygon` was deleted; it had no callers left.

**What you'll notice:**
- **Story tab:**
  - Waypoint names use the shared hover box and rename in place (pencil or F2).
  - The detail's Title field and the Jump button are gone, and Back is a text button.
  - The channel-group picker is a popover with arrow keys.
- **Title bar:** the title renames in place (a click, the pencil or F2). Enter commits, Escape restores, and autosave saves it.
- **Annotations:**
  - Rows drag only by the grip, and groups don't drag.
  - A chevron expands a group.
  - The shared eye is last, and row buttons are quiet at rest.
  - A shape's text is a second line under its name.
  - New groups are named "Annotation group N".
  - Two-click lines are stored like dragged ones.
  - Focus moves into the Edit text, Rename and Add text boxes.
- **Images tab:**
  - The add, replace and locate fly-outs sit under their buttons.
  - The import dialog is a native modal.
  - Image names are 13px.
  - The image eye comes right after Delete.
  - The image's trash reads "Delete image".
- **Color picker:** the chevron and close are quiet at rest.
- **Library:** story titles use the hover box, and the build-info (i) is a quiet row button.
- **Viewer:** the info panel is an anchored popover.

**Not done, or worth a follow-up:**
- Moving the image row out of Upload (skipped above).
- Merging `minervaTheme`'s `.menu` and `.menuFixed`, which waits on the menu decision.
- Renaming `CompactHeader` to `StripActions`, which waits on the section-heads decision.
- Inlining `anchoredMenuPosition.ts` into `AnchoredPopover`, its only user.
- Upload's image names can still only be renamed with the mouse. The waypoint detail header's focusable-name pattern would fix it.
- Small cleanups:
  - the title bar's `[data-icon-button]` selector could be a class
  - `WaypointContentEditor.global.css` could be a CSS module
  - `WaypointsList` still subscribes to the whole store
  - `ImageViewer` publishes a window-size guess before it measures
- One loading-cover class for the author and the player. This needs a call: should the player's cover block input?
- `@uiw/react-color` and `@uiw/react-color-alpha` can leave `package.json`; that needs a lockfile update.
- Not yet checked in a browser:
  - the drawing tools (two-click and dragged lines, polyline, lasso, magic wand)
  - the import dialog with the panel collapsed
  - the CDN player
  - mask lines with feature tables
  - restoring a local OME-TIFF after a reload

**Waiting on you:** the decisions below. Every finding marked "Needs your call" waits for them.

<details><summary>Foundation (F1, F2), done before the area packages</summary>

**F1, shared components (one agent):**
- `AnchoredPopover` and `MoreMenu` moved to `src/components/shared/`; `ChannelMenu` has its own file in the Images tab.
- `AnchoredPopover` gained `align`, the `listbox` role and arrow-key stepping. `MoreMenu` takes an optional trigger icon and title.
- `ColorPickerPopover` now runs on `AnchoredPopover`. Gone: the backdrop, the position math, the Escape effect, `showAlpha`, and every caller's position and color state (about 200 lines).
- **One eye.** `ChannelVisibilitySwatch` is a 24px row button with a `dim` flag and a label slot, and has its own CSS module. `ImageEye` renders it, and the image's "70%" now sits beside the eye. Every eye is 24px with a 16px icon, matching the trash. Feature-table rows are 24px tall.
- `PanelButtons` uses one base button.
- **One icon set.** Trash, eye, eye-off, search, table, info and toc are now `icons/*.svg`; `TrashIcon.tsx` and `PlusIcon.tsx` are deleted. `ChevronIcon` is one class plus a rotation and replaces the other chevrons.

**F2, CSS and class-name sweep (one agent):**
- `minervaTheme.quietRow` is the one rule for quiet-at-rest row buttons. It's applied to:
  - group lines, channel lines and image lines
  - waypoint rows and annotation rows
  - feature-table class rows and library story rows
- `minervaTheme.bare` is the one bare-button style.
- `cx()` everywhere: no hand-joined class lists remain.
- About 35 redundant `border-radius: 0` declarations and about 125 lines of repeated or always-overridden CSS are removed.
- Focus rings were added where controls had none.
- The library's hover-only "×" is now an always-visible trash ("Delete story").

**F1 left these to later packages** (all since done except the `package.json` cleanup):
- Upload's add/replace fly-out, the waypoint channel-group dropdown, the viewer info panel, the tool submenu, and the title-bar and library menus still need to move onto `AnchoredPopover`/`MoreMenu`.
- ItemList's annotation eye still needs to become the shared eye.
- The feature-table class rows put the eye first; it belongs last.
- In the DOM, the image line's eye still comes before Arrange/Replace/Delete.
- `@uiw/react-color` and `@uiw/react-color-alpha` can leave `package.json`; that needs a lockfile update.

</details>

## Conventions used

1. **Drag and drop:** dnd-kit only, via `shared/DragDrop.tsx`. Reorderable rows drag by a "⋮⋮" grip.
2. **Names:** `TruncatedName`. A long name is cut with "…"; hover or keyboard focus shows the whole name in a box that can spill past the panel edge. Rename (pencil or F2) opens `RenameBox` in the same box, and it grows as you type.
3. **Row buttons:** `PanelIconButton variant="row"`, always shown. They're grey at rest and turn white on the row under the pointer, with keyboard focus inside it, or with its menu open.
4. **Row order:** `[other actions] [⋯] [trash] [eye last]`, lined up across rows. Delete = destroy, Remove = unlink.
5. **Visibility:** anything that can be shown or hidden gets an eye, last in its row.
6. **Overflow:** lists that overflow use `ClampedChips`.
7. **Keyboard:** anything shown on hover also shows on `:focus-visible`, and never sticks after a mouse click.
8. **Menus and popovers:** secondary actions go in a "⋯" `MoreMenu`; popovers use `AnchoredPopover`.
9. **Copy:** minimal (sentence case, 1–4 word tooltips, "…" only while something is in progress).
10. **Code style:** CSS modules, `cx()`, short what/why comments, shared components over per-feature copies.

## Decisions needed

Reply in chat with your picks; nothing in this section is being changed until then.

1. **Consolidations beyond the conventions.** Each removes code but changes what you see.
   - **Section heads.** The Story tab's "+" moves from the tab strip into a "Waypoints" section head, as in Channel groups and Images. Waypoint detail sections use the same head. This drops the tab-strip slot and CompactHeader (~170 lines).
   - **One menu component.** The title-bar menu and the library's "+" menu become MoreMenu, keeping their icons and gaining Escape and arrow keys. The title bar's two-step export becomes two flat items (~130 lines).
   - **One dialog shell.** The export prompts, import and "Add text" share one dialog frame, and all text buttons become PanelActionButton (~200 lines).
   - **Reader legend rows.** Playback legend rows get:
     - truncated names
     - an eye last, instead of clicking the name to hide with dimming
     - "+N" with collapse
     - one channel-group picker, shared with the waypoint detail

     About 165 lines.
2. **Selected-row highlight.** Use one look everywhere: the blue stripe of the open channel group, or the ink stripe of waypoints and annotations.
3. **Larger removals:**
   - The folder JPEG-pyramid export, which no UI path reaches (~450 lines).
   - The developer-only localStorage switches (~140 lines).
   - Merging Main's four OME import paths, the recent-image restore (FileHandler is now `useImageFileHandle`) and the waypoint seed mirror. That's about 520 lines, but it's riskier because it touches loading.
   - One global focus ring instead of a class on each control (~40 lines).
4. **Annotation actions.** Edit text, Color and Delete either move onto each annotation row as `[⋯][trash][eye]`, or stay in the panel header and act on the selection.
5. **Smaller calls flagged by the auditors.**
   - Opening a waypoint in place, like the open channel group.
   - One name for an image everywhere.
   - Moving Replace image and Attach feature table into ⋯.
   - One header line per feature-table class table.
   - The Story preview when its nav is empty.
   - The "Update story only" path.

## Main themes across areas

**Popovers and menus.** At least six hand-rolled popovers and menus duplicate AnchoredPopover or MoreMenu: the title-bar menu, the library "+" menu, the tool submenu, the waypoint's channel-group dropdown, the color picker, the image add/replace fly-out and the viewer info panel. Most of them lack Escape, focus handling or keyboard navigation.
- Keys: `prim:promote-popover-and-menu`, `cross:menus-onto-moremenu`, `cross:popups-onto-anchoredpopover`, `story:tool-submenu-anchored-popover`, `story:channel-group-picker-anchored-popover`, `chan:color-picker-anchored-popover`, `images:upload-flyout-anchoredpopover`, `shell:info-panel-anchored-popover`, `play:library-icon-buttons-and-menu`.

**Eyes.** There are three eye buttons: the channel eye, the image eye with its "%" label, and the annotation list's own filled eye. They should be one, always last in the row.
- Keys: `prim:one-eye-button`, `chan:eye-as-row-button`, `images:image-eye-swatch`, `cross:eye-consolidation`.

**Quiet row buttons.** The grey-at-rest rule exists twice, in different forms. Waypoint, annotation, feature-table class and library rows show their buttons in full white.
- Keys: `images:quiet-row-recipe`, `cross:row-buttons-quiet-at-rest`.

**Names and rename.** Three kinds of names use their own inputs or modals, with different Enter, Escape and undo behavior:
- waypoint titles (renamed in a detail-view field)
- the story title
- annotation names (renamed in a modal)

Image names can't be renamed or shown in full from the keyboard.
- Keys: `story:waypoint-names-truncatedname`, `cross:waypoint-title-inline-rename`, `story:story-title-renamebox`, `annot:annotation-names-truncatedname`, `images:rename-owned-by-truncatedname`, `images:image-name-keyboard`.

**Dead code.** The largest pieces:
- The player legend's edit, add and remove path, plus `shared/tools/*` (about 220–240 lines; four agents found it).
- Options the annotation list's only caller never uses (about 230–240 lines).
- Unused modes in the waypoint list, annotation editor and markdown editor.
- Upload's legacy "loaded source" card.
- Main's uncalled import dispatchers and FileHandler's unused API.
- The JPEG-pyramid export (decision 3).

**Section heads.** The Images tab's SectionHead is private. The Story tab puts its "+" in the tab strip through a portal, and CompactHeader's titled header never renders (decision 1).

**Dialogs and text buttons.** There are five text-button styles and three modal shells (decision 1).

**Icons and chevrons.** Inline SVG copies live alongside `icons/*.svg`, and there are several chevron implementations.
- Keys: `prim:icons-as-svg-files`, `prim:chevron-one-component`, `cross:icons-and-chevrons`.

**Selected-row highlight.** There are two looks (decision 2).

**App shell.** Main has four OME import paths, a recent-image restore and the waypoint seed mirror (decision 3). It also has smaller duplicated plumbing that's planned regardless:
- loader refresh
- viewer-layer setup shared with playback
- duplicate store writes

## Bugs found along the way (not UI consistency)

These are worth their own fixes:
- **Annotation edits aren't saved.** Names, colors, text on shapes, font sizes and annotation groups last only for the session (`annot:session-only-annotation-edits`). *Still open; needs your call.*
- **Annotation drag and drop.** Every annotation row drags and accepts drops, but only drops on groups do anything, and dropping a group on a group corrupts it (`annot:annotation-drag-roles`). *Fixed: only annotations drag (by the grip), and only groups take drops.*
- **Playback legend color picker.** It does nothing for ungrouped channels and writes "copy" groups for grouped ones (`chan:legend-recolor`). *Still open; needs your call.*
- **Lines are stored two ways.** Click-drawn and drag-drawn plain lines are saved differently (`shell:click-vs-drag-plain-line`). *Fixed: both store the same segment.*
- **Write-only state.** `appStore.groupNames` is written in several places and read nowhere (`chan:group-names-write-only`, `shell:write-only-groupnames`). *Fixed: deleted.*

## Counts by area

| Area | Findings | Need your call | Lines (area estimate) |
|---|---|---|---|
| Story tab (waypoints) and author chrome | 17 | 5 | 1043 |
| Annotations panel, shared item lists and text tools | 14 | 4 | 1418 |
| Images tab, image cards and the shared name/drag helpers | 26 | 8 | 438 |
| Shared channel components | 16 | 5 | 1023 |
| Playback, presentation, library and the standalone player | 17 | 4 | 1009 |
| Shared primitives and theme | 25 | 7 | 1428 |
| Viewer UI and app shell (src/components/shared/viewer/*, viewer/layers/*, Main.tsx + Main.module.css, FileHandler.tsx, ImportOverlay.tsx) | 28 | 8 | 1865 |
| Cross-cutting pattern sweep (src/components, src/player) | 30 | 11 | 2382 |


Each area below lists its findings in a table, then one section per finding with the proposal and, collapsed, the code as it stood and the files involved.

# All findings by area
## Story tab (waypoints) and author chrome

17 findings · about 1043 lines removable by this area's estimate

Parts of this area already follow the conventions. Waypoint rows drag with dnd-kit through DragDrop: a "⋮⋮" button grip with the shared dragHandleClass, keyboard sorting and named announcements. Row buttons are always-visible PanelIconButton variant="row", and trash is the last control in a column that lines up across rows. AuthorSidebar's native drag listeners only catch OS file drops, which is allowed. The biggest low-risk wins are modes nothing uses: the read-only WaypointsList, the annotation editor's non-embedded mode, and the markdown editor's compact variant with its preview-mode observer (about 270 lines). Three hand-rolled popovers (the title-bar menu, the tool submenu and the waypoint's channel group dropdown) should become MoreMenu/AnchoredPopover (about 220 lines), which also gives them Escape, focus handling and the aria attributes. Names diverge the most. The waypoint row, the detail screen (which shows the title twice, once as an input that saves on every keystroke) and the story title don't use TruncatedName/RenameBox, so Enter, Escape and undo behave differently from the Images tab. Design calls for the user: a "Waypoints" section head in the panel, which lets CompactHeader and the tab-strip slot machinery go (~140 lines); the Images tab's SectionHead for the detail sections; opening a waypoint in place like the open channel group; and one selected-row color. Outside this area: ColorPickerPopover, used here for annotation colors, also bypasses AnchoredPopover, and the annotation list (LayersPanel/ItemList) misses most row conventions (last finding).

| Finding | Kind | Risk | Lines | Visible | Status |
|---|---|---|---|---|---|
| [WaypointAnnotationEditor: only embedded mode is ever used; drop the other mode, its props, wrappers and CSS module](#story-annotation-editor-dead-embedded-mode) | Dead code | low | 120 | no | Done |
| [Move Add waypoint into a "Waypoints" section head; delete the tab-strip slot and CompactHeader](#story-waypoints-header-in-panel) | Shared component | low | 140 | yes | **Needs your call** |
| [Title-bar menu: reuse MoreMenu instead of a hand-made menu with a nested export level](#story-title-bar-menu-moremenu) | Convention | low | 95 | yes | **Needs your call** |
| [ToolSubmenu: use AnchoredPopover, PanelIconButton and ChevronIcon instead of its own popover](#story-tool-submenu-anchored-popover) | Convention | low | 80 | yes | Done |
| [WaypointContentEditor: drop the unused compact variant and the preview-mode observer](#story-markdown-editor-dead-variant) | Dead code | low | 78 | no | Mostly done |
| [WaypointsList: delete the never-used read-only mode, a dead thumbnail branch, scroll bookkeeping and no-op CSS](#story-waypoints-dead-code) | Dead code | low | 75 | no | Done |
| [Waypoint detail sections: use the Images tab's SectionHead (moved to shared) instead of DetailSection boxes](#story-detail-sections-sectionhead) | Shared component | medium | 85 | yes | **Needs your call** |
| [Waypoint names: TruncatedName/RenameBox in the row and the detail header; delete the detail's Title input](#story-waypoint-names-truncatedname) | Convention | medium | 45 | yes | Mostly done |
| [Waypoint detail's channel group dropdown: AnchoredPopover instead of a hand-rolled listbox](#story-channel-group-picker-anchored-popover) | Convention | medium | 45 | yes | Done |
| [AuthorSidebar: cx(), inline the one-off wrappers, one tabs list](#story-author-sidebar-cleanup) | Convention | low | 50 | no | Done |
| [Story title: RenameBox instead of its own input; let autosave save it](#story-story-title-renamebox) | Convention | medium | 40 | yes | Done |
| [Waypoint row buttons: quiet/ink from the row, real tooltips, drop the redundant Jump button](#story-waypoint-row-buttons) | Convention | low | 30 | yes | Mostly done |
| [StoryTitleBar: inline DocumentUndoControls and drop conditionals that are always true](#story-title-bar-one-offs) | Redundancy | low | 28 | no | Mostly done |
| [Open a waypoint in place, like the open channel group, instead of a separate detail screen](#story-open-waypoint-in-place) | Inconsistency | high | 50 | yes | **Needs your call** |
| [One selected-row highlight: the open channel group uses a blue bar, everything else an ink bar](#story-selected-row-highlight) | Inconsistency | low | 2 | yes | **Needs your call** |
| [Story tab copy: notice punctuation and a pointer to the removed channel panel](#story-story-tab-copy) | Convention | low | 0 | yes | Done |
| [[Cross-area] The annotation list in the waypoint detail (LayersPanel/ItemList) misses the row conventions](#story-annotation-list-conventions) | Convention | medium | 80 | yes | Mostly done |

<a id="story-annotation-editor-dead-embedded-mode"></a>
### WaypointAnnotationEditor: only embedded mode is ever used; drop the other mode, its props, wrappers and CSS module

`story:annotation-editor-dead-embedded-mode` · Dead code · risk low · ~120 lines · not visible · convention 10

**Proposal.** Make it `<WaypointAnnotationEditor />` with no props. Delete the effect, the ternaries, the three wrapper divs and the whole CSS module; render LayersPanel (itemListVariant="markdownEditor"), DrawingOverlay and ColorPickerPopover in a fragment. Call handleToolChange directly and inline the tool id strings. Map the single-tool buttons from an `[id, title, Icon]` list, as LayersPanel's `brushModes` does. Merge the picker openers into one `openPicker(anchor, rgba, targetId = null)`. Follow-on for the annotations audit: with this single caller, LayersPanel's `className`/`itemListVariant` and its no-toolbar branch (LayersPanel.tsx:699-731) and ItemList's `variant="default"` are dead.

**Result (P2).** WaypointAnnotationEditor has no props. The embedded-mode effect, the always-true branches, the wrapper divs and the whole CSS module are gone. It renders LayersPanel and DrawingOverlay in a fragment. handleToolChange is called directly with inline tool ids, and the single-tool buttons come from a [id, title, Icon] list.

<details><summary>Current code and files</summary>

The only caller passes `embeddedInScrollParent` (WaypointsList.tsx:964-968). As a result, `story` is never read. `storyIndex` only feeds an effect that returns early when embedded (WaypointAnnotationEditor.tsx:145-155, 164, 167-174), and WaypointsList.tsx:267-274 already sets the shapes index. The className, itemListVariant and DrawingOverlay ternaries (320-344) always take the same branch. The 42-line CSS module sets max-height/border/margin/overflow and then the Embedded rules undo them, all inside a DetailSection that already paints the paper background. Smaller redundancies: `handleToolChangeLocal` only forwards to handleToolChange (238-240). The TOOLS map (130-143) holds nothing but ids. Brush, Text, Point and Magic wand are four copies of one PanelIconButton block (284-314). The two color-picker openers (190-218) differ only in where the rgba comes from and the target id.

Files: `src/components/authoring/waypoints/WaypointAnnotationEditor.tsx`, `src/components/authoring/waypoints/WaypointAnnotationEditor.module.css`, `src/components/authoring/waypoints/WaypointsList.tsx`

</details>

<a id="story-waypoints-header-in-panel"></a>
### Move Add waypoint into a "Waypoints" section head; delete the tab-strip slot and CompactHeader

`story:waypoints-header-in-panel` · Shared component · risk low · ~140 lines · visible · **needs your call** · convention 10

**Proposal.** Give the list a SectionHead "Waypoints" with its count and a "+" PanelIconButton variant="row" ("Add waypoint"), as "Channel groups"/"Images" have; it can skip the fold, since it's the only section. Delete CompactHeader.tsx and its CSS, the strip slot in AuthorSidebar (provider, slot, `.stripActions`, `.tabRow` padding and the stale "three titles" comment), ItemList's header (`title`, `noHeader`, `headerActions`, the header block) and LayersPanel's matching props. This shares SectionHead with the detail-sections finding.

<details><summary>Current code and files</summary>

The strip-slot machinery exists for one button: the Story tab's "+" (WaypointsList.tsx:610-624). It consists of a context, provider, slot and portal (CompactHeader.tsx:11-36, 59-64), its wiring in AuthorSidebar.tsx:9-12, 78, 95, 109, `.stripActions`, and the tab row's 68px inset kept free for the plus (AuthorSidebar.module.css:36-51). CompactHeader's titled header is only used by ItemList (ItemList.tsx:199-220), and its single caller always passes `noHeader` (LayersPanel.tsx:699, 716), so it never renders. The Images tab puts its "+" buttons in section heads in the panel instead, as variant="row" (ImagesTab.tsx:160-177, 186-202).

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/AuthorSidebar.tsx`, `src/components/authoring/AuthorSidebar.module.css`, `src/components/shared/panel/CompactHeader.tsx`, `src/components/shared/panel/CompactHeader.module.css`, `src/components/shared/common/ItemList.tsx`, `src/components/authoring/LayersPanel.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`

</details>

<a id="story-title-bar-menu-moremenu"></a>
### Title-bar menu: reuse MoreMenu instead of a hand-made menu with a nested export level

`story:title-bar-menu-moremenu` · Convention · risk low · ~95 lines · visible · **needs your call** · convention 8, 9

**Proposal.** Use MoreMenu in StoryTitleBar with items "Back to library", "Export story" (onExport) and a plain-worded JSON download. Both export items are disabled without waypoints. Move `downloadStoryJsonExport` into StoryTitleBar.tsx (its only user) and delete StoryAuthorOverflowMenu.tsx/.module.css. To keep the hamburger, MoreMenu needs optional `icon`/`title`/header-size props, and AnchoredPopover needs an `align: "start"` option, since the button sits at the window's left edge. Switching to "⋯" needs no MoreMenu changes. The user decides: flatten the export level (or keep two steps via MoreMenu's `panel`), the JSON item's label, and hamburger vs "⋯".

<details><summary>Current code and files</summary>

StoryAuthorOverflowMenu (123 lines plus CSS) builds its own menu: open state plus useClickOutside (35-44), an absolutely positioned `minervaTheme.menu` (61-62), a stopPropagation on every item, and an ad hoc second level where "Export story" toggles indented "Full export"/"Save config JSON" (75-118; `.exportChoice`). There's no Escape handling, no arrow keys, and focus never enters the menu. "Save config JSON" (115) breaks the agreed copy rule that export labels keep out format/file jargon.

Files: `src/components/authoring/StoryAuthorOverflowMenu.tsx`, `src/components/authoring/StoryAuthorOverflowMenu.module.css`, `src/components/authoring/StoryTitleBar.tsx`, `src/components/authoring/imagesTab/MoreMenu.tsx`, `src/components/authoring/imagesTab/AnchoredPopover.tsx`

</details>

<a id="story-tool-submenu-anchored-popover"></a>
### ToolSubmenu: use AnchoredPopover, PanelIconButton and ChevronIcon instead of its own popover

`story:tool-submenu-anchored-popover` · Convention · risk low · ~80 lines · visible · convention 8

**Proposal.** Use an anchor wrapper with `PanelIconButton active aria-haspopup="menu" aria-expanded`, `<ChevronIcon className={styles.chevron}/>` and `<AnchoredPopover role="menu">` holding menuitem buttons (selectLeft on the active tool). Add an `align` option to AnchoredPopover, passed through to anchoredMenuPosition, so tool menus open left-aligned under the toolbar. Delete the dead props, refs, state, effect and inline SVG, and most of the CSS. Keep the wrapper a div, or update LayersPanel.module.css:27 (`.layersToolbarSlot > div > button > svg`).

**Result (P1).** ToolSubmenu rebuilt on AnchoredPopover (align start, role menu, menuitemradio items with selectLeft), with a PanelIconButton toggle (active, aria-haspopup, aria-expanded) and ChevronIcon. The anchor is a wrapper div. Removed the dead className props, position state and layout effect, the manual portal, useClickOutside, the inline SVG, z-index 1000 and the .toggle/.container rules.

<details><summary>Current code and files</summary>

ToolSubmenu duplicates what AnchoredPopover already does: a portal, toggle/menu refs, position measured with anchoredMenuPosition in a layout effect, and useClickOutside (ToolSubmenu.tsx:33-56, 92-112). Unlike AnchoredPopover it has no Escape, no aria-haspopup/aria-expanded and no focus handling. The toggle is a raw <button> carrying minervaTheme.control classes (65-71), plus a `.toggle` rule that redeclares what `.control` already sets (ToolSubmenu.module.css:6-21). It draws its own 8px chevron SVG (74-89) instead of using ChevronIcon. The `buttonClassName`/`activeClassName` props are never passed (20-21, 30-31). `.menu { z-index: 1000 }` overrides the menu token (36-40), and `.container { position: relative }` (1-4) serves a menu that is portaled anyway.

Files: `src/components/authoring/ToolSubmenu.tsx`, `src/components/authoring/ToolSubmenu.module.css`, `src/components/authoring/imagesTab/AnchoredPopover.tsx`, `src/components/authoring/LayersPanel.module.css`

</details>

<a id="story-markdown-editor-dead-variant"></a>
### WaypointContentEditor: drop the unused compact variant and the preview-mode observer

`story:markdown-editor-dead-variant` · Dead code · risk low · ~78 lines · not visible · convention 10

**Proposal.** Reduce it to about 25 lines: `WaypointContentEditor({ story, storyIndex })` renders `<div data-color-mode="dark" className=...><MDEditor value onChange preview="edit" height="auto" minHeight={0} visibleDragbar={false} enableScroll={false} /></div>`. Delete the PreviewMode and MDEditorHandle types, the ref, state, effect and parse helper, the `variant` prop and the exported props type. Keep the CSS, which keys off the library's own `w-md-editor-show-*` classes. Optionally make it a CSS module with :global() for those classes (convention 10).

**Result (P1).** The component had already been reduced in the working tree. I removed the caller's leftover variant="detail" and inner key from WaypointsList.

**Not done.** Optional CSS-module conversion of WaypointContentEditor.global.css not done. It would add :global() to every selector and create a file outside my owns list; the single .waypointMarkdownEditorDetail root class already scopes it.

<details><summary>Current code and files</summary>

The only caller passes variant="detail" (WaypointsList.tsx:939-944), so the compact branch is dead: COMPACT_HEIGHT, `preview="live"`, `enableScroll`, the inner key (WaypointContentEditor.tsx:15-16, 23, 82-101). A MutationObserver started by up to 60 rAF retries (25-30, 38-39, 45-80) copies MDEditor's toolbar mode back into the `preview` prop so a re-render won't reset it. MDEditor 4.0.11 only re-dispatches `preview` when the prop value changes (node_modules/@uiw/react-md-editor/src/Editor.tsx:111). The editor also remounts for each waypoint (key at WaypointsList.tsx:940). The copy-back therefore never has any effect.

Files: `src/components/authoring/waypoints/WaypointContentEditor.tsx`, `src/components/authoring/waypoints/WaypointContentEditor.global.css`, `src/components/authoring/waypoints/WaypointsList.tsx`

</details>

<a id="story-waypoints-dead-code"></a>
### WaypointsList: delete the never-used read-only mode, a dead thumbnail branch, scroll bookkeeping and no-op CSS

`story:waypoints-dead-code` · Dead code · risk low · ~75 lines · not visible · convention 10

**Proposal.** Delete `WaypointsListProps`, `viewOnly`, `canEdit` and every branch listed. SortableRow drops `disabled`, and `.compactRow` takes the 4-column grid directly. Remove FeatureTable's `WaypointClassViews.readOnly`. Drop the `thumbnailOnly` parameter and its dead branch. Key the detail body by waypoint id and delete `detailBodyRef`, both scroll-to-top blocks and the inner key. Delete the listed CSS declarations and rules.

**Result (P1).** WaypointsList.* only: removed WaypointsListProps/viewOnly/canEdit and every read-only branch, SortableRow's disabled path, the thumbnailOnly parameter and its dead full-save branch, detailBodyRef and both rAF scroll-to-top blocks (detail body now keyed by waypoint id), and the fold/menu reset effect (DetailSection owns its open state). Removed no-op and duplicate CSS: .rows repeating panel.authorPanelBody, inherited font props, :disabled rules, merged detailBody and its inner wrapper.

<details><summary>Current code and files</summary>

The `viewOnly` prop (WaypointsList.tsx:50-52, 151-152) is never passed; the only render is `<WaypointsList />` (AuthorSidebar.tsx:105). So `canEdit` is always true, and the detail screen can only be reached when editable anyway. Dead branches: SortableRow's `disabled` and `compactRowEditable` (64, 70, 79-80, 88-100), the header plus ternary (613-621), the chevron/`.rowChevronSpacer` pair (656-667), the trash ternary (739-748), `if (!canEdit) return` (519, 766), `disabled={!canEdit}` (848, 874) and `readOnly={!canEdit}` (955), which makes `WaypointClassViews.readOnly` (FeatureTable.tsx:807-846) never true. All three calls to `scheduleThumbnailCaptureForStory` pass `thumbnailOnly = true` (513, 564, 805), so the full-save branch (448, 464-468) is dead. Because the detail body isn't keyed, `detailBodyRef` and two rAF scroll-to-top blocks (194, 527-530, 599-601, 826) exist, plus an inner editor key (940). CSS no-ops and duplicates: `.compactRowEditable` (23-25), `.rowChevronSpacer` (27-31), an orphan comment (92), `.rowTitleRow .rowTitle` repeating `.rowTitle`'s flex (120-122), `.rowTitleRow .annotationBadge { width: auto }` (138-140), the `:disabled` rules (263-266, 357-360), margin/padding 0 on a div (414-417), and inherited `font-size: inherit`/`font-weight: 400`/`font-family` on spans, divs and labels (101-102, 216-217, 223, 249-253, 328, 347, 372-373, 380).

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/shared/channel/FeatureTable.tsx`

</details>

<a id="story-detail-sections-sectionhead"></a>
### Waypoint detail sections: use the Images tab's SectionHead (moved to shared) instead of DetailSection boxes

`story:detail-sections-sectionhead` · Shared component · risk medium · ~85 lines · visible · **needs your call** · convention 10

**Proposal.** Move SectionHead and its .head/.sectionLabel/.fold/.count rules to shared/panel, and use it for Markdown, Classes and Annotations. The `fold()` helper returns `{ folded, onToggle }`. Delete DetailSection and the `.detailCollapsible*` CSS. Optionally drop the surface boxes around the remaining fields as well.

<details><summary>Current code and files</summary>

DetailSection (WaypointsList.tsx:106-138) plus 64 lines of `.detailCollapsible*` CSS (WaypointsList.module.css:268-331) is a second kind of fold header. It is a boxed surface with a header bar, its chevron rotated by its own CSS transition, and the count always shown as "(n)". The Images tab's SectionHead (ImagesTab.tsx:62-90; Split.module.css:20-56) does the same job: chevron and label fold the section, and the count shows when folded. The detail is boxes in boxes: surface sections next to surface-boxed Title and Channel group fields (829-937).

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/shared/panel/SectionHead.tsx`, `src/components/shared/panel/panelShared.module.css`

</details>

<a id="story-waypoint-names-truncatedname"></a>
### Waypoint names: TruncatedName/RenameBox in the row and the detail header; delete the detail's Title input

`story:waypoint-names-truncatedname` · Convention · risk medium · ~45 lines · visible · convention 2

**Proposal.** Row: wrap the name in TruncatedName whose child is the row's select button, as in Groups.tsx:234-261. Click selects, double-click opens, and F2 or the pencil renames (renameTitle "Rename (F2)"). The thumbnail and preview can't stay inside that button, because the pencil can't sit inside a button; keep them clickable by stretching the button over the row (`::after { inset: 0 }`, with the grip and action buttons `position: relative`). Detail header: Back as `PanelActionButton` with a ChevronIcon (like the adding bar's Done) and a renamable TruncatedName. Delete the Title field, its blur handler, id and CSS. Use one `renaming` id and one commit that trims; empty or unchanged means no change, as in channelState.ts:877-886, unless the user prefers keeping the "Untitled waypoint" fallback. That gives one undo step per rename.

**Result (P1).** Row: TruncatedName wraps the select button, stretched over the row with ::after so thumbnail and text still select; the grip, chevron and actions are raised above it; a double-click on the row opens the detail (ignored inside the rename box). Detail header: PanelActionButton Back with ChevronIcon, plus a renamable TruncatedName. Removed the Title input, its blur handler, id and CSS. One renameWaypoint commit: TruncatedName trims and skips unchanged names, an empty name keeps the old one.

**Not done.** Not added: the 'one renaming id' state. Each TruncatedName owns its renaming state, so no shared state was needed, and opening a new waypoint straight into rename would be a new behaviour.

<details><summary>Current code and files</summary>

The row title is a CSS-ellipsis span with a native `title` tooltip inside the big select button (WaypointsList.tsx:693-695; CSS 94-105). It has no peek, no pencil and no F2. The detail shows the name twice: a header div (819-821; CSS 215-224) and a boxed "Title" <input> (829-853; blur handler 763-774; id 195; CSS 256-266). The input calls updateStory on every keystroke, so each key is an undo step, and it has no Enter commit or Escape restore. Back is a one-off bordered button (811-818; CSS 198-213).

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`

</details>

<a id="story-channel-group-picker-anchored-popover"></a>
### Waypoint detail's channel group dropdown: AnchoredPopover instead of a hand-rolled listbox

`story:channel-group-picker-anchored-popover` · Convention · risk medium · ~45 lines · visible · convention 8

**Proposal.** Render the options in AnchoredPopover (role "menu" with menuitemradio/aria-checked, or add "listbox" to its role type), anchored to the trigger. Give it a max-width so long channel lists wrap, since it will no longer match the trigger's width. Delete the listener effect, the ref, the wrapper divs, `.channelGroupDropdown`, the scrollbar rules (use panel.thinScrollbar instead) and `.channelGroupDropdownItem`. Use one small label helper for the trigger and the options. If the picker owns its open state inside the keyed detail body, the reset effect goes too. Consider moving AnchoredPopover and MoreMenu to src/components/shared/, since the Story tab and the chrome would now use them.

**Result (P1).** New ChannelGroupPicker on AnchoredPopover (role listbox, option/aria-selected, width equal to the trigger so long channel lists wrap). Removed the document/window listener effect, wrapper ref, per-option wrapper divs, .channelGroupDropdown/.channelGroupDropdownItem and the redundant focusRing. One label helper serves the trigger and the options; open state lives in the keyed detail body, so the reset effect is gone.

<details><summary>Current code and files</summary>

The dropdown is an absolutely positioned `minervaTheme.menu` with its own document pointerdown and window Escape listeners (WaypointsList.tsx:235-254). It has a wrapper ref (197, 864-867), a reset effect (230-233), and a do-nothing wrapper div around each option (904-907; CSS 414-417). Its scrollbar CSS duplicates panel.thinScrollbar (WaypointsList.module.css:395-412). Focus never moves into the menu, and the name + channels markup is written twice (877-884, 919-928).

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/authoring/imagesTab/AnchoredPopover.tsx`

</details>

<a id="story-author-sidebar-cleanup"></a>
### AuthorSidebar: cx(), inline the one-off wrappers, one tabs list

`story:author-sidebar-cleanup` · Convention · risk low · ~50 lines · not visible · convention 10

**Proposal.** Use cx() everywhere. Replace the two wrappers with plain divs in AuthorView: `cx(styles.viewport, !expanded && styles.viewportCollapsed, previewing && styles.viewportPreview)` and `styles.viewerRegion`. Use one `const TABS = [{ id: "images", label: "Images" }, { id: "story", label: "Story" }] as const`. Fix the comment and drop the duplicate fallback. Optionally inline TabBar, or at least switch it to cx().

**Result (P1).** cx() throughout, one TABS const with AuthorTab derived from it, and TabBar inlined (shared/TabBar.tsx deleted). AuthorViewport and AuthorViewerRegion replaced by plain divs in AuthorView; AuthorSidebar un-exported. Fixed the 'three titles' comment and replaced the --author-collapsed-rail variable (and its duplicate fallback) with 2.5rem. The tab-strip slot is kept.

<details><summary>Current code and files</summary>

Four class lists use `[...].filter(Boolean).join(" ")` (AuthorSidebar.tsx:80-85, 124-130, 145-147, 194-199) where the code style is cx(). `AuthorViewport` and `AuthorViewerRegion` (114-152) are exported with prop types but only used by AuthorView in the same file. TAB_ORDER, TAB_LABELS and TAB_ITEMS (20-29) build a two-item array. The `.tabRow` comment still says "three titles" (AuthorSidebar.module.css:40). `var(--author-collapsed-rail, 2.5rem)` repeats a fallback for a variable set on the same element (92, 104). TabBar (shared/TabBar.tsx, 48 lines, also using filter-join) is only used here.

Files: `src/components/authoring/AuthorSidebar.tsx`, `src/components/authoring/AuthorSidebar.module.css`, `src/components/shared/TabBar.tsx`

</details>

<a id="story-story-title-renamebox"></a>
### Story title: RenameBox instead of its own input; let autosave save it

`story:story-title-renamebox` · Convention · risk medium · ~40 lines · visible · convention 2

**Proposal.** Keep the display button and make it the name's anchor (useNameAnchor). Render RenameBox while renaming: Enter or blur commits the trimmed title, Escape restores. Delete draftTitle, inputRef, the focus effect, fieldId, the save call and the saveStoryDocument import, `.titleInput` (CSS 71-78) and the input half of the shared title rule (52-60). Match today's look with --peek-edge/--peek-fill and a font size on the host. Caveat: the box grows rightward from the title's left edge, where today's input grows from the center.

**Result (P1).** Removed the title's own input, draft state, focus effect, fieldId/htmlFor juggling, saveStoryDocument call and import, and .titleInput CSS. RenameBox and useNameAnchor were made private by P3 mid-run, so the title is now a TruncatedName whose child is the title button: a click, the pencil or F2 renames, Enter commits the trimmed title, Escape restores, and autosave persists it. --peek-left lines the box text up with the title text; the untitled placeholder stays quiet. The button no longer carries aria-label "Story title".

<details><summary>Current code and files</summary>

StoryTitleBar has its own editing state, draft, input ref plus focus effect, and label/htmlFor juggling (StoryTitleBar.tsx:31-43, 62-110). Enter does nothing and Escape doesn't restore (there is no onKeyDown), unlike every other rename. On blur it also calls saveStoryDocument (83-88), duplicating useStoryAutoSave's 400ms metadata save (src/lib/persistence/useAutoSave.ts:8, 49-56). The display button's aria-label "Story title" (97) hides the actual title from screen readers.

Files: `src/components/authoring/StoryTitleBar.tsx`, `src/components/authoring/StoryTitleBar.module.css`

</details>

<a id="story-waypoint-row-buttons"></a>
### Waypoint row buttons: quiet/ink from the row, real tooltips, drop the redundant Jump button

`story:waypoint-row-buttons` · Convention · risk low · ~30 lines · visible · convention 3, 9

**Proposal.** Delete the Jump button, its import and jump-to-view.svg (its only user). Set `--control-ink: var(--minerva-quiet)` on `.compactRow` and switch it to ink on `:is(:hover, :has(:focus-visible))`, as `.imageCardRow` does (Upload.module.css:513-521). Delete `.rowOpenDetailButton`'s color and hover rules. Give Update `title="Update viewport"` and `aria-label` "Update viewport of {title}", and the chevron `aria-label` "Edit {title}". Delete `.visuallyHidden` (CSS 167-177) and the hidden badge span; the badge keeps its `title`. Drop the event handling in handleOverwriteView. Optionally add one `minervaTheme.quietRow` for the quiet/ink pair and reuse it in Upload.module.css.

**Result (P1).** Deleted the Jump button, its import and shared/icons/jump-to-view.svg. Update viewport has title "Update viewport" and aria-label "Update viewport of {title}"; the chevron has aria-label "Edit {title}". Deleted .visuallyHidden and the hidden badge span (the badge keeps its title). handleOverwriteView no longer takes the click event. Quiet/ink was already handled by quietRow.

**Not done.** Optional part not done: reusing quietRow in Upload.module.css. That file is P3's, and quietRow already exists in minervaTheme.

<details><summary>Current code and files</summary>

The row never sets --control-ink, so Update viewport and Delete are always full ink. Only the Edit chevron is quiet, through a one-off color with its own :hover (WaypointsList.module.css:83-90) rather than from the row's hover or keyboard focus. "Jump to waypoint view" (WaypointsList.tsx:721-729) runs `activateStoryIndex(index)`, which is what clicking the row already does (673: `activateStoryIndex(index, true)`, which also captures a missing thumbnail). Jump and Update have no `title`; their names live in `.visuallyHidden` spans (725-737). The badge's hidden "N annotations" span (700-702) is never read, because the button's aria-label (672) replaces its content. handleOverwriteView stops and prevents a click that nothing else handles (553-556). The chevron's accessible name doesn't include the waypoint (657-661).

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/shared/icons/jump-to-view.svg`, `src/components/shared/minervaTheme.module.css`, `src/components/shared/Upload.module.css`

</details>

<a id="story-title-bar-one-offs"></a>
### StoryTitleBar: inline DocumentUndoControls and drop conditionals that are always true

`story:title-bar-one-offs` · Redundancy · risk low · ~28 lines · not visible · convention 10

**Proposal.** Put the undo and redo PanelIconButtons straight into `.leading` and delete both DocumentUndoControls files. Make the two props required and drop the guards. Optionally target the title-bar buttons with a class and remove the `data-icon-button` attribute.

**Result (P1).** Undo and redo PanelIconButtons now sit directly in .leading. Deleted DocumentUndoControls.tsx and its CSS module. onExport and onEnterPlaybackPreview are required and their guards are gone.

**Not done.** Optional part not done: replacing the [data-icon-button] selector with a class. StoryTitleBar.module.css's .leading rule also styles StoryAuthorOverflowMenu's PanelIconButton, and both that file and PanelButtons.tsx (which sets the attribute) belong to other packages.

<details><summary>Current code and files</summary>

DocumentUndoControls (37 lines plus a 6-line CSS module) is used once (StoryTitleBar.tsx:60). Its fieldset reset rules do nothing under `display: contents`. `onExport` and `onEnterPlaybackPreview` are optional props with `? : null` guards (StoryTitleBar.tsx:15-20, 51-56, 111-121), but the only caller always passes them (Main.tsx:2412-2428). Every PanelIconButton carries `data-icon-button` (PanelButtons.tsx:25), and only StoryTitleBar.module.css:16-28 reads it.

Files: `src/components/authoring/DocumentUndoControls.tsx`, `src/components/authoring/DocumentUndoControls.module.css`, `src/components/authoring/StoryTitleBar.tsx`, `src/components/authoring/StoryTitleBar.module.css`, `src/components/shared/panel/PanelButtons.tsx`

</details>

<a id="story-open-waypoint-in-place"></a>
### Open a waypoint in place, like the open channel group, instead of a separate detail screen

`story:open-waypoint-in-place` · Inconsistency · risk high · ~50 lines · visible · **needs your call**

**Proposal.** Make the chevron an aria-expanded disclosure. The open waypoint stays selected and keeps scoping annotations; its Channel group, Markdown, Classes and Annotations show under its row and scroll into view (as in Groups.tsx:142-145). Delete the separate screen: Back, the header title, the list/detail switch and the `.detailView/.detailHeader/.backButton/.detailTitle` CSS. This is a redesign, so it needs design questions first.

<details><summary>Current code and files</summary>

In the Story tab, the row's left chevron (WaypointsList.tsx:656-664) replaces the whole list with a detail screen that has Back and a second title header (758-822, 976-980; CSS 179-232), plus scroll-to-top bookkeeping. In the reference Images tab, the left chevron expands in place: the open group is the selected one and its lines show under it, scrolled into view (Groups.tsx:115-145, 224-233, 338-376).

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`

</details>

<a id="story-selected-row-highlight"></a>
### One selected-row highlight: the open channel group uses a blue bar, everything else an ink bar

`story:selected-row-highlight` · Inconsistency · risk low · ~2 lines · visible · **needs your call**

**Proposal.** Pick one. Either the open group uses minervaTheme.selectLeft (drop `.active`'s two declarations and keep the class for `.active .name`), or selectLeft's bar becomes blue.

<details><summary>Current code and files</summary>

The open channel group uses `.active`: a wash plus a 2px blue inset (Split.module.css:101-104). The selected waypoint (WaypointsList.tsx:653), selected annotations (ItemList.tsx:117), the active tool in ToolSubmenu (ToolSubmenu.tsx:103) and the chosen group option (WaypointsList.tsx:915) use minervaTheme.selectLeft: a wash plus a 2px ink inset (minervaTheme.module.css:89-92).

Files: `src/components/authoring/imagesTab/Split.module.css`, `src/components/shared/minervaTheme.module.css`, `src/components/authoring/waypoints/WaypointsList.tsx`

</details>

<a id="story-story-tab-copy"></a>
### Story tab copy: notice punctuation and a pointer to the removed channel panel

`story:story-tab-copy` · Convention · risk low · ~0 lines · visible · convention 9

**Proposal.** Change the notices to "No waypoints yet." and "No annotations yet.". Reword the not-loaded note to point to the Images tab, and fix the docstring.

**Result (P1, P2).** WaypointsList's empty notice is now "No waypoints yet." (the FeatureTable and LayersPanel parts belong to other packages). The LayersPanel part: the empty notice is now 'No annotations yet.'

<details><summary>Current code and files</summary>

The empty notice "No waypoints yet" (WaypointsList.tsx:630) and "No annotations yet" (LayersPanel.tsx:717) have no period, while notices are sentences ("No matches.", ImagesTab.tsx:504). In the waypoint detail's Classes section, "Table not loaded. Choose the file again in the channel panel." (FeatureTable.tsx:850; also the docstring at 801) points to the Channels tab, which no longer exists. Tables are now attached from the Images tab's channel editor (ChannelEditorPopover.tsx:359, Upload.tsx:1448). Export labels are covered by the title-bar menu finding and the Jump/Update tooltips by the row-buttons finding.

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/authoring/LayersPanel.tsx`

</details>

<a id="story-annotation-list-conventions"></a>
### [Cross-area] The annotation list in the waypoint detail (LayersPanel/ItemList) misses the row conventions

`story:annotation-list-conventions` · Convention · risk medium · ~80 lines · visible · convention 2, 3, 5

**Proposal.** Put the eye last using ChannelVisibilitySwatch. Use PanelIconButton row actions quieted by the row's --control-ink. Rename annotations with TruncatedName + RenameBox and drop the label TextEditPanel. Fold `compactRows` and the `markdownEditor` styles into the base rules. Fix the comment.

**Result (P2).** Partly done: the eye is last (shared eye), PanelIconButton row buttons are quiet, compactRows and the markdownEditor styles are folded into the base, and the stale comment is fixed. The in-place rename part is skipped (see skipped).

**Not done (TruncatedName + RenameBox).** Renaming annotations in place is one of your pending decisions, and the scope note says to keep the Rename modal. I also didn't use TruncatedName just for its hover peek: the peek box sits over the row's select button, so a double-click (which opens Rename) would land on the peek label, and the second line of the row would be hidden. Names keep the CSS ellipsis.

<details><summary>Current code and files</summary>

These files are listed here because they render inside the Story tab's waypoint detail; skip this finding if the annotations audit covers them. Annotation rows put the eye first (LayersPanel.tsx:724 `visibilityToggleLeading`) and draw their own eye SVGs (ItemList.tsx:97-109) instead of EyeIcon/EyeOffIcon/ChannelVisibilitySwatch. Their buttons use a raw `.button` class (ItemList.module.css:78-93) rather than PanelIconButton row with the row's --control-ink. Renaming goes through a TextEditPanel modal on double-click (LayersPanel.tsx:123-127, 329-345, 646-650, 751-764) rather than TruncatedName/RenameBox, and names are only cut with a CSS ellipsis (ItemList.module.css:201-208). The `markdownEditor` variant CSS mostly repeats the base rules (161-189), and `compactRows` is always true (LayersPanel.tsx:725). The comment at LayersPanel.tsx:62 says the copy/paste buttons share Cmd/Ctrl+C/V handlers, but no such shortcut exists.

Files: `src/components/authoring/LayersPanel.tsx`, `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`

</details>

## Annotations panel, shared item lists and text tools

14 findings · about 1418 lines removable by this area's estimate

Some of this area already meets the conventions: drag goes through DragDrop, the brush buttons are PanelIconButton row buttons, and no action is hidden until hover. Most of the rest predates the Images tab: ItemList puts its own Material eye first in the row, row buttons aren't quiet at rest, names are cut by CSS with no peek and renamed in a modal in the middle of the screen, the group chevron has no label, ToolSubmenu builds its own popover by hand, and new annotation groups are named 'Group N'. ItemList, LayersPanel and WaypointsList should not share one row component, because their rows are too different: waypoint rows are thumbnail cards with a column of view buttons, while annotation rows are a compact two-level tree. ItemList has only one user and its rows are typed to annotations, so it should move into the Annotations panel and use the pieces that really are shared (DragDrop, TruncatedName, PanelIconButton row with --control-ink, ChannelVisibilitySwatch, MoreMenu/AnchoredPopover). The safest big wins are deletions. EditableText, EditModeSwitcher and ActionButtons only serve ChannelLegend code paths that never run (~235 lines). ItemList, LayersPanel, WaypointAnnotationEditor and CompactHeader carry modes their single call path never uses (~230 lines). Passing the selection through the store for copy and paste can go (~170 lines). The biggest open decision is that annotation names, colors, text on shapes other than arrows, font sizes and annotation groups are never saved: they reset when a waypoint is reopened and on reload. The user should choose between saving them and cutting them; cutting them removes roughly 400 more lines and shrinks several of the other findings.

| Finding | Kind | Risk | Lines | Visible | Status |
|---|---|---|---|---|---|
| [EditableText, EditModeSwitcher and ActionButtons only serve ChannelLegend code paths that never run](#annot-dead-legend-edit-tools) | Dead code | low | 235 | no | Done |
| [ItemList, LayersPanel, WaypointAnnotationEditor and CompactHeader carry modes their one call path never uses](#annot-annotations-dead-modes) | Dead code | low | 230 | no | Done |
| [The annotation selection is copied into the store for copy and paste; keep it in LayersPanel and move the clipboard and color picker there](#annot-layers-selection-one-owner) | Redundancy | medium | 170 | yes | Done |
| [ItemList has one user and annotation-typed rows: render annotation rows directly instead of converting to ListItem and back](#annot-fold-itemlist-into-annotations) | Redundancy | medium | 90 | no | Done |
| [Annotation rows: eye last via ChannelVisibilitySwatch, row buttons quiet at rest, labelled chevron, one select button](#annot-annotation-row-controls) | Convention | low | 70 | yes | Done |
| [Annotation names: TruncatedName with rename in place instead of the Rename annotation modal](#annot-annotation-names-truncatedname) | Convention | medium | 50 | yes | **Needs your call** |
| [Annotation names, colors, text on shapes, font sizes and annotation groups aren't saved](#annot-session-only-annotation-edits) | Inconsistency | medium | 400 | yes | **Needs your call** |
| [Per-annotation actions sit in the panel header and act on the selection, not on the rows](#annot-annotation-actions-on-rows) | Convention | medium | 20 | yes | **Needs your call** |
| [ToolSubmenu builds its own anchored popover, and the toolbar repeats one button per tool](#annot-tool-submenu-anchored-popover) | Shared component | low | 75 | yes | Done |
| [TextEditPanel should keep its own draft, like RenameBox; both callers duplicate text and font-size state](#annot-texteditpanel-owns-draft) | Shared component | low | 45 | yes | Done |
| [The show/hide-all logic is written twice, and the brush button repeats startBrushEdit's unhide](#annot-visibility-toggle-duplication) | Redundancy | low | 30 | no | Done |
| [New annotation groups are named 'Group N', the channel-group default](#annot-annotation-group-default-name) | Convention | low | 0 | yes | Done |
| [Every annotation row drags and accepts drops, but only drops on groups do anything — and a group dropped on a group corrupts it](#annot-annotation-drag-roles) | Inconsistency | low | 0 | yes | Done |
| [Selected annotation rows use an ink bar; the Images tab's open group uses a blue one](#annot-selected-row-style) | Inconsistency | low | 3 | yes | **Needs your call** |

<a id="annot-dead-legend-edit-tools"></a>
### EditableText, EditModeSwitcher and ActionButtons only serve ChannelLegend code paths that never run

`annot:dead-legend-edit-tools` · Dead code · risk low · ~235 lines · not visible

**Proposal.** Delete ActionButtons.tsx/.module.css, EditModeSwitcher.tsx, EditableText.tsx/.module.css and icons/minus.svg. In ChannelLegend:
- Put {channelName} straight into .nameSlot.
- Return <div className={styles.legendRowWrap}>{coreUI}</div>. ClassLegendList's rows are already built this way; the name button then fills the row.
- Drop the edit-only props and rowProps fields, defaultChannels, and the add-channel UI with its .toolbarSlot divs and CSS.
- Key rows by c.channel_uuid.
If legend names ever become renamable, use RenameBox rather than restoring EditableText.

**Result.** Already done before this run: tools/ActionButtons, EditModeSwitcher, EditableText (+css) and icons/minus.svg are deleted, and ChannelLegend renders the name directly and keys rows by channel_uuid.

<details><summary>Current code and files</summary>

ChannelLegend is rendered in one place (ChannelPanel.tsx:354-360) and never receives editable, pushChannel, popChannel or g. As a result:
- EditableText (ChannelLegend.tsx:215) always takes its read-only branch (EditableText.tsx:27-31). It is fed a throwaway cache = new Map() and a setInput that does nothing (ChannelLegend.tsx:159-168), so it only prints the name.
- EditModeSwitcher always renders its plain div, because canPop is undefined (ChannelLegend.tsx:220-227).
- addChannelUI is always null (257-272), so ActionButtons' Push and PopUpdate never render. Its Update (ActionButtons.tsx:45-55) is imported nowhere.
- icons/minus.svg is used only by ActionButtons.tsx:4.
- These exist only for those paths: LegendRowProps idx/g/total/editable/updateChannel/popChannel (ChannelLegend.tsx:128-142), defaultChannels (35-40), the two .toolbarSlot divs (308 and 340; ChannelLegend.module.css:34-40) and the rowIdx counter (314, 359-360; channel_uuid is always set).

Files: `src/components/shared/tools/ActionButtons.tsx`, `src/components/shared/tools/ActionButtons.module.css`, `src/components/shared/tools/EditModeSwitcher.tsx`, `src/components/shared/tools/EditableText.tsx`, `src/components/shared/tools/EditableText.module.css`, `src/components/shared/icons/minus.svg`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelLegend.module.css`

</details>

<a id="annot-annotations-dead-modes"></a>
### ItemList, LayersPanel, WaypointAnnotationEditor and CompactHeader carry modes their one call path never uses

`annot:annotations-dead-modes` · Dead code · risk low · ~230 lines · not visible · convention 10

**Proposal.** Delete those props, branches, types, exports and CSS:
- ItemList keeps only items, emptyMessage, onItemClick, onToggleVisibility, onToggleExpand, onItemDrop and itemActions, with the compact values folded into the base rules.
- LayersPanel takes its slot and callbacks as required props, renders the header button group once, and uses headerColorDisabled = !selectedLayerId || layerColorLocked.
- WaypointAnnotationEditor takes no props: WaypointsList stops passing embeddedInScrollParent, story and storyIndex, the effect goes, and its CSS collapses to the embedded values.
- CompactHeader keeps only the tab-strip portal for actions.
- Drop the stale shortcut comment.

**Result (P2).** Removed the modes that are never used: ItemList's variant, noHeader, title, header, compactRows and the no-onItemClick branches; LayersPanel's className, itemListVariant and no-toolbar branch; the long headerColorDisabled block (now disabled = selectedShape ? colorLocked : !selectedGroup); CompactHeader's title and count; the Props exports used only in their own files; the stale Cmd/Ctrl+C/V comment.

<details><summary>Current code and files</summary>

There is one call path: WaypointsList.tsx:964-968 renders WaypointAnnotationEditor, always with embeddedInScrollParent. That renders LayersPanel (WaypointAnnotationEditor.tsx:328-336), always with toolbarSlot, waypointClipboardActions and both color-picker callbacks, never with className. LayersPanel renders ItemList (LayersPanel.tsx:711-733).

ItemList options that never change:
- variant is always 'markdownEditor', whose CSS only restates the defaults (ItemList.module.css:161-189, 228-231).
- noHeader is always true because toolbarSlot is always set (LayersPanel.tsx:699, 716). So title, headerActions, the CompactHeader header and .headerMarkdown never render (ItemList.tsx:42-43, 60, 199-208, 220; LayersPanel.tsx:727-731).
- compactRows is always true; its rules override the base rules (ItemList.module.css:191-226).
- showVisibilityToggle and showExpandToggle are always true.
- The branches for a missing onItemClick never run (ItemList.tsx:158-159, 184-186; .itemRowMainStatic).
- The generic is declared <T = React.Component> (64) though rows are typed to Shape/ShapeGroup (13-21).

LayersPanel:
- className and itemListVariant are never set (58-59, 75).
- The hasUnifiedToolbar branches always take one side (699-708, 728-731).
- Checks for callbacks that are always passed turn headerColorDisabled into a 17-line inline function (539-555). The guard at 529-531 repeats the disabled state.

WaypointAnnotationEditor:
- story is never read.
- storyIndex and setAuthoringWaypointShapesIndex only feed an effect that returns early when embedded (145-150, 164, 167-174). WaypointsList.tsx:267-274 already does that job.
- The non-embedded CSS is all overridden (WaypointAnnotationEditor.module.css:1-43).
- The className, variant and DrawingOverlay conditionals always take one side (319-325, 329-331, 338-344).

CSS that does nothing:
- .titleActive sets the default weight (ItemList.module.css:108-110).
- .brushEditIcon (LayersPanel.module.css:61-64) loses to minervaTheme's :is(.control, .controlRow) svg.

Other:
- The comment 'same handlers as Cmd/Ctrl+C/V' (LayersPanel.tsx:62) is stale; no such shortcuts exist anywhere.
- Once ItemList's header is gone, CompactHeader's title/count path has no user (CompactHeader.tsx:39-40, 52, 61-77; .headerTitle and .headerCount CSS). WaypointsList only passes actions.
- LayersPanelProps, WaypointAnnotationEditorProps, TextEditPanelProps and ToolSubmenuItem/Props are exported but used only in their own files.

Files: `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`, `src/components/authoring/LayersPanel.tsx`, `src/components/authoring/LayersPanel.module.css`, `src/components/authoring/waypoints/WaypointAnnotationEditor.tsx`, `src/components/authoring/waypoints/WaypointAnnotationEditor.module.css`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/shared/panel/CompactHeader.tsx`, `src/components/shared/panel/CompactHeader.module.css`, `src/components/shared/tools/TextEditPanel.tsx`, `src/components/authoring/ToolSubmenu.tsx`

</details>

<a id="annot-layers-selection-one-owner"></a>
### The annotation selection is copied into the store for copy and paste; keep it in LayersPanel and move the clipboard and color picker there

`annot:layers-selection-one-owner` · Redundancy · risk medium · ~170 lines · visible

**Proposal.** Make LayersPanel the only owner of the selection:
- Move copySelectedWaypointShapes, pasteWaypointShapesFromClipboard, the Copy and Paste buttons, applyWaypointPickerColor and the ColorPickerPopover into LayersPanel. WaypointAnnotationEditor keeps the drawing toolbar and DrawingOverlay.
- Paste sets the local selection and highlight directly.
- A highlighted row scrolls itself into view with scrollIntoView({ block: 'nearest' }), as Groups.tsx:142-145 does.
- Copy is enabled for a selected annotation group (a visible change).
- Delete from the store: layersPanelSelectedShapeIds/GroupId, layersPanelSelectionFlash/Request and their setters, selectedShapeId and setSelectedShape.
- Delete from LayersPanel: the copy-to-store and request effects, the scroll helper, itemListRootRef/.itemListRoot, and the waypointClipboardActions and onOpen*ColorPicker props.

**Result (P2).** LayersPanel is the only owner of the selection. Copy, paste, the color picker and its color writing moved into it. Paste selects and flashes the new rows directly, and a flashed row scrolls itself into view (scrollIntoView nearest). Copy is enabled for a selected annotation group. Deleted from the store: layersPanelSelected*, the Flash/Request state, selectedShapeId and setSelectedShape. Deleted from LayersPanel: the copy-to-store and request effects, the scroll helper and itemListRoot.

<details><summary>Current code and files</summary>

- LayersPanel keeps the selection in local state and copies it into the store on every change (LayersPanel.tsx:147-161). The only reason is so WaypointAnnotationEditor's copy button can read it back (WaypointAnnotationEditor.tsx:36-65, 223).
- Paste goes the other way, through a one-shot layersPanelSelectionRequest (WaypointAnnotationEditor.tsx:86). LayersPanel turns it back into local state, then scrolls to the bottom with two requestAnimationFrame calls, two timeouts and a search for the scrolling parent (LayersPanel.tsx:176-229).
- The copy/paste highlight also travels through layersPanelSelectionFlash (163-174).
- Store side: appStore.ts:662-687, 976-979, 1263-1266, 1938-1964.
- Copy is disabled whenever an annotation group is selected, because selecting a group clears the shape ids the button checks (WaypointAnnotationEditor.tsx:223 vs LayersPanel.tsx:427-428). So the group branch of copySelectedWaypointShapes (45-49) can never run.
- setSelectedShape writes selectedShapeId, which nothing reads. It is written at LayersPanel.tsx:150-154 and appStore.ts:1093, 1197, 1210, 1729, 1742, and read nowhere.
- The color picker lives in WaypointAnnotationEditor but is opened by LayersPanel through two callbacks (WaypointAnnotationEditor.tsx:176-218, 347-368).

Files: `src/components/authoring/LayersPanel.tsx`, `src/components/authoring/LayersPanel.module.css`, `src/components/authoring/waypoints/WaypointAnnotationEditor.tsx`, `src/lib/stores/appStore.ts`

</details>

<a id="annot-fold-itemlist-into-annotations"></a>
### ItemList has one user and annotation-typed rows: render annotation rows directly instead of converting to ListItem and back

`annot:fold-itemlist-into-annotations` · Redundancy · risk medium · ~90 lines · not visible · convention 10

**Proposal.** Render the list inside the Annotations panel itself (LayersPanel.tsx, or a new authoring/annotations/AnnotationRows.tsx) as two small row components, GroupRow and AnnotationRow. Each renders straight from shapeGroups and shapes and has its own handlers.

Delete:
- ItemList.tsx and ItemList.module.css, ListItem and Metadata
- the conversion code and the metadata.type branching
- the second ordering pass (collect the Shift+click order in the loop that renders)
- the empty wrapper div and the step-by-step comments

Size row icons with one CSS rule. Rows keep using DragDrop.

**Result (P2).** Deleted ItemList.tsx and its CSS. LayersPanel renders the rows straight from shapeGroups and shapes through annotationRow and groupRow, with one Row component for the drag/drop role. The Shift+click order is filled as rows render. The empty brush wrapper and the step-by-step comments are gone, and one CSS rule sizes the row icons.

<details><summary>Current code and files</summary>

- ItemList sits in shared/common, but LayersPanel is its only user and its row metadata only fits annotations (ItemList.tsx:13-21).
- LayersPanel converts shapes and groups to ListItem (LayersPanel.tsx:354-407). Every callback then branches on item.metadata.type to get the shape or group back (424-471, 605-650).
- The Shift+click range order is computed in a second pass that repeats the same grouping (410-422).
- itemActions returns an empty .brushEditActions div for every shape that isn't a polygon (611-641).
- Row icon size is set three different ways (inline style at 249, .metaIcon, .brushEditIcon).
- Comments describe steps rather than purpose, e.g. 'Convert groups to ListItem format' and 'Find if it's a group or annotation'.

Files: `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`, `src/components/authoring/LayersPanel.tsx`, `src/components/authoring/LayersPanel.module.css`

</details>

<a id="annot-annotation-row-controls"></a>
### Annotation rows: eye last via ChannelVisibilitySwatch, row buttons quiet at rest, labelled chevron, one select button

`annot:annotation-row-controls` · Convention · risk low · ~70 lines · visible · convention 3, 4, 5

**Proposal.** - End each row's actions with ChannelVisibilitySwatch: title 'Hide'/'Show' with an ariaLabel naming the row. On an annotation group row use 'Hide all'/'Show all' and disable it when the group is empty, as Groups.tsx:329-336 does.
- Delete renderVisibilityToggle, the inline SVGs, visibilityToggleLeading, .itemLeadingVisibility and the .button CSS.
- Set --control-ink: var(--minerva-quiet) on .item, and switch to ink on .item:is(:hover, :has(:focus-visible, [aria-expanded='true'])), as Upload.module.css:515-521 does. Give the brush buttons aria-pressed, and keep a row with a pressed button in ink.
- Make the chevron the row's first control, like Groups' expand chevron (.disclose): title Expand/Collapse, an aria-label with the name, aria-expanded.
- Move the type icon inside the select button, and delete .itemIconHit and the second button.
- Give the brush buttons aria-labels that name the annotation.

**Result (P2).** The eye is the last control on each row (ChannelVisibilitySwatch). Group rows say Hide all / Show all and are disabled when empty. Row buttons are quiet at rest (quietRow on .acts) and turn ink when the row is hovered or focused, or while one of its brushes is on. Brush buttons have aria-pressed and aria-labels with the annotation's name. The group chevron comes first, as a row button with Expand/Collapse, an aria-label and aria-expanded. The type icon is inside the select button.

<details><summary>Current code and files</summary>

- LayersPanel asks for the eye first in the row (visibilityToggleLeading, LayersPanel.tsx:724; ItemList.tsx:141-145).
- ItemList draws its own filled Material eye and eye-off paths (ItemList.tsx:83-112) in a .button with its own quiet/hover rules and no Minerva focus ring (ItemList.module.css:78-93, 219-226).
- The eye's tooltip says 'Show'/'Hide' even on an annotation group row. An empty group's eye is enabled but does nothing (LayersPanel.tsx:360-362, 478-493).
- The brush buttons are PanelIconButton row buttons, but stay in full ink because the row never sets --control-ink.
- The group chevron (ItemList.tsx:162-173) has no title, aria-label or aria-expanded.
- The type icon is a second, unlabelled button with the same click and double-click handlers as the row's main button (147-157 vs 175-183), which adds an extra tab stop.

Files: `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`, `src/components/authoring/LayersPanel.tsx`

</details>

<a id="annot-annotation-names-truncatedname"></a>
### Annotation names: TruncatedName with rename in place instead of the Rename annotation modal

`annot:annotation-names-truncatedname` · Convention · risk medium · ~50 lines · visible · **needs your call** · convention 2

**Proposal.** - Show each annotation's label with TruncatedName: renameTitle 'Rename (F2)', renaming/onRenamed calling updateShapeLabel, and F2 on the select button as in Groups.tsx:251-256.
- The row doesn't drag while renaming (as ChannelChip.tsx:111-112).
- Set --peek-left so the whole-name box lines up with the name past the type icon.
- Show annotation group names with TruncatedName without a pencil; they have no rename action today.
- Delete the label-edit state and handlers, the double-click plumbing (onItemDoubleClick and both onDoubleClick handlers), the second TextEditPanel, TextEditPanel's single-line mode and .textInput, and the hand-made 20-character cut.

Open question for the user: once the name is just the label, where does a shape's own text go — on the row's subtitle line (as a group's 'N annotations' is), or not shown at all?

<details><summary>Current code and files</summary>

- Row names are cut by CSS (ItemList.module.css:201-217), with no hover or focus box that shows the whole name.
- Renaming is a double-click (ItemList.tsx:153, 180; LayersPanel.tsx:646-650). It opens a 'Rename annotation' TextEditPanel with Save/Cancel in the middle of the screen (LayersPanel.tsx:751-764), backed by its own state and handlers (123-127, 329-345).
- That dialog is the only user of TextEditPanel's single-line mode: singleLine, placeholder and showFontSize={false} (TextEditPanel.tsx:19-21, 35-36, 63-77; .textInput CSS 42-46).
- The shown title is 'label: first 20 characters of the shape's text…', cut by hand (LayersPanel.tsx:275-295).
- Annotation group names get no whole-name box either.

Files: `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`, `src/components/authoring/LayersPanel.tsx`, `src/components/shared/tools/TextEditPanel.tsx`, `src/components/shared/tools/TextEditPanel.module.css`

</details>

<a id="annot-session-only-annotation-edits"></a>
### Annotation names, colors, text on shapes, font sizes and annotation groups aren't saved

`annot:session-only-annotation-edits` · Inconsistency · risk medium · ~400 lines · visible · **needs your call**

**Proposal.** Decide feature by feature whether to save it (schema work, outside this cleanup) or cut it. Cutting everything that isn't saved would delete:
- Annotation groups: the store actions and ShapeGroup, the folder button, group rows, expand, drag-into-group and DragDrop in the list, and the group selection, visibility and copy paths.
- Rename and updateShapeLabel.
- Per-annotation color: getAnnotationRgba, isAnnotationLayerColorLocked, applyWaypointPickerColor and the annotation color-picker path. The header color button would then only set the color for new annotations, if that stays.
- Text on shapes other than arrows.
- The font-size fields.

Edit text stays for text annotations and arrows, since their text is saved. The rename, drag, header-actions and default-name findings shrink or disappear with this.

<details><summary>Current code and files</summary>

A saved shape is geometry only (documentSchema.ts:30-60). viewerShapeToStoryShape writes no name, style or text, except a text annotation's content and an arrow's label (storeUtils.ts:787-845). Leaving a waypoint saves it; coming back reloads it from the document (useWaypointCanvasShapes.ts:53-64; shapeWaypointImport.ts:20-22) with default styles and no label (storeUtils.ts:900-965).

So when a waypoint is reopened in the same session, and on reload:
- Names given with Rename revert to 'Untitled N'. An arrow's name instead becomes its caption on the image (storeUtils.ts:827).
- Colors set on annotations go back to the defaults; the color for new annotations resets on reload.
- Text on polygons, points and polylines is lost, as is every text annotation's font size.
- People viewing the published story never see any of these.

Annotation groups (shapeGroups) live only in the session store (appStore.ts:607, 943, 1967-2020). They aren't tied to a waypoint: a group made on one waypoint still shows, empty, on the next. They are cleared on reload.

Edit text's font size is dropped even within a session: updateShapeText calls updateTextShape without it (appStore.ts:1501-1507; LayersPanel.tsx:317-321).

Files: `src/components/authoring/LayersPanel.tsx`, `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`, `src/components/authoring/waypoints/WaypointAnnotationEditor.tsx`, `src/components/shared/tools/TextEditPanel.tsx`, `src/components/shared/tools/TextEditPanel.module.css`, `src/components/shared/viewer/layers/DrawingOverlay.tsx`, `src/lib/stores/appStore.ts`, `src/lib/shapes/shapeModel.ts`, `src/lib/stores/storeUtils.ts`, `src/lib/stores/documentSchema.ts`

</details>

<a id="annot-annotation-actions-on-rows"></a>
### Per-annotation actions sit in the panel header and act on the selection, not on the rows

`annot:annotation-actions-on-rows` · Convention · risk medium · ~20 lines · visible · **needs your call** · convention 4, 8

**Proposal.** If the user wants this:
- Annotation rows end with: brush add, brush erase, a ⋯ MoreMenu (Edit text as a panel like Optimize colors; Color), a trash 'Delete annotation', then the eye.
- Annotation group rows end with a trash 'Delete annotation group', then the eye.
- The header keeps the drawing tools, Add annotation group, Copy, Paste and a color for new annotations.

This deletes selectedLayerId, headerColorDisabled, headerEditTextDisabled, handleHeaderEditTextClick and the tooltip conditionals. MoreMenu and AnchoredPopover would move from imagesTab/ to shared/. Deleting several selected annotations at once would need a row's trash to act on the whole selection when its row is part of it.

<details><summary>Current code and files</summary>

- Annotation rows carry only the eye and, on polygons, the brush buttons.
- Edit text, Color and Delete are header buttons that act on whatever is selected (LayersPanel.tsx:652-697). Whether they're enabled, and their tooltips, depend on the selection (515-584, 671-692).
- Edit text opens a modal fixed in the middle of the screen (TextEditPanel.module.css:1-10) rather than a panel anchored to its button.
- The color button's doc comment says it opens the color for new annotations when nothing is selected (64), but with nothing selected it is disabled (539-542). With an annotation group selected it sets the color for annotations not yet drawn ('New annotation color', 671-678), not the group's color.

Files: `src/components/authoring/LayersPanel.tsx`, `src/components/authoring/LayersPanel.module.css`, `src/components/shared/common/ItemList.tsx`, `src/components/authoring/imagesTab/MoreMenu.tsx`, `src/components/authoring/imagesTab/AnchoredPopover.tsx`, `src/components/shared/tools/TextEditPanel.tsx`, `src/components/shared/tools/TextEditPanel.module.css`

</details>

<a id="annot-tool-submenu-anchored-popover"></a>
### ToolSubmenu builds its own anchored popover, and the toolbar repeats one button per tool

`annot:tool-submenu-anchored-popover` · Shared component · risk low · ~75 lines · visible · convention 8, 10

**Proposal.** - Move AnchoredPopover to shared/ and give it an align option ('start' for the toolbar).
- Move MoreMenu's arrow-key stepping into AnchoredPopover for role='menu', so ToolSubmenu gets it too.
- Render ToolSubmenu's menu with AnchoredPopover, with aria-haspopup and aria-expanded on the toggle.
- Use ChevronIcon and cx(); drop the unused class props and the repeated .toggle rules.
- Build the single-tool buttons from one list, as LayersPanel does with brushModes, and call handleToolChange directly.

**Result (P1, P2).** ToolSubmenu internals done as above. Arrow keys, Escape and focus come from the shared AnchoredPopover, which already had align and the arrow-key stepping. Only the WaypointAnnotationEditor part: the single-tool buttons come from one list, handleToolChange is called directly, and the TOOLS map and handleToolChangeLocal are gone. ToolSubmenu itself is the Story tab package's.

<details><summary>Current code and files</summary>

- ToolSubmenu is used only by the Annotations toolbar (WaypointAnnotationEditor.tsx:252-282). It re-implements AnchoredPopover: portal, placement measured before paint, click outside (ToolSubmenu.tsx:34-56, 92-112). It lacks Escape, moving focus into the menu, and aria-haspopup/aria-expanded.
- It draws its own 8px chevron SVG (73-90) instead of ChevronIcon.
- buttonClassName and activeClassName are never passed (20-21, 30-31).
- Class names are built with template strings (68, 96, 103).
- .toggle repeats declarations minervaTheme.control already sets (ToolSubmenu.module.css:6-21).
- The toolbar spells out five identical PanelIconButton blocks (WaypointAnnotationEditor.tsx:244-314), a TOOLS id map (131-143) and handleToolChangeLocal, which just calls handleToolChange (238-240).

Files: `src/components/authoring/ToolSubmenu.tsx`, `src/components/authoring/ToolSubmenu.module.css`, `src/components/authoring/waypoints/WaypointAnnotationEditor.tsx`, `src/components/authoring/imagesTab/AnchoredPopover.tsx`, `src/components/authoring/imagesTab/MoreMenu.tsx`

</details>

<a id="annot-texteditpanel-owns-draft"></a>
### TextEditPanel should keep its own draft, like RenameBox; both callers duplicate text and font-size state

`annot:texteditpanel-owns-draft` · Shared component · risk low · ~45 lines · visible · convention 2, 9, 10

**Proposal.** - TextEditPanel takes text and an optional fontSize (no field when it's omitted, replacing showFontSize) and calls onSubmit(text, fontSize).
- It keeps the draft in useState, focuses the textarea on open as RenameBox does, uses useId for the label and cx() for classes.
- LayersPanel keeps only editingTextId; DrawingOverlay keeps only textInputPosition.
- Title the action 'Edit text' everywhere.

**Result (P2).** TextEditPanel keeps its own draft and font size, calls onSubmit(text, fontSize), shows the font-size field only when fontSize is given, autofocuses its field and labels it with useId. Its callers keep only an id or a position. The panel is titled 'Edit text' for both kinds of annotation.

<details><summary>Current code and files</summary>

- TextEditPanel is fully controlled (textValue, onTextChange, fontSize, onFontSizeChange; TextEditPanel.tsx:6-22). Each caller keeps the draft in its own state and resets it on submit and on cancel: LayersPanel.tsx:117-121, 298-326, 347-352 and DrawingOverlay.tsx:108-113, 590-592, 766-782. In DrawingOverlay, showTextInput always equals textInputPosition !== null.
- The textarea doesn't take focus when the panel opens.
- The font-size field has a fixed id 'fontSizeInput' and is labelled twice (45-50).
- LayersPanel calls the same action 'Edit label'/'Update label' for shapes, while the button that opens it says 'Edit text' (739, 746 vs 664).
- Class names are built with template strings (40, 58, 69, 83).

Files: `src/components/shared/tools/TextEditPanel.tsx`, `src/components/shared/tools/TextEditPanel.module.css`, `src/components/authoring/LayersPanel.tsx`, `src/components/shared/viewer/layers/DrawingOverlay.tsx`

</details>

<a id="annot-visibility-toggle-duplication"></a>
### The show/hide-all logic is written twice, and the brush button repeats startBrushEdit's unhide

`annot:visibility-toggle-duplication` · Redundancy · risk low · ~30 lines · not visible

**Proposal.** Write one helper, setShown(ids): if all are hidden, show them all; otherwise hide the shown ones. Call it with the group's ids, the selection, or [id]. Drop the unhide before startBrushEdit.

**Result (P2).** One toggleShown(ids) helper is used for a group, a multi-selection or a single annotation. The unhide before startBrushEdit is gone.

<details><summary>Current code and files</summary>

- handleToggleVisibility repeats the same 'if any are shown, hide all, else show all' loop twice: for a group and for a multi-selection. A third branch handles a single annotation (LayersPanel.tsx:473-513).
- The brush buttons unhide a hidden polygon before calling startBrushEdit (623-626). startBrushEdit already removes it from hiddenShapeIds (appStore.ts:1717-1731), and when the button stops editing the unhide is pointless.

Files: `src/components/authoring/LayersPanel.tsx`

</details>

<a id="annot-annotation-group-default-name"></a>
### New annotation groups are named 'Group N', the channel-group default

`annot:annotation-group-default-name` · Convention · risk low · ~0 lines · visible · convention 9

**Proposal.** Default to `Annotation group ${n}`. This is moot if annotation groups are cut.

**Result (P2).** createGroup now defaults to 'Annotation group N'.

<details><summary>Current code and files</summary>

createGroup names a new annotation group `Group ${n}` (appStore.ts:1971), the same default channel groups get (channelState.ts:868). The copy rules keep bare 'group' for channel groups.

Files: `src/lib/stores/appStore.ts`

</details>

<a id="annot-annotation-drag-roles"></a>
### Every annotation row drags and accepts drops, but only drops on groups do anything — and a group dropped on a group corrupts it

`annot:annotation-drag-roles` · Inconsistency · risk low · ~0 lines · visible · convention 1

**Proposal.** Give rows roles: annotation rows use only useDraggable, group rows only useDroppable (pass separate drag/drop flags instead of one disabled). Groups no longer drag, and no row highlights for a drop it won't take.

**Result (P2).** Annotation rows only drag (useDraggable on the grip) and annotation group rows only take drops (useDroppable). Groups no longer drag, and no row highlights for a drop it would ignore.

<details><summary>Current code and files</summary>

DraggableRow makes every row both draggable and a drop target (ItemList.tsx:135-139, 252-279), but handleItemDrop only acts when the target is a group (LayersPanel.tsx:587-603). As a result:
- Annotation rows highlight as drop targets (.itemDropTarget), then ignore the drop.
- A group row can be dragged onto another group. The dragged group's id is added to the target's shapeIds, because addShapeToGroup doesn't check what it is given (appStore.ts:1986-1997). The target's eye then toggles that id in hiddenShapeIds (LayersPanel.tsx:478-493).

Files: `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`, `src/components/authoring/LayersPanel.tsx`

</details>

<a id="annot-selected-row-style"></a>
### Selected annotation rows use an ink bar; the Images tab's open group uses a blue one

`annot:selected-row-style` · Inconsistency · risk low · ~3 lines · visible · **needs your call**

**Proposal.** Pick one style. Either selectLeft takes the blue bar and Split's .active uses selectLeft, or .active drops its own rule and uses selectLeft's ink bar.

<details><summary>Current code and files</summary>

Annotation rows (ItemList.tsx:117), waypoint rows and the tool submenu mark the selection with minervaTheme.selectLeft: a wash plus a 2px ink bar (minervaTheme.module.css:89-92). The Images tab's open group uses its own .active rule: a wash plus a 2px blue bar (Split.module.css:101-104).

Files: `src/components/shared/minervaTheme.module.css`, `src/components/authoring/imagesTab/Split.module.css`

</details>

## Images tab, image cards and the shared name/drag helpers

26 findings · about 438 lines removable by this area's estimate

Most of this area already follows the conventions it introduced. Drags go only through dnd-kit; Upload's window listeners handle drops of files from the OS, which dnd-kit can't receive. Channel lines use the ⋮⋮ grip with dragHandleClass, row buttons are PanelIconButton variant="row" and quiet at rest, group and channel lines use ChannelVisibilitySwatch eyes, both lists use ClampedChips, MoreMenu and AnchoredPopover are in use, group and image names use TruncatedName with :focus-visible-only peeks, every class in Split, Upload, ChannelChip and ClampedChips CSS is referenced, and nothing exported is unused. The biggest wins are in shared/Upload.tsx. A legacy 'loaded source' card that can't be reached, plus the props and Main.tsx code that feed it, is about 90 lines. A hand-built fly-out duplicates AnchoredPopover (about 55 lines). A second image-name function makes a row read 'X.ome.tif' while its group heading reads 'X'. On names, ChannelChip, Groups and Upload each wrap TruncatedName's parts with their own rename state, F2 and refocus logic: renaming a group by keyboard loses focus, and image names can't be reached by keyboard. Remaining row inconsistencies: ImageEye is its own eye button and its hidden state isn't quiet. An image's own-style lines put the ⋯ in the eye column. Mask and H&E lines put ⋯/trash/eye in the color column, which is a visible misalignment. Image rows also differ from group rows in name size, hover scope, wrapper classes and stale offsets. Most of this comes from image rows living in shared Upload with a separate grid.

| Finding | Kind | Risk | Lines | Visible | Status |
|---|---|---|---|---|---|
| [Legacy 'loaded source' image card and the props feeding it are unreachable](#images-upload-legacy-loaded-source) | Dead code | low | 90 | no | Done |
| [Upload's add/locate/replace fly-out re-implements AnchoredPopover](#images-upload-flyout-anchoredpopover) | Shared component | medium | 55 | yes | Done |
| [Each renamable name wraps TruncatedName's parts with its own state, F2 and focus logic](#images-rename-owned-by-truncatedname) | Shared component | medium | 30 | yes | Done |
| [Mask and H&E channel lines put ⋯/trash/eye in the color column](#images-mask-hne-line-end) | Inconsistency | medium | 14 | yes | Done |
| [ImageEye is its own eye button instead of ChannelVisibilitySwatch's](#images-image-eye-swatch) | Shared component | low | 30 | yes | Done (F1) |
| [An image has two names in the same tab](#images-one-image-name) | Inconsistency | low | 35 | yes | **Needs your call** |
| [Image row wrappers and class pairs that always go together](#images-image-row-wrappers) | Redundancy | low | 35 | yes | Done |
| [Image rows live in shared Upload, wired to the Images tab through seven slots and a second grid](#images-image-row-out-of-upload) | Shared component | high | 35 | no | Skipped |
| [Chip toggle props are derived twice](#images-chip-toggle-helper) | Redundancy | low | 15 | no | Done |
| [Two offsets left stale by padding changes](#images-upload-stale-offsets) | Inconsistency | low | 0 | yes | Done |
| [Upload: idle-strip state, an unused id, a mirrored effect and a dead parameter](#images-upload-dead-logic) | Dead code | low | 14 | no | Done |
| [Upload builds class strings by hand](#images-upload-cx) | Convention | low | 12 | no | Done (F2) |
| [Leftover declarations, a cross-module import and extra wrappers](#images-imagestab-css-leftovers) | Dead code | low | 12 | no | Done |
| [The quiet bare button is redefined per module](#images-bare-button-recipe) | Shared component | low | 12 | no | Done (F2) |
| [ChannelSearch is a one-use component with a one-rule module](#images-channel-search-one-off) | Redundancy | low | 12 | no | Done |
| [Image tiles' '+N' state is lifted; group lines keep theirs local](#images-image-tiles-open-local) | Inconsistency | low | 9 | yes | Done |
| [Two buttons per group line do the same expand/collapse](#images-group-fold-one-button) | Redundancy | medium | 8 | yes | Done |
| [The quiet-at-rest rule is written twice, with different scopes](#images-quiet-row-recipe) | Shared component | low | 6 | yes | Done (F2) |
| [An image's own-style channel lines end differently from group lines](#images-own-style-line-ends) | Inconsistency | low | -10 | yes | **Needs your call** |
| [Image names can't be renamed or shown whole from the keyboard](#images-image-name-keyboard) | Convention | low | -2 | yes | **Needs your call** |
| [Copy: image trash tooltip, 'Library', '…' in an error](#images-upload-copy) | Convention | low | 0 | yes | Done |
| [Import dialog's FormatChip re-implements PanelActionButton's active state](#images-formatchip-active) | Shared component | low | 15 | yes | **Needs your call** |
| [Replace image is a row button; secondary actions belong in ⋯](#images-replace-in-more-menu) | Convention | medium | 12 | yes | **Needs your call** |
| [The open group uses its own selected-row style; other lists use minervaTheme.selectLeft](#images-group-select-recipe) | Shared component | low | 3 | yes | **Needs your call** |
| [SectionHead is private to the Images tab; other lists use CompactHeader](#images-section-head-shared) | Shared component | medium | 0 | yes | **Needs your call** |
| [The channel-line grip differs from the waypoint grip](#images-drag-handle-parity) | Inconsistency | medium | -4 | yes | **Needs your call** |

<a id="images-upload-legacy-loaded-source"></a>
### Legacy 'loaded source' image card and the props feeding it are unreachable

`images:upload-legacy-loaded-source` · Dead code · risk low · ~90 lines · not visible

**Proposal.** Delete the fallback branch, formatDims, LoadedSourceSummary, the imageLoaded/loadedSource props, the flex .imageCardHeader rule and .imageCardText/.imageCardTitle/.imageCardMeta. hasImages becomes images.length > 0. In Main.tsx delete imageLoaded, handleNamesLabel and the loadedSource block (2186-2216), their two uploadProps entries and the LoadedSourceSummary type import.

**Result (I1).** Deleted Upload's loaded-source fallback card, formatDims, LoadedSourceSummary, the imageLoaded/loadedSource props and the .imageMeta CSS (.imageCardText/Title/Meta and the flex .imageCardHeader were already gone). `append` is now images.length > 0 and imageRows is images.map(renderImageRow). In Main, deleted imageLoaded, handleNamesLabel, the loadedSource block, their uploadProps entries and the LoadedSourceSummary import.

<details><summary>Current code and files</summary>

Upload.tsx:1133-1151 renders a card (label plus formatDims, 244-249) when the document has no images but a loader is open. Related code: LoadedSourceSummary at 92-99, the imageLoaded/loadedSource props at 153-156 and 357-358, hasImages at 444-445. In Upload.module.css, the flex .imageCardHeader rule (424-430) and .imageCardText/.imageCardTitle/.imageCardMeta (432-452) serve only this card. Main.tsx:2186-2216 rebuilds loadedSource on every render (handleNamesLabel, DICOM/OME label fallbacks) and passes imageLoaded/loadedSource at 2339-2340. Main sets loader entries and document images in the same synchronous block (setOmeLoaderEntries then publishChannelState → setImages, Main.tsx:1010-1016 and 698), so this state is at most transient. If it were ever reached it is a dead end: imageCards isn't empty, so the inline add strip hides (Upload.tsx:1319). ImagesTab only draws the header '+' when state.images.length > 0 (ImagesTab.tsx:184). The card then shows 'Loading dimensions…' forever.

Files: `src/components/shared/Upload.tsx`, `src/components/shared/Upload.module.css`, `src/components/Main.tsx`

</details>

<a id="images-upload-flyout-anchoredpopover"></a>
### Upload's add/locate/replace fly-out re-implements AnchoredPopover

`images:upload-flyout-anchoredpopover` · Shared component · risk medium · ~55 lines · visible · convention 8

**Proposal.** Move AnchoredPopover.tsx to src/components/shared/, and the generic MoreMenu with its .moreWrap/.moreMenu rules (other lists need them too); ChannelMenu stays in imagesTab. In Upload keep one `popup` state: {mode: add|locate|replace, imageId?, anchor ref created once when opened}. Render <AnchoredPopover role='dialog' aria-label=… anchor=… className={styles.pointPopup} onClose=…>{renderAddStrip(true)}</AnchoredPopover>. Delete PopupAt, pointPopupPosition, besidePanel, the Escape listener (keep only the reset when the pointed image is removed), the backdrop button and .pointBackdrop. One tweak to AnchoredPopover: on Escape, focus the anchor itself when it is a button; today it looks for a button inside the anchor.

**Result (P3).** Upload's add/locate/replace fly-out now renders in shared AnchoredPopover (role=dialog, .popup class: fixed, z-menu, 320px). One `popup` state {mode, imageId?, anchor ref} with togglePopup. Deleted PopupAt/PointTarget, pointPopupPosition, besidePanel, the Escape effect, the backdrop button, .pointBackdrop and .pointPopup. The pointed-image-removed reset is kept, as a render-time check. The anchor-is-a-button refocus fix was already in AnchoredPopover.

<details><summary>Current code and files</summary>

Upload builds its own fly-out. Upload.tsx:313-343 (PopupAt, PointTarget, pointPopupPosition, besidePanel) computes a fixed position by hand. 383-408 keeps two states (pointTarget, addAt) with two togglers. 428-441 adds a window keydown listener for Escape. 1256-1289 portals a full-window transparent backdrop button (aria-label 'Close') plus an inline-positioned div. Upload.module.css:405-422 holds .pointBackdrop and .pointPopup. imagesTab/AnchoredPopover.tsx already does fixed anchoring through anchoredMenuPosition (flips above near the window bottom), click-outside, scroll/resize close, Escape and focus-in, and MoreMenu uses it. It lives in authoring/imagesTab, though, so shared/Upload can't sensibly import it.

Files: `src/components/shared/Upload.tsx`, `src/components/shared/Upload.module.css`, `src/components/authoring/imagesTab/AnchoredPopover.tsx`, `src/components/authoring/imagesTab/MoreMenu.tsx`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`

</details>

<a id="images-rename-owned-by-truncatedname"></a>
### Each renamable name wraps TruncatedName's parts with its own state, F2 and focus logic

`images:rename-owned-by-truncatedname` · Shared component · risk medium · ~30 lines · visible · convention 2, 10

**Proposal.** Make TruncatedName own renaming. It handles: F2 on its host when renamable; focus back to its control (`id`) after Enter/Escape; onRenamed only for a trimmed, changed name (an empty name still passes through so an image can go back to its file name; renameGroup/renameChannel already ignore empty); internal renaming state when `renaming` isn't passed (Groups keeps passing it so a new group opens in rename); a boxClassName for the peek/rename box; RenameBox stopping pointerdown so a chip being renamed can't start a drag. Then ChannelChip renders <TruncatedName name onRenamed boxClassName={styles.peek}>{(text, id) => cell + button}</TruncatedName> inside its drag root and loses its renaming/refocus/anchor code and the `renaming ? undefined : props.drag` guard. Groups drops its F2 handler. Upload drops renamingImageId, and renameImage shrinks to label || undefined. NamePeek, RenameBox, useNameAnchor and peekHost become private, and renameTitle goes (always 'Rename (F2)'). Update the dashed `.imageBody > .unused > :is(div, span)` selector (Split.module.css:314) for the new nesting. Side effect: on add-list chips the peek covers the +/✓ mark while hovered.

**Result (P3).** Already done before this run: TruncatedName owns renaming, ChannelChip/Groups use it, the dashed selector is updated. This run finished the rest. Upload drops renamingImageId and the broken onRename call; renameImage is now just label || undefined. ImagesTab's chips use onRenamed. RenameBox is now private and useNameAnchor/NameAnchor are folded into TruncatedName.

<details><summary>Current code and files</summary>

ChannelChip.tsx:106-122, 151-156 and 175-197 keep their own renaming state, F2 handler, refocus-after-Enter/Escape effect and trim/unchanged check. They also assemble NamePeek + RenameBox + useNameAnchor + peekHost by hand; ChannelChip is the only user of those four exports (TruncatedName.tsx:8, 16-22, 51-77, 84-112). Groups.tsx:251-256 adds its own F2 handler. Its onRenamed (240-243) ignores RenameBox's byKey, because TruncatedName.tsx:140 passes onRenamed straight through. So after F2 → Enter/Escape on a group, focus falls to <body>, while a chip gets focus back. Upload.tsx:411-426 and 1077-1085 keep renamingImageId plus a third trim/unchanged check. ChannelChip shows the whole-name peek only when renamable (110, 133, 175), so H&E chips and add-list chips never show a cut-off name in full.

Files: `src/components/shared/TruncatedName.tsx`, `src/components/authoring/imagesTab/ChannelChip.tsx`, `src/components/authoring/imagesTab/ChannelChip.module.css`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/shared/Upload.tsx`, `src/components/authoring/imagesTab/Split.module.css`

</details>

<a id="images-mask-hne-line-end"></a>
### Mask and H&E channel lines put ⋯/trash/eye in the color column

`images:mask-hne-line-end` · Inconsistency · risk medium · ~14 lines · visible · convention 4

**Proposal.** In ChannelRow, render maskAction before the trailing div and give .channelRowTrailing grid-column: -2, so every line ends [other action][⋯][trash][eye]. ChannelEditor already draws H&E rows without histogram or color, so also drop `m.rgb ? null :` (Groups.tsx:195), ChannelLine's non-editor branch, and the .chLabel and .chLine > .lineActs rules.

**Result (I2).** The ChannelRow part (mask action before trailing, .channelRowTrailing at grid-column -2) was already in place. Done here: Groups no longer skips the editor for H&E (`m.rgb ? null :` dropped), and ChannelLine always renders ChannelEditor; its chip-only fallback is gone and `editing` is non-null. Removed the .chLabel and `.chLine > .lineActs` rules from Split.module.css.

<details><summary>Current code and files</summary>

ChannelRow.tsx:184-192 renders [color button?][trailing][maskAction?], and .channelRowTrailing (ChannelRow.module.css:62-68) has no grid-column. On a line without a color button (masks, H&E), the trailing actions therefore auto-place into column 3 of .chLines (Split.module.css:238), and a mask's feature-table action takes column 4. In an open group that contains a mask, that line's ⋯/trash/eye sit left of every other line's, and column 3 widens for all lines, shrinking every histogram. Groups works around this for H&E only: Groups.tsx:195 skips the editor for rgb members, and ChannelLine renders a bare row (446-451) using .chLabel and `.chLine > .lineActs { grid-column: -2 }` (Split.module.css:267-281).

Files: `src/components/shared/channel/ChannelRow.tsx`, `src/components/shared/channel/ChannelRow.module.css`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/Split.module.css`

</details>

<a id="images-image-eye-swatch"></a>
### ImageEye is its own eye button instead of ChannelVisibilitySwatch's

`images:image-eye-swatch` · Shared component · risk low · ~30 lines · visible · convention 5

**Proposal.** Render ChannelVisibilitySwatch (visible={shown}, title 'Hide image'/'Show image', onClick = the existing opacity toggle) with the % as a quiet label beside it, outside the button. Keep 'shown but nothing drawn' quiet with one rule setting --control-ink: var(--minerva-quiet) on .imageEyeCell. Delete ImageEye.module.css. What remains of ImageEye (the opacity toggle) can fold into ImagesTab next to the cell it fills.

<details><summary>Current code and files</summary>

ImageEye.tsx:26-58 and ImageEye.module.css:1-29 rebuild the eye button (22px, wash on hover, --control-ink). When hidden, its eye-off icon follows --control-ink and turns ink on row hover; .off (21-23) applies only when nothing is drawn, and drawn ignores opacity. ChannelVisibilitySwatch's hidden eye stays quiet (ChannelRow.module.css:170-172). The 'n%' opacity text sits inside the button (56), so that row's eye widens and its trash shifts left of the other rows'. ImageEye is used once, at ImagesTab.tsx:230-238.

Files: `src/components/authoring/imagesTab/ImageEye.tsx`, `src/components/authoring/imagesTab/ImageEye.module.css`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Split.module.css`

</details>

<a id="images-one-image-name"></a>
### An image has two names in the same tab

`images:one-image-name` · Inconsistency · risk low · ~35 lines · visible · **needs your call**

**Proposal.** Title rows from uniqueImageDisplayLabels (the map channelState already builds). First move its missing URL-leaf / DICOM-modality fallbacks into storeUtils; firstImageNameForStoryTitle already has them. Delete imageDisplayLabel, labelOpts and the fileName/lastOmeTiffUrl props. Once the legacy loaded-source card is also gone, Main's lastOmeTiffUrl state (747) and its 8 setters are dead too.

<details><summary>Current code and files</summary>

Upload.tsx:261-284 (imageDisplayLabel) titles each image row and names its Arrange/Replace/Delete buttons (980). Its order: label → basename with extension → URL leaf → DICOM modality → Main's fileName/lastOmeTiffUrl for the first image → 'Image N'. Everywhere else uses channelState.imageLabels, built by uniqueImageDisplayLabels (storeUtils.ts:378-405: no extension, ' (2)' for duplicates). That covers open-group image headings and separator titles (Groups.tsx:304, 349), the search and eye labels (ImagesTab.tsx:149, 223, 234) and the viewer. So a row reads 'LSP79801.ome.tif' while its group heading reads 'LSP79801', and one row's controls announce both names. The fileName/lastOmeTiffUrl props (Upload.tsx:157-159, 359-360, 977; Main.tsx:2341-2342) exist only for that fallback.

Files: `src/components/shared/Upload.tsx`, `src/lib/stores/storeUtils.ts`, `src/components/Main.tsx`

</details>

<a id="images-image-row-wrappers"></a>
### Image row wrappers and class pairs that always go together

`images:image-row-wrappers` · Redundancy · risk low · ~35 lines · visible · convention 10

**Proposal.** Use one .imageRow grid class. Render the header cells in a fragment. Give TruncatedName the grid placement and 13px directly, as .nameBox does for groups. Drop .stack/.stackLines (the wrapper needs no styling) and merge the two .imageCardActions rules.

**Result (P3).** One .imageRow grid class. Header cells render in a fragment. TruncatedName gets grid placement and 13px (.imageName). The .imageCardActions rules are merged into .imageActions. Dropped the .stack/.stackLines wrapper, .imageCard/.imageCardRow/.imageCardHeader/.imageCardText*/.imageCardTitle*/.imageCardMeta and the display:contents header. The loading-source row now uses .imageRow plus a small .imageMeta. Local names are now renderImageRow/imageRows.

<details><summary>Current code and files</summary>

Upload.tsx:1314 always pairs .stack with .stackLines, which zeroes its gap and padding (Upload.module.css:1-9, 479-483). .imageCard is always paired with .imageCardRow, which overrides its display, border and overflow (357-367 vs 490-501). The header div (1072) is display: contents (503-505). The name sits in an extra .imageCardTextCompact div (1073, 463-471) around TruncatedName's own flex host, which is styled by .imageCardTitleCompact (473-477). .imageCardActions is split across 454-461 and 507-511. Image names also inherit the panel's 0.9rem, while group names are 13px (Split.module.css:163-166).

Files: `src/components/shared/Upload.tsx`, `src/components/shared/Upload.module.css`

</details>

<a id="images-image-row-out-of-upload"></a>
### Image rows live in shared Upload, wired to the Images tab through seven slots and a second grid

`images:image-row-out-of-upload` · Shared component · risk high · ~35 lines · not visible · convention 10

**Proposal.** Move the image row (name, actions, file-access row) and the dock/body split into imagesTab: an ImageRow beside Groups, styled in Split.module.css on the group grid's variables. Pass the access props (needsFileAccess, onRequestFileAccess, missingHandleKeys, loadedImageIds, needsStoryRootReconnect, onReconnectStoryRoot, onRemoveImage) to ImagesTab instead. Upload keeps only the import mechanics (window drop overlay, add strip, fly-out, import and CSV dialogs) and hands its child {addImage, locate, replace, pointing} through a render prop. Delete UploadSlots and the slot defaults and destructuring. Best done after the smaller row fixes (eye, quiet-at-rest rule, name), so the two kinds of row end up in one module.

**Not done.** Skipped as the scope note allows. The image row would take its access logic, rename, arrange, delete-confirm and the locate/replace fly-out anchoring with it. That means eight access props passed through Main to ImagesTab, plus a render prop {addImage, locate, replace, pointing} from Upload, in place of UploadSlots. The saving is uncertain, and identical behaviour can't be confirmed without a browser.

<details><summary>Current code and files</summary>

UploadSlots (Upload.tsx:113-141: renderImageBody, renderImageHeaderExtra, dockAfter, bodyBefore, split, picking, bodyClassName) exist only for ImagesTab (Main.tsx:2369); the library uses `row` mode (MinervaLibraryPage.tsx:547). renderImageCard (Upload.tsx:979-1128) and the dock/body split (1293-1324, Upload.module.css:16-54) are Images-tab UI. The image line's grid is defined in Upload.module.css:490-511, but Split.module.css places ImagesTab's cells into it by column number: imageSearchCell in col 3 (384-389), imageEyeCell in col 5 with margin-left: -6px undoing Upload's 6px gap (351-358), imageBody in row 2 (361-365). The group grid states the same 42px name start a different way (Split.module.css:71-86: 42px plus gap 0, against 36px plus a 6px gap). This split is why the two kinds of row have two quiet/ink rules, two name classes and two eye components.

Files: `src/components/shared/Upload.tsx`, `src/components/shared/Upload.module.css`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/Main.tsx`

</details>

<a id="images-chip-toggle-helper"></a>
### Chip toggle props are derived twice

`images:chip-toggle-helper` · Redundancy · risk low · ~15 lines · not visible · convention 10

**Proposal.** Add one helper beside ChannelChip, e.g. toggleChip(state, unit, on, toggle, onShown), returning pressed/ariaLabel/blocked/onClick/onRename. Groups' chip spreads it. imageLooks/addLooks return ChannelChipProps directly, so the image chip becomes <DraggableChip key sourceId draggable {...look}/>. Delete clickUnit and Look's duplicate fields.

**Result (P3).** toggleChip already existed and Groups already used it. imageLooks/addLooks now return Tile {unit, chip: ChannelChipProps, unused}; imageLooks builds its chip with toggleChip. The tile chip is now <DraggableChip … {...t.chip}/>. Deleted clickUnit and Look.

<details><summary>Current code and files</summary>

Groups.tsx:147-166 (chip) and ImagesTab.tsx:311-320 (Look), 333-370 (imageLooks), 407-419 (clickUnit) and 466-488 (chip) each build the same pieces: the aria label `${on ? 'Hide' : 'Show'} ${name}`; blocked = !on && !canShowChannel; onRename = rgb ? undefined : renameChannel; and warm-after-show `if (shown && !rgb) onWarm(id)`. Look also renames ariaLabel to label, and chip() maps it back field by field.

Files: `src/components/authoring/imagesTab/ChannelChip.tsx`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`

</details>

<a id="images-upload-stale-offsets"></a>
### Two offsets left stale by padding changes

`images:upload-stale-offsets` · Inconsistency · risk low · ~0 lines · visible

**Proposal.** Set margin: -2px -2px -2px 0 on .fileAccessRow (or derive both values from one --row-pad variable). Set top: 32px on .addingBar (or derive it from a shared header-height variable). Check both in the app.

**Result (P3).** .fileAccessRow margin is now -2px -2px -2px 0, matching the row's 2px padding. .addingBar top: 32px was already done.

<details><summary>Current code and files</summary>

Upload.module.css:377 gives .fileAccessRow margin-right -6px to fill the row's right padding, but this branch cut .imageCardRow's padding to 2px (497). A file-access row now overshoots its row by 4px, and its right border is clipped by the panel's overflow-x: hidden. Split.module.css:109 sticks .addingBar at top: 24px, while the sticky Images header above it is 32px tall (a 24px row plus 8px padding-top, 341-349). Once the list is scrolled, the bar's top 8px, including its blue frame edge, slides under the header.

Files: `src/components/shared/Upload.module.css`, `src/components/authoring/imagesTab/Split.module.css`

</details>

<a id="images-upload-dead-logic"></a>
### Upload: idle-strip state, an unused id, a mirrored effect and a dead parameter

`images:upload-dead-logic` · Dead code · risk low · ~14 lines · not visible

**Proposal.** Use liveStrip directly and delete IDLE_STRIP. Drop the id. Call setAddAt(null) in openPending and delete the effect. Reuse urlReady. Reduce resolveImportRole to looksLikeMask(name).

**Result (P3).** Deleted IDLE_STRIP; the strip now uses dropError/urlError/urlDraft directly. Dropped the 'upload-add-url' id. setPopup(null) moved into openPending and the pending effect is deleted. acceptUrlDraft reuses urlReady. resolveImportRole is replaced by looksLikeMask(name).

<details><summary>Current code and files</summary>

IDLE_STRIP and its selection (Upload.tsx:345-350, 1161-1162) idle the inline strip while a fly-out is open. But the inline strip renders only when there are no image cards (1319-1321) or in the library's row mode (1290-1291), and in both cases no add, locate or replace fly-out can be open. The id 'upload-add-url' (1197) is referenced nowhere. An effect closes the add fly-out when pending is set (449-452), though openPending is the only setter. acceptUrlDraft re-tests the URL regex (840) that urlReady already holds (582). resolveImportRole (287-301) is only ever called with 'intensity' (621), so its `selected` parameter and first branch are dead.

Files: `src/components/shared/Upload.tsx`

</details>

<a id="images-upload-cx"></a>
### Upload builds class strings by hand

`images:upload-cx` · Convention · risk low · ~12 lines · not visible · convention 10

**Proposal.** Use cx() for every className and drop the redundant type props.

<details><summary>Current code and files</summary>

Upload.tsx:230-236 (FormatChip), 1035, 1165-1167, 1177-1182, 1199, 1297-1299 and 1305-1310 use filter(Boolean).join(' ') or template strings; ImportOverlay.tsx:29 does too. PanelActionButton also gets a redundant type='button' (already its default) at Upload.tsx:228, 1047, 1218 and 1407 and at ImportOverlay.tsx:52 and 59.

Files: `src/components/shared/Upload.tsx`, `src/components/shared/ImportOverlay.tsx`

</details>

<a id="images-imagestab-css-leftovers"></a>
### Leftover declarations, a cross-module import and extra wrappers

`images:imagestab-css-leftovers` · Dead code · risk low · ~12 lines · not visible · convention 10

**Proposal.** Delete the inherit lines, .count's repeated color and size, and .hint's placement. Merge the chevron rules into one `:is(.fold, .disclose) svg` rule. Move .draggable into ChannelChip.module.css and drop the Split import. Render <span className={styles.groupActs}><MoreMenu…/></span> with display: flex on .groupActs. Move the comment to .dragging.

**Result.** Already done in the checkout: inherit lines, .count repeats and .hint placement are gone; the chevron rules are merged; .draggable is in ChannelChip.module.css; the open group's ⋯ sits in .groupActs; the DragDrop comment is on .dragging.

<details><summary>Current code and files</summary>

Split.module.css:43-44 set letter-spacing and text-transform: inherit on .fold, but no ancestor sets either. Lines 53-54 make .count repeat .sectionLabel's color and size. Lines 47-50 and 157-160 are the same 10px chevron rule. ChannelChip.tsx:23 imports Split.module.css only for .draggable (cursor: grab, 308-311). ChannelChip.module.css:51-55 gives .hint grid-column/grid-row 1, left over from the removed pencil column. Groups.tsx:263-264 wraps the open group's always-present ⋯ in .lineActs + .moreSlot, though the slot only exists to hold room when a line has no ⋯. DragDrop.module.css:1 has a comment describing .dragging that sits above .handle.

Files: `src/components/authoring/imagesTab/Split.module.css`, `src/components/authoring/imagesTab/ChannelChip.tsx`, `src/components/authoring/imagesTab/ChannelChip.module.css`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/shared/DragDrop.module.css`

</details>

<a id="images-bare-button-recipe"></a>
### The quiet bare button is redefined per module

`images:bare-button-recipe` · Shared component · risk low · ~12 lines · not visible · convention 10

**Proposal.** Add one .bare recipe to minervaTheme.module.css, next to .control/.controlRow, and compose it in the three modules. Each keeps only its extras (width, the absolutely positioned '+N', the grab cursor).

<details><summary>Current code and files</summary>

Split.module.css:1-17 (.bare), ClampedChips.module.css:29-41 (.more, .less) and DragDrop.module.css:3-24 (.handle) each define the same button: border, background and padding reset; color var(--minerva-quiet) with ink on hover; a pointer cursor; 22px tall.

Files: `src/components/shared/minervaTheme.module.css`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/authoring/imagesTab/ClampedChips.module.css`, `src/components/shared/DragDrop.module.css`

</details>

<a id="images-channel-search-one-off"></a>
### ChannelSearch is a one-use component with a one-rule module

`images:channel-search-one-off` · Redundancy · risk low · ~12 lines · not visible · convention 10

**Proposal.** Inline the input into renderImageHeaderExtra (its Escape handling is six lines) and move .search into Split.module.css as `.imageSearchCell > input`.

**Result (P3).** Inlined the search input into renderImageHeaderExtra, using the existing .imageSearch class in Split.module.css. Escape clears it, or ends adding when it's empty. Deleted ChannelSearch.tsx and ChannelSearch.module.css.

<details><summary>Current code and files</summary>

ChannelSearch.tsx (36 lines) and ChannelSearch.module.css (8 lines) are used only once, at ImagesTab.tsx:218-229.

Files: `src/components/authoring/imagesTab/ChannelSearch.tsx`, `src/components/authoring/imagesTab/ChannelSearch.module.css`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Split.module.css`

</details>

<a id="images-image-tiles-open-local"></a>
### Image tiles' '+N' state is lifted; group lines keep theirs local

`images:image-tiles-open-local` · Inconsistency · risk low · ~9 lines · visible

**Proposal.** Hold it in useState inside ImageChips and delete the Set and the three props. Tiles then fold back after the Images section is folded, as group lines already do.

**Result (P3).** The '+N' open state is now useState inside ImageChips. Deleted ImagesTab's Set and the open/onOpen/onClose props.

<details><summary>Current code and files</summary>

ImagesTab.tsx:113 and 246-252 keep a Set of opened images and pass open/onOpen/onClose down into ImageChips (432-435, 493-495). Groups keeps the same '+N' state locally (Groups.tsx:120, `wrapped`).

Files: `src/components/authoring/imagesTab/ImagesTab.tsx`

</details>

<a id="images-group-fold-one-button"></a>
### Two buttons per group line do the same expand/collapse

`images:group-fold-one-button` · Redundancy · risk medium · ~8 lines · visible

**Proposal.** Put the chevron inside the name button, positioned out into the indent the way the ⋮⋮ grip is (.lineHandle), and give the name button aria-expanded. Delete the chevron button and .disclose's button styling. .name's overflow: hidden goes too, since TruncatedName's text span already clips. Hovering the chevron will then also show the name's peek.

**Result.** Already done: the chevron is inside the name button, which carries aria-expanded. The separate chevron button, .disclose and .name's overflow:hidden are gone.

<details><summary>Current code and files</summary>

On each group line, the chevron button (Groups.tsx:224-233; aria-expanded, 'Expand {name}') and the name button (245-259) both call `open ? collapse : expand`. That is two tab stops for one action, and only the chevron carries aria-expanded. SectionHead (ImagesTab.tsx:74-85) puts chevron and label in one button.

Files: `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/Split.module.css`

</details>

<a id="images-quiet-row-recipe"></a>
### The quiet-at-rest rule is written twice, with different scopes

`images:quiet-row-recipe` · Shared component · risk low · ~6 lines · visible · convention 3

**Proposal.** Add one recipe to minervaTheme.module.css (e.g. .quietControls: --control-ink quiet; :is(:hover, :has(:focus-visible, [aria-expanded='true'])) → ink) and compose it in .chLine and the image row. Keep Groups' one extra selector for 'the group line but not its channel lines', and scope the image row's hover to its name line the same way.

**Result (P3).** The image actions cell uses minervaTheme.quietRow. Upload's own quiet rule is replaced by one scoped rule. It inks on hover or keyboard focus anywhere on the name line or tiles, but not on the own-style channel lines. This matches group lines, where keyboard focus on a group's name or chips already inks its trash/eye.

<details><summary>Current code and files</summary>

Split.module.css:205-221 and Upload.module.css:513-521 each set --control-ink to quiet, with ink on hover/focus. The image row's version inks on hover anywhere in the card (tiles and own-style lines included) and on keyboard focus of any descendant, so a focused tile inks Arrange/Replace/Delete. It also lacks [aria-expanded='true']. The group's version excludes hover over its channel lines. Every other list will need the same rule (convention 3).

Files: `src/components/shared/minervaTheme.module.css`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/shared/Upload.module.css`

</details>

<a id="images-own-style-line-ends"></a>
### An image's own-style channel lines end differently from group lines

`images:own-style-line-ends` · Inconsistency · risk low · ~-10 lines · visible · **needs your call** · convention 4, 5

**Proposal.** Lift lineActs into a small LineActs component (⋯ slot, optional trash, eye) and use it for both kinds of line. Own-style lines would get [⋯][empty trash slot][eye], with the eye doing what a chip click does: the line disappears when hidden, as it does today after a chip click.

<details><summary>Current code and files</summary>

ImagesTab.tsx:509-523 passes a bare <ChannelMenu/> as the line's actions. ChannelRow's trailing cell is right-aligned, so the ⋯ lands in the eye column, under the image's eye. The line also has no eye, though a click on its chip hides it. Group channel lines end [⋯ slot][trash][eye] through lineActs (Groups.tsx:171-190).

Files: `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/Split.module.css`

</details>

<a id="images-image-name-keyboard"></a>
### Image names can't be renamed or shown whole from the keyboard

`images:image-name-keyboard` · Convention · risk low · ~-2 lines · visible · **needs your call** · convention 2, 7

**Proposal.** Once TruncatedName handles rename keys (rename-owned-by-truncatedname), make its default text focusable when renamable (tabIndex 0). Keyboard focus then shows the peek and pencil, and F2 renames; give images the 'Rename (F2)' tooltip like groups and chips. Alternative: make the image name a button that starts renaming on click.

<details><summary>Current code and files</summary>

Upload.tsx:1074-1086 uses TruncatedName without children, so the name is a plain span (TruncatedName.tsx:132) and nothing in its host can take focus. .peekHost:has(:focus-visible) never matches, the pencil stays display: none, and there is no F2. Group names are a button with F2 (Groups.tsx:245-259), and so are chips (ChannelChip.tsx:151-156).

Files: `src/components/shared/TruncatedName.tsx`, `src/components/shared/Upload.tsx`

</details>

<a id="images-upload-copy"></a>
### Copy: image trash tooltip, 'Library', '…' in an error

`images:upload-copy` · Convention · risk low · ~0 lines · visible · convention 9

**Proposal.** Use title='Delete image' (the aria-label keeps the name), 'Import story files from the library.', and an error like 'DICOMweb URL must include a /studies/{id}/series/{id} path.'

**Result (P3).** Trash title is now 'Delete image' (the aria-label keeps the name). 'Import story files from the library.' New error: 'DICOMweb URL must include a /studies/{id}/series/{id} path.'

<details><summary>Current code and files</summary>

Upload.tsx:1025 sets the trash tooltip to `Delete ${title}`, the whole file name; the group trash says 'Delete group' (Groups.tsx:323). Line 795 reads 'Import story files from the Library.' Line 886, 'DICOMweb URL must include /studies/…/series/… (instance or frame paths are OK).', uses '…' outside an in-progress state.

Files: `src/components/shared/Upload.tsx`

</details>

<a id="images-formatchip-active"></a>
### Import dialog's FormatChip re-implements PanelActionButton's active state

`images:formatchip-active` · Shared component · risk low · ~15 lines · visible · **needs your call** · convention 10

**Proposal.** Use <PanelActionButton active={selected} aria-pressed={selected} className={cx(muted && styles.typeChipMuted, suggested && styles.typeChipSuggested)}>. Pass `suggested` only to the format chips, where it reflects detection. Delete .typeChipActive and .typeChipActive.typeChipMuted.

<details><summary>Current code and files</summary>

FormatChip (Upload.tsx:213-242) adds .typeChipActive (a wash) instead of using PanelActionButton's `active`. The role chips pass `suggested` equal to `selected` (1342-1343, 1355-1356, 1370-1371), so their blue underline only repeats the selection. Styles are in Upload.module.css:310-331.

Files: `src/components/shared/Upload.tsx`, `src/components/shared/Upload.module.css`

</details>

<a id="images-replace-in-more-menu"></a>
### Replace image is a row button; secondary actions belong in ⋯

`images:replace-in-more-menu` · Convention · risk medium · ~12 lines · visible · **needs your call** · convention 8, 4

**Proposal.** Put Replace in a MoreMenu on the row, giving [Arrange][⋯][trash][eye] with the ⋯ in the same column as an open group's. The menu item opens the fly-out from the ⋯. Delete BrowseIcon.

<details><summary>Current code and files</summary>

Replace (Upload.tsx:1103-1118, with the inline BrowseIcon SVG at 78-90) sits on every image row: [Arrange][Replace][trash][eye].

Files: `src/components/shared/Upload.tsx`, `src/components/authoring/imagesTab/MoreMenu.tsx`

</details>

<a id="images-group-select-recipe"></a>
### The open group uses its own selected-row style; other lists use minervaTheme.selectLeft

`images:group-select-recipe` · Shared component · risk low · ~3 lines · visible · **needs your call** · convention 10

**Proposal.** Pick one bar color for selectLeft (blue as here, or ink) and apply minervaTheme.selectLeft to the open group. styles.active stays only as the hook for `.active .name` (bold) and `.group:not(.active):hover`.

<details><summary>Current code and files</summary>

The open group gets .active (Split.module.css:101-104; applied at Groups.tsx:219): a wash plus an inset 2px blue bar. minervaTheme.module.css:89-92 defines .selectLeft: a wash plus an inset 2px ink bar. selectLeft is what selected rows use in ItemList.tsx:117, WaypointsList.tsx:653 and 915, and ToolSubmenu.tsx:103.

Files: `src/components/authoring/imagesTab/Split.module.css`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/shared/minervaTheme.module.css`

</details>

<a id="images-section-head-shared"></a>
### SectionHead is private to the Images tab; other lists use CompactHeader

`images:section-head-shared` · Shared component · risk medium · ~0 lines · visible · **needs your call** · convention 10

**Proposal.** Choose one list header. If it's the Images tab's, move SectionHead (with fold optional) to shared/panel, switch ItemList and WaypointsList to it, and retire CompactHeader's title mode.

<details><summary>Current code and files</summary>

ImagesTab.tsx:63-90 defines SectionHead: label on the left, chevron folds the section, count shown only when folded (styles in Split.module.css:19-56). ItemList.tsx:200 and WaypointsList.tsx:611 use shared/panel/CompactHeader instead: a centered title, '(N)' always shown, no fold.

Files: `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/shared/panel/CompactHeader.tsx`, `src/components/shared/panel/CompactHeader.module.css`, `src/components/shared/common/ItemList.tsx`, `src/components/authoring/waypoints/WaypointsList.tsx`

</details>

<a id="images-drag-handle-parity"></a>
### The channel-line grip differs from the waypoint grip

`images:drag-handle-parity` · Inconsistency · risk medium · ~-4 lines · visible · **needs your call** · convention 1

**Proposal.** Export one DragHandle from DragDrop.tsx (a button with dragHandleClass, attributes plus listeners, 'Reorder {name}') and use it in both lists. For channel lines this also needs DragDrop's keyboard sensor in non-sortable mode.

<details><summary>Current code and files</summary>

The channel-line grip (Groups.tsx:423-431) is an aria-hidden span with listeners only, so it can't take focus. The waypoint grip (WaypointsList.tsx:89-99) is a button with sortable attributes and the label 'Reorder {name}'. ImagesTab's DragDrop isn't `sortable`, so it has no keyboard sensor and channel lines can't be reordered from the keyboard.

Files: `src/components/shared/DragDrop.tsx`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/waypoints/WaypointsList.tsx`

</details>

## Shared channel components

16 findings · about 1023 lines removable by this area's estimate

Nothing in shared/channel is dead as a whole. The Images tab uses ChannelEditor (in ChannelEditorPopover.tsx) → ChannelRow → ChannelContrastEditor, ChannelVisibilitySwatch (the app's one eye, already reading --control-ink), AuthorChannelNav and FeatureTable (the class list and attach button under mask lines, the CSV dialogs in Upload, and WaypointClassViews in the Story tab). ChannelPanel, ChannelGroups, ChannelLegend and ClassLegend appear only in playback: the author's preview while presenting, and the CDN player. Already in line with the conventions: no native drag events, the row color button and Delete table are PanelIconButton rows, ColorPickerPopover is the app's only color picker, and ChannelRow's looks were already merged. The biggest no-decision wins are dead code and convention 8. The playback legend still carries an editing mode that no caller turns on, plus five tools/ files that only it imports (~240 lines). appStore.groupNames is written in four places and read nowhere. Moving ColorPickerPopover onto AnchoredPopover removes its guessed placement, backdrop and Escape handling, plus the position and hex code each of its four callers repeats. Convention gaps cluster in FeatureTable and mask lines. Class rows put the eye first and have a name button that repeats the eye's toggle, and each table has two toolbars of text buttons. A mask line's ⋯/trash/eye land one grid column left of the other lines, because its feature-table button renders after the eye. The reader legend predates the conventions and has two real bugs: channel rows show no keyboard focus, and its recolor picker does nothing for ungrouped channels while adding "<group> copy" groups to the document for grouped ones. Those fixes are cheap. Giving the legend eyes and TruncatedName, and sharing one group picker with the waypoint detail, change what readers see, so the user should decide.

| Finding | Kind | Risk | Lines | Visible | Status |
|---|---|---|---|---|---|
| [Delete the playback legend's unused edit mode and the tools/ files only it imports](#chan-legend-dead-edit-mode) | Dead code | low | 240 | no | Done |
| [Put ColorPickerPopover on AnchoredPopover and delete the placement code every caller repeats](#chan-color-picker-anchored-popover) | Shared component | medium | 80 | yes | Done (F1) |
| [A mask line's ⋯/trash/eye sit one column left of other lines, and its feature-table button comes after the eye](#chan-mask-row-columns) | Inconsistency | low | 70 | yes | Done |
| [Class rows: eye last, name as a TruncatedName instead of a second toggle, controls quiet per row](#chan-feature-table-rows) | Convention | low | 15 | yes | Done |
| [appStore.groupNames is written in four places and read nowhere](#chan-group-names-write-only) | Dead code | low | 35 | no | Done |
| [Playback legend: dead props and branches, duplicate CSS, mismatched image names, no focus ring on channel rows](#chan-playback-legend-cleanup) | Redundancy | low | 60 | yes | Done |
| [Merge ChannelRow into ChannelEditor and name the file for what it is](#chan-merge-channel-row-into-editor) | Redundancy | medium | 45 | no | Done |
| [Merge ChannelContrastEditor's three always-on CSS looks into one](#chan-contrast-editor-one-look) | Redundancy | low | 30 | no | Done |
| [Route the playback legend's group-row and H&E toggles through channelActions](#chan-legend-toggles-via-channel-actions) | Redundancy | medium | 30 | yes | Done |
| [Provide AuthorChannelNav where the Images tab is built, not through three components' props](#chan-author-channel-nav-prop-chain) | Redundancy | low | 18 | no | Done |
| [Use cx() for class names in shared/channel and ColorPickerPopover](#chan-cx-class-names) | Convention | low | 25 | no | Done (F2) |
| [The playback legend's color picker does nothing for ungrouped channels and writes "copy" groups for grouped ones](#chan-legend-recolor) | Inconsistency | low | 110 | yes | **Needs your call** |
| [One header line per class table, [name][⋯ Reset classes][trash][eye], instead of two toolbars of text buttons](#chan-feature-table-header) | Convention | medium | 55 | yes | **Needs your call** |
| [Make the eye a 24px PanelIconButton row instead of its own 22px button CSS, and use it for ImageEye too](#chan-eye-as-row-button) | Shared component | low | 45 | yes | Done (F1) |
| [One channel-group picker for the reader legend and the waypoint detail](#chan-shared-group-picker) | Shared component | medium | 150 | yes | **Needs your call** |
| [Bring the reader legend's rows in line with the conventions: TruncatedName, eye last, "+N", fold chevron](#chan-playback-legend-conventions) | Convention | medium | 15 | yes | **Needs your call** |

<a id="chan-legend-dead-edit-mode"></a>
### Delete the playback legend's unused edit mode and the tools/ files only it imports

`chan:legend-dead-edit-mode` · Dead code · risk low · ~240 lines · not visible

**Proposal.** Cut ChannelLegend down to what actually renders:
- LegendRow takes channel, colorPending, the two visibility maps, toggleChannel and onColorClick, and renders the name directly in .nameSlot. Wrap it in a span with min-width: 0 so long names still break as they do now.
- ChannelLegend drops editable/g/pushChannel/popChannel, the add-channel UI and the row counter, and keys rows by channel_uuid.
- Delete tools/ActionButtons.tsx and .module.css, tools/EditModeSwitcher.tsx, tools/EditableText.tsx and .module.css, icons/minus.svg and .toolbarSlot.
- Keep tools/TextEditPanel; LayersPanel and DrawingOverlay use it.
The only side effect: EditModeSwitcher's extra div goes away, so the name's click area spans the whole row.

**Result (P4).** Removed leftover no-op CSS in ChannelLegend.module.css: gap: 0 on .legendBody and .channelList; box-sizing, font: inherit and text-align on the .rowClickArea div; font and color: inherit after all: unset on .swatchButton/.nameButton and .collapseToggle. The rest of the finding (dead props, add-channel UI, .toolbarSlot, deleting ActionButtons/EditModeSwitcher/EditableText/minus.svg) was already done.

<details><summary>Current code and files</summary>

ChannelLegend has one caller, ChannelPanel.tsx:354-360, which passes sections, channelVisibilities, channelGroupRowVisibilities, toggleChannel and updateChannel. It never passes editable, pushChannel, popChannel or g, so all of the editing code is inert:
- defaultChannels (ChannelLegend.tsx:35-40) and the PopUpdate/Push/EditableText/EditModeSwitcher imports (10-15).
- LegendRowProps idx/g/total/editable/updateChannel/popChannel (126-143).
- onPop, uuid and a statusProps object that builds a new Map on every render (155-168).
- EditableText (215), which only ever renders its children.
- editSwitch/canPop/EditModeSwitcher (220-229), which always picks a bare div.
- ChannelLegendProps editable/g/pushChannel/popChannel (232-245).
- total/nextIdx/newChannel/onPush/addChannelUI (257-272), feeding an always-empty .toolbarSlot (308, 340; CSS 34-40).
- A rowIdx counter that only feeds idx and a key fallback that never runs, because channel_uuid is never nullish (314, 359-360, 380).
Nothing else imports tools/ActionButtons.tsx (Push/PopUpdate/Update), tools/EditModeSwitcher.tsx, tools/EditableText.tsx or their CSS (checked with grep), and icons/minus.svg is used only by ActionButtons. All of this ships in the CDN player bundle.

Files: `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelLegend.module.css`, `src/components/shared/tools/ActionButtons.tsx`, `src/components/shared/tools/ActionButtons.module.css`, `src/components/shared/tools/EditModeSwitcher.tsx`, `src/components/shared/tools/EditableText.tsx`, `src/components/shared/tools/EditableText.module.css`, `src/components/shared/icons/minus.svg`

</details>

<a id="chan-color-picker-anchored-popover"></a>
### Put ColorPickerPopover on AnchoredPopover and delete the placement code every caller repeats

`chan:color-picker-anchored-popover` · Shared component · risk medium · ~80 lines · visible · convention 8

**Proposal.** - Move AnchoredPopover to src/components/shared/ so shared code can use it.
- Make AnchoredPopover refocus an anchor that is itself the button (today it calls querySelector("button")), and add an align prop ("start" for swatches at the start of a row).
- Change ColorPickerPopover's props to { anchor: RefObject<HTMLElement>, color: string | HsvaColor, onChange: (rgb) => void, onClose }. It renders <AnchoredPopover role="dialog" aria-label="Color" className={styles.panel}> and keeps its own hsva state, seeded from color. Give the popover a new key when "More colors" expands so the taller panel is placed again.
- Delete colorPickerAnchorPosition, the backdrop and its CSS, the Escape effect, the Chrome typing, every showAlpha, the data attribute, the callers' position and hsva state, and both hex parsers.
- LayersPanel passes the button element instead of its DOMRect.
- Drop @uiw/react-color and @uiw/react-color-alpha from package.json; import rgbaToHsva from @uiw/color-convert where it is still needed.
If legend-recolor option (b) is chosen, ChannelLegend leaves the list of callers.

<details><summary>Current code and files</summary>

How ColorPickerPopover places and closes itself:
- colorPickerAnchorPosition (ColorPickerPopover.tsx:11-20) clamps against a guessed 318×252 size and never flips above the anchor.
- A full-window backdrop button (71-76; CSS .backdrop at 1-10) closes it and swallows the click that dismissed it.
- A window keydown listener handles Escape (33-40).
AnchoredPopover (imagesTab/AnchoredPopover.tsx) already does all of this from the measured size: below or above the anchor, clamped, with click-outside, Escape that refocuses the anchor, close on scroll or resize, and focus moved into the popover. Convention 8 says popovers use it.
Dead props and dependencies:
- The props are typed as Omit<ComponentProps<typeof Chrome>> (line 2, 22-25). Callers pass showAlpha (ChannelLegend.tsx:393, WaypointAnnotationEditor.tsx:351, ChannelEditorPopover.tsx:189, FeatureTable.tsx:673), and nothing reads it.
- No selector uses data-minerva-color-picker (78).
- @uiw/react-color is imported only for that type and for rgbaToHsva, which @uiw/color-convert also provides.
- @uiw/react-color-alpha (package.json:77) is imported nowhere; react-color-hue depends on it itself.
Repeated work in the four callers:
- Each keeps its own {top,left} state from getBoundingClientRect: ChannelEditorPopover.tsx:234-237 and 322, FeatureTable.tsx:504-510 and 633-640, ChannelLegend.tsx:273-301, and WaypointAnnotationEditor.tsx:176-218 via LayersPanel.tsx:527.
- ChannelLegend and WaypointAnnotationEditor keep an hsva copy only to pass it back in.
- ChannelEditorPopover.tsx:125-130 and FeatureTable.tsx:675-679 parse c.hex back into r/g/b, though c.rgb already holds rounded integers.

Files: `src/components/shared/ColorPickerPopover.tsx`, `src/components/shared/ColorPickerPopover.module.css`, `src/components/authoring/imagesTab/AnchoredPopover.tsx`, `src/components/shared/AnchoredPopover.tsx`, `src/components/authoring/imagesTab/MoreMenu.tsx`, `src/components/shared/channel/ChannelEditorPopover.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/authoring/waypoints/WaypointAnnotationEditor.tsx`, `src/components/authoring/LayersPanel.tsx`, `package.json`, `pnpm-lock.yaml`

</details>

<a id="chan-mask-row-columns"></a>
### A mask line's ⋯/trash/eye sit one column left of other lines, and its feature-table button comes after the eye

`chan:mask-row-columns` · Inconsistency · risk low · ~70 lines · visible · convention 3, 4

**Proposal.** - Pin .channelRowTrailing to the last column (grid-column: -2) and render the mask's action before it, so it takes the color button's column.
- Make FeatureTableGlyph a PanelIconButton variant="row": minervaTheme.busyOverlay while loading, title "Attach feature table" or "Loading feature table…", always the table icon (moved to icons/table.svg).
- Delete .attach, .attachBtn (with its hover and disabled rules), .attachLabel and the FolderIcon variant.
Result: intensity lines show [palette] and mask lines show [table] in the same column, and every line's ⋯/trash/eye line up. The "Class table" caption goes away; the tooltip names the action instead.

**Result.** Already done: .channelRowTrailing has grid-column: -2. maskAction renders before trailing, in the color column. FeatureTableGlyph is a PanelIconButton row (busyOverlay, 'Attach feature table' / 'Loading feature table…', icons/table.svg). The .attach* CSS and FolderIcon are gone.

<details><summary>Current code and files</summary>

Channel lines are subgrid rows of .chLines, whose columns are label | histogram | auto | auto (Split.module.css:238). ChannelRow pins only the title to column 1 and the mid section to column 2 (ChannelRow.module.css:25-40). The color button, .channelRowTrailing (62-72) and the mask's maskAction (ChannelRow.tsx:184-192) are placed in source order:
- An intensity line puts its color button in column 3 and ⋯/trash/eye in column 4.
- A mask line has no color button, so its ⋯/trash/eye land in column 3 and the "Class table" attach/loading button lands in column 4, after the eye.
In an open group with both masks and intensity channels, column 3 widens to fit the mask's actions, and the mask line's trash and eye sit one column left of every other line's and of the group line's (convention 4). With masks only and their tables loaded, the empty column 4 still leaves an 8px gap.
The button itself (FeatureTable.tsx:322-352; CSS FeatureTable.module.css:1-41) is a 22px bordered box with a caption, not a row button. It shows a folder icon while loading but a table icon otherwise (362-367 vs 382-387), and the table icon is an inline SVG component (96-117).

Files: `src/components/shared/channel/ChannelRow.tsx`, `src/components/shared/channel/ChannelRow.module.css`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/shared/icons/table.svg`

</details>

<a id="chan-feature-table-rows"></a>
### Class rows: eye last, name as a TruncatedName instead of a second toggle, controls quiet per row

`chan:feature-table-rows` · Convention · risk low · ~15 lines · visible · convention 2, 3, 4, 5, 9

**Proposal.** - Render rows as [swatch][TruncatedName name, not renamable][ChannelVisibilitySwatch with title "Hide"/"Show" and the name in aria-label].
- Delete the name button and the .name/.name:disabled CSS; .name becomes { flex: 1; min-width: 0 }.
- Give the swatch the title "Change color".
- Quiet each row like .imageCardRow: .row { --control-ink: var(--minerva-quiet) } and .row:is(:hover, :has(:focus-visible)) { --control-ink: var(--minerva-ink) }.
- Change the note to "…in the Images tab." and fix the two comments.

**Result.** Already done: rows are [swatch 'Change color'][TruncatedName][ChannelVisibilitySwatch 'Hide'/'Show' with the name in aria-label]. Rows use minervaTheme.quietRow. The name button and its CSS are gone. The note and comments say Images tab.

<details><summary>Current code and files</summary>

- Order: each class row (FeatureTable.tsx:609-661) is [eye][swatch][name], with the eye first (against conventions 4 and 5).
- Name: the name is a second button doing the same toggle as the eye (651-660), with its own CSS (FeatureTable.module.css:213-230). CSS ellipsis cuts it off and the full name can't be read.
- Tooltips: they repeat the class name ("Hide X", 617 and 654); the Images tab's eyes say "Hide"/"Show" and keep the name in aria-label. The swatch button has no tooltip (623-641).
- Quiet at rest: .row (181-191) sets no --control-ink. Under a mask line the eyes inherit .chLine's (Split.module.css:211-221), so every class eye and the table's trash light up together when the pointer is anywhere over the line or its list. In the Story tab (WaypointClassViews) they are always ink.
- Copy: "Table not loaded. Choose the file again in the channel panel." (849-851) and the comments at 719 and 801 refer to a "channel panel" that is now the Images tab.

Files: `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/FeatureTable.module.css`

</details>

<a id="chan-group-names-write-only"></a>
### appStore.groupNames is written in four places and read nowhere

`chan:group-names-write-only` · Dead code · risk low · ~35 lines · not visible

**Proposal.** - Delete the state, its setter and its type.
- Delete updateGroupChannelLists and its calls and deps in Main.
- Delete the mirror in documentUndo.
- Delete ChannelPanel's syncGroupState and call setChannelGroups directly. If legend-recolor option (b) is chosen, nothing replaces it; that finding's count overlaps this one by about 10 lines.

**Result (I1).** Deleted appStore.groupNames, its type and setGroupNames; Main's updateGroupChannelLists with its two calls and two dependency entries; the groupNames mirror in syncAppStoreChannelMirrorsFromDocument; and ChannelPanel's syncGroupState, which is now a direct setChannelGroups.

<details><summary>Current code and files</summary>

groupNames (appStore.ts:807; initial value at 971; setter at 792 and 2168-2170) is written by:
- ChannelPanel's syncGroupState (ChannelPanel.tsx:217-227).
- Main's updateGroupChannelLists (Main.tsx:427 and 652-659; called at 669-671, 705 and 1358; listed in deps at 676, 721 and 1371). This callback does nothing except set groupNames.
- syncAppStoreChannelMirrorsFromDocument (documentUndo.ts:15-17 and 40).
No code reads s.groupNames. A grep finds only one other "groupNames", a local variable in lib/legacy/exhibit.ts.

Files: `src/lib/stores/appStore.ts`, `src/lib/stores/documentUndo.ts`, `src/components/Main.tsx`, `src/components/shared/channel/ChannelPanel.tsx`

</details>

<a id="chan-playback-legend-cleanup"></a>
### Playback legend: dead props and branches, duplicate CSS, mismatched image names, no focus ring on channel rows

`chan:playback-legend-cleanup` · Redundancy · risk low · ~60 lines · visible · convention 2, 7, 10

**Proposal.** - ChannelGroups reads only the store: drop the prop, the "No group" fallback and the effect, and reset expanded during render the way ImagesTab does with seenActive. Use one trigger box for both cases, with no chevron when there is only one group. Rows use minervaTheme.menuItem, with one ellipsis class.
- Reuse ChannelLegend's .sectionLabel for "Channel groups".
- ChannelPanel takes a shown prop: PlaybackModeView passes presenting, the CDN player passes true, and Main drops hiddenChannel.
- Use uniqueImageDisplayLabels and delete legendLabelForImage.
- Add minervaTheme.focusRing to the swatch and name buttons, and use .legendRowWrap:is(:hover, :has(:focus-visible)).
Skip the ChannelGroups part if shared-group-picker is chosen.

**Result.** Internal parts already done: ChannelGroups reads only the store, resets expanded during render, uses one .box, menuItem and one .ellipsis, and has no 'No group'. ChannelPanel reuses legend.sectionLabel and uses uniqueImageDisplayLabels; legendLabelForImage is gone. Focus rings and .legendRowWrap:is(:hover, :has(:focus-visible)) are in place. The hiddenChannel→shown prop change is left: it has to change ChannelPanel and its three non-owned callers together (see followUps).

**Result.** Already done. The caller side (ChannelPanel `shown`: PlaybackModeView passes presenting, the CDN player passes shown, Main has no hiddenChannel) was finished by I1. The rest (ChannelGroups reads the store, uniqueImageDisplayLabels, legend focus rings, reusing .sectionLabel) was already in the working tree.

<details><summary>Current code and files</summary>

ChannelGroups:
- It takes a channelGroups prop (ChannelGroups.tsx:26-29) only for .length, and also reads the same list from the store (33).
- ChannelPanel maps the store's groups to {id, name} just to pass that prop (ChannelPanel.tsx:340-345), and subscribes to channelGroups twice (68 and 215).
- "No group" (ChannelGroups.tsx:49) can never show: the component renders only when there is at least one group, and activeGroup falls back to the first.
- The one-group header .activeHeader (ChannelGroups.module.css:7-19) repeats .activeGroupTrigger (21-39); .groupAltRow (63-79) re-creates minervaTheme.menuItem; .ellipsis and .triggerLabel (81-93) duplicate each other.
- An effect with no deps and a ref collapses the list when the group changes (41-47).
ChannelPanel:
- .overlaySectionLabel (ChannelPanel.module.css:52-59) duplicates ChannelLegend's .sectionLabel (ChannelLegend.module.css:18-27).
- The locals hide and hidden mean the opposite of their prop names (ChannelPanel.tsx:56-57).
- hiddenChannel is always true from Main (Main.tsx:1965), so PlaybackModeView's !presenting && props.hiddenChannel (109) is just !presenting.
Image names: the legend uses legendLabelForImage (ChannelLegend.tsx:109-113; ChannelPanel.tsx:134), while the Images tab and the viewer HUD use uniqueImageDisplayLabels. Two images with the same name read alike in the legend but as "X (2)" in the author UI.
Focus: the swatch and name buttons on channel rows are all: unset with no minervaTheme.focusRing (ChannelLegend.tsx:181-186 and 209; CSS 100-107), so keyboard focus is invisible there. Class rows do have it (450). The row's hover wash (84-86) has no matching focus style.

Files: `src/components/shared/channel/ChannelPanel.tsx`, `src/components/shared/channel/ChannelPanel.module.css`, `src/components/shared/channel/ChannelGroups.tsx`, `src/components/shared/channel/ChannelGroups.module.css`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelLegend.module.css`, `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/StoryPlaybackView.tsx`, `src/components/Main.tsx`

</details>

<a id="chan-merge-channel-row-into-editor"></a>
### Merge ChannelRow into ChannelEditor and name the file for what it is

`chan:merge-channel-row-into-editor` · Redundancy · risk medium · ~45 lines · not visible · convention 10

**Proposal.** - Rename the file to ChannelEditor.tsx and render the row markup directly in ChannelEditor: title, mid section (contrast or MaskModeControls), color button, trailing actions and mask footer.
- Keep ChannelColorButton and MaskModeControls as local pieces.
- Render the feature-table attach and list components directly instead of going through featureTableRowExtras.
- Fold .channelNameSlot into .channelRowTitle.
- Delete ChannelRowProps, its destructuring, the spread object and the dead fallbacks.
- Move the eye and CursorHint CSS into ChannelVisibilitySwatch.module.css.
- Update the imports in Groups.tsx and ImagesTab.tsx, and the two comments.

**Result (I2).** ChannelEditorPopover.tsx and ChannelRow.tsx are merged into shared/channel/ChannelEditor.tsx, which draws the row markup directly (title, mid, color or mask table button, trailing, mask class list). ChannelColorButton, MaskVizButton and MaskModeControls are local pieces. Gone: ChannelRowProps and its destructuring, the nested conditional spread, the `?? "Mask display"` and `?? "Change color"` fallbacks and featureTableRowExtras. FeatureTable exports FeatureTableAttach, FeatureTableMaskAction and FeatureTableListBody. ChannelRow.module.css is now ChannelEditor.module.css, with .channelNameSlot folded into .channelRowTitle (the same declarations, on its child). Imports updated in Groups.tsx and ImagesTab.tsx; fixed the comments in channelState.ts and Split.module.css. The eye and CursorHint CSS had already moved to ChannelVisibilitySwatch.module.css.

<details><summary>Current code and files</summary>

- One caller: ChannelRow is used only by ChannelEditor (ChannelEditorPopover.tsx:349-372).
- Prop relay: ChannelEditor turns its state into ChannelRow's 14 props through a nested conditional spread (354-371), and ChannelRow destructures them again (ChannelRow.tsx:119-157).
- Dead fallbacks: maskAriaLabel ?? "Mask display" and colorAriaLabel ?? "Change color" never apply, because both labels are always passed.
- The mask extras come back from FeatureTable as JSX through featureTableRowExtras (FeatureTable.tsx:303-320).
- The title is two nested wrappers (.channelRowTitle > .channelNameSlot, ChannelRow.module.css:25-59).
- The file is still called ChannelEditorPopover, but nothing pops over.
- ChannelRow.module.css also holds the eye and CursorHint styles (118-172), which ChannelVisibilitySwatch.tsx:11 imports.
- Stale comments: channelState.ts:323-324 ("from shared/channel/ChannelEditorPopover") and Split.module.css:246-247 ("ChannelRow's compact look", which no longer exists).

Files: `src/components/shared/channel/ChannelEditorPopover.tsx`, `src/components/shared/channel/ChannelEditor.tsx`, `src/components/shared/channel/ChannelRow.tsx`, `src/components/shared/channel/ChannelRow.module.css`, `src/components/shared/channel/ChannelVisibilitySwatch.tsx`, `src/components/shared/channel/ChannelVisibilitySwatch.module.css`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/lib/imaging/channelState.ts`, `src/components/authoring/imagesTab/Split.module.css`

</details>

<a id="chan-contrast-editor-one-look"></a>
### Merge ChannelContrastEditor's three always-on CSS looks into one

`chan:contrast-editor-one-look` · Redundancy · risk low · ~30 lines · not visible · convention 10

**Proposal.** - Write the final values once in .wrap, .histogramPlot, .histogramSvg and .limitInput; keep the hover/focus rule.
- Delete .wrapInline, .wrapCompact, their descendant rules and the stale comments.
- Use className={styles.wrap}.
- Optional: .axisBreak { color: var(--minerva-ink) }.

**Result.** Already done: .wrapInline/.wrapCompact are merged into .wrap/.histogramPlot/.histogramSvg/.limitInput, className={styles.wrap}, and .axisBreak uses var(--minerva-ink).

<details><summary>Current code and files</summary>

The editor always applies .wrap .wrapInline .wrapCompact together (ChannelContrastEditor.tsx:485-487), but the CSS still layers three looks that override each other:
- --range-input-width goes 3.25rem → 3.5em and gap 8px → 4px (.wrap 1-11, .wrapInline 201-204).
- .histogramPlot goes 28px/5px → 34px → 22px/2px (22-28, 220-222, 230-233).
- .histogramSvg goes 18px → 24px → 15px (56-62, 224-226, 235-237).
- .limitInput padding, size and colors are overridden too (188-197, 206-218).
The comments still describe look "inline" (Images tab) and look "compact". ChannelRow's lookInline/lookCompact were just merged the same way. .axisBreak hard-codes #fff (78).

Files: `src/components/shared/channel/ChannelContrastEditor.tsx`, `src/components/shared/channel/ChannelContrastEditor.module.css`

</details>

<a id="chan-legend-toggles-via-channel-actions"></a>
### Route the playback legend's group-row and H&E toggles through channelActions

`chan:legend-toggles-via-channel-actions` · Redundancy · risk medium · ~30 lines · visible · convention 10

**Proposal.** - Group rows: call channelActions.toggleRowShown(c.group_uuid, c.source_uuid).
- H&E rows outside any group: call channelActions.setChannelShown(id, !visible).
- Plain channels outside any group: keep today's code. setChannelShown(true) would run assignOwnStyleColor, which picks palette colors in the reader.
- Drop the RGB and group branches and their imports.
- When a toggle is refused, show the same "Max 10 channels" CursorHint the chips use.

**Result.** Already done: group rows call channelActions.toggleRowShown, ungrouped H&E calls setChannelShown, and plain ungrouped channels keep the stack flip. canShowChannel feeds a 'Max 10 channels' CursorHint on the legend row. The channelState header comment is updated.

<details><summary>Current code and files</summary>

ChannelPanel.toggleChannel (ChannelPanel.tsx:283-332) re-implements toggling a group row (withGroupRowVisible) and an H&E unit (visibilitiesForRgbUnit). channelActions.toggleRowShown, setRowShown and setChannelShown already do this for the Images tab (channelState.ts:574-679). That file's header says they exist so that "the 10-channel cap, H&E units and group membership match the viewer and the legend". The legend's copy skips the cap, so a reader can turn on a row the viewer won't draw, and the legend still shows it as on.

Files: `src/components/shared/channel/ChannelPanel.tsx`, `src/lib/imaging/channelState.ts`

</details>

<a id="chan-author-channel-nav-prop-chain"></a>
### Provide AuthorChannelNav where the Images tab is built, not through three components' props

`chan:author-channel-nav-prop-chain` · Redundancy · risk low · ~18 lines · not visible

**Proposal.** - In Main, wrap imagesPanel in <AuthorChannelNavProvider value={useMemo(...)}>.
- Delete the two props from PlaybackModeViewProps, AuthorViewProps and AuthorSidebarProps, and the provider in AuthorSidebar.
- Optional: rename the context (for example ChannelEditing); "Nav" is a leftover name.

**Result (I1).** Main builds the context value with useMemo and wraps imagesPanel in the provider. ensureChannelHistograms and contrastEditable are deleted from the props of PlaybackModeView, AuthorView and AuthorSidebar, along with AuthorSidebar's useMemo and provider. Optional rename done: AuthorChannelNav.tsx became ChannelEditing.tsx (ChannelEditing, ChannelEditingProvider, useChannelEditing). Its three consumers were updated, and the local `nav` variables are now `editing` / `channelEditing`.

<details><summary>Current code and files</summary>

ensureChannelHistograms and contrastEditable travel through four components:
- Main (channelProps, Main.tsx:1964-1968).
- PlaybackModeView (props at 23-24, passed at 101-102).
- AuthorView (AuthorSidebar.tsx:157-158 and 189-190).
- AuthorSidebar (33-34), which only memoizes them into the AuthorChannelNav context (68-74; provider at 77 and 110).
The context's only consumers are inside ImagesTab, which Main itself creates as imagesPanel.

Files: `src/components/Main.tsx`, `src/components/playback/PlaybackModeView.tsx`, `src/components/authoring/AuthorSidebar.tsx`, `src/components/shared/channel/AuthorChannelNav.tsx`

</details>

<a id="chan-cx-class-names"></a>
### Use cx() for class names in shared/channel and ColorPickerPopover

`chan:cx-class-names` · Convention · risk low · ~25 lines · not visible · convention 10

**Proposal.** Replace each with cx(...) from shared/cx.ts, as the Images tab does. The multi-line filter/join and conditional-suffix forms collapse to one line each. Many of these lines change anyway under the other findings; the estimate covers the rest.

<details><summary>Current code and files</summary>

About 40 class strings are built by hand:
- [...].filter(Boolean).join(" "): ChannelLegend.tsx:181-186, 193-198, 317-322, 457-462; ChannelVisibilitySwatch.tsx:73-75, 108-114; ChannelPanel.tsx:334 (join only).
- Template literals with conditional suffixes: ChannelRow.tsx:43-45, 166-168; ChannelContrastEditor.tsx:520-524, 578-580; FeatureTable.tsx:334-336; ColorPickerPopover.tsx:57-59, 83-87.
- Plain `${a} ${b}`: ChannelContrastEditor.tsx:486, 491, 529, 564, 568, 588, 606, 627; ChannelGroups.tsx:18, 69; ChannelLegend.tsx:327, 337, 450, 478; FeatureTable.tsx:570, 581, 594, 625, 646, 653, 710, 787.

Files: `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelVisibilitySwatch.tsx`, `src/components/shared/channel/ChannelContrastEditor.tsx`, `src/components/shared/channel/ChannelGroups.tsx`, `src/components/shared/channel/ChannelRow.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/ChannelPanel.tsx`, `src/components/shared/ColorPickerPopover.tsx`

</details>

<a id="chan-legend-recolor"></a>
### The playback legend's color picker does nothing for ungrouped channels and writes "copy" groups for grouped ones

`chan:legend-recolor` · Inconsistency · risk low · ~110 lines · visible · **needs your call**

**Proposal.** Decide whether readers can recolor channels.
(a) Keep it: make the swatch a button only when channel.group_uuid is set, and a plain swatch otherwise (about +3 lines).
(b) Drop it, since the Images tab is where colors are edited:
- Render the swatch as a plain span and keep the busy overlay.
- Delete the picker state, handlers and ColorPickerPopover in ChannelLegend, and updateChannel in both components.
- Delete ChannelPanel's updateChannel, syncGroupState and its second channelGroups subscription (ChannelPanel.tsx:215-281).
- Delete the .swatchButton CSS (ChannelLegend.module.css:100-115).
The line count is for (b); it overlaps group-names-write-only and color-picker-anchored-popover by about 20 lines.

<details><summary>Current code and files</summary>

Every non-mask legend row's swatch is a button that opens the color picker (ChannelLegend.tsx:178-206, 273-301, 389-405). Its onChange calls ChannelPanel.updateChannel(group_uuid, source_uuid, …) (ChannelLegend.tsx:398-403).
- Ungrouped channels: updateChannel returns early at ChannelPanel.tsx:233-234 when group_uuid is "". That covers every ungrouped ("overlay") channel (legendChannelFromSource, ChannelLegend.tsx:102), and every row when no group is active. The picker moves, but nothing changes.
- Grouped channels: it clones the group as "<name> copy" (or edits an existing group with that name), copies the row visibilities, and makes the copy the active group in the document store (ChannelPanel.tsx:229-281, added by another contributor in 00cbe361). Recoloring in the author's Story preview therefore adds a "… copy" group to the author's story.
Everywhere else, colors are edited only in the Images tab.

Files: `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelLegend.module.css`, `src/components/shared/channel/ChannelPanel.tsx`

</details>

<a id="chan-feature-table-header"></a>
### One header line per class table, [name][⋯ Reset classes][trash][eye], instead of two toolbars of text buttons

`chan:feature-table-header` · Convention · risk medium · ~55 lines · visible · **needs your call** · convention 4, 5, 8, 9

**Proposal.** - ClassViewList renders one header: [TruncatedName title, or the note][MoreMenu with "Reset classes", disabled when there is no view][the trash, when given][ChannelVisibilitySwatch "Hide all"/"Show all" calling setAllClassesVisible]. The eye shows open unless the view is "show none".
- Below it, the filter uses the shared search field: move ChannelSearch to shared/ with a placeholder prop, use "Search classes", and Escape clears it.
- Delete ClassViewReset, the Show all/Hide all buttons and the second toolbar in both callers.
- Delete .textBtn; "Choose file again" becomes a PanelActionButton.
- Delete .field; the selects in FeatureCsvColumnPick use minervaTheme.input.
- Move MoreMenu to shared/: split ChannelMenu, which is Images-tab-specific, out of MoreMenu.tsx, and move .moreWrap/.moreMenu out of Split.module.css.

<details><summary>Current code and files</summary>

Each table has two toolbars:
- [waypoint title or note][Reset] (FeatureTable.tsx:749-767; WaypointClassViews 831-841).
- [Filter classes][Show all][Hide all][trash Delete table] (556-591; the trash is passed as tools at 771-782).
Reset is its own component (ClassViewReset, 698-717). Show all, Hide all and Reset are .textBtn text buttons (FeatureTable.module.css:105-124). The filter is a .field input (83-103) styled differently from the Images tab's ChannelSearch (minervaTheme.input). Group lines say the same things with a "⋯" for secondary actions, the trash, then one eye titled "Hide all"/"Show all" (Groups.tsx:263-337).

Files: `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/authoring/imagesTab/MoreMenu.tsx`, `src/components/shared/MoreMenu.tsx`, `src/components/authoring/imagesTab/ChannelSearch.tsx`, `src/components/authoring/imagesTab/ChannelSearch.module.css`, `src/components/shared/SearchField.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/Split.module.css`

</details>

<a id="chan-eye-as-row-button"></a>
### Make the eye a 24px PanelIconButton row instead of its own 22px button CSS, and use it for ImageEye too

`chan:eye-as-row-button` · Shared component · risk low · ~45 lines · visible · **needs your call** · convention 3, 5

**Proposal.** - Render ChannelVisibilitySwatch's button as PanelIconButton variant="row" with cx(!visible && styles.hidden), and delete .channelVisibilityButton and its hover and focus rules.
- Have ImageEye render ChannelVisibilitySwatch, with a quiet flag for "not drawn" and the % as children with an auto-width class; delete .eye and .eye:hover.
- Optional: move the eye icons to icons/eye.svg and icons/eye-off.svg, like the other icons.
Visible effects: the eye grows from 22 to 24px and its icon from 14 to 16px, matching the trash. Class rows then need ROW_H 24 (FeatureTable.tsx:65 and .row height at FeatureTable.module.css:185), and the Images tab's column math shifts by 2px evenly.

<details><summary>Current code and files</summary>

- ChannelVisibilitySwatch's button re-implements a row button: 22×22, transparent, --control-ink color, a wash on hover even when disabled, and its own :focus-visible outline on top of minervaTheme.focusRing (ChannelRow.module.css:145-172; ChannelVisibilitySwatch.tsx:106-114).
- Every other row button is a 24px PanelIconButton row with a 16px icon. The eye's icon is 14px; EyeIcon and EyeOffIcon are inline SVGs (ChannelVisibilitySwatch.tsx:13-47).
- ImageEye repeats the same CSS again for the image eye (ImageEye.module.css:1-19).
So the trash and eye at the end of a row differ in size, and a disabled eye keeps ink and a pointer cursor.

Files: `src/components/shared/channel/ChannelVisibilitySwatch.tsx`, `src/components/shared/channel/ChannelRow.module.css`, `src/components/authoring/imagesTab/ImageEye.tsx`, `src/components/authoring/imagesTab/ImageEye.module.css`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/shared/icons/eye.svg`, `src/components/shared/icons/eye-off.svg`

</details>

<a id="chan-shared-group-picker"></a>
### One channel-group picker for the reader legend and the waypoint detail

`chan:shared-group-picker` · Shared component · risk medium · ~150 lines · visible · **needs your call** · convention 8

**Proposal.** Build one shared ChannelGroupPicker:
- A trigger showing the active group's name, optionally with its channels.
- An AnchoredPopover menu of minervaTheme.menuItem rows (group name plus a quiet channel list), with the selected one marked by selectLeft, calling onPick.
- The legend uses it with showOnlyChannelGroup; the waypoint detail uses it with its updateStory/showOnlyChannelGroup handler.
Delete ChannelGroups.tsx/.module.css and the WaypointsList dropdown markup, effect and CSS. This overlaps the waypoints area and replaces the ChannelGroups part of playback-legend-cleanup.

<details><summary>Current code and files</summary>

There are two hand-built "pick a channel group" controls:
- The legend's inline disclosure: ChannelGroups.tsx (87 lines) plus 93 lines of CSS.
- The waypoint detail's "Channel group" dropdown: WaypointsList.tsx:864-935, with its own outside-click/Escape effect (236-254) and about 95 lines of .channelGroupDropdown* CSS (WaypointsList.module.css:333-429).
Neither uses AnchoredPopover, and they differ in chevrons, row styles and whether channel names show.

Files: `src/components/shared/channel/ChannelGroups.tsx`, `src/components/shared/channel/ChannelGroups.module.css`, `src/components/shared/channel/ChannelPanel.tsx`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/shared/channel/ChannelGroupPicker.tsx`

</details>

<a id="chan-playback-legend-conventions"></a>
### Bring the reader legend's rows in line with the conventions: TruncatedName, eye last, "+N", fold chevron

`chan:playback-legend-conventions` · Convention · risk medium · ~15 lines · visible · **needs your call** · convention 2, 5, 6, 9

**Proposal.** - Use one row shape for channels and classes: [swatch][TruncatedName][ChannelVisibilitySwatch with title "Hide"/"Show"]. Hidden means eye-off and quiet; the swatch stays filled.
- This replaces the name-button toggle, the opacity dimming and .nameButton.
- Image, class and group labels become TruncatedName.
- Overflow shows "+N" with a "show fewer" chevron after the last row.
- The fold chevron uses right/down.
Rows grow from 18px to the eye's height.

<details><summary>Current code and files</summary>

The legend (playback only) predates the conventions:
- Names: long channel and class names wrap (word-wrap: break-word, ChannelPanel.module.css:42). Image and group labels are cut with CSS ellipsis, sometimes with a native title (ChannelLegend.tsx:345, 436; ChannelGroups.tsx:54), instead of TruncatedName's peek.
- Visibility: clicking the name toggles it, and a hidden row is dimmed to 0.55 opacity with an outlined swatch (176, 207-217, 446-454). There is no eye.
- Overflow: the class list ends in "+{N} more" with no way to collapse it again (474-484).
- Fold chevron: up means open and down means closed (334), while the Images tab's SectionHead uses right for folded and down for open (ImagesTab.tsx:80).
- Tooltips repeat the names ("Hide X").

Files: `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelLegend.module.css`, `src/components/shared/channel/ChannelPanel.module.css`, `src/components/shared/channel/ChannelGroups.tsx`

</details>

## Playback, presentation, library and the standalone player

17 findings · about 1009 lines removable by this area's estimate

This area predates the Images-tab conventions, but some of it already follows them. It has no drag and drop, eyes or chip lists. Its copy mostly follows the rules (sentence case, "Couldn't …" errors), and library Delete asks for confirmation the same way image delete does. It already shares PanelActionButton, minervaTheme bar/menu/spinner/focusRing, StorySpines (with StoryTitleBar) and MadeWithMinerva (preview and player), and src/player/* has no UI to align. The biggest win is dead code: ImageExporter's JPEG-pyramid writer can never run, because every mode is turned into jpeg-ome-tiff or remote-url, yet it takes about 410 of its 839 lines (about 455 counting the leftovers in Main, storyBundle and lib). A comment says it was kept on purpose, so removing it is the user's call. Next come the export flow, which draws the same dialog three ways with two private bordered-button styles and has a second 'Update story only' save path that ends differently, and the library, which hand-rolls three 22px icon buttons, a '×' delete that only shows on hover and a menu with no keyboard support (fix: PanelIconButton row + TrashIcon quiet/ink, MoreMenu/AnchoredPopover, TruncatedName titles). Last, PresentationNav has a story-name path that never shows, components declared inside render, controls that only respond to mousedown so keyboard users can't move through a story, a duplicate group-apply and CSS resets written three times, and the CDN player and Story preview build the same layout twice.

| Finding | Kind | Risk | Lines | Visible | Status |
|---|---|---|---|---|---|
| [Delete ImageExporter's JPEG-pyramid writer, which can never run](#play-pyramid-export-dead-path) | Dead code | low | 455 | no | **Needs your call** |
| [Use one dialog and PanelActionButton for every export screen](#play-export-dialogs-one-frame) | Shared component | medium | 110 | yes | **Needs your call** |
| [PresentationNav: one go(i), real buttons with onClick, no components declared inside render](#play-presentation-nav-internals) | Inconsistency | low | 80 | yes | Done |
| [Library '+' menu and build-info button: PanelIconButton + MoreMenu/AnchoredPopover](#play-library-icon-buttons-and-menu) | Shared component | low | 75 | yes | Mostly done |
| [Use one layout for the CDN player and Story preview](#play-one-player-layout) | Redundancy | medium | 55 | no | Done |
| [Delete PresentationNav's story-name row, which never shows](#play-nav-story-name-dead) | Dead code | low | 40 | no | Done |
| [Run 'Update story only' through the exporter's sidecar-only save](#play-update-story-only-second-path) | Redundancy | low | 30 | yes | **Needs your call** |
| [Library story rows: always-shown trash, quiet/ink buttons, TruncatedName title](#play-library-story-row) | Convention | low | 25 | yes | Done |
| [Trim ImageExporter's remaining bookkeeping](#play-image-exporter-bookkeeping) | Redundancy | low | 25 | no | Done |
| [Inline StoryPlaybackView's single-use hook and share the export-color painting](#play-story-playback-view-hooks) | Redundancy | low | 25 | no | Mostly done |
| [Delete library CSS that does nothing and the empty bookcaseInner wrapper](#play-library-css-noops) | Dead code | low | 25 | no | Done |
| [Story preview with an empty nav shows the authoring sidebar; the player shows only the viewer](#play-preview-empty-nav-sidebar) | Inconsistency | low | 15 | yes | **Needs your call** |
| [Ribbon: ChevronIcon for Back, TruncatedName for the story name](#play-ribbon-chevron-and-name) | Shared component | low | 14 | yes | Done |
| [Use cx() for class lists](#play-cx-class-joins) | Convention | low | 15 | no | Done (F2) |
| [Small dead code in PlaybackModeView](#play-playback-mode-view-dead-bits) | Dead code | low | 12 | no | Done |
| [storyEditor.mountEditor duplicates index.tsx's author-app mount](#play-mount-author-app-twice) | Redundancy | low | 8 | no | Done |
| [Copy: one name for the export dialog and full-sentence player errors](#play-export-and-player-copy) | Convention | low | 0 | yes | Done |

<a id="play-pyramid-export-dead-path"></a>
### Delete ImageExporter's JPEG-pyramid writer, which can never run

`play:pyramid-export-dead-path` · Dead code · risk low · ~455 lines · not visible · **needs your call**

**Proposal.** Delete the pyramid writer and the leftovers listed above, and make mode a const. Drop 'jpeg-pyramid' from StoryExportMode and make opts.mode required in writeStoryBundleSidecars. Keep everything that reads pyramids (jpegPyramidFolderName, jpegPyramidExportChannels and withPortableJpegSources in importStoryFolder, the JPEG loader), so stories exported earlier still open. Update the jpegPyramid.ts:3 and :11 comments that point at ImageExporter. Git history keeps the writer if it's ever wanted again.

<details><summary>Current code and files</summary>

ImageExporter.tsx:338-340 turns every exportMode into 'remote-url' or 'jpeg-ome-tiff', and Main only ever calls startExport('jpeg-ome-tiff'|'remote-url') (Main.tsx:2020, 2024, 2416, 2423), so mode === 'jpeg-pyramid' never happens. About 410 lines still exist only for it: pyramid types (ImageExporter.tsx:31-54); toFilename/exportTile/createCRange/toTileScale/toTilePlane/toTileLayer/toTileCounts/initialize/isFullState (100-291); planesByImageId (308-320); cRange state (328); pyramidChannels, the setup effect and the state memo (361-407); the tile worker-pool effect (565-687); and their imports (1-2, 6, 13-17, 19, 21). The comment at 334-337 says the path was kept on purpose. Leftover dead code elsewhere: Main.tsx:592-593 and 595-625 (stopExport's post-export pyramid refresh) and the 'jpeg-pyramid' test at 571; storyBundle.ts 'jpeg-pyramid' mode (type at 66, branch at 109-111, fallback at 138, default at 293); jpegExportConcurrency (jpegExportPool.ts:250-255) and imageSourceFromJpegTransfer (cubeRootEncoding.ts:49-53), each used only by this path.

Files: `src/components/playback/ImageExporter.tsx`, `src/components/Main.tsx`, `src/lib/storyExport/storyBundle.ts`, `src/lib/imaging/jpegExportPool.ts`, `src/lib/imaging/cubeRootEncoding.ts`, `src/lib/imaging/jpegPyramid.ts`

</details>

<a id="play-export-dialogs-one-frame"></a>
### Use one dialog and PanelActionButton for every export screen

`play:export-dialogs-one-frame` · Shared component · risk medium · ~110 lines · visible · **needs your call** · convention 10

**Proposal.** Give ImportOverlay an optional `actions` list (label, onClick, primary) to replace its Cancel/Import footer; its current callers stay as they are. Use it as the one dialog. PlaybackModeView's two prompts become two <ImportOverlay title="Export story" actions={…}> calls. ImageExporter works out its body (error, saving, confirm or progress) and actions once, uses one shared dismiss action, and renders a single dialog. Delete .folderPrompt* (PlaybackModeView.module.css:56-107) and .imageExporter/.exportStatus/.dismissButton/.exportMessage/.confirmActions (ImageExporter.module.css:1-31, 67-81); keep only the progress bar and ETA styles. Fallback if the import-card look doesn't suit export: keep the overlay but use one shared ExportPrompt component with PanelActionButton (about 60 lines saved instead).

<details><summary>Current code and files</summary>

Exporting shows up to three modal screens, drawn three different ways. PlaybackModeView.tsx:120-169 hand-writes two near-identical prompts (title 'Export story', body, three buttons), styled by PlaybackModeView.module.css:56-107 (.folderPrompt*, with its own bordered-button style and a .folderPromptPrimary). ImageExporter.tsx:738-838 has four branches that each repeat exportStatus/exportMessage. It has three identical 'Dismiss' buttons (745-751, 760-766, 827-833) using a second bordered-button style (.dismissButton at ImageExporter.module.css:19-31, .confirmActions at 75-81), and its own 3x3 centering grid (1-11) inside .exportOverlay, which already centers it. The app's other modal (shared/ImportOverlay.tsx, used by Upload and FeatureTable) and the Images tab's OptimizePanel already use PanelActionButton for dialog actions.

Files: `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/PlaybackModeView.module.css`, `src/components/playback/ImageExporter.tsx`, `src/components/playback/ImageExporter.module.css`, `src/components/shared/ImportOverlay.tsx`

</details>

<a id="play-presentation-nav-internals"></a>
### PresentationNav: one go(i), real buttons with onClick, no components declared inside render

`play:presentation-nav-internals` · Inconsistency · risk low · ~80 lines · visible · convention 7, 10

**Proposal.** Add a module-level NavButton({dir, disabled, onClick}) for prev and next, and make the inline Next one 'Next' button with a chevron (replacing the <p> plus chevron pair at 487-495). Make TOC entries <button>s inside the <li>s. Add one go(i) that clamps and calls setActiveStory and leaves the group to the effect; use onClick everywhere (add onMouseDown preventDefault only if focus must stay off the viewer); use disabled instead of .navInactive; use useAppStore selectors and rgbToHex. In CSS, keep one reset, :disabled and one focus ring under .navPane, and delete the duplicates and the .count nth-child rules. Optional: replace NavChevron (116-139) with ChevronIcon if the shared glyph is acceptable in the viewer.

**Result (P5).** Already in place, checked: module-level NavButton, one go(i) that leaves the group to the effect, onClick on real buttons (contents entries and the inline Next are buttons), :disabled, useAppStore selectors, rgbToHex, ChevronIcon, minervaTheme.focusRing, one CSS reset, no .count nth-child rules, no Bootstrap comment. I only reformatted with biome.

<details><summary>Current code and files</summary>

StoryLeft, StoryRight and TableOfContents (Presentation.tsx:312-329, 337-354, 366-386) are components declared inside PresentationNav's render, so they remount on every render. The nav also re-renders on every app-store change because of the selector-less useAppStore() at 165-172. Every nav control acts on onMouseDown + preventDefault (288-291, 313-316, 338-341, 358-361, 373-378), the only such handlers in src/. Enter or Space on the focusable TOC/prev/next buttons does nothing, and the TOC <li>s and the 'Next' <p> can't be focused at all, so a published story can't be navigated by keyboard. Inactive prev/next buttons get pointer-events: none (.navInactive) but stay enabled and focusable. updateGroup and storyFirst/Left/Right/At (252-281) re-apply the waypoint's group, which the effect at 217-231 already does on every story change (the only difference: re-clicking the current story re-applies its group). The hex at 430-434 re-implements rgbToHex (lib/imaging/sourceChannelStyle.ts:59). The CSS repeats the button reset three times (.navPane button at 178-194, .toolbar > button at 246-256, .inlineNext > button at 337-345), the focus ring twice (196-199, 258-261) and the inactive rule twice (263-266, 347-350). It also sets grid-column on .count children where auto-placement already puts them (361-371), and the comment at 178 cites Bootstrap, which is no longer a dependency.

Files: `src/components/playback/Presentation.tsx`, `src/components/playback/Presentation.module.css`

</details>

<a id="play-library-icon-buttons-and-menu"></a>
### Library '+' menu and build-info button: PanelIconButton + MoreMenu/AnchoredPopover

`play:library-icon-buttons-and-menu` · Shared component · risk low · ~75 lines · visible · convention 8, 10, 3

**Proposal.** Give MoreMenu optional icon, label and disabled props, and give AnchoredPopover an align option so the menu can stay left-aligned under the '+'. Move both from authoring/imagesTab to shared/, since the library isn't authoring. Then use <MoreMenu icon={<PlusIcon/>} label="Add story" items={[New story, Import story, Import folder when supported]}/>, with each item calling one run(fn, errorText) so handleNew folds into handleImport. Make build info a PanelIconButton (quiet through --control-ink) and move the glyph to shared/icons/info.svg. Delete .addWrap/.addMenu/.addTrigger*/.buildInfoButton*, the addOpen/addRef state and the add menu's useClickOutside.

**Result (P5).** Build-info part only, as the scope note says. It was already a PanelIconButton row using info.svg inside a quietRow. I deleted the leftover .buildInfoButton CSS (3 rules). ImageViewer already uses info.svg too.

**Not done (the '+' menu and handleNew folded into handleImport).** The scope note limits this finding to the build-info button. Turning the '+' menu into MoreMenu, with run(fn, errorText), is a pending user decision, so .addTrigger, .addWrap, .addMenu, addOpen/addRef and handleNew are unchanged.

<details><summary>Current code and files</summary>

The library hand-rolls two 22px icon buttons that copy PanelIconButton's styles: .addTrigger (MinervaLibraryPage.module.css:54-78) and .buildInfoButton (322-343). The '+' opens a hand-built menu (MinervaLibraryPage.tsx:493-546; addOpen/addRef/useClickOutside at 278, 280, 303; .addWrap/.addMenu CSS at 30-42) that has no Escape, arrow keys or focus move, unlike MoreMenu. handleNew (343-354) repeats handleImport (376-394) except for its error text. Its tooltip, 'New story', is the same as its first item. The build-info stamp is a second click-outside popover (238-266), and its info glyph is the same inline SVG as ImageViewer's info button (MinervaLibraryPage.tsx:257-262 vs ImageViewer.tsx:1424-1430).

Files: `src/components/library/MinervaLibraryPage.tsx`, `src/components/library/MinervaLibraryPage.module.css`, `src/components/authoring/imagesTab/MoreMenu.tsx`, `src/components/authoring/imagesTab/AnchoredPopover.tsx`, `src/components/shared/icons/info.svg`

</details>

<a id="play-one-player-layout"></a>
### Use one layout for the CDN player and Story preview

`play:one-player-layout` · Redundancy · risk medium · ~55 lines · not visible · convention 10

**Proposal.** Have StoryPlayerApp compose PresentationFrame → PresentationRibbon → AuthorView(previewNav={<PresentationNav/>}, viewer) exactly as PlaybackModeView does while presenting (AuthorView renders no sidebar while previewing). Add one `.viewportPreview:has(> .previewNav:empty)` rule for the narrow viewer-only case. Delete the Presentation component, the splitGrid rules and the duplicate container query. The reverse also works: move the layout into Presentation.module.css and have AuthorView use it. Either way, one copy.

**Result (P5).** Already in place, checked: StoryPlayerApp composes PresentationFrame, PresentationRibbon and AuthorView with previewNav=<PresentationNav/>. The Presentation component and the splitGrid CSS are gone. The narrow viewer-only rule belongs in AuthorSidebar.module.css; see follow-ups.

<details><summary>Current code and files</summary>

The same layout is written twice. The CDN Presentation (Presentation.tsx:95-113) uses .splitGrid/.splitGridViewerOnly/.presentationViewerRegion, nth-child placement and a @container (width < 768px) stack (Presentation.module.css:85-125, 390-409). Story preview gets the same layout from AuthorView's .viewportPreview/.previewNav plus an identical @container block (AuthorSidebar.module.css:107-156): a 350px nav and the viewer, stacked 3fr/2fr below 768px. Presentation calls usePresentationNavHidden (96) only to pick .splitGridViewerOnly, which AuthorSidebar's .previewNav:not(:empty) already does in CSS.

Files: `src/components/playback/Presentation.tsx`, `src/components/playback/Presentation.module.css`, `src/components/playback/StoryPlayerApp.tsx`, `src/components/authoring/AuthorSidebar.module.css`

</details>

<a id="play-nav-story-name-dead"></a>
### Delete PresentationNav's story-name row, which never shows

`play:nav-story-name-dead` · Dead code · risk low · ~40 lines · not visible

**Proposal.** PresentationNav takes no props and renders <div className={styles.navPane}>. Presentation always renders the ribbon. Delete the dead CSS.

**Result (P5).** Already in place, checked: PresentationNav takes no props, and showDocumentTitle, the story-name row and its CSS are gone.

<details><summary>Current code and files</summary>

showStoryName is false for every caller. PlaybackModeView.tsx:104 passes false, and Presentation.tsx:108 passes !showDocumentTitle while its only caller (StoryPlayerApp.tsx:90) always sets showDocumentTitle. So documentTitle (Presentation.tsx:146), navStoryName (440-442), the navPaneHasStoryName class join (447-453) and the title div (455-457) never render. The same goes for .navPaneHasStoryName and .storyTitle (Presentation.module.css:140-150, 160-162, 174-176, 205-211). Presentation's showDocumentTitle prop (21-25, 99) is always true.

Files: `src/components/playback/Presentation.tsx`, `src/components/playback/Presentation.module.css`, `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/StoryPlayerApp.tsx`

</details>

<a id="play-update-story-only-second-path"></a>
### Run 'Update story only' through the exporter's sidecar-only save

`play:update-story-only-second-path` · Redundancy · risk low · ~30 lines · visible · **needs your call** · convention 9

**Proposal.** Have Main pass `canUpdateStoryOnly` (mode === 'jpeg-ome-tiff' && imageSource === JPEG_OME_TIFF_IMAGE_SOURCE) instead of a callback. ImageExporter's sidecar effect then runs for remote-url, or after 'Update story only' with the matching mode, so both show 'Saving story…', then 'Story saved.' with the skipped-tables note and Dismiss. Delete Main.tsx:1975-1993, ImageExporter.tsx:348-354 and the inline handler at 784-794.

<details><summary>Current code and files</summary>

There are two sidecar-only saves, and they end differently. remote-url (ImageExporter.tsx:411-446) paints export colors, writes the sidecars, then shows 'Story saved.', the skipped-feature-tables note and Dismiss. 'Update story only' (button at ImageExporter.tsx:780-798) calls Main's onDocumentOnlyUpdate (Main.tsx:1975-1993), which writes the unpainted toDocumentData(), closes the dialog and reports skipped tables with window.alert. Whether the button shows is decided twice: Main.tsx:533-536 allows any JPEG OME-TIFF source, and ImageExporter.tsx:348-354 narrows that to cube-root.

Files: `src/components/Main.tsx`, `src/components/playback/ImageExporter.tsx`, `src/components/playback/PlaybackModeView.tsx`

</details>

<a id="play-library-story-row"></a>
### Library story rows: always-shown trash, quiet/ink buttons, TruncatedName title

`play:library-story-row` · Convention · risk low · ~25 lines · visible · convention 2, 3, 4, 7

**Proposal.** Use <PanelIconButton variant="row" title="Delete story" aria-label={`Delete ${title}`}><TrashIcon size={14}/></PanelIconButton>, always shown. .storyRow sets --control-ink: var(--minerva-quiet), with ink on :is(:hover, :has(:focus-visible)). That rule is now copied in Split.module.css:211-221 and Upload.module.css:515-521 and is worth one shared minervaTheme class. Wrap the open button in TruncatedName (children render prop, no onRename) so hover or focus-visible shows the whole title. Set --peek-left so the box starts at the title rather than the thumbnail; it covers the date while it shows. Delete .scrap* and the reveal rules.

**Result (P5).** Finished the half-done edit. Added the missing TruncatedName import. The new .rowName (on TruncatedName) carries `flex: 1`, `--peek-left: 37px` (34px thumbnail plus 10px gap, less the box's 7px inset) and the title's `font-size`/`letter-spacing`. Deleted the dead .rowTitle. The trash and quietRow were already done.

<details><summary>Current code and files</summary>

Each story row's delete is a bare '×' (MinervaLibraryPage.tsx:614-626) styled by .scrap (MinervaLibraryPage.module.css:277-301). It is hidden until hover (opacity: 0) and shown by .storyRow:hover/:focus-within (272-275), so after a mouse click on it (for example, cancelling the confirm) it stays shown. The title is cut with CSS ellipsis (.rowTitle, 253-261), and there is no way to read the whole name: no peek, not even a title attribute.

Files: `src/components/library/MinervaLibraryPage.tsx`, `src/components/library/MinervaLibraryPage.module.css`, `src/components/shared/minervaTheme.module.css`

</details>

<a id="play-image-exporter-bookkeeping"></a>
### Trim ImageExporter's remaining bookkeeping

`play:image-exporter-bookkeeping` · Redundancy · risk low · ~25 lines · not visible · convention 10

**Proposal.** Use `const ratio = done ? 1 : total > 0 ? Math.min(1, completed / total) : 0` and `const mode = props.exportMode === 'remote-url' ? 'remote-url' : 'jpeg-ome-tiff'`. Add one fail(fallback) helper for the catch blocks. Set className={styles.progressBar}. Delete the CSS that does nothing. The CSS part overlaps export-dialogs-one-frame.

**Result (P5).** ratio, mode, the progressBar class and the no-op CSS were already done. The earlier fail() closure caused 4 biome useExhaustiveDependencies errors, so I replaced it with a module-level failText(e, fallback) that logs and returns the message. Each catch now calls setExportError(failText(...)).

<details><summary>Current code and files</summary>

ratio comes from an 8-line if/else chain (710-717) that equals done ? 1 : completed / total, and it is clamped again at 729. mode is a useState that is never set (338-340), and stopExport is aliased again at 409. The same console.error + setExportError(e instanceof Error ? e.message : '…') block appears at 437-441, 550-556 and 785-793. styles.progressBarDone (813) doesn't exist in ImageExporter.module.css, so the join at 810-816 always gives styles.progressBar. The CSS has declarations that do nothing: .exportMessage grid-row/grid-column inside a flex column (68-69), and font-family: inherit at 56, 61 and 71.

Files: `src/components/playback/ImageExporter.tsx`, `src/components/playback/ImageExporter.module.css`

</details>

<a id="play-story-playback-view-hooks"></a>
### Inline StoryPlaybackView's single-use hook and share the export-color painting

`play:story-playback-view-hooks` · Redundancy · risk low · ~25 lines · not visible · convention 10

**Proposal.** Inline the hook body into StoryPlaybackView. Add usePaintedExportImages(images, channelGroups, enabled = true) next to useViewerLayers and call it from both StoryPlaybackView and Main. Fix the two comments. Optionally, use one shared loading-cover class for both overlays.

**Result (I1).** Covered by the shared hook: StoryPlaybackView is now one useViewerLayers call. The paint-export-colors effect exists once, in viewerLayers.ts. The misleading 'shared by CDN player and authoring Story preview' comment went with StoryPlaybackLoaders, which is replaced by ViewerLoaders plus a local imagesLoading prop. StoryPlayerApp's comment was already accurate.

**Not done (optional shared loading cover).** Main.module.css .importLoadingOverlay and StoryPlaybackView.module.css .imageLoading differ in behavior. The author cover blocks pointer input (pointer-events: all, z-index 20) and shows 'Loading…'; the player's lets input through (pointer-events: none, z-index 2). One class would change one of them.

<details><summary>Current code and files</summary>

useStoryPlaybackLayers (StoryPlaybackView.tsx:33-73) is called once, from the same file, only to wrap useSyncJpegChannelFolders and useViewerLayers. The paint-ungrouped-colors effect (106-119) is the same async state-and-cancel effect as Main.tsx:2031-2046 (Story preview). The comments say the loader type is 'shared by CDN player and authoring Story preview' (StoryPlaybackView.tsx:23) and that preview 'reuses' it (StoryPlayerApp.tsx:15), but only the CDN player uses it. Its .imageLoading cover (StoryPlaybackView.module.css:1-9) repeats Main.module.css's .importLoadingOverlay: the same 88% paper cover plus minervaTheme.spinner.

Files: `src/components/playback/StoryPlaybackView.tsx`, `src/components/playback/StoryPlaybackView.module.css`, `src/components/playback/StoryPlayerApp.tsx`, `src/components/Main.tsx`, `src/lib/imaging/viewerLayers.ts`

</details>

<a id="play-library-css-noops"></a>
### Delete library CSS that does nothing and the empty bookcaseInner wrapper

`play:library-css-noops` · Dead code · risk low · ~25 lines · not visible

**Proposal.** Delete them, the wrapper div and the try/catch.

**Result (P5).** Deleted .bookcaseInner, .bookcase's `background`, the `gap: 0`/`padding: 0` declarations on .shelfBay, .bayContent and .bayContentEmpty, .bayContentEmpty's `box-sizing`, .storyRow's `border`/`background`, .shelfBoard's `margin`, and `box-shadow: none` on .rowOpen and .rowThumb. The wrapper div and formatShortDate's try/catch were already gone.

<details><summary>Current code and files</summary>

Several declarations only restate defaults or the global button radius (minervaTheme.global.css sets border-radius: var(--minerva-radius), which is 0, on buttons): .bookcase border-radius/background (127-128); .bookcaseInner (131-134), whose wrapper div (MinervaLibraryPage.tsx:489, 634) has no effect; .shelfBay gap: 0 (139); .bayContent gap/padding 0 (146, 148); .bayContentEmpty padding/box-sizing (153-154); .storyRow border/background on a div (180-181); .shelfBoard margin/border-radius (188-189); .rowOpen border-radius/box-shadow (206-207); .rowThumb border-radius/box-shadow (223, 226). formatShortDate's try/catch (96-109) can never catch anything after its NaN check.

Files: `src/components/library/MinervaLibraryPage.tsx`, `src/components/library/MinervaLibraryPage.module.css`

</details>

<a id="play-preview-empty-nav-sidebar"></a>
### Story preview with an empty nav shows the authoring sidebar; the player shows only the viewer

`play:preview-empty-nav-sidebar` · Inconsistency · risk low · ~15 lines · visible · **needs your call**

**Proposal.** Decide whether Story preview should match the player. If it should, drop previewNavHidden and .previewNavParked so AuthorView previews whenever previewNav is given and the :empty rule collapses the nav, and remove hideNavPane/usePresentationNavHidden from PlaybackModeView. PresentationNav returning null is then the only check.

<details><summary>Current code and files</summary>

With one waypoint and no markdown, PlaybackModeView.tsx:58 and :106 pass previewNavHidden. AuthorView (AuthorSidebar.tsx:165-208) then parks the nav and shows the Images/Story sidebar and its expand button beside the viewer, under the 'Story preview' ribbon. The published player shows only the viewer (Presentation.tsx:96-104, .splitGridViewerOnly). Meanwhile AuthorSidebar.module.css:107-124 already collapses an empty .previewNav to 0 width, a second mechanism for the same case that this path never reaches.

Files: `src/components/authoring/AuthorSidebar.tsx`, `src/components/authoring/AuthorSidebar.module.css`, `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/Presentation.tsx`

</details>

<a id="play-ribbon-chevron-and-name"></a>
### Ribbon: ChevronIcon for Back, TruncatedName for the story name

`play:ribbon-chevron-and-name` · Shared component · risk low · ~14 lines · visible · convention 2, 10

**Proposal.** Use <ChevronIcon direction="left"/> and delete .previewRibbonChevron. Render the name with <TruncatedName name={ribbonDocTitle}/> (no onRename) after <StorySpines/>, and drop title= and the ellipsis declarations. The peek uses CSS anchor positioning, so check that the CDN's public readers' browsers support it.

**Result (P5).** Already in place, checked: Back uses ChevronIcon, the name is a TruncatedName after StorySpines, and `title=` and the ellipsis CSS are gone.

<details><summary>Current code and files</summary>

PresentationRibbon imports chevron-down.svg directly and rotates it with its own .previewRibbonChevron (Presentation.tsx:4, 68-71; Presentation.module.css:41-51), a copy of shared/common/ChevronIcon's .chevronLeft. The story name is cut with CSS ellipsis and shown in full only through a native title tooltip (Presentation.tsx:75-87; .previewRibbonDocumentTitle at Presentation.module.css:54-68).

Files: `src/components/playback/Presentation.tsx`, `src/components/playback/Presentation.module.css`

</details>

<a id="play-cx-class-joins"></a>
### Use cx() for class lists

`play:cx-class-joins` · Convention · risk low · ~15 lines · not visible · convention 10

**Proposal.** Use cx() from shared/cx.ts everywhere. Several of these lines go away with the findings above anyway.

<details><summary>Current code and files</summary>

Class lists are joined with [...].filter(Boolean).join(' ') at Presentation.tsx:77-83, 101-106, 320-322, 345-347 and 448-453, PlaybackModeView.tsx:86-91 and ImageExporter.tsx:810-816. Template-literal joins are at Presentation.tsx:41-45 and 60, and MinervaLibraryPage.tsx:252, 457, 463, 496, 508, 573-577, 590 and 616.

Files: `src/components/playback/Presentation.tsx`, `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/ImageExporter.tsx`, `src/components/library/MinervaLibraryPage.tsx`

</details>

<a id="play-playback-mode-view-dead-bits"></a>
### Small dead code in PlaybackModeView

`play:playback-mode-view-dead-bits` · Dead code · risk low · ~12 lines · not visible

**Proposal.** Delete data-mode and the restated defaults, and pass ImageExporter's props directly.

**Result (P5).** Already in place, checked: data-mode, exporterProps and the restated `visibility`/`pointer-events` defaults are gone.

<details><summary>Current code and files</summary>

The data-mode attribute (PlaybackModeView.tsx:75-83, a nested ternary) is read by no CSS, test or script in the repo. exporterProps (63-70) is built only to be spread once (172). .authorViewport restates the defaults visibility: visible and pointer-events: auto (PlaybackModeView.module.css:31-32).

Files: `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/PlaybackModeView.module.css`

</details>

<a id="play-mount-author-app-twice"></a>
### storyEditor.mountEditor duplicates index.tsx's author-app mount

`play:mount-author-app-twice` · Redundancy · risk low · ~8 lines · not visible · convention 10

**Proposal.** Export one mountAuthorApp(host), from storyEditor.tsx or router/appRouter, and call it from both index.tsx and the player's switch to editing.

**Result (P5).** storyEditor.tsx exports mountAuthorApp(host), which renders createAppRouter(Main, {handleKeys}) in StrictMode. StrictMode does nothing in the production CDN bundle. index.tsx now just imports the theme CSS and calls it. mountEditor makes its #react-output host and calls it too.

<details><summary>Current code and files</summary>

Both define OME_TIFF_HANDLE_KEYS = ['img-1'] with the same comment and render createAppRouter(Main, { handleKeys }) in a RouterProvider (index.tsx:14-26; storyEditor.tsx:11-12, 44-56). Only index.tsx adds StrictMode.

Files: `src/player/storyEditor.tsx`, `index.tsx`

</details>

<a id="play-export-and-player-copy"></a>
### Copy: one name for the export dialog and full-sentence player errors

`play:export-and-player-copy` · Convention · risk low · ~0 lines · visible · convention 9

**Proposal.** Title the exporter 'Export story', which comes for free if export-dialogs-one-frame is adopted. Show "Couldn't load story. {message}" in the player.

**Result (P5).** Already in place, checked: the exporter's confirm screen is titled 'Export story', and the player shows "Couldn't load story. {message}".

<details><summary>Current code and files</summary>

The confirm screen is titled 'Export images' (ImageExporter.tsx:771), while the prompts before it (PlaybackModeView.tsx:123, 148) and the menu item that starts the flow (StoryAuthorOverflowMenu.tsx:87) say 'Export story'. The player's load failure shows the raw exception text on its own, for example 'Failed to fetch' (StoryPlayerApp.tsx:67, 78).

Files: `src/components/playback/ImageExporter.tsx`, `src/components/playback/StoryPlayerApp.tsx`

</details>

## Shared primitives and theme

25 findings · about 1428 lines removable by this area's estimate

The shared primitives are mostly sound and widely used. PanelIconButton and PanelActionButton back about 60 controls, the spinner and busy-overlay recipes have no per-feature copies, cx and useClickOutside are small and correct, and every theme token is read somewhere (only the --cloth-N aliases are redundant). MoreMenu and AnchoredPopover already do what convention 8 asks. The biggest problem is that those two are still private to the Images tab, so six other menus and popovers re-implement placement and dismissal with weaker keyboard behavior and z-indexes from 50 to 9999: ToolSubmenu, the title-bar menu, the library '+', the waypoint group dropdown, the color picker and the image add/replace fly-out. Promoting the two and retiring the copies is worth roughly 350–400 lines. Next come:
- hand-rolled buttons that should be PanelIconButton, PanelActionButton or ChannelVisibilitySwatch (the library ×/info, ItemList, FeatureTable, three different eye buttons, four text-button looks)
- a second icon system of inline TSX icons and size props that do nothing
- dead code: the legend's add/remove-channel scaffolding (~220 lines), CompactHeader's titled header, and optimize-palette.svg

Decisions for the user: hamburger vs '⋯' in the title bar, where the Story tab's '+' lives, whether text buttons keep borders, a single global focus ring, the selection-stripe color, and CSS anchor positioning for popovers.

| Finding | Kind | Risk | Lines | Visible | Status |
|---|---|---|---|---|---|
| [Promote AnchoredPopover and MoreMenu to shared/ as the app's single popover and menu](#prim-promote-popover-and-menu) | Shared component | low | 15 | no | Done (F1) |
| [Rebuild ToolSubmenu on AnchoredPopover, PanelIconButton and ChevronIcon](#prim-toolsubmenu-on-shared-popover) | Shared component | low | 75 | yes | Mostly done |
| [Title-bar menu and library '+' menu become MoreMenu instances](#prim-header-menus-to-moremenu) | Shared component | low | 130 | yes | **Needs your call** |
| [Waypoint channel-group dropdown uses AnchoredPopover instead of its own listeners](#prim-waypoint-group-dropdown-popover) | Shared component | medium | 35 | yes | Done |
| [Color picker and image add/replace fly-out drop their backdrops and magic-number placement](#prim-backdrop-popovers-to-anchored) | Shared component | medium | 85 | yes | Done (F1) |
| [Place AnchoredPopover with CSS anchor positioning, as NamePeek already does](#prim-css-anchored-popover) | Redundancy | medium | 60 | yes | **Needs your call** |
| [Viewer info popover hand-rolls useClickOutside](#prim-click-outside-copy-viewer-info) | Redundancy | low | 8 | no | Done |
| [PanelIconButton and PanelActionButton share one base button and cx()](#prim-panel-buttons-one-base) | Redundancy | low | 33 | no | Done (F1) |
| [Hand-styled icon buttons become PanelIconButton row, with one quiet-row recipe in the theme](#prim-hand-rolled-icon-buttons) | Shared component | low | 90 | yes | Done |
| [Bordered and custom text buttons become PanelActionButton](#prim-text-buttons-panel-action) | Shared component | low | 55 | yes | **Needs your call** |
| [One eye button: ImageEye and ItemList use ChannelVisibilitySwatch](#prim-one-eye-button) | Shared component | low | 50 | yes | Done (F1) |
| [One icon system: inline TSX icons and wrappers become icons/*.svg](#prim-icons-as-svg-files) | Redundancy | low | 75 | no | Done (F1) |
| [Every chevron is ChevronIcon, and ChevronIcon is one class plus a rotation](#prim-chevron-one-component) | Shared component | low | 55 | yes | Done (F1) |
| [close.svg's inline 24px style overrides every size given to it](#prim-close-svg-inline-size) | Inconsistency | low | 0 | yes | Done (F1) |
| [CompactHeader's titled header is dead; it only puts the Story '+' on the tab strip](#prim-compact-header-dead-title) | Dead code | low | 100 | no | Mostly done |
| [Story tab's '+' moves from the tab strip into a section header, like the Images tab](#prim-story-add-in-section-head) | Inconsistency | low | 50 | yes | **Needs your call** |
| [Promote the Images tab's SectionHead and use it for the waypoint detail sections](#prim-shared-section-head) | Shared component | medium | 70 | yes | **Needs your call** |
| [Per-feature copies of theme recipes (focus ring, input, scrollbar, surface)](#prim-theme-recipe-copies) | Redundancy | low | 35 | yes | Done (F2) |
| [One focus ring for every control instead of a class on each](#prim-global-focus-ring) | Inconsistency | medium | 40 | yes | **Needs your call** |
| [Selected rows use an ink stripe, except the Images tab's blue one](#prim-selection-stripe-color) | Inconsistency | low | 3 | yes | **Needs your call** |
| [--cloth-N tokens only alias --minerva-cloth-N](#prim-cloth-token-aliases) | Redundancy | low | 6 | no | Done (F2) |
| [Class lists built with filter(Boolean).join(' ') instead of cx()](#prim-cx-everywhere) | Convention | low | 50 | no | Done (F2) |
| [The legend's add/remove/edit-channel scaffolding never renders](#prim-dead-legend-edit-tools) | Dead code | low | 220 | no | Done |
| [38 hardcoded border-radius: 0 declarations repeat the theme's square-corners rule](#prim-radius-zero-repeats) | Redundancy | low | 38 | no | Done (F2) |
| [Small dead assets, attributes, props and comments in the primitives](#prim-small-dead-bits) | Dead code | low | 50 | no | Done (F2) |

<a id="prim-promote-popover-and-menu"></a>
### Promote AnchoredPopover and MoreMenu to shared/ as the app's single popover and menu

`prim:promote-popover-and-menu` · Shared component · risk low · ~15 lines · not visible · convention 8

**Proposal.** 1. Move AnchoredPopover.tsx and the generic MoreMenu to src/components/shared/. ChannelMenu stays in the Images tab as imagesTab/ChannelMenu.tsx; update the imports at Groups.tsx:53 and ImagesTab.tsx:50.
2. In AnchoredPopover: add `align?: 'start' | 'end'` (default end), accept role 'listbox', and move MoreMenu's Up/Down stepping in for menu and listbox roles.
3. Inline lib/viewer/anchoredMenuPosition.ts once ToolSubmenu no longer imports it.
4. Move .moreWrap into the theme and drop .moreMenu (pick one min-width on the theme menu).
5. After the following findings land, collapse .menu/.menuFixed into one fixed .menu, and use --minerva-z-menu for every popover instead of 1000/9998/9999.
6. Generalize the Escape comment at AnchoredPopover.tsx:87 ('Ours, not the tab's (which would end adding)').

**Not done (item 5).** minervaTheme's absolute .menu is still used by StoryAuthorOverflowMenu (the title-bar menu) and MinervaLibraryPage's '+' menu. Changing them is a pending user decision, so .menu and .menuFixed can't become one. The 1000/9998/9999 popover z-indexes are already gone (ToolSubmenu and Upload moved to AnchoredPopover). The z-indexes left are not popovers: the window drop overlay, the cursor hint, TextEditPanel and the drawing overlay.

**Result.** Items 1–4 landed through the packages that own each popover (tool submenu, waypoint group picker, Upload fly-out, viewer info panel, color picker).

<details><summary>Current code and files</summary>

AnchoredPopover (imagesTab/AnchoredPopover.tsx:21-96) and MoreMenu (imagesTab/MoreMenu.tsx:30-120) are the best popover and menu in the app: portaled, measured placement, first-control focus, Escape with refocus, click-outside, close on scroll/resize, arrow keys. But they live inside the Images tab. MoreMenu pulls .moreWrap/.moreMenu from imagesTab/Split.module.css:223-229 and shares a file with the channel-specific ChannelMenu (MoreMenu.tsx:122-159). Arrow-key stepping lives in MoreMenu (51-63), not in the popover. AnchoredPopover only right-aligns ({ align: 'end' }, line 45) and only accepts role 'menu' | 'dialog' (31). The theme carries two menu recipes, .menu (absolute, minervaTheme.module.css:151-164) and .menuFixed (190-194), plus a per-feature 10rem min-width override (Split.module.css:227-229). Six other menus/popovers re-implement parts of this (next findings).

Files: `src/components/authoring/imagesTab/AnchoredPopover.tsx`, `src/components/authoring/imagesTab/MoreMenu.tsx`, `src/components/shared/AnchoredPopover.tsx`, `src/components/shared/MoreMenu.tsx`, `src/components/authoring/imagesTab/ChannelMenu.tsx`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/shared/minervaTheme.module.css`, `src/lib/viewer/anchoredMenuPosition.ts`

</details>

<a id="prim-toolsubmenu-on-shared-popover"></a>
### Rebuild ToolSubmenu on AnchoredPopover, PanelIconButton and ChevronIcon

`prim:toolsubmenu-on-shared-popover` · Shared component · risk low · ~75 lines · visible · convention 8, 3

**Proposal.** - Toggle: PanelIconButton with active={Boolean(activeItem)}, aria-haspopup='menu' and aria-expanded; its chevron becomes <ChevronIcon /> sized by `.toggle .chevron`.
- Menu: shared AnchoredPopover (align='start', role='menu') with menuitemradio items using minervaTheme.menuItem plus selectLeft.
- Delete the dead className props, the position state and effect, the manual portal, the inline SVG and most of ToolSubmenu.module.css (keep item icon size and gap).

**Result (P1).** Same rebuild. anchoredMenuPosition.ts is kept because AnchoredPopover still imports it.

**Not done.** Did not inline src/lib/viewer/anchoredMenuPosition.ts: shared/AnchoredPopover.tsx (not mine) still imports it.

<details><summary>Current code and files</summary>

ToolSubmenu.tsx (117 lines) hand-rolls a second anchored menu:
- its own menuPos state, useLayoutEffect and anchoredMenuPosition call (33-56), plus useClickOutside (44)
- createPortal with minervaTheme.menuFixed (92-112)
- a raw <button> that gets minervaTheme.control/controlActive through buttonClassName/activeClassName (20-21, 30-31); its only caller (WaypointAnnotationEditor.tsx:252-282) never passes those props
- an 18-line inline chevron SVG (73-90)

It has no Escape, no focus move, no arrow keys, and no role='menu', aria-expanded or aria-haspopup. Its z-index: 1000 (ToolSubmenu.module.css:37) bypasses --minerva-z-menu, and .toggle (6-21) re-declares the .control reset.

Files: `src/components/authoring/ToolSubmenu.tsx`, `src/components/authoring/ToolSubmenu.module.css`

</details>

<a id="prim-header-menus-to-moremenu"></a>
### Title-bar menu and library '+' menu become MoreMenu instances

`prim:header-menus-to-moremenu` · Shared component · risk low · ~130 lines · visible · **needs your call** · convention 8

**Proposal.** Give the promoted MoreMenu optional icon, label (trigger title and aria-label) and variant ('header' for the title bar) props, plus a disabled pass-through. Render both menus with it:
- Title bar: [Back to library, Export story, Save config JSON].
- Library: [New story, Import story, Import folder (when hasDirectoryPickerAccess())].

Delete StoryAuthorOverflowMenu.module.css, the library's .addWrap/.addMenu/.addTrigger rules and its open state.

User decisions:
- Keep the hamburger in the title bar, or use '⋯' as convention 8 says (menu.svg becomes dead if so).
- Flatten the Export sub-choice into two items. 'Save config JSON' would then also show without waypoints unless kept disabled.

<details><summary>Current code and files</summary>

Title bar: StoryAuthorOverflowMenu.tsx:33-123 is a third menu implementation:
- an absolute minervaTheme.menu inside a relative wrapper (StoryAuthorOverflowMenu.module.css:1-11), dismissed with useClickOutside
- stopPropagation on the trigger and every item (54, 68, 82, 96, 108)
- no Escape or arrow keys
- a nested 'Export story' → 'Full export' / 'Save config JSON' sub-choice (80-118)

Library: the 'New story' + (MinervaLibraryPage.tsx:493-546) is a fourth:
- a hand-styled 22px trigger (.addTrigger, MinervaLibraryPage.module.css:54-78)
- an absolute minervaTheme.menu with an override (.addWrap .addMenu, 30-42)
- its own addOpen/addRef/useClickOutside (278, 280, 303) and manual closes (344, 378)
- no Escape

Files: `src/components/authoring/StoryAuthorOverflowMenu.tsx`, `src/components/authoring/StoryAuthorOverflowMenu.module.css`, `src/components/authoring/StoryTitleBar.tsx`, `src/components/library/MinervaLibraryPage.tsx`, `src/components/library/MinervaLibraryPage.module.css`, `src/components/shared/MoreMenu.tsx`, `src/components/shared/icons/menu.svg`

</details>

<a id="prim-waypoint-group-dropdown-popover"></a>
### Waypoint channel-group dropdown uses AnchoredPopover instead of its own listeners

`prim:waypoint-group-dropdown-popover` · Shared component · risk medium · ~35 lines · visible · convention 8

**Proposal.** - Render the options in the shared AnchoredPopover (role='listbox', align end) anchored on the trigger.
- Delete the effect, the ref, the wrapper divs, .channelGroupDropdown and .channelGroupDropdownItem.
- Replace the scrollbar copy with panel.thinScrollbar and drop the redundant focusRing.
- AnchoredPopover sizes to its content, so give the listbox a min-width equal to the trigger width (one style line) to keep today's full-width look.

**Result (P1).** Same change as the channel-group picker finding (listbox on AnchoredPopover, thinScrollbar, no extra focusRing, trigger-width popover).

<details><summary>Current code and files</summary>

The waypoint detail's Channel group picker (WaypointsList.tsx:864-935) is a fifth popover implementation:
- an absolute minervaTheme.menu inside a relative .channelGroupDropdown (WaypointsList.module.css:335-338)
- its own document pointerdown plus window Escape effect (WaypointsList.tsx:235-254), duplicating useClickOutside, with an extra ref (197)
- a wrapper div per option (904-907; .channelGroupDropdownItem 414-417)
- a copy of panelShared.thinScrollbar (WaypointsList.module.css:401-412)
- no arrow keys

Its trigger also adds minervaTheme.focusRing on top of minervaTheme.input, which already has a focus ring (871).

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`

</details>

<a id="prim-backdrop-popovers-to-anchored"></a>
### Color picker and image add/replace fly-out drop their backdrops and magic-number placement

`prim:backdrop-popovers-to-anchored` · Shared component · risk medium · ~85 lines · visible · convention 8

**Proposal.** Render both in the shared AnchoredPopover (role='dialog'). Callers keep an anchor ref, or `{ current: el }` stored with the open state, instead of computed positions.

Delete colorPickerAnchorPosition, both backdrops, both Escape effects, the PopupAt and position helpers, and the 9998/9999 z-indexes. AnchoredPopover measures, flips above when there's no room, refocuses, and closes on outside click or scroll.

One fix needed: AnchoredPopover refocuses `anchor.querySelector('button')`. Upload's '+' anchor is the button itself, so it needs `anchor.matches('button') ? anchor : …`.

Behavior changes:
- An outside click now reaches what was clicked; the backdrop used to swallow it.
- A scroll closes the picker.

**Result (P3).** Upload half done, as one change with upload-flyout-anchoredpopover. The color-picker half was done by F1.

<details><summary>Current code and files</summary>

Two more popovers each re-implement placement and dismissal behind a full-screen transparent <button> backdrop.

ColorPickerPopover:
- colorPickerAnchorPosition clamps with guessed panel sizes 318/252 (ColorPickerPopover.tsx:11-20); the guess is wrong once 'More colors' makes the panel taller
- a window Escape effect (33-40)
- the backdrop (71-76; CSS 1-10; z-index 9998/9999 at lines 4 and 14)
- callers keep {top,left} state: ChannelEditorPopover.tsx:234-237 and 319-323, FeatureTable.tsx:633-640, ChannelLegend.tsx:273-276 and 290-301, WaypointAnnotationEditor.tsx:176-218 (fed DOMRects by LayersPanel.tsx:524-536)

Upload's add/locate/replace fly-out:
- pointPopupPosition/besidePanel with 200/328 constants (Upload.tsx:313-343)
- a window Escape effect (428-441)
- a backdrop (1259-1267; .pointBackdrop CSS 405-414; z-index 9998/9999)

Files: `src/components/shared/ColorPickerPopover.tsx`, `src/components/shared/ColorPickerPopover.module.css`, `src/components/shared/channel/ChannelEditorPopover.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/authoring/waypoints/WaypointAnnotationEditor.tsx`, `src/components/authoring/LayersPanel.tsx`, `src/components/shared/Upload.tsx`, `src/components/shared/Upload.module.css`

</details>

<a id="prim-css-anchored-popover"></a>
### Place AnchoredPopover with CSS anchor positioning, as NamePeek already does

`prim:css-anchored-popover` · Redundancy · risk medium · ~60 lines · visible · **needs your call** · convention 8

**Proposal.** Reuse useNameAnchor (renamed useAnchor) for popovers:
- put the anchor style on the trigger's wrapper
- give the theme menu position-anchor, `position-area: block-end span-inline-start` and `position-try-fallbacks: flip-block`

Then delete the measuring state and effect, the hidden first frame, the scroll/resize closing, and anchoredMenuPosition.ts. The popover follows its anchor when the panel scrolls.

Decision: this ties menus to anchor-positioning support (Chromium 125+, Safari 26; not yet Firefox), which name peeks already require.

<details><summary>Current code and files</summary>

AnchoredPopover places itself in JavaScript:
- placement state plus useLayoutEffect (AnchoredPopover.tsx:33-48)
- a hidden first frame (83)
- scroll and resize listeners that close it, because a fixed box can't follow its anchor (61-75)
- all via lib/viewer/anchoredMenuPosition.ts (27 lines)

The app already depends on CSS anchor positioning for name peeks (TruncatedName.tsx:16-22 useNameAnchor; TruncatedName.module.css:26-42).

Files: `src/components/shared/AnchoredPopover.tsx`, `src/lib/viewer/anchoredMenuPosition.ts`, `src/components/shared/TruncatedName.tsx`, `src/components/shared/minervaTheme.module.css`, `src/components/shared/MoreMenu.tsx`

</details>

<a id="prim-click-outside-copy-viewer-info"></a>
### Viewer info popover hand-rolls useClickOutside

`prim:click-outside-copy-viewer-info` · Redundancy · risk low · ~8 lines · not visible · convention 10

**Proposal.** Replace the effect with useClickOutside(pyramidInfoOpen, () => setPyramidInfoOpen(false), [pyramidInfoRef]).

**Result.** Already done in the working tree: the hand-rolled pointerdown effect is gone. AnchoredPopover now provides click-outside through useClickOutside.

<details><summary>Current code and files</summary>

ImageViewer.tsx:503-512 adds its own document pointerdown listener to close the 'Image list and resolution' panel. That is the same logic as shared/useClickOutside.ts:4-28, which the library's near-identical build-info popover already uses (MinervaLibraryPage.tsx:241).

Files: `src/components/shared/viewer/ImageViewer.tsx`

</details>

<a id="prim-panel-buttons-one-base"></a>
### PanelIconButton and PanelActionButton share one base button and cx()

`prim:panel-buttons-one-base` · Redundancy · risk low · ~33 lines · not visible · convention 10

**Proposal.** - Add one internal PanelButton({ active, className, type = 'button', ...rest }) that sets className={cx(className, active && controlActive)}.
- PanelIconButton = PanelButton with control/controlRow and data-icon-button (still read by StoryTitleBar.module.css:16-28).
- PanelActionButton = PanelButton with control and controlText.
- Inline the prop types and drop the nine redundant type='button' props.

<details><summary>Current code and files</summary>

PanelButtons.tsx:1-65 defines two near-identical components:
- each defaults type and maps active to controlActive
- each joins classes by hand with filter/join (26-28, 52-59)
- each exports a props type that nothing imports
- each declares a redundant children: ReactNode (ButtonHTMLAttributes already includes children)

Nine call sites also pass type='button', which is already the default: ImportOverlay.tsx:52, 59; TextEditPanel.tsx:95, 99; Upload.tsx:228, 1047, 1218, 1407; Presentation.tsx:63.

Files: `src/components/shared/panel/PanelButtons.tsx`, `src/components/shared/ImportOverlay.tsx`, `src/components/shared/tools/TextEditPanel.tsx`, `src/components/shared/Upload.tsx`, `src/components/playback/Presentation.tsx`

</details>

<a id="prim-hand-rolled-icon-buttons"></a>
### Hand-styled icon buttons become PanelIconButton row, with one quiet-row recipe in the theme

`prim:hand-rolled-icon-buttons` · Shared component · risk low · ~90 lines · visible · convention 3, 4, 7

**Proposal.** Add one recipe to minervaTheme:
- `.quietRow { --control-ink: var(--minerva-quiet) }`
- `.quietRow:is(:hover, :has(:focus-visible, [aria-expanded='true'])) { --control-ink: var(--minerva-ink) }`

Apply it to Upload's .imageCardRow, the Images tab's .chLine (the group line's special hover rule stays), the library .storyRow and ItemList rows.

Replace the buttons with PanelIconButton variant='row':
- library delete: trash icon, always shown, quiet
- library build info
- ItemList's expand chevron (its eye: see one-eye-button)

Delete the per-feature CSS above. Optional, because the look changes: the FeatureTable attach tile and the picker's 16px buttons.

**Result (P2, P3, P4).** The ItemList part: its hand-styled eye and chevron .button are gone. The rows use the shared eye and a PanelIconButton row chevron, with the minervaTheme.quietRow recipe. Upload.module.css/Split.module.css part: the quiet/ink rule copies are gone. Both now rely on minervaTheme.quietRow plus one scoped extra selector each. ColorPickerPopover's 16px chevron and close buttons now use minervaTheme.bare + focusRing. .iconButton went from an 11-line all:unset copy to { width: 16px } (keeps the hit width). The FeatureTable part (attach tile turned into a PanelIconButton row) was already in place.

<details><summary>Current code and files</summary>

Several buttons copy .controlRow by hand (transparent, quiet, wash/ink on hover, 22px):
- Library story delete .scrap '×' (MinervaLibraryPage.tsx:614-626; CSS 272-301): hidden until :hover/:focus-within, which goes against conventions 3, 4 and 7 (:focus-within stays after a mouse click), and it uses × instead of the trash.
- Library build info .buildInfoButton (250-263; CSS 322-343).
- ItemList's eye and expand-chevron .button (ItemList.tsx:88-110, 163-173; CSS 78-93, 186-189, 219-226), with no focus ring.
- FeatureTable's bordered .attachBtn tile (FeatureTable.tsx:332-348; CSS 9-32).
- The color picker's 16px .iconButton (ColorPickerPopover.tsx:90-98, 114-125; CSS 36-52).

The convention-3 quiet/ink row rule is written twice: Split.module.css:211-221 and Upload.module.css:513-521 (the Upload copy omits [aria-expanded='true']).

Files: `src/components/shared/minervaTheme.module.css`, `src/components/library/MinervaLibraryPage.tsx`, `src/components/library/MinervaLibraryPage.module.css`, `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/shared/ColorPickerPopover.tsx`, `src/components/shared/ColorPickerPopover.module.css`, `src/components/shared/Upload.module.css`, `src/components/authoring/imagesTab/Split.module.css`

</details>

<a id="prim-text-buttons-panel-action"></a>
### Bordered and custom text buttons become PanelActionButton

`prim:text-buttons-panel-action` · Shared component · risk low · ~55 lines · visible · **needs your call** · convention 10

**Proposal.** Use PanelActionButton everywhere, with active for the primary action (as OptimizePanel's Optimize does). Delete .backButton, .textBtn, .dismissButton and the .folderPromptActions button rules.

Decision: the bordered secondary-button look disappears. PanelActionButton is borderless and 28px tall.

<details><summary>Current code and files</summary>

Text buttons come in four looks:
- The two 'Back' buttons differ: Presentation.tsx:62-73 uses PanelActionButton, while the waypoint detail's uses a bordered .backButton (WaypointsList.tsx:811-818; CSS 198-213).
- FeatureTable's .textBtn (CSS 105-124; used at FeatureTable.tsx:568, 579, 708, 785) is PanelActionButton redone at 22px.
- The exporter's six .dismissButtons (ImageExporter.tsx:745-833; CSS 19-31) are bordered.
- The export prompts' buttons (PlaybackModeView.tsx:128-166; CSS 86-107; primary = wash) are bordered, with their own focus ring.

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/playback/ImageExporter.tsx`, `src/components/playback/ImageExporter.module.css`, `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/PlaybackModeView.module.css`

</details>

<a id="prim-one-eye-button"></a>
### One eye button: ImageEye and ItemList use ChannelVisibilitySwatch

`prim:one-eye-button` · Shared component · risk low · ~50 lines · visible · convention 5

**Proposal.** - Give ChannelVisibilitySwatch `quiet?: boolean` and children (for ImageEye's '70%').
- Make ImageEye render it, keeping only .pct.
- Make ItemList render it too; the annotation-list owner decides its position (convention 5 puts it last).
- Move the eye CSS out of ChannelRow.module.css into the swatch's own module or the theme.
- Optional: rename it VisibilityEye or EyeButton under shared/, since it now serves groups, images, classes and annotations.

<details><summary>Current code and files</summary>

There are three eye buttons:
- ChannelVisibilitySwatch (ChannelVisibilitySwatch.tsx:102-129), styled from the channel-specific ChannelRow.module.css:145-172.
- ImageEye (ImageEye.tsx:25-58, ImageEye.module.css:1-29): the same 22px / --control-ink / wash recipe plus a % label and a dimmed 'not drawn' state; no aria-pressed.
- ItemList's annotation eye (ItemList.tsx:83-112): its own Material-style filled eye paths and no focus ring.

Convention 5 names ChannelVisibilitySwatch's button as the eye.

Files: `src/components/shared/channel/ChannelVisibilitySwatch.tsx`, `src/components/shared/channel/ChannelRow.module.css`, `src/components/authoring/imagesTab/ImageEye.tsx`, `src/components/authoring/imagesTab/ImageEye.module.css`, `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`

</details>

<a id="prim-icons-as-svg-files"></a>
### One icon system: inline TSX icons and wrappers become icons/*.svg

`prim:icons-as-svg-files` · Redundancy · risk low · ~75 lines · not visible · convention 10

**Proposal.** Add trash.svg, eye.svg, eye-off.svg, search.svg, table.svg and info.svg to icons/ and import them with ?react like the rest. Delete TrashIcon.tsx, PlusIcon.tsx, the inline icon components and the duplicate info SVG. The viewer's dark disc becomes a span background (the global radius rule only squares buttons).

Drop the no-op size props. Keep width/height only where no CSS sizes the icon: the Groups add chip (12px), the eye (14px) and library build info.

<details><summary>Current code and files</summary>

41 icons are SVG files imported with ?react, but others are hand-written TSX:
- TrashIcon.tsx (1-14)
- EyeIcon/EyeOffIcon (ChannelVisibilitySwatch.tsx:13-47)
- BrowseIcon (Upload.tsx:78-90)
- TableIcon (FeatureTable.tsx:96-117)
- the same 'i' info glyph twice (MinervaLibraryPage.tsx:257-262, ImageViewer.tsx:1424-1430)

PlusIcon.tsx (1-18) wraps plus.svg for a title prop nobody passes and a size that only matters at Groups.tsx:371.

Size props that do nothing:
- Every TrashIcon size={14} (Groups.tsx:180, 327; WaypointsList.tsx:746; Upload.tsx:1029; FeatureTable.tsx:780) sits in a PanelIconButton, whose `:is(.control, .controlRow) svg` rule forces 16px (minervaTheme.module.css:126-130).
- Same for width={14} on the jump-to-view and overwrite-view icons (WaypointsList.tsx:725, 734).
- PlusIcon in ChannelChip is sized by .mark svg (10px).

Files: `src/components/shared/common/TrashIcon.tsx`, `src/components/shared/common/PlusIcon.tsx`, `src/components/shared/channel/ChannelVisibilitySwatch.tsx`, `src/components/shared/Upload.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/library/MinervaLibraryPage.tsx`, `src/components/shared/viewer/ImageViewer.tsx`, `src/components/shared/viewer/ImageViewer.module.css`, `src/components/shared/icons/trash.svg`, `src/components/shared/icons/eye.svg`, `src/components/shared/icons/eye-off.svg`, `src/components/shared/icons/search.svg`, `src/components/shared/icons/table.svg`, `src/components/shared/icons/info.svg`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/ChannelChip.tsx`, `src/components/authoring/imagesTab/ImageEye.tsx`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/LayersPanel.tsx`

</details>

<a id="prim-chevron-one-component"></a>
### Every chevron is ChevronIcon, and ChevronIcon is one class plus a rotation

`prim:chevron-one-component` · Shared component · risk low · ~55 lines · visible · convention 10

**Proposal.** Use ChevronIcon for NavChevron and the ribbon; delete NavChevron and .previewRibbonChevron.

Reduce ChevronIcon to one .chevron size class plus a rotate style from a { down: 0, left: 90, up: 180, right: -90 } map, with cx for className. Rotating through the rotate property no longer collides with callers' transforms; switch .channelGroupDropdownChevron's transition to rotate.

NavChevron's stroke will read slightly heavier at 16px.

<details><summary>Current code and files</summary>

Presentation draws chevrons two other ways:
- NavChevron, a 24-line inline SVG (Presentation.tsx:115-139, used at 326 and 351).
- The ribbon's Back imports chevron-down.svg raw and rotates it with .previewRibbonChevron (Presentation.tsx:4, 68-71; Presentation.module.css:41-51). That is exactly <ChevronIcon direction='left' />.

ToolSubmenu's inline chevron is covered in toolsubmenu-on-shared-popover.

ChevronIcon itself spends four classes on rotation (ChevronIcon.module.css:1-26; ChevronIcon.tsx:6-11) and joins classes by hand. WaypointsList's .detailCollapsibleChevron (309-320) overrides the same transform property, so the collapsed state depends on CSS load order.

Files: `src/components/shared/common/ChevronIcon.tsx`, `src/components/shared/common/ChevronIcon.module.css`, `src/components/playback/Presentation.tsx`, `src/components/playback/Presentation.module.css`, `src/components/authoring/waypoints/WaypointsList.module.css`

</details>

<a id="prim-close-svg-inline-size"></a>
### close.svg's inline 24px style overrides every size given to it

`prim:close-svg-inline-size` · Inconsistency · risk low · ~0 lines · visible

**Proposal.** Delete the style attribute from close.svg so the intended 12px applies.

<details><summary>Current code and files</summary>

close.svg (line 1) carries style='width:24px;height:24px'. SVGR keeps it as an inline style (the bundle compiles it to style:{width:24,height:24}), and an inline style beats ColorPickerPopover's .closeIcon { width: 12px; height: 12px } (ColorPickerPopover.module.css:54-59). The picker's close × renders at 24px inside its 16px button and spills toward the white swatch beside it. No other ?react icon has an inline style; the arrow-annotation SVGs are URL imports.

Files: `src/components/shared/icons/close.svg`

</details>

<a id="prim-compact-header-dead-title"></a>
### CompactHeader's titled header is dead; it only puts the Story '+' on the tab strip

`prim:compact-header-dead-title` · Dead code · risk low · ~100 lines · not visible · convention 10

**Proposal.** Replace CompactHeader with a ~15-line StripActions component that portals its children into the slot (null until the slot mounts), next to the existing provider and slot. Delete CompactHeader.module.css, ItemList's title/noHeader/headerActions/header/.headerMarkdown, and LayersPanel's matching props. Fix the two comments.

**Result (P2).** CompactHeader is now about 5 lines that portal `actions` into the strip slot, or render nothing until the slot mounts. CompactHeader.module.css is deleted, along with ItemList's header and LayersPanel's matching props. I fixed the CompactHeader comment.

**Not done (rename to StripActions).** I kept the export name CompactHeader with an `actions` prop, so WaypointsList (not my file) still compiles. Only the dead titled mode and its CSS are gone.

<details><summary>Current code and files</summary>

CompactHeader (CompactHeader.tsx:46-81) has two modes.

The titled mode (title and count, grid layout in CompactHeader.module.css:1-39) is reached only by ItemList's header (ItemList.tsx:199-208), which never renders:
- ItemList's only caller, LayersPanel, passes noHeader={hasUnifiedToolbar} (LayersPanel.tsx:716).
- LayersPanel's only caller (WaypointAnnotationEditor.tsx:328-336) always passes toolbarSlot.
- So title='Annotations', headerActions (727-731) and .headerMarkdown (ItemList.module.css:13-15) are dead too.

The untitled mode portals WaypointsList's '+' (WaypointsList.tsx:610-624) onto the tab strip. Its in-panel fallback only renders until the slot's ref is set in the same commit.

Two comments are stale: 'Images / Channels / Story actions' (CompactHeader.tsx:18) and 'the three titles' (AuthorSidebar.module.css:40); only Story uses the strip, and there are two tabs.

Files: `src/components/shared/panel/CompactHeader.tsx`, `src/components/shared/panel/CompactHeader.module.css`, `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`, `src/components/authoring/LayersPanel.tsx`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/AuthorSidebar.module.css`

</details>

<a id="prim-story-add-in-section-head"></a>
### Story tab's '+' moves from the tab strip into a section header, like the Images tab

`prim:story-add-in-section-head` · Inconsistency · risk low · ~50 lines · visible · **needs your call**

**Proposal.** Give the waypoint list a SectionHead ('Waypoints', count, '+') like the Images tab (see shared-section-head), and delete the whole strip-slot mechanism: CompactHeader.tsx, its CSS, the provider and slot in AuthorSidebar, and the .stripActions/.tabRow inset. This supersedes compact-header-dead-title; the line count is on top of that finding's.

<details><summary>Current code and files</summary>

The Images tab puts its add buttons at the right end of section headers (ImagesTab.tsx:160-202: 'Channel groups +', 'Images +'). The Story tab's 'Add waypoint' instead sits at the far left of the tab strip, via SidebarStripSlotProvider, SidebarStripSlot and CompactHeader (AuthorSidebar.tsx:78-109; CompactHeader.tsx:11-63). Keeping the tab titles centered then takes .stripActions and a symmetric .tabRow inset (AuthorSidebar.module.css:36-51). Story is the slot's only user.

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/AuthorSidebar.tsx`, `src/components/authoring/AuthorSidebar.module.css`, `src/components/shared/panel/CompactHeader.tsx`, `src/components/shared/panel/CompactHeader.module.css`

</details>

<a id="prim-shared-section-head"></a>
### Promote the Images tab's SectionHead and use it for the waypoint detail sections

`prim:shared-section-head` · Shared component · risk medium · ~70 lines · visible · **needs your call** · convention 10

**Proposal.** Move SectionHead and its CSS to shared/panel, since it is the reference look. Use it inside DetailSection (keep the box if wanted) and delete the .detailCollapsible* header rules.

Decision: the waypoint detail's Markdown, Classes and Annotations headers change look.

<details><summary>Current code and files</summary>

Two foldable section headers look different:
- SectionHead (ImagesTab.tsx:62-90; Split.module.css:1-56 .bare/.head/.sectionLabel/.fold/.count): quiet 12px label, chevron swap, count shown only when folded, actions at the end.
- The waypoint detail's DetailSection (WaypointsList.tsx:106-138; WaypointsList.module.css:270-331): a full-width bar with background and border, an animated rotating chevron and '(n)' always shown, inside a .surface box.

The player legend has a third (ChannelLegend.module.css:9-32).

Files: `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/shared/panel/SectionHead.tsx`, `src/components/shared/panel/panelShared.module.css`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`

</details>

<a id="prim-theme-recipe-copies"></a>
### Per-feature copies of theme recipes (focus ring, input, scrollbar, surface)

`prim:theme-recipe-copies` · Redundancy · risk low · ~35 lines · visible · convention 7, 10

**Proposal.** Use minervaTheme.focusRing, .input and .surface, and panel.thinScrollbar, at those sites, and delete the copies. FeatureTable keeps only its 22px height, padding and wash background on top of .input. If global-focus-ring is chosen, the focus-ring parts here are subsumed.

<details><summary>Current code and files</summary>

- .channelVisibilityButton:focus-visible (ChannelRow.module.css:165-168) repeats minervaTheme.focusRing, which the same button already has (ChannelVisibilitySwatch.tsx:109).
- The color picker writes its own ring for .iconButton/.whiteSwatch (ColorPickerPopover.module.css:48-52) and its own surface (.panel, 12-19).
- FeatureTable's .field (FeatureTable.module.css:83-103; selects and filter at FeatureTable.tsx:280, 459, 558) re-implements minervaTheme.input without its keyboard ring.
- Thin scrollbars are re-declared in ChannelPanel.module.css:39-40 and Presentation.module.css:273 (and the waypoint dropdown, see its finding) instead of using panel.thinScrollbar.
- .folderPrompt (PlaybackModeView.module.css:56-64) re-declares .surface.
- StoryTitleBar.module.css:57 repeats the font-size that minervaTheme.field already sets.

Files: `src/components/shared/channel/ChannelRow.module.css`, `src/components/shared/ColorPickerPopover.tsx`, `src/components/shared/ColorPickerPopover.module.css`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/shared/channel/ChannelPanel.tsx`, `src/components/shared/channel/ChannelPanel.module.css`, `src/components/playback/Presentation.tsx`, `src/components/playback/Presentation.module.css`, `src/components/playback/PlaybackModeView.module.css`, `src/components/authoring/StoryTitleBar.module.css`

</details>

<a id="prim-global-focus-ring"></a>
### One focus ring for every control instead of a class on each

`prim:global-focus-ring` · Inconsistency · risk medium · ~40 lines · visible · **needs your call** · convention 7

**Proposal.** Put the ring in minervaTheme.global.css once, scoped like the radius rule (`:is(#react-output, .minerva-seal) :focus-visible`). Keep the inset-offset exceptions (.tab, mask toggles, detail headers). Delete focusRing from all 35 sites and the per-feature copies.

Caveat: popovers portaled to document.body sit outside #react-output. They either keep the class-based rings (.menuItem/.control) or the portals mount inside a sealed root.

<details><summary>Current code and files</summary>

The theme's ring is opt-in:
- 35 elements add minervaTheme.focusRing by hand; .field, .input, .menuItem, .control and .tab get it from minervaTheme.module.css:237-249.
- Five files restate it in their own :focus-visible rules: ChannelRow.module.css:165-168, ColorPickerPopover.module.css:48-52, MadeWithMinerva.module.css:18-21, Presentation.module.css:196-199 and 258-261, PlaybackModeView.module.css:100-103.
- About 15 buttons have neither, so they show the browser's default ring: ItemList's eye and expand, ChannelLegend's swatch and name (ChannelLegend.tsx:179, 207), the ImageViewer info buttons, the exporter's dismiss buttons, Upload's drop zone, the waypoint drag grip.

Files: `src/components/shared/minervaTheme.global.css`, `src/components/shared/minervaTheme.module.css`, `src/components/library/MinervaLibraryPage.tsx`, `src/components/shared/channel/ChannelContrastEditor.tsx`, `src/components/shared/channel/ChannelGroups.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelVisibilitySwatch.tsx`, `src/components/shared/channel/ChannelRow.tsx`, `src/components/shared/common/ItemList.tsx`, `src/components/shared/TruncatedName.tsx`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/imagesTab/ImageEye.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/ClampedChips.tsx`, `src/components/authoring/imagesTab/ChannelChip.tsx`, `src/components/shared/channel/ChannelRow.module.css`, `src/components/shared/ColorPickerPopover.module.css`, `src/components/playback/MadeWithMinerva.module.css`, `src/components/playback/Presentation.module.css`, `src/components/playback/PlaybackModeView.module.css`

</details>

<a id="prim-selection-stripe-color"></a>
### Selected rows use an ink stripe, except the Images tab's blue one

`prim:selection-stripe-color` · Inconsistency · risk low · ~3 lines · visible · **needs your call**

**Proposal.** Pick one of:
- selectLeft takes the blue stripe (Images is the reference) and Groups uses selectLeft. Delete .active's two declarations; keep the bold name via a parent selector.
- The Images tab switches to ink.

<details><summary>Current code and files</summary>

minervaTheme.selectLeft (minervaTheme.module.css:89-92: wash plus a 2px ink stripe) marks the active waypoint (WaypointsList.tsx:653), the active annotation (ItemList.tsx:117), the active tool (ToolSubmenu.tsx:103) and the selected dropdown group (WaypointsList.tsx:915). The reference Images tab marks the open group with its own .active instead (Split.module.css:101-104: wash plus a 2px blue stripe).

Files: `src/components/shared/minervaTheme.module.css`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/authoring/imagesTab/Groups.tsx`

</details>

<a id="prim-cloth-token-aliases"></a>
### --cloth-N tokens only alias --minerva-cloth-N

`prim:cloth-token-aliases` · Redundancy · risk low · ~6 lines · not visible

**Proposal.** Delete the six aliases and read var(--minerva-cloth-${n}) at the two sites, matching every other token's prefix.

<details><summary>Current code and files</summary>

minervaTheme.global.css:45-50 defines --cloth-1…6 as var(--minerva-cloth-1…6). The --minerva-cloth-N tokens (39-44) are read nowhere else. The only readers build the name dynamically: StorySpines.tsx:16 and MinervaLibraryPage.tsx:180 (`var(--cloth-${n})`).

Files: `src/components/shared/minervaTheme.global.css`, `src/components/shared/StorySpines.tsx`, `src/components/library/MinervaLibraryPage.tsx`

</details>

<a id="prim-cx-everywhere"></a>
### Class lists built with filter(Boolean).join(' ') instead of cx()

`prim:cx-everywhere` · Convention · risk low · ~50 lines · not visible · convention 10

**Proposal.** Replace each with cx(...) from shared/cx.ts.

<details><summary>Current code and files</summary>

24 className sites build classes as `[a, cond ? b : null].filter(Boolean).join(' ')`, usually 4-6 lines each. Only 12 files import cx.
- PanelButtons.tsx:26-28, 52-59
- TabBar.tsx:24, 34-39
- ChevronIcon.tsx:25-27
- CompactHeader.tsx:68
- ChannelVisibilitySwatch.tsx:73-75, 108-114
- ChannelLegend.tsx:181-186, 193-198, 317-322, 457-462
- Upload.tsx:230-236, 1177-1182
- AuthorSidebar.tsx:80-85, 124-130, 143-147, 194-199
- PlaybackModeView.tsx:86-91
- Presentation.tsx:77-83, 101-106, 318-322, 343-347, 450-453
- ImageExporter.tsx:811-816

A few more use conditional template strings: ToolSubmenu.tsx:68, 103; ChannelRow.tsx:43-45; FeatureTable.tsx:334-336.

Files: `src/components/shared/panel/PanelButtons.tsx`, `src/components/shared/TabBar.tsx`, `src/components/shared/common/ChevronIcon.tsx`, `src/components/shared/panel/CompactHeader.tsx`, `src/components/shared/channel/ChannelVisibilitySwatch.tsx`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/Upload.tsx`, `src/components/authoring/AuthorSidebar.tsx`, `src/components/authoring/ToolSubmenu.tsx`, `src/components/shared/channel/ChannelRow.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/Presentation.tsx`, `src/components/playback/ImageExporter.tsx`

</details>

<a id="prim-dead-legend-edit-tools"></a>
### The legend's add/remove/edit-channel scaffolding never renders

`prim:dead-legend-edit-tools` · Dead code · risk low · ~220 lines · not visible

**Proposal.** - Delete ActionButtons (tsx and css), EditModeSwitcher, EditableText (tsx and css) and minus.svg.
- In ChannelLegend, render the name directly in .nameSlot and return <div className={styles.legendRowWrap}>{coreUI}</div>.
- Drop the dead props, constants and .toolbarSlot.
- Keep updateChannel at the legend level; its color picker uses it (line 402).

**Result.** Already done (same change as chan:legend-dead-edit-mode). updateChannel is kept at the legend level for its color picker.

<details><summary>Current code and files</summary>

ChannelLegend's only caller (ChannelPanel.tsx:354-360) passes no editable, pushChannel, popChannel or g. As a result:
- PushChannel and PopUpdateChannel (ActionButtons.tsx:27-43, PanelIconButton wrappers) never render, and Update (45-55) is imported nowhere.
- EditModeSwitcher (11 lines) always takes its plain branch.
- EditableText (36 lines plus 28 lines of CSS) always renders plain text.

ChannelLegend still carries the scaffolding:
- imports (10-15) and defaultChannels (35-40)
- row props g/total/editable/updateChannel/popChannel (126-143, 361-372)
- onPop/statusProps/editSwitch (155-168, 220-229)
- legend-level total/nextIdx/newChannel/onPush/addChannelUI and .toolbarSlot (257-272, 308, 340; ChannelLegend.module.css:34-40)

minus.svg is used only by ActionButtons.

Files: `src/components/shared/tools/ActionButtons.tsx`, `src/components/shared/tools/ActionButtons.module.css`, `src/components/shared/tools/EditModeSwitcher.tsx`, `src/components/shared/tools/EditableText.tsx`, `src/components/shared/tools/EditableText.module.css`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelLegend.module.css`, `src/components/shared/icons/minus.svg`

</details>

<a id="prim-radius-zero-repeats"></a>
### 38 hardcoded border-radius: 0 declarations repeat the theme's square-corners rule

`prim:radius-zero-repeats` · Redundancy · risk low · ~38 lines · not visible · convention 10

**Proposal.** Delete the other 38. Keep the portaled white swatch's declaration, or mount portals under the seal.

<details><summary>Current code and files</summary>

minervaTheme.global.css:53-55 squares every button, input, textarea and select inside #react-output or the player's .minerva-seal. Its specificity is ID-level (1,0,1), so no class rule can override it, and every other element's radius already defaults to 0. Even so, 39 per-feature rules set border-radius: 0, for example:
- ItemList.module.css:7, 84
- ChannelRow.module.css:113, 155, 186, 212
- ChannelLegend.module.css:3, 80, 130
- FeatureTable.module.css:19, 89, 110
- MinervaLibraryPage.module.css:66, 127, 189, 206, 223, 284
- DrawingOverlay.module.css:10, 25, 59
- panelShared.module.css:44

Only ColorPickerPopover.module.css:68 can matter: a button portaled to document.body, outside the rule.

Files: `src/components/library/MinervaLibraryPage.module.css`, `src/components/shared/ColorPickerPopover.module.css`, `src/components/shared/Upload.module.css`, `src/components/shared/TruncatedName.module.css`, `src/components/shared/panel/panelShared.module.css`, `src/components/shared/channel/ChannelContrastEditor.module.css`, `src/components/shared/channel/ChannelRow.module.css`, `src/components/shared/channel/ChannelPanel.module.css`, `src/components/shared/channel/ChannelGroups.module.css`, `src/components/shared/channel/ChannelLegend.module.css`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/shared/common/ItemList.module.css`, `src/components/shared/viewer/layers/DrawingOverlay.module.css`, `src/components/authoring/ToolSubmenu.module.css`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/authoring/LayersPanel.module.css`, `src/components/authoring/waypoints/WaypointAnnotationEditor.module.css`

</details>

<a id="prim-small-dead-bits"></a>
### Small dead assets, attributes, props and comments in the primitives

`prim:small-dead-bits` · Dead code · risk low · ~50 lines · not visible · convention 10

**Proposal.** Delete each item.

<details><summary>Current code and files</summary>

- optimize-palette.svg (44 lines, 8.9 KB) is referenced nowhere in the repo.
- data-minerva-color-picker (ColorPickerPopover.tsx:78) is read by no CSS or code.
- TabBar's className prop (TabBar.tsx:13, 18, 24) is never passed; its one caller is AuthorSidebar.tsx:89-94.
- .input:focus repeats outline: none, already set on .input (minervaTheme.module.css:70, 78).
- WaypointsList.module.css:92 is an orphan comment ('chevron-down.svg points down…') with no rule after it.

Files: `src/components/shared/icons/optimize-palette.svg`, `src/components/shared/ColorPickerPopover.tsx`, `src/components/shared/TabBar.tsx`, `src/components/shared/minervaTheme.module.css`, `src/components/authoring/waypoints/WaypointsList.module.css`

</details>

## Viewer UI and app shell (src/components/shared/viewer/*, viewer/layers/*, Main.tsx + Main.module.css, FileHandler.tsx, ImportOverlay.tsx)

28 findings · about 1865 lines removable by this area's estimate

Most of the list and row conventions don't apply here: this area has no drag and drop, rows, eyes or chip lists. The UI that is here mostly uses the shared pieces already. The arrange toolbar uses PanelIconButton/PanelActionButton with short sentence-case titles, and its NumberField already commits on Enter or blur and restores on Escape, like RenameBox. ImportOverlay uses PanelActionButton, and Main's alerts are "Couldn't …" sentences. The convention gaps are local: the viewer's info panel is a hand-rolled popover (own outside-click code, a text "×", hard-coded colours, no Escape) instead of AnchoredPopover; ImportOverlay is an aria-modal with no Escape whose CSS lives in Upload.module.css; LoadingWidget uses inline styles and a deck class that matches nothing; the magic-wand hint bar uses "Click to …" copy; and one image shows different names in its card, its group lines, the legend and the viewer panel. The biggest wins are in Main.tsx and DrawingOverlay.tsx. In Main.tsx: about 100 lines of import code that is never called (onStart/onStartJpegUrl), ten splash removals that do nothing, a groupNames field that is written but never read, FileHandler's unused recall/launch-queue API (plus, if you agree, its "recent image" restore, which duplicates per-image hydration), a waypoint seed mirror that only copies the store back into itself, and four OME import paths that disagree about channel groups. In DrawingOverlay.tsx: six per-tool key handlers, eight copy-paste overlay-layer effects, and shape builders that duplicate the store's. ImageViewer takes six props that are only app-store values, passed by callers that subscribe to the whole store. Roughly 1,850 lines could go, and about 40% of that depends on a decision flagged with needsUserDecision.

| Finding | Kind | Risk | Lines | Visible | Status |
|---|---|---|---|---|---|
| [DrawingOverlay repeats itself and the store's shape builders](#shell-drawing-overlay-consolidation) | Redundancy | medium | 330 | no | Done |
| [Four OME import paths in Main that disagree on channel groups](#shell-ome-import-paths) | Redundancy | high | 220 | yes | **Needs your call** |
| [FileHandler's 'recent image' restore duplicates per-image hydration](#shell-filehandler-recent-restore) | Redundancy | medium | 150 | yes | **Needs your call** |
| [Main's waypoint 'seed mirror' copies the store back into itself](#shell-waypoint-seed-mirror) | Dead code | medium | 150 | no | **Needs your call** |
| [Developer-only localStorage switches in the shell and drawing overlay](#shell-dev-only-switches) | Dead code | low | 140 | no | **Needs your call** |
| [onStart and onStartJpegUrl are never called](#shell-dead-import-dispatchers) | Dead code | low | 104 | no | Done |
| [FileHandler API and Main props nobody uses](#shell-filehandler-dead-api) | Dead code | low | 95 | no | Done |
| [Export prompts and 'Add text' re-implement a modal](#shell-one-modal-dialog) | Shared component | medium | 80 | yes | **Needs your call** |
| [fileName/lastOmeTiffUrl state and the loadedSource fallback card](#shell-stale-filename-fallbacks) | Redundancy | medium | 70 | no | Done |
| [Main's loader-refresh paths repeat the same plumbing](#shell-main-loader-refresh-plumbing) | Redundancy | low | 65 | no | Done |
| [ImageViewer takes six props that are only app-store values](#shell-viewer-store-props) | Redundancy | low | 55 | no | Done |
| [ImageViewer: unused helper, props, re-exports and a resize hook](#shell-viewer-small-dead-code) | Dead code | low | 55 | no | Done |
| [Main and StoryPlaybackView rebuild the same viewer-layer pipeline](#shell-shared-viewer-layer-hook) | Shared component | low | 50 | no | Done |
| [LoadingWidget: five placements, inline styles and a dead deck class for one spinner](#shell-loading-widget-trim) | Redundancy | low | 40 | no | Done |
| [Viewer info panel is a hand-rolled popover](#shell-info-panel-anchored-popover) | Convention | medium | 35 | yes | Done |
| [getCursor and onHover enumerate every tool](#shell-viewer-cursor-hover-lists) | Redundancy | low | 35 | no | Done |
| [appStore.groupNames is written in three places and never read](#shell-write-only-groupnames) | Dead code | low | 34 | no | Done |
| [One image shows under different names in different places](#shell-image-display-names) | Inconsistency | low | 30 | yes | **Needs your call** |
| [NumberField behaviour re-implemented in the contrast editor](#shell-shared-number-field) | Shared component | medium | 25 | yes | Done |
| [Ten #global-loader removals that do nothing](#shell-redundant-global-loader-removals) | Dead code | low | 20 | no | Done |
| [Two copies of the viewer loading overlay, plus shell wrappers](#shell-loading-overlay-recipe) | Shared component | low | 20 | yes | **Needs your call** |
| [ImportOverlay: no Escape, borrowed CSS, native-title file name](#shell-import-overlay-dialog) | Convention | medium | 15 | yes | Done |
| [Viewport size and view state written to the store twice over](#shell-viewer-duplicate-store-writes) | Redundancy | low | 15 | no | Done |
| [Magic-wand hint bar: 'Click to…' copy and no-op styles](#shell-wand-hint-bar) | Convention | low | 14 | yes | **Needs your call** |
| [ImageArrangeToolbar: hand-written identity placement, template class, surface copy](#shell-arrange-toolbar-nits) | Convention | low | 10 | no | Done |
| [deck.gl widget stylesheet imported though no widget exists](#shell-deck-widgets-stylesheet) | Dead code | low | 3 | no | Done |
| [hiddenChannel is always true](#shell-constant-hiddenchannel-prop) | Dead code | low | 3 | no | Done |
| [Click-drawn and drag-drawn plain lines are stored differently](#shell-click-vs-drag-plain-line) | Inconsistency | low | 2 | yes | Done |

<a id="shell-drawing-overlay-consolidation"></a>
### DrawingOverlay repeats itself and the store's shape builders

`shell:drawing-overlay-consolidation` · Redundancy · risk medium · ~330 lines · not visible · convention 10

**Proposal.** Use one keydown effect that switches on activeTool. Add a `useOverlayLayer(layer)` helper (add when the layer changes, remove by id on cleanup) and use it for all eight layers. Send click-mode finishes through store builders: finalizeLasso(rectangleToPolygon(a, b)), finalizeLasso(ellipseToPolygon(a, b)) and finalizeLasso(closed points), plus an addLineShape(start, end, hasArrowHead) shared with finalizeLine; make the store's finalizeRectangle/Ellipse call the same builder. Use rectangleToPolygon for the previews and one splice helper for the polyline. Delete the fillColor juggling and the 'how' comments. Read activeTool, currentInteraction and handleLayerCreate with selectors, so the props go away. Move the file to authoring/waypoints/.

**Result (P2).** One keydown effect, and a useOverlayLayer helper for all 8 layers (it replaces onLayerCreate/handleLayerCreate). Shapes finished by clicking go through the store: finalizeLasso(rectangleToPolygon / ellipseToPolygon / the closed points) and the new addLineShape. The store's finalizeRectangle, finalizeEllipse and finalizeLine now call those too. Previews use rectangleToPolygon. One withMiddle helper replaces the three polyline splices, and the two-click state of four tools is merged into clicks + hover. The fillColor juggling and the 'how' comments are gone. activeTool and currentInteraction come from store selectors. The file moved to authoring/waypoints/. Each interaction is now handled once, so a tool change no longer replays the last click.

<details><summary>Current code and files</summary>

DrawingOverlay.tsx (1,369 lines) has: six near-identical keydown effects, one per tool (401-426, 428-450, 452-474, 476-498, 500-533, 542-557); seven copy-paste add/remove overlay-layer effects (1218-1290), plus the onLayerCreate effect (1209-1216). finalizeClickRectangle/Polygon/Ellipse/Line (203-359) rebuild the same shape objects that appStore's finalizeRectangle/Ellipse/Lasso/Line build (appStore.ts:1274-1424), and they use crypto.randomUUID instead of the store's newShapeId. Rectangle corners are computed by hand three times (206-219, 797-829) although shapeModel.rectangleToPolygon exists. The polyline 'insert the point twice in the middle' splice is pasted three times (703-735). There are four `fillColor = [...PREVIEW_LINE_COLOR, 0]` blocks next to filled:false (845-910), and arrowColor copies PREVIEW_LINE_COLOR field by field (1139-1144). Most of its 138 comment lines narrate how ('// Add event listener', '// Cleanup', '// Reset rectangle click state'). It subscribes to the whole store (49-58). Its three props (activeTool, currentInteraction, onLayerCreate) are store values threaded through WaypointAnnotationEditor's whole-store destructure (156-165, 338-344). It lives in shared/viewer/layers/ although only that authoring panel renders it.

Files: `src/components/shared/viewer/layers/DrawingOverlay.tsx`, `src/lib/stores/appStore.ts`, `src/components/authoring/waypoints/WaypointAnnotationEditor.tsx`

</details>

<a id="shell-ome-import-paths"></a>
### Four OME import paths in Main that disagree on channel groups

`shell:ome-import-paths` · Redundancy · risk high · ~220 lines · visible · **needs your call** · convention 10

**Proposal.** Write one importOme(req). It checks for duplicates; opens one loader per source (local handles or URL) under one generation and story guard; builds slices on `append ? doc.images : []`; applies the same group/palette rule for every source kind; publishes once with a fresh or appendIntensity/appendMask transition; scrapes ROIs; then saves and bumps importRevision through a tail shared with importDicomWeb. You need to decide whether a first local import should get OME-XML channel groups, as a URL import does.

<details><summary>Current code and files</summary>

onStartOmeTiff (Main.tsx:957-1036), onAppendLocalOmeTiff (1039-1141), onStartOmeTiffUrl (1193-1258) and onAppendOmeTiffUrl (1260-1335) each repeat the same steps: open loader, buildOmeImportSlice, persist handle or set the source, palette or groups, publishChannelState, ROI scrape. importOme (2218-2301) dispatches between them with its own duplicate checks, and importDicomWeb (2303-2334) repeats the save + importRevision tail. The paths behave differently. A first local import ignores OME-XML channel groups and always goes flat with the palette (1005-1009). A first URL import (1227-1237) and both append paths (1088-1094, 1298-1305) create those groups. Only the URL paths guard against a newer import or a story switch (1199-1204, 1266-1276, 1313-1315).

Files: `src/components/Main.tsx`

</details>

<a id="shell-filehandler-recent-restore"></a>
### FileHandler's 'recent image' restore duplicates per-image hydration

`shell:filehandler-recent-restore` · Redundancy · risk medium · ~150 lines · visible · **needs your call**

**Proposal.** Delete FileHandler.tsx, onRestoredOmeHandles and onStartOmeTiffRef (1337-1338). Pass `toFile` from lib/imaging/filesystem straight to Upload as onAllow, and render Content's JSX directly instead of inside the render prop (2179-2435). The line count is in addition to the filehandler-dead-api cleanup.

<details><summary>Current code and files</summary>

Per-image handles are already saved under story:<id>:image:<imageId> (lib/persistence/imageHandles.ts:14) and reopened by Main's hydration effect (Main.tsx:1788-1859). FileHandler also saves the last picked TIFF under story:<id>:img-1 (FileHandler.tsx:117-123) and restores it on mount (144-157) through onRestoredOmeHandles (Main.tsx:1549-1588). When file permission persisted, that reopens every loader a second time. When the story has no sourced images, for example after its last image was deleted, it re-imports that TIFF from scratch with empty channel groups (1576-1579). The render prop's `handles` only feeds the loadedSource label (2187-2211).

Files: `src/components/shared/FileHandler.tsx`, `src/components/Main.tsx`

</details>

<a id="shell-waypoint-seed-mirror"></a>
### Main's waypoint 'seed mirror' copies the store back into itself

`shell:waypoint-seed-mirror` · Dead code · risk medium · ~150 lines · not visible · **needs your call**

**Proposal.** Delete the mirror state, setItems/setItemsRef, the subscription and the seed effect, and cut seedWaypointConfig.ts down to the pan migration. If legacy Pan/Zoom → Bounds migration is still wanted, run it once per opened story from documentWaypoints when the viewport and image size are known. You need to decide whether that migration is still worth keeping.

<details><summary>Current code and files</summary>

Main keeps a Stories/Shapes mirror (state Main.tsx:501-507, setItems 680-686, setItemsRef 739-743) that starts empty. It is only ever filled from the document store itself (subscription 2121-2140), and then planWaypointConfigSeedTick runs on it (2097-2119). Because the mirror always equals the store, the seedStore and setShapes branches can't fire, since they need the two to differ (seedWaypointConfig.ts:77-116). syncMirror can't fire either: waypointToConfigWaypoint never emits legacy Arrows/Overlays (storeUtils.ts:634-662, 1117-1127). Only migratePan (legacy Pan/Zoom without Bounds) is left, and it only runs when waypoints change after Content mounts.

Files: `src/components/Main.tsx`, `src/lib/waypoints/seedWaypointConfig.ts`

</details>

<a id="shell-dev-only-switches"></a>
### Developer-only localStorage switches in the shell and drawing overlay

`shell:dev-only-switches` · Dead code · risk low · ~140 lines · not visible · **needs your call**

**Proposal.** Delete both switches unless you still use them: the Main effect and selector; the debug panel, its four CSS classes, the sam2DebugImages field and setter, the setSam2DebugImages calls and the debug canvas helpers (maskFloatToCanvas, saveEncodedImageForDebug, float32ArrayToCanvas). Keep the console IoU log if it's useful.

<details><summary>Current code and files</summary>

localStorage 'square_viewport_overlay' keeps the thumbnail square on permanently (Main.tsx:930-932, 949-955); the square's real use is WaypointsList's flash after saving a view (WaypointsList.tsx:335-344). localStorage 'sam2_debug' fills appStore.sam2DebugImages (useSam2.ts:373-382, 427-439; helpers in imageUtils.ts:83-150), which DrawingOverlay shows as a fixed debug panel (DrawingOverlay.tsx:62, 1321-1349; CSS 50-79; store appStore.ts:747-748, 982, 2180-2182). End users never see either.

Files: `src/components/Main.tsx`, `src/components/shared/viewer/layers/DrawingOverlay.tsx`, `src/components/shared/viewer/layers/DrawingOverlay.module.css`, `src/lib/stores/appStore.ts`, `src/lib/sam2/useSam2.ts`, `src/lib/sam2/imageUtils.ts`

</details>

<a id="shell-dead-import-dispatchers"></a>
### onStart and onStartJpegUrl are never called

`shell:dead-import-dispatchers` · Dead code · risk low · ~104 lines · not visible

**Proposal.** Delete onStart, onStartJpegUrl, jpegUrlLoadGenerationRef and the validateDocumentData import. Imports already go through importOme/importDicomWeb (2218-2334) and ConsumePendingLibraryImport.

**Result.** Already done in the working tree: onStart, onStartJpegUrl, jpegUrlLoadGenerationRef and the validateDocumentData import are gone. tsc --noUnusedLocals is clean for Main.tsx.

<details><summary>Current code and files</summary>

Main.tsx:1590-1640 `onStart` (the DICOM-WEB/OME-TIFF/JPEG-URL/OME-TIFF-URL dispatcher) is declared but never called; tsc --noUnusedLocals flags it. `onStartJpegUrl` (1143-1191) is only called from onStart. That also leaves jpegUrlLoadGenerationRef (802) and the validateDocumentData import (130) unused.

Files: `src/components/Main.tsx`

</details>

<a id="shell-filehandler-dead-api"></a>
### FileHandler API and Main props nobody uses

`shell:filehandler-dead-api` · Dead code · risk low · ~95 lines · not visible

**Proposal.** Delete onRecall, hasRecent/refreshHasRecent, the notifyRestored option, autoRestoreOnMount and the launchQueue effect. Replace handleKeys with one storageKey that Main computes (`story:${id}:img-1`). Drop OME_TIFF_HANDLE_KEYS from index.tsx and storyEditor.tsx, Main's Props type and useLaunchQueue, and createAppRouter's mainProps parameter. If filehandler-recent-restore is accepted, all of this goes with it.

**Result (I1).** onRecall, hasRecent and autoRestoreOnMount were already gone. Removed the launchQueue effect and useLaunchQueue, and replaced handleKeys with one storage key that Main computes (undefined while no story is open). Deleted OME_TIFF_HANDLE_KEYS, Main's Props type, the props on Content, LibraryOrAuthor and Main, and createAppRouter's mainProps (it now takes only the component). FileHandler.tsx is replaced by lib/persistence/useImageFileHandle.ts, which returns onAllow and restores on mount. The redundant re-put of a restored handle is gone, and restore hands over a single handle.

<details><summary>Current code and files</summary>

FileHandler returns onRecall and hasRecent (FileHandler.tsx:39-43, 55, 60-76, 94, 122, 128-142), but Main's render prop only takes { handles, onAllow } (Main.tsx:2185), and no 'Use recent' UI exists. autoRestoreOnMount (20-24, 49, 145) is never passed. useLaunchQueue (34-35, 51, 159-185) is never set by either entry (index.tsx:16-18, src/player/storyEditor.tsx:48-50), and the app has no web manifest with file_handlers, so the launchQueue consumer never registers. handleKeys is a one-element ['img-1'] array, defined in both entries and threaded through createAppRouter → Main Props (196-200) → namespacedHandleKeys (398-404) → FileHandler, which only reads [0] (56).

Files: `src/components/shared/FileHandler.tsx`, `src/components/Main.tsx`, `index.tsx`, `src/player/storyEditor.tsx`, `src/router/appRouter.tsx`

</details>

<a id="shell-one-modal-dialog"></a>
### Export prompts and 'Add text' re-implement a modal

`shell:one-modal-dialog` · Shared component · risk medium · ~80 lines · visible · **needs your call** · convention 10

**Proposal.** Generalise ImportOverlay into the app's one modal (title, body, error, footer actions as PanelActionButtons) and use it for both export prompts and for Add text. Main, which owns the prompt state, renders the prompts itself, so PlaybackModeView loses both prompt props and the .folderPrompt* CSS. You need to decide the shared look: ImportOverlay's footer row or the prompts' stacked buttons.

<details><summary>Current code and files</summary>

PlaybackModeView's export-source and export-folder prompts (PlaybackModeView.tsx:120-169, CSS 45-107) are two hand-built dialogs: raw <button>s instead of PanelActionButton, no Escape. Main threads their state in as exportFolderPrompt/exportSourcePrompt callback objects (Main.tsx:1996-2028; PlaybackModeViewProps 37-49). DrawingOverlay's 'Add text' TextEditPanel (DrawingOverlay.tsx:1352-1363; TextEditPanel.module.css:1-10) is a third, fixed-centre panel with z-index 1000 and no backdrop. ImportOverlay is already the shared modal for image and feature-table import.

Files: `src/components/shared/ImportOverlay.tsx`, `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/PlaybackModeView.module.css`, `src/components/Main.tsx`, `src/components/shared/viewer/layers/DrawingOverlay.tsx`, `src/components/shared/tools/TextEditPanel.tsx`, `src/components/shared/tools/TextEditPanel.module.css`

</details>

<a id="shell-stale-filename-fallbacks"></a>
### fileName/lastOmeTiffUrl state and the loadedSource fallback card

`shell:stale-filename-fallbacks` · Redundancy · risk medium · ~70 lines · not visible

**Proposal.** Delete fileName/lastOmeTiffUrl and all their setters, the loadedSource block, the LoadedSourceSummary type and the loaded-source card, Upload's fileName/lastOmeTiffUrl/imageLoaded/loadedSource props, and the two fallback branches of imageDisplayLabel. Key histograms by image ids only.

**Result (I1).** Deleted the fileName/lastOmeTiffUrl state and all of its setters in Main, the two fallback branches of Upload's imageDisplayLabel (and its opts parameter), and Upload's fileName/lastOmeTiffUrl props. Deleted viewerImageKey. Histograms are keyed by image id, index and span only: I removed the imageKey parameter from histogramLazy's cacheKey and ensureOmeHistogramDistributions, and Main's `if (!imageKey) return` guard (the loader-count check above it covers that case).

<details><summary>Current code and files</summary>

Main keeps fileName and lastOmeTiffUrl state (Main.tsx:745-747), sets them in about 14 places (786-793, 903-904, 967, 1031-1035, 1256-1257, 1502-1504, 1531, 1645, 1670-1674, 1838-1842) and builds loadedSource (2186-2217). Upload uses them in two places. (a) A fallback card for when loaders exist but the document has no images (Upload.tsx:444-445, 1130-1153); that only happens for one render after a story switch, and then it shows the previous story's file name. (b) imageDisplayLabel (261-285), for image 0 when it has no label and no basename; every import path sets basename. viewerImageKey (Main.tsx:1879) also folds fileName into the histogram cache key, although the image ids already identify the image.

Files: `src/components/Main.tsx`, `src/components/shared/Upload.tsx`

</details>

<a id="shell-main-loader-refresh-plumbing"></a>
### Main's loader-refresh paths repeat the same plumbing

`shell:main-loader-refresh-plumbing` · Redundancy · risk low · ~65 lines · not visible · convention 10

**Proposal.** Call syncAppStoreChannelMirrorsFromDocument in place of syncRegistryFromDocument. Drop the opts parameter and read channelGroups from the store inside. Add one withImageLoading(fallbackMessage, fn) helper for the bracket. Give applyHydratedLoaders a reconcile flag and use it from the effect.

**Result.** Already done in the working tree. syncRegistryFromDocument is replaced by syncAppStoreChannelMirrorsFromDocument. hydrateLoadersFromImages has no opts and reads channelGroups from the store (documentUrl already defaults to window.location.href in hydrateDocumentLoaders). withImageLoading(load, failure?) wraps onReplaceImage, reconnectStoryRoot, requestLoaderFileAccess, locateImage, onRestoredOmeHandles and the hydration effect. applyHydratedLoaders(result, expectedIds?) reconciles for the effect.

<details><summary>Current code and files</summary>

(a) syncRegistryFromDocument (Main.tsx:1355-1374) re-implements syncAppStoreChannelMirrorsFromDocument (documentUndo.ts:10-45). (b) All seven hydrateLoadersFromImages calls (638-641, 1383-1386, 1415-1418, 1471-1478, 1523-1526, 1563-1566, 1812-1815) pass the current doc's channelGroups and window.location.href through an opts parameter (229-234, 251-252); those equal the defaults. (c) onReplaceImage, reconnectStoryRoot, requestLoaderFileAccess, locateImage and onRestoredOmeHandles each repeat beginImageLoading / try / AbortError check / console.error / window.alert / finally endImageLoading. (d) The hydration effect re-implements applyHydratedLoaders (1823-1837 against 1342-1350).

Files: `src/components/Main.tsx`, `src/lib/stores/documentUndo.ts`

</details>

<a id="shell-viewer-store-props"></a>
### ImageViewer takes six props that are only app-store values

`shell:viewer-store-props` · Redundancy · risk low · ~55 lines · not visible

**Proposal.** Read the six values with useAppStore selectors inside ImageViewer. Delete the props, the no-handler branch, the imageProps memo and the two caller destructures. Turn Main's remaining whole-store destructures into selectors.

**Result (I1).** ImageViewer reads overlayLayers, activeTool, dragState.isDragging, hoverState.hoveredShapeId, handleOverlayInteraction and showSquareViewportOverlay with store selectors. Their props are deleted, along with createDragHandlers' no-handler branch and the optional getScreenFromWorld checks. Deleted Main's imageProps memo, its showSquareViewportOverlay selector and the overlay destructure. Main's two whole-store useAppStore() destructures are now individual selectors, and StoryPlaybackView's destructure is gone.

<details><summary>Current code and files</summary>

Both callers pass overlayLayers, activeTool, isDragging (dragState.isDragging), hoveredShapeId (hoverState.hoveredShapeId) and onOverlayInteraction (handleOverlayInteraction) from a whole-store useAppStore() destructure (Main.tsx:2085-2094 → 2378-2382; StoryPlaybackView.tsx:124-130 → 139-143). Main also passes showSquareViewportOverlay through a selector and an imageProps memo (927-929, 2068-2082). ImageViewer already reads about 20 store fields itself (441-459), declares these as props (ImageViewer.tsx:392-399, 404) and keeps a no-handler branch for them (createDragHandlers 206-214). Main's whole-store destructures (417-428 and 2085-2094) re-render Content on every store write, for example each hover while a drawing tool is active, which writes currentInteraction.

Files: `src/components/shared/viewer/ImageViewer.tsx`, `src/components/Main.tsx`, `src/components/playback/StoryPlaybackView.tsx`

</details>

<a id="shell-viewer-small-dead-code"></a>
### ImageViewer: unused helper, props, re-exports and a resize hook

`shell:viewer-small-dead-code` · Dead code · risk low · ~55 lines · not visible

**Proposal.** Delete them. Seed viewportSize with useState(() => ({ width: innerWidth, height: innerHeight })). Make the square-overlay numbers module constants with one squareSide() helper. Move the loaderEntries type import to the top of the file.

**Result.** Already done in the working tree. _isElement, the type re-exports, the zoom button props, the squareViewport* props, useWindowSize and displayName are gone. viewportSize is seeded from innerWidth/innerHeight. squareSide() and SQUARE_BORDER are module-level. The loaderEntries type import is at the top.

<details><summary>Current code and files</summary>

_isElement (ImageViewer.tsx:418-420) is unused, and tsc flags it. The type re-export block (375-383) has no importers. zoomInButton/zoomOutButton (402-403) are never read or passed. squareViewportScale/Color/BorderWidth (405-407, defaults 436-438) are never passed, and the square's side is computed twice (1011-1017, 1036-1042). useWindowSize (345-373) adds a debounced resize listener and re-renders the viewer on every window resize, but its value is only used as the initial useState seed (423, 461); the ResizeObserver in setRoot (471-491) does the real sizing. ImageViewer.displayName (1443) repeats the inferred name.

Files: `src/components/shared/viewer/ImageViewer.tsx`

</details>

<a id="shell-shared-viewer-layer-hook"></a>
### Main and StoryPlaybackView rebuild the same viewer-layer pipeline

`shell:shared-viewer-layer-hook` · Shared component · risk low · ~50 lines · not visible · convention 10

**Proposal.** Add useViewerImageLayers(loaders: StoryPlaybackLoaders, { paintExportColors, remountKey }) in lib/imaging/viewerLayers.ts. It reads the store fields itself and returns { images, loaderList, mainSettingsList, imageLayers }. Main calls it with paintExportColors: presenting and the player calls it with true. Delete useStoryPlaybackLayers, Main's previewImages effect and viewerSourceChannels memo, and useViewerLayers' store arguments.

**Result (I1).** useViewerLayers(loaders: ViewerLoaders, { paintExportColors, remountKey }) in lib/imaging/viewerLayers.ts reads channelGroups, the active group, visibilities, channelRendering and the orientation/opacity previews from the stores. It paints export colors through a private usePaintedImages, runs useSyncJpegChannelFolders, and returns { images, loaderList, mainSettingsList, imageLayers }. Main calls it with paintExportColors: presenting, the player with true. Deleted useStoryPlaybackLayers, Main's previewImages effect, viewerSourceChannels and its useSyncJpegChannelFolders call, and the hook's store arguments.

<details><summary>Current code and files</summary>

Both callers paint ungrouped export colours (Main.tsx:2031-2046 against StoryPlaybackView.tsx:106-119), run useSyncJpegChannelFolders (Main.tsx:1866-1872 against StoryPlaybackView.tsx:54-60), flatten source channels, and call useViewerLayers with the same store-derived arguments: channelGroups, activeChannelGroupId, channelVisibilities, channelGroupRowVisibilities, and channelRendering/orientation/opacity previews that the player leaves null (Main.tsx:2047-2066; StoryPlaybackView.tsx:33-73 useStoryPlaybackLayers).

Files: `src/components/Main.tsx`, `src/components/playback/StoryPlaybackView.tsx`, `src/lib/imaging/viewerLayers.ts`

</details>

<a id="shell-loading-widget-trim"></a>
### LoadingWidget: five placements, inline styles and a dead deck class for one spinner

`shell:loading-widget-trim` · Redundancy · risk low · ~40 lines · not visible · convention 10

**Proposal.** Keep the ref-driven component, since it keeps tile-loading flips from re-rendering ImageViewer, but as about 15 lines inside ImageViewer.tsx with one .tileSpinner class in ImageViewer.module.css. Delete the placement and label props, the inline styles, the deck class and layers/LoadingWidget.tsx.

**Result.** Already done in the working tree: layers/LoadingWidget.tsx is deleted. A ref-driven TileSpinner (about 15 lines) in ImageViewer.tsx uses .tileSpinner in ImageViewer.module.css, with no placement/label props, inline styles or deck class.

<details><summary>Current code and files</summary>

LoadingWidget.tsx (69 lines) offers five placements and a label prop, but its only use is placement='center' with the default label (ImageViewer.tsx:1374). Its position comes from an inline style object (LoadingWidget.tsx:39-52), not a CSS module. Its className 'deck-widget-loading' (56) matches nothing, because deck's rules need `.deck-widget.deck-widget-loading button.deck-widget-spinner`. It sits in viewer/layers/ although it isn't a layer.

Files: `src/components/shared/viewer/layers/LoadingWidget.tsx`, `src/components/shared/viewer/ImageViewer.tsx`, `src/components/shared/viewer/ImageViewer.module.css`

</details>

<a id="shell-info-panel-anchored-popover"></a>
### Viewer info panel is a hand-rolled popover

`shell:info-panel-anchored-popover` · Convention · risk medium · ~35 lines · visible · convention 8

**Proposal.** Render the panel with AnchoredPopover (role='dialog', anchored to the info button), which brings outside-click, Escape, scroll/resize close and focus return. Move AnchoredPopover.tsx to components/shared, because the viewer and the CDN player would use it too. Delete the pointerdown effect, the × button, .viewerInfoClose and the panel positioning CSS. Colour the panel with minervaTheme.surface/tokens and add minervaTheme.focusRing to the button. Give the panel tabIndex={-1} so Escape still works when it holds no control, which is the case in the author app. Optionally show the HUD names with TruncatedName. Risk: in the CDN player the portal sits outside .minerva-seal and takes the host page's font.

**Result.** Already done in the working tree. The panel is an AnchoredPopover (role=dialog, anchored to the info button) on minervaTheme.surface with --minerva-* tokens, and the info button has focusRing. One deliberate difference from the proposal: a close button (close.svg on minervaTheme.bare) is kept instead of tabIndex={-1} on the panel. AnchoredPopover only focuses its first button or input, so without a control Escape would never reach the panel in the author app. The optional TruncatedName for HUD lines was not done.

<details><summary>Current code and files</summary>

The 'Image list and resolution' panel (ImageViewer.tsx:1375-1432) has its own document pointerdown listener and ref (500-512) and a text '×' close button (1384-1391; ColorPickerPopover uses close.svg). Escape doesn't close it. CSS positions it (ImageViewer.module.css:36-53) with hard-coded colours instead of --minerva-* tokens: rgba(0,0,0,.88), #fff, rgba(255,255,255,.72/.18) at lines 47-49, 62, 73, 99-100, 108, 115, 122. The info button has no focusRing, and HUD lines are cut with an ellipsis plus a native title (89-94, 1396).

Files: `src/components/shared/viewer/ImageViewer.tsx`, `src/components/shared/viewer/ImageViewer.module.css`, `src/components/authoring/imagesTab/AnchoredPopover.tsx`, `src/components/authoring/imagesTab/MoreMenu.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`

</details>

<a id="shell-viewer-cursor-hover-lists"></a>
### getCursor and onHover enumerate every tool

`shell:viewer-cursor-hover-lists` · Redundancy · risk low · ~35 lines · not visible

**Proposal.** Write getCursor as a switch over move, text, brush and polyline/point, with one draw-tool fallback (about 10 lines). Emit hover without the guard.

**Result (P6).** getCursor switch and the dropped TOOLS guard were already in place. I also folded onHover's nested if/else and the -arrow/-text suffix branches into one setHoveredShape call, using id.replace(/-(arrow|text)$/, "") and store() in place of repeated useAppStore.getState().

<details><summary>Current code and files</summary>

getCursor (ImageViewer.tsx:1155-1185) is an 11-branch if/else. Five tools share `isDragging ? 'grabbing' : 'crosshair'`, two return 'crosshair', and 'move' plus the final fallback both return 'default'. onHover's guard (324-340) lists all eleven tool ids (the full TOOLS set), so it is always true.

Files: `src/components/shared/viewer/ImageViewer.tsx`

</details>

<a id="shell-write-only-groupnames"></a>
### appStore.groupNames is written in three places and never read

`shell:write-only-groupnames` · Dead code · risk low · ~34 lines · not visible

**Proposal.** Delete the field and its setter, updateGroupChannelLists with its calls and deps, and the setGroupNames calls in ChannelPanel and documentUndo. syncGroupState then becomes setChannelGroups.

**Result (I1).** Same change as chan:group-names-write-only.

<details><summary>Current code and files</summary>

Three places write groupNames (appStore.ts:792, 807, 971, 2168-2170): Main.updateGroupChannelLists (Main.tsx:652-659, called at 669-671, 705 and 1358, and listed in deps at 676, 721 and 1371), ChannelPanel.syncGroupState (ChannelPanel.tsx:217-226) and syncAppStoreChannelMirrorsFromDocument (documentUndo.ts:15-17, 40). Nothing reads it; lib/legacy/exhibit.ts only has an unrelated local of the same name.

Files: `src/components/Main.tsx`, `src/components/shared/channel/ChannelPanel.tsx`, `src/lib/stores/documentUndo.ts`, `src/lib/stores/appStore.ts`

</details>

<a id="shell-image-display-names"></a>
### One image shows under different names in different places

`shell:image-display-names` · Inconsistency · risk low · ~30 lines · visible · **needs your call** · convention 2

**Proposal.** Use uniqueImageDisplayLabels for the card, the legend and the viewer panel, so each image has one name everywhere, and delete imageDisplayLabel and legendLabelForImage. You need to decide whether names keep the file extension.

<details><summary>Current code and files</summary>

The Images-tab card uses Upload's imageDisplayLabel (Upload.tsx:261-285, 980): the label, else the basename with its extension ('foo.ome.tif'), else the URL leaf, the modality or 'Image N'. Group lines and chips use channelState.imageLabels, which is uniqueImageDisplayLabels (storeUtils.ts:377-405; ImagesTab.tsx:149, Groups.tsx:304, 349): the label, else the basename without its extension, with duplicates numbered 'foo (2)'. The viewer info panel also uses uniqueImageDisplayLabels (ImageViewer.tsx:117). The legend uses the label or legendLabelForImage (ChannelPanel.tsx:134, ChannelLegend.tsx:109-113): no extension and no numbering.

Files: `src/components/shared/Upload.tsx`, `src/components/shared/channel/ChannelPanel.tsx`, `src/components/shared/channel/ChannelLegend.tsx`, `src/lib/stores/storeUtils.ts`, `src/components/shared/viewer/ImageViewer.tsx`

</details>

<a id="shell-shared-number-field"></a>
### NumberField behaviour re-implemented in the contrast editor

`shell:shared-number-field` · Shared component · risk medium · ~25 lines · visible · convention 2

**Proposal.** Move NumberField to components/shared and use it for the contrast limits; its onCommit feeds commitRange together with the other limit. Every typed number then commits and cancels the same way, and the contrast editor's per-input draft state goes.

**Result (I2).** New shared/NumberField.tsx, a text input for numbers. Enter or blur commits a changed number; Escape restores and calls preventDefault, so the tab's Escape doesn't end adding. ImageArrangeToolbar's NumberField is now a small labelled Field wrapper using it (label htmlFor plus useId). In ChannelContrastEditor: the minInput/maxInput state and every setter are gone (the fields show the live, already-previewed props), along with commitFromInputs, the focus/blur editingLimitRef juggling and the unused min/max/step attributes. A limitField helper plus commitTyped clamps a typed limit to the dtype and orders it with the other limit's exact value, then calls commitRange.

<details><summary>Current code and files</summary>

ImageArrangeToolbar's NumberField (ImageArrangeToolbar.tsx:41-91) is the numeric twin of RenameBox: Enter or blur commits, Escape restores. ChannelContrastEditor's min/max limit inputs (ChannelContrastEditor.tsx:488-507, 624-643) re-implement it with focus/blur handlers and an editingLimitRef, and Escape does nothing there.

Files: `src/components/shared/viewer/ImageArrangeToolbar.tsx`, `src/components/shared/channel/ChannelContrastEditor.tsx`

</details>

<a id="shell-redundant-global-loader-removals"></a>
### Ten #global-loader removals that do nothing

`shell:redundant-global-loader-removals` · Dead code · risk low · ~20 lines · not visible

**Proposal.** Keep Main's mount effect. Delete the other removals, the isLoadingImage effect and their stale comments, such as 'Minerva Library mounts without Content…'.

**Result.** Already done in the working tree: the only #global-loader removal left is Main's mount effect. StoryPersistenceRoot's effect, the finally-block removals and the isLoadingImage effect are gone.

<details><summary>Current code and files</summary>

Main removes #global-loader when it mounts (Main.tsx:2447-2450), and Main is the router's root component (appRouter.tsx:176-178), so the splash is already gone by the time anything else runs. These removals therefore do nothing: StoryPersistenceRoot's effect (209-213), the finally blocks of onReplaceImage (916), reconnectStoryRoot (1401), requestLoaderFileAccess (1433) and locateImage (1538), onRestoredOmeHandles (1552-1555, 1573, 1580), onStart (1638), and the isLoadingImage effect (2172-2177).

Files: `src/components/Main.tsx`

</details>

<a id="shell-loading-overlay-recipe"></a>
### Two copies of the viewer loading overlay, plus shell wrappers

`shell:loading-overlay-recipe` · Shared component · risk low · ~20 lines · visible · **needs your call** · convention 10

**Proposal.** Add one loadingOverlay recipe in minervaTheme.module.css (spinner plus an optional label) and use it in both places. Write .retrieving as display:grid; place-items:center. Drop the .full div by adding overflow:hidden to .modeViewport. You need to decide whether the player's overlay also says 'Loading…' and blocks the canvas, as the author's does.

<details><summary>Current code and files</summary>

Main's import overlay (Main.tsx:2386-2391, Main.module.css:34-48) and StoryPlaybackView's imagesLoading overlay (StoryPlaybackView.tsx:150-154, StoryPlaybackView.module.css:1-9) are both 'inset 0, paper at 88%, centred spinner'. They differ in text ('Loading…' or none), z-index (20 or 2) and pointer-events (all or none). .retrieving (Main.module.css:19-26) uses five grid lines to centre 'Loading stories…'. Main's .full wrapper (Main.module.css:10-17, Main.tsx:2394-2402) repeats PlaybackModeView's .modeViewport flex column.

Files: `src/components/Main.tsx`, `src/components/Main.module.css`, `src/components/playback/StoryPlaybackView.tsx`, `src/components/playback/StoryPlaybackView.module.css`, `src/components/shared/minervaTheme.module.css`, `src/components/playback/PlaybackModeView.module.css`

</details>

<a id="shell-import-overlay-dialog"></a>
### ImportOverlay: no Escape, borrowed CSS, native-title file name

`shell:import-overlay-dialog` · Convention · risk medium · ~15 lines · visible · convention 2, 8, 10

**Proposal.** Make it a native <dialog> opened with showModal(). That gives Escape (call onCancel unless cancelDisabled), focus containment, the top layer and ::backdrop, so createPortal and the backdrop div go. Move its classes into ImportOverlay.module.css, but leave .importError where it is, since Upload uses it too. Use useId() for the title id, TruncatedName for the file name, and cx() for classes.

**Result (P3).** ImportOverlay is now a native <dialog> opened with showModal() in a layout effect. Escape → onCancel unless cancelDisabled. Top layer and ::backdrop, no portal or backdrop div. Title id from useId (titleId prop dropped). File name via TruncatedName. cx() for classes. Styles moved to the new ImportOverlay.module.css, which has its own .error rule so it no longer imports Upload.module.css; Upload keeps .importError.

**Not done.** My part is dropping titleId at the FeatureTable call site, which only works after ImportOverlay generates its own id with useId(). ImportOverlay.tsx (not owned) still requires titleId, so the call site stays for now (see followUps).

**Finished later in the run** (I2 renamed the editor file; ImportOverlay makes its own title id, and the FeatureTable call site no longer passes one).

<details><summary>Current code and files</summary>

ImportOverlay.tsx is an aria-modal dialog, used by Upload and FeatureTable, with no Escape handling and no focus containment. It is portalled with a separate backdrop div at z-index 100 (ImportOverlay.tsx:20-28). Its styles live in Upload.module.css (typeOverlay*, typeFooter, typeImport at 251-300 and 333-347), so FeatureTable's dialog depends on Upload's stylesheet. Callers pass fixed ids for aria-labelledby (titleId; Upload.tsx:1329, FeatureTable.tsx:445). The file name is cut with an ellipsis plus a native title tooltip (ImportOverlay.tsx:30-36). The card's classes are joined with a template string (29).

Files: `src/components/shared/ImportOverlay.tsx`, `src/components/shared/Upload.module.css`, `src/components/shared/Upload.tsx`, `src/components/shared/channel/FeatureTable.tsx`

</details>

<a id="shell-viewer-duplicate-store-writes"></a>
### Viewport size and view state written to the store twice over

`shell:viewer-duplicate-store-writes` · Redundancy · risk low · ~15 lines · not visible

**Proposal.** Drop the write in setRoot and the two sam2 mirror fields; have useSam2 read viewerViewState and viewerViewportSize.

**Result (I1).** Removed the setViewerViewportSize write in setRoot, plus sam2ViewState/sam2ViewportSize with their setters and both mirror writes in ImageViewer. useSam2 reads viewerViewState and viewerViewportSize; computeImageViewRect only needs zoom and target, which viewerViewState holds.

<details><summary>Current code and files</summary>

setRoot writes setViewerViewportSize (ImageViewer.tsx:480), and the viewportSize effect writes it again (807-810). Every committed camera goes to three fields (setSam2ViewState, setViewportZoom, setViewerViewState at 799-805), and the size goes to two (setSam2ViewportSize, setViewerViewportSize). Only useSam2.ts:400-415 reads sam2ViewState/sam2ViewportSize (appStore.ts:750-753, 983-984, 2184-2190), and its computeImageViewRect only needs zoom and target, which viewerViewState already holds.

Files: `src/components/shared/viewer/ImageViewer.tsx`, `src/lib/stores/appStore.ts`, `src/lib/sam2/useSam2.ts`

</details>

<a id="shell-wand-hint-bar"></a>
### Magic-wand hint bar: 'Click to…' copy and no-op styles

`shell:wand-hint-bar` · Convention · risk low · ~14 lines · visible · **needs your call** · convention 9

**Proposal.** Delete the three no-op classes and give the toast and the bar one shared .notice base that composes minervaTheme.surface. Write the copy in the action-plus-key style the tooltips use, for example 'Add (click) · Remove (Shift+click) · Confirm (Enter) · Cancel (Esc) · 2 points'.

<details><summary>Current code and files</summary>

The hint bar reads 'Click to add · Shift+Click to remove · Enter to confirm · Esc to cancel · (n points)' (DrawingOverlay.tsx:1300-1319). .hintAdd/.hintRemove/.hintConfirm (DrawingOverlay.module.css:35-39) set the colour the bar already has. .errorToast and .hintBar (1-33) repeat the same ten declarations: fixed bottom-centre, surface colours, border, radius 0, font and z-index 1000.

Files: `src/components/shared/viewer/layers/DrawingOverlay.tsx`, `src/components/shared/viewer/layers/DrawingOverlay.module.css`

</details>

<a id="shell-arrange-toolbar-nits"></a>
### ImageArrangeToolbar: hand-written identity placement, template class, surface copy

`shell:arrange-toolbar-nits` · Convention · risk low · ~10 lines · not visible · convention 10

**Proposal.** Reset with effectiveOrientation(null), use cx() for the input, and compose minervaTheme.surface on the toolbar.

**Result.** Already done in the working tree. UNPLACED is replaced by effectiveOrientation(null), the input uses cx(), and .toolbar composes minervaTheme.surface (its own border and background are removed).

<details><summary>Current code and files</summary>

The UNPLACED constant (ImageArrangeToolbar.tsx:22-29) and `commit({ ...UNPLACED, umPerPixel: undefined })` (175) spell out effectiveOrientation(null). The input's class is a template string with a conditional (68). .toolbar (ImageArrangeToolbar.module.css:14-15) re-declares minervaTheme.surface's border and background.

Files: `src/components/shared/viewer/ImageArrangeToolbar.tsx`, `src/components/shared/viewer/ImageArrangeToolbar.module.css`

</details>

<a id="shell-deck-widgets-stylesheet"></a>
### deck.gl widget stylesheet imported though no widget exists

`shell:deck-widgets-stylesheet` · Dead code · risk low · ~3 lines · not visible

**Proposal.** Delete both imports. Keep the @deck.gl/widgets package, because @deck.gl/react 9.3 declares it as a peer dependency.

**Result (P5).** Removed the `@deck.gl/widgets/stylesheet.css` import from src/player/entry.tsx. The ImageViewer import belongs to another package.

<details><summary>Current code and files</summary>

ImageViewer.tsx:14 and src/player/entry.tsx:2 import @deck.gl/widgets/stylesheet.css (about 34 KB). Its rules only target .deck-widget* and .deck-pseudo-fullscreen, plus a global @keyframes spin that nothing uses. The app never creates a deck widget: there is no `widgets` prop and no widget import.

Files: `src/components/shared/viewer/ImageViewer.tsx`, `src/player/entry.tsx`

</details>

<a id="shell-constant-hiddenchannel-prop"></a>
### hiddenChannel is always true

`shell:constant-hiddenchannel-prop` · Dead code · risk low · ~3 lines · not visible

**Proposal.** Drop the prop and pass hiddenChannel={!presenting} to ChannelPanel.

**Result (I1).** Dropped Main's hiddenChannel: true and PlaybackModeView's prop. Following P4's follow-up, ChannelPanel's prop is now `shown`: PlaybackModeView passes shown={presenting} and the player passes shown. ChannelPanel's images prop is now required, since both callers pass it.

<details><summary>Current code and files</summary>

Main always passes hiddenChannel: true (Main.tsx:1965), so PlaybackModeView's `hiddenChannel={!presenting && props.hiddenChannel}` (PlaybackModeView.tsx:21, 109) is just !presenting.

Files: `src/components/Main.tsx`, `src/components/playback/PlaybackModeView.tsx`

</details>

<a id="shell-click-vs-drag-plain-line"></a>
### Click-drawn and drag-drawn plain lines are stored differently

`shell:click-vs-drag-plain-line` · Inconsistency · risk low · ~2 lines · visible

**Proposal.** Store both as the degenerate segment. This falls out of sending click mode through the store builder in drawing-overlay-consolidation.

**Result (P2).** A plain line drawn by two clicks is now stored as the degenerate segment (via addLineShape), the same as a dragged one, and the line preview uses the same segment.

<details><summary>Current code and files</summary>

A plain line drawn by two clicks is stored as lineToPolygon(start, end, 3), a closed outline 3 µm wide (DrawingOverlay.tsx:294-297). The same line drawn by dragging is stored as arrowLineDegeneratePolygon through appStore.finalizeLine (appStore.ts:1390-1424). shapeLayers strokes either polygon at the shape's pixel width (shapeLayers.ts:229-237), so a click-drawn line shows as a double stroke when zoomed in and has a different hover/drag hit shape.

Files: `src/components/shared/viewer/layers/DrawingOverlay.tsx`, `src/lib/stores/appStore.ts`

</details>

## Cross-cutting pattern sweep (src/components, src/player)

30 findings · about 2382 lines removable by this area's estimate

The Images tab and the pieces it uses (DragDrop, TruncatedName, PanelIconButton row, MoreMenu/AnchoredPopover, ClampedChips) follow the conventions. A few things are already right app-wide: the only native drag events are window-level OS file drops (Upload.tsx:519-573, AuthorSidebar.tsx:55-66), which dnd-kit can't handle, and every in-app drag goes through DragDrop; Delete/Remove copy is correct in all live code; there is no 'Click to…' or ASCII '...' copy; and PlusIcon/TrashIcon are used almost everywhere. Outside the Images tab the conventions are mostly not applied yet. The annotations list (ItemList/LayersPanel) breaks conventions 1, 2, 3 and 5 at once. Three menus and five anchored popups re-implement MoreMenu/AnchoredPopover. The Library is the one place that hides an action until hover, using :focus-within. About ten buttons lack the shared focus ring. The biggest cuts are dead code: the player legend's editing path plus shared/tools (~220 lines), the annotation list's options that only ever take one value (~240), the unreachable JPEG-pyramid export (~430, needs your yes because a comment keeps it on purpose), and a sweep of unused props (~140). The biggest consistency wins come from shared components: move MoreMenu/AnchoredPopover to shared and use them for the menus and popups (~300 lines), use one SectionHead instead of DetailSection and the tab-strip portal (~170), rebuild annotation rows on TruncatedName, the shared eye and a grip (~100), and put dialog buttons on PanelActionButton (~100).

| Finding | Kind | Risk | Lines | Visible | Status |
|---|---|---|---|---|---|
| [Player legend's edit/add/remove path and shared/tools are dead](#cross-legend-dead-editing) | Dead code | low | 220 | no | Done |
| [Annotations list: options its only caller always sets one way](#cross-annotation-list-dead-options) | Dead code | low | 240 | no | Done |
| [Annotation rows: shared eye last, grip drag, in-place rename](#cross-annotation-rows-conventions) | Convention | medium | 100 | yes | Mostly done |
| [Hand-rolled menus → MoreMenu / AnchoredPopover, moved to shared](#cross-menus-onto-moremenu) | Shared component | medium | 200 | yes | **Needs your call** |
| [Anchored popups re-implement AnchoredPopover (position, Escape, click-away)](#cross-popups-onto-anchoredpopover) | Shared component | medium | 110 | yes | Done (F1) |
| [One SectionHead for Images, Story and waypoint detail; drop the tab-strip portal](#cross-section-heads) | Shared component | medium | 170 | yes | **Needs your call** |
| [Folder JPEG-pyramid export can't be reached from the UI](#cross-pyramid-export-dead) | Dead code | low | 430 | no | **Needs your call** |
| [Props, branches and comments that no caller uses](#cross-dead-options-sweep) | Dead code | low | 140 | no | Done |
| [Repeated and always-overridden CSS blocks](#cross-repeated-css) | Redundancy | low | 110 | no | Done (F2) |
| [Dialog shells and their buttons: one shell, PanelActionButton](#cross-dialogs-and-text-buttons) | Shared component | low | 100 | yes | **Needs your call** |
| [DrawingOverlay: six copies of the same keydown effect](#cross-drawing-escape-handlers) | Redundancy | medium | 90 | no | Done |
| [Inline icon copies → ChevronIcon and icons/](#cross-icons-and-chevrons) | Shared component | low | 70 | yes | Done (F1) |
| [Class names joined by hand instead of cx()](#cross-cx-everywhere) | Convention | low | 70 | no | Done (F2) |
| [Upload's 'loaded source' fallback card looks unreachable](#cross-upload-loaded-source-card) | Dead code | medium | 85 | no | Mostly done |
| [Attach feature table as a ⋯ item, not a captioned glyph](#cross-mask-attach-into-more) | Convention | medium | 55 | yes | **Needs your call** |
| [Every eye through ChannelVisibilitySwatch, last in the row and in tab order](#cross-eye-consolidation) | Shared component | low | 35 | yes | Done (F1) |
| [Story title rename uses its own input (no Enter, no Escape)](#cross-story-title-renamebox) | Convention | low | 30 | yes | Done |
| [Waypoint name: rename in place (F2/pencil), not in a detail-view Title field](#cross-waypoint-title-inline-rename) | Convention | medium | 30 | yes | **Needs your call** |
| [Library story delete: '×', hidden until hover, revealed via :focus-within](#cross-library-delete-hidden) | Convention | low | 25 | yes | Done |
| [Buttons with missing or duplicated focus-visible styles](#cross-focus-visible-gaps) | Convention | low | 25 | yes | Done (F2) |
| [Player nav: controls fire on mousedown only; components defined inside render](#cross-presentation-nav) | Inconsistency | medium | 25 | yes | Done |
| [Waypoint row buttons: hidden text instead of title/aria-label](#cross-waypoint-row-labels) | Inconsistency | low | 15 | yes | Done |
| [Row buttons in full ink at rest outside the Images tab; one shared quiet-row recipe](#cross-row-buttons-quiet-at-rest) | Convention | low | 10 | yes | Done (F2) |
| [Mask lines: Class-table glyph after the eye, actions one column off](#cross-mask-line-order) | Convention | low | 0 | yes | Done |
| [Annotation delete lives in the header, not on rows](#cross-annotation-row-trash) | Convention | low | 0 | yes | **Needs your call** |
| [Copy: names in tooltips, mixed table/group terms, empty-state punctuation](#cross-copy-inconsistencies) | Convention | low | 0 | yes | **Needs your call** |
| [Two selected-row looks: blue bar (groups) vs ink bar (everything else)](#cross-selected-row-look) | Inconsistency | low | 3 | yes | **Needs your call** |
| [An image's own-style channel lines have no eye](#cross-own-style-lines-eye) | Convention | low | -6 | yes | **Needs your call** |
| [Player legend: name-click visibility and a one-way '+N more'](#cross-player-legend-eyes) | Convention | low | 0 | yes | **Needs your call** |
| [Shared pieces styled from or named after feature modules](#cross-shared-pieces-in-feature-files) | Inconsistency | low | 0 | no | Done |

<a id="cross-legend-dead-editing"></a>
### Player legend's edit/add/remove path and shared/tools are dead

`cross:legend-dead-editing` · Dead code · risk low · ~220 lines · not visible

**Proposal.** Render {channelName} directly in the name slot and <div className={styles.legendRowWrap}>{coreUI}</div>. Drop the dead props and locals, the rowIdx bookkeeping and .toolbarSlot. Delete EditableText.tsx/.module.css, EditModeSwitcher.tsx, ActionButtons.tsx/.module.css and icons/minus.svg.

**Result.** Already done (same change as chan:legend-dead-edit-mode).

<details><summary>Current code and files</summary>

ChannelLegend is rendered in one place (ChannelPanel.tsx:354-360), which never passes editable, g, pushChannel or popChannel. As a result: EditableText always prints plain text (ChannelLegend.tsx:159-168, 215); EditModeSwitcher always picks the plain div (220-229, 266-272) and canPop is always false (224); defaultChannels/total/nextIdx/newChannel/onPush (35-40, 257-265) and the add-channel slot (270-272, 308, 340; .toolbarSlot CSS 34-40) render nothing; and LegendRowProps idx/g/total/editable/popChannel/updateChannel (126-143, 359-377) are unused in the row. Nothing else imports EditableText, EditModeSwitcher or ActionButtons (Push/PopUpdate/Update: 'Add channel', 'Remove channel', 'Confirm'). minus.svg is imported only by ActionButtons.

Files: `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelLegend.module.css`, `src/components/shared/tools/EditableText.tsx`, `src/components/shared/tools/EditableText.module.css`, `src/components/shared/tools/EditModeSwitcher.tsx`, `src/components/shared/tools/ActionButtons.tsx`, `src/components/shared/tools/ActionButtons.module.css`, `src/components/shared/icons/minus.svg`

</details>

<a id="cross-annotation-list-dead-options"></a>
### Annotations list: options its only caller always sets one way

`cross:annotation-list-dead-options` · Dead code · risk low · ~240 lines · not visible

**Proposal.** Collapse everything to the one configuration actually used. Drop the flags and the variant, fold .itemListCompact into the base rules, delete the markdownEditor CSS, render LayersPanel's toolbar unconditionally, and remove embeddedInScrollParent/story/storyIndex along with the props WaypointsList passes. Make CompactHeader actions-only, or delete it as part of section-heads.

**Result (P2).** Covered by the dead-modes work above: the compact rules are now the base rules, and the markdownEditor CSS and embeddedInScrollParent/story/storyIndex are gone.

<details><summary>Current code and files</summary>

ItemList has one consumer (LayersPanel.tsx:711-733). Its only caller, WaypointsList.tsx:964-968, always sets embeddedInScrollParent, so variant is always 'markdownEditor' (WaypointAnnotationEditor.tsx:329-331). The toolbarSlot is always given (WaypointAnnotationEditor.tsx:332), so hasUnifiedToolbar/noHeader are always true and headerActions is always undefined (LayersPanel.tsx:699-708, 716, 727-731). compactRows, showVisibilityToggle, visibilityToggleLeading, showExpandToggle and onItemClick are always passed. Dead as a result: ItemList's header, title and count (ItemList.tsx:199-208, 220), the branches for no onItemClick (147-160, 175-186), the trailing-eye branch (190) and the ItemListVariant type (38). In ItemList.module.css, the whole markdownEditor block repeats the base rules (13-15, 161-189, 228-231); the base .item/.itemChild/.title/.button values are always overridden by .itemListCompact (26-35, 67-70, 103-106 vs 191-226); .titleActive is a no-op (108-110); .itemRowMainStatic is unused (156-159). Also dead: LayersPanel's className/itemListVariant props (57-61, 74-75); WaypointAnnotationEditor's embeddedInScrollParent/story/storyIndex props and the effect that only runs when not embedded (145-174); the handleToolChangeLocal pass-through (238-240); the non-embedded CSS, which the embedded rules always override (WaypointAnnotationEditor.module.css:1-42); and CompactHeader's title/count branch (CompactHeader.tsx:38-43, 52, 59-80; CSS 1-28, 36-39), which only ItemList's never-rendered header reaches.

Files: `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`, `src/components/authoring/LayersPanel.tsx`, `src/components/authoring/waypoints/WaypointAnnotationEditor.tsx`, `src/components/authoring/waypoints/WaypointAnnotationEditor.module.css`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/shared/panel/CompactHeader.tsx`, `src/components/shared/panel/CompactHeader.module.css`

</details>

<a id="cross-annotation-rows-conventions"></a>
### Annotation rows: shared eye last, grip drag, in-place rename

`cross:annotation-rows-conventions` · Convention · risk medium · ~100 lines · visible · convention 1, 2, 3, 5

**Proposal.** Rebuild the row from the shared pieces, in this order: a ⋮⋮ grip (dragHandleClass + setActivatorNodeRef, as waypoint rows and channel lines have); the group chevron as a PanelIconButton row; the type icon; a TruncatedName whose children render the select button (onRename/renaming → updateShapeLabel, F2 and pencil); the brush buttons; ChannelVisibilitySwatch last. The row's buttons are quiet at rest, as in row-buttons-quiet-at-rest. Show the text preview as the existing subtitle. Delete the custom eye SVG, the .button and .itemLeadingVisibility CSS, visibilityToggleLeading, onItemDoubleClick, editingLabelId/editLabelValue and their three handlers, the second TextEditPanel, and TextEditPanel's singleLine/placeholder/showFontSize with .textInput. Builds on annotation-list-dead-options.

**Result (P2).** Rows rebuilt with a ⋮⋮ grip (dragHandleClass plus setActivatorNodeRef), the chevron as a row button, the type icon, the select button, the brushes and the eye last. The custom eye SVG, .button, .itemLeadingVisibility and visibilityToggleLeading are gone. The text preview is now the quiet second line. The Rename modal is kept, as the scope note says.

**Not done (drop TextEditPanel singleLine/placeholder/.textInput).** The Rename modal stays (pending decision), and it still needs the single-line mode.

<details><summary>Current code and files</summary>

ItemList draws its own Material-style eye SVG (ItemList.tsx:83-112) on a hand-rolled .button (ItemList.module.css:78-93, 186-189, 219-226) and puts it first in the row (visibilityToggleLeading at LayersPanel.tsx:724; ItemList.tsx:141-145; wrapper CSS 72-76). The group expand chevron uses the same .button (ItemList.tsx:162-173). The whole <li> carries the dnd-kit listeners, so a row drags from anywhere (ItemList.tsx:262-268). Renaming is a double-click that opens a centered 'Rename annotation' modal (LayersPanel.tsx:123-127, 328-345, 646-650, 751-764) through TextEditPanel's singleLine/placeholder/showFontSize options, which nothing else uses (TextEditPanel.tsx:15-21, 34-36, 43-77; .textInput CSS 42-46). Names are plain CSS-ellipsis spans with no peek (ItemList.module.css:201-208). getLayerName appends a 20-character text preview with a typed '…' to the name (LayersPanel.tsx:286-292). The brush buttons are PanelIconButton rows but in full ink at rest (LayersPanel.tsx:617-636).

Files: `src/components/shared/common/ItemList.tsx`, `src/components/shared/common/ItemList.module.css`, `src/components/authoring/LayersPanel.tsx`, `src/components/shared/tools/TextEditPanel.tsx`, `src/components/shared/tools/TextEditPanel.module.css`

</details>

<a id="cross-menus-onto-moremenu"></a>
### Hand-rolled menus → MoreMenu / AnchoredPopover, moved to shared

`cross:menus-onto-moremenu` · Shared component · risk medium · ~200 lines · visible · **needs your call** · convention 8

**Proposal.** Move MoreMenu and AnchoredPopover, with their CSS, to src/components/shared/. Give MoreMenu optional icon/title props (default ⋯/'More') and AnchoredPopover an align prop ('start' | 'end'). The story menu becomes MoreMenu(icon=MenuIcon, title 'Menu'). The Library '+' becomes MoreMenu(icon=PlusIcon) with New story / Import story / Import folder. ToolSubmenu becomes a PanelIconButton (active state, ChevronIcon caret) plus an AnchoredPopover role='menu' of menuItem buttons. Delete StoryAuthorOverflowMenu.module.css, .addWrap/.addMenu/.addTrigger, ToolSubmenu's positioning and click-away code and most of its CSS.

<details><summary>Current code and files</summary>

Three menus re-implement MoreMenu/AnchoredPopover, and none of them handles Escape, arrow keys or focus. (1) StoryAuthorOverflowMenu (StoryAuthorOverflowMenu.tsx:33-123): its own open state, useClickOutside, an absolute minervaTheme.menu and a nested 'Export story' toggle. (2) The Library '+' menu (MinervaLibraryPage.tsx:278-280, 303, 493-546): a hand-rolled 22px trigger (.addTrigger) plus .addWrap/.addMenu (MinervaLibraryPage.module.css:30-42, 54-78). (3) ToolSubmenu (ToolSubmenu.tsx:33-112): its own portal, a measure-before-paint effect that duplicates AnchoredPopover.tsx:37-48, useClickOutside, an inline caret SVG (73-90) and buttonClassName/activeClassName props that are never passed (20-21, 30-31); CSS 1-56. MoreMenu and AnchoredPopover themselves live in authoring/imagesTab/, and MoreMenu borrows .moreWrap/.moreMenu from Split.module.css:223-229.

Files: `src/components/authoring/imagesTab/MoreMenu.tsx`, `src/components/authoring/imagesTab/AnchoredPopover.tsx`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/authoring/imagesTab/Groups.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/StoryAuthorOverflowMenu.tsx`, `src/components/authoring/StoryAuthorOverflowMenu.module.css`, `src/components/library/MinervaLibraryPage.tsx`, `src/components/library/MinervaLibraryPage.module.css`, `src/components/authoring/ToolSubmenu.tsx`, `src/components/authoring/ToolSubmenu.module.css`

</details>

<a id="cross-popups-onto-anchoredpopover"></a>
### Anchored popups re-implement AnchoredPopover (position, Escape, click-away)

`cross:popups-onto-anchoredpopover` · Shared component · risk medium · ~110 lines · visible · convention 8

**Proposal.** Use the shared AnchoredPopover. For the Upload popup, store the anchor element instead of a computed position. ColorPickerPopover takes an anchor instead of a position; drop colorPickerAnchorPosition and the backdrop. The channel-group dropdown becomes role='listbox', sized to the trigger's width (widen AnchoredPopover's role type). Replace ImageViewer's effect with useClickOutside. Keep Upload's 'image was removed' check.

**Result (P3).** Upload.* part done, as one change with upload-flyout-anchoredpopover. Upload stores the anchor element instead of a computed position.

<details><summary>Current code and files</summary>

Upload's add/locate/replace popup computes its own position (Upload.tsx:313-343) and keeps its own Escape listener (428-441) and a full-screen backdrop button (1256-1289; .pointBackdrop/.pointPopup CSS 405-422). ColorPickerPopover has its own position helper (ColorPickerPopover.tsx:11-20, called at ChannelEditorPopover.tsx:322, FeatureTable.tsx:633, ChannelLegend.tsx:300, WaypointAnnotationEditor.tsx:200 and 217, with DOMRects passed up from LayersPanel.tsx:524-537), plus its own Escape effect (33-40) and backdrop (71-76; CSS 1-10). The waypoint detail's channel-group dropdown has its own pointerdown/Escape effect (WaypointsList.tsx:197-199, 235-254) and an absolute menu (864-935; CSS 395-412). ImageViewer's info panel re-implements useClickOutside (ImageViewer.tsx:501-512).

Files: `src/components/shared/Upload.tsx`, `src/components/shared/Upload.module.css`, `src/components/shared/ColorPickerPopover.tsx`, `src/components/shared/ColorPickerPopover.module.css`, `src/components/shared/channel/ChannelEditorPopover.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/authoring/waypoints/WaypointAnnotationEditor.tsx`, `src/components/authoring/LayersPanel.tsx`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/shared/viewer/ImageViewer.tsx`

</details>

<a id="cross-section-heads"></a>
### One SectionHead for Images, Story and waypoint detail; drop the tab-strip portal

`cross:section-heads` · Shared component · risk medium · ~170 lines · visible · **needs your call** · convention 10 (Images tab as reference)

**Proposal.** Move SectionHead and its .head/.sectionLabel/.fold/.count/.bare rules to shared. The Story tab gets a 'Waypoints' SectionHead with the +, as Images and Channel groups have. DetailSection becomes SectionHead. Delete CompactHeader (both files), the strip-slot provider and slot, .stripActions with the tab-row padding hack, DetailSection and the detailCollapsible* CSS.

<details><summary>Current code and files</summary>

The Images tab folds its halves with a local SectionHead (ImagesTab.tsx:62-90: chevron right/down, label, a count while folded, actions at the end). The Story tab instead portals its 'Add waypoint' + into the tab strip through CompactHeader/SidebarStripSlot (WaypointsList.tsx:610-624; CompactHeader.tsx:11-36, 59-64; AuthorSidebar.tsx:9-13, 78, 95, 109; AuthorSidebar.module.css:36-51, which includes a stale 'three titles' comment). The waypoint detail uses a third fold header, DetailSection (WaypointsList.tsx:106-138), with the chevron turned by CSS rotation and counts shown as '(n)' (CSS 268-331).

Files: `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/shared/panel/CompactHeader.tsx`, `src/components/shared/panel/CompactHeader.module.css`, `src/components/authoring/AuthorSidebar.tsx`, `src/components/authoring/AuthorSidebar.module.css`

</details>

<a id="cross-pyramid-export-dead"></a>
### Folder JPEG-pyramid export can't be reached from the UI

`cross:pyramid-export-dead` · Dead code · risk low · ~430 lines · not visible · **needs your call**

**Proposal.** Delete the pyramid path and leave the OME-TIFF and linked-URL flows; git history keeps the old code. The lib helpers stay, because exportJpegOmeTiff and importStoryFolder still use them.

<details><summary>Current code and files</summary>

ImageExporter's mode is fixed to 'remote-url' or 'jpeg-ome-tiff' (ImageExporter.tsx:334-340). A comment there says pyramids 'remain implemented below but are not user-selectable'. Main only ever starts those two modes (Main.tsx:2020, 2024, 2416, 2423). Unreachable code: the tile types and helpers (ImageExporter.tsx:31-59, 100-290), planesByImageId (308-320), the cRange state and effect and the state memo (328, 361-407), the jpeg-pyramid run effect (565-686), and Main's 'jpeg-pyramid' branches (Main.tsx:571, 595-625).

Files: `src/components/playback/ImageExporter.tsx`, `src/components/Main.tsx`

</details>

<a id="cross-dead-options-sweep"></a>
### Props, branches and comments that no caller uses

`cross:dead-options-sweep` · Dead code · risk low · ~140 lines · not visible

**Proposal.** Delete all of the above.

**Result (P1, P2).** My parts: WaypointsList read-only branches (above), WaypointContentEditor variant (already gone; caller fixed), TabBar className (TabBar now inlined), the AuthorSidebar.module.css 'three titles' comment, and the WaypointsList.module.css orphan comment (already gone). The LayersPanel part: removed the stale Cmd/Ctrl+C/V comment.

<details><summary>Current code and files</summary>

(1) WaypointsList's viewOnly is never passed (AuthorSidebar.tsx:105), so canEdit is always true. That leaves dead read-only branches at WaypointsList.tsx:50-52, 151-152, 519, 612-622, 650, 656-667 (spacer), 739-748, 766, 848, 874 and 955; SortableRow's disabled path (61-104); and CSS: the 3-column .compactRow template (17), always replaced by .compactRowEditable (23-25), .rowChevronSpacer (27-31) and the :disabled rules (263-266, 357-360). WaypointClassViews' readOnly is then always false (FeatureTable.tsx:807-809, 835, 846). (2) FileHandler's onRecall, hasRecent, refreshHasRecent and autoRestoreOnMount (FileHandler.tsx:20-24, 39-43, 49, 55, 60-76, 93-95, 121-123, 128-142) are unused: its only consumer reads { handles, onAllow } (Main.tsx:2185). (3) LoadingWidget is only used with placement='center' and no label (ImageViewer.tsx:1374; LoadingWidget.tsx:5-15, 25, 39-52). (4) WaypointContentEditor is only used as variant='detail' (WaypointsList.tsx:941; WaypointContentEditor.tsx:12-17, 23, 35, 45-46, 82-101). (5) Never passed: TabBar's className (TabBar.tsx:13, 18, 24) and PlusIcon's title (PlusIcon.tsx:3-17). ChannelGroups' channelGroups prop duplicates the store read it also does (ChannelPanel.tsx:340-345; ChannelGroups.tsx:26-38, 51). (6) Stale comments: AuthorSidebar.module.css:40 says 'three titles' but there are two tabs; LayersPanel.tsx:62 mentions Cmd/Ctrl+C/V handlers that don't exist anywhere in src; WaypointsList.module.css:92 is an orphan comment.

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/FileHandler.tsx`, `src/components/shared/viewer/layers/LoadingWidget.tsx`, `src/components/authoring/waypoints/WaypointContentEditor.tsx`, `src/components/shared/TabBar.tsx`, `src/components/shared/channel/ChannelGroups.tsx`, `src/components/shared/channel/ChannelPanel.tsx`, `src/components/shared/common/PlusIcon.tsx`, `src/components/authoring/AuthorSidebar.module.css`, `src/components/authoring/LayersPanel.tsx`

</details>

<a id="cross-repeated-css"></a>
### Repeated and always-overridden CSS blocks

`cross:repeated-css` · Redundancy · risk low · ~110 lines · not visible · convention 10

**Proposal.** Fold the contrast editor's three looks into one set of rules under one class. Keep a single nav-button reset under .navPane. Use panel.thinScrollbar. Add one loading-cover recipe and one toast recipe to minervaTheme. Compose minervaTheme.input for .field. Merge the duplicated selectors and delete the no-ops.

<details><summary>Current code and files</summary>

ChannelContrastEditor always applies .wrap + .wrapInline + .wrapCompact (ChannelContrastEditor.tsx:486), so the base and 'inline' values for --range-input-width, gap, plot and svg heights and limit-input padding/size are always overridden (ChannelContrastEditor.module.css:1-11, 22-28, 56-62, 188-197 vs 201-237). Presentation resets its nav buttons three times (.navPane button 179-199; .toolbar > button 246-266; .inlineNext > button 337-350). Thin scrollbars are re-declared instead of using panel.thinScrollbar (ChannelPanel.module.css:39-40, WaypointsList.module.css:401-412, Presentation.module.css:273). There are two copies of the loading cover (Main.module.css:34-48, StoryPlaybackView.module.css:1-9). DrawingOverlay's .errorToast and .hintBar share ten declarations (1-33), and .hintAdd/.hintRemove/.hintConfirm set the ink they already inherit (35-39). ChannelLegend's .sectionLabel (18-27) ≈ ChannelPanel's .overlaySectionLabel (52-59). ChannelGroups' .activeHeader (7-19) ≈ .activeGroupTrigger (21-39). FeatureTable's .field (83-103) re-implements minervaTheme.input. WaypointsList's .rowTitleRow .rowTitle (120-122) repeats .rowTitle, and .rowTitleRow .annotationBadge {width:auto} (138-140) is a no-op.

Files: `src/components/shared/channel/ChannelContrastEditor.tsx`, `src/components/shared/channel/ChannelContrastEditor.module.css`, `src/components/playback/Presentation.module.css`, `src/components/shared/channel/ChannelPanel.module.css`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/Main.module.css`, `src/components/playback/StoryPlaybackView.module.css`, `src/components/shared/viewer/layers/DrawingOverlay.module.css`, `src/components/shared/channel/ChannelLegend.module.css`, `src/components/shared/channel/ChannelGroups.module.css`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/shared/minervaTheme.module.css`

</details>

<a id="cross-dialogs-and-text-buttons"></a>
### Dialog shells and their buttons: one shell, PanelActionButton

`cross:dialogs-and-text-buttons` · Shared component · risk low · ~100 lines · visible · **needs your call** · convention 10

**Proposal.** Use PanelActionButton everywhere; Back gets a ChevronIcon pointing left, as PresentationRibbon has. Render both prompts with one ExportPrompt (title, body, actions[]). Use one Dialog shell: ImportOverlay with its own module, reused for the prompts and TextEditPanel. Delete .dismissButton, the .folderPromptActions button rules, .textBtn and .backButton.

<details><summary>Current code and files</summary>

Text buttons come in five styles. PanelActionButton is used in ImportOverlay.tsx:51-72, TextEditPanel.tsx:95-106 and Presentation's Back (Presentation.tsx:62-73). The others are hand-rolled: bordered .folderPromptActions buttons with their own focus outline (PlaybackModeView.tsx:128-166; CSS 86-107); bordered .dismissButton (ImageExporter.tsx:745-834; CSS 19-31); .textBtn for Show all/Hide all/Reset/Choose file again (FeatureTable.tsx:568-589, 708-716, 785-791; CSS 105-124); and a bordered .backButton (WaypointsList.tsx:811-818; CSS 198-213). PlaybackModeView renders two near-identical export prompts (120-169). There are three modal shells: ImportOverlay (styled from Upload.module.css:251-347), PlaybackModeView's .exportOverlay/.folderPrompt (45-84) and TextEditPanel's .panel (TextEditPanel.module.css:1-10).

Files: `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/PlaybackModeView.module.css`, `src/components/playback/ImageExporter.tsx`, `src/components/playback/ImageExporter.module.css`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/shared/ImportOverlay.tsx`, `src/components/shared/Upload.module.css`, `src/components/shared/tools/TextEditPanel.tsx`, `src/components/shared/tools/TextEditPanel.module.css`

</details>

<a id="cross-drawing-escape-handlers"></a>
### DrawingOverlay: six copies of the same keydown effect

`cross:drawing-escape-handlers` · Redundancy · risk medium · ~90 lines · not visible

**Proposal.** Use one effect keyed on activeTool that sends Enter and Escape to a small per-tool table of finish/cancel functions. Keep the current semantics: polyline's Escape finishes; lasso and the wand finish on Enter and cancel on Escape.

**Result (P2).** Covered by the consolidation above: one listener picks Enter/Escape per tool. A polyline's Escape still finishes it; for a clicked lasso and the wand, Enter finishes and Escape cancels; Escape cancels the two-click shapes.

<details><summary>Current code and files</summary>

Each tool has its own document keydown effect: polyline (DrawingOverlay.tsx:401-426), rectangle (428-450), line/arrow (452-474), ellipse (476-498), lasso (500-533) and magic wand (542-557). Each repeats the same isTextField guard, the add/remove-listener boilerplate and the Enter/Escape branching.

Files: `src/components/shared/viewer/layers/DrawingOverlay.tsx`

</details>

<a id="cross-icons-and-chevrons"></a>
### Inline icon copies → ChevronIcon and icons/

`cross:icons-and-chevrons` · Shared component · risk low · ~70 lines · visible · convention 10

**Proposal.** Use ChevronIcon's direction everywhere. Add icons/info.svg, browse.svg, table.svg and toc.svg and import them. Use close.svg. Make the build-info button a PanelIconButton row. Delete optimize-palette.svg.

<details><summary>Current code and files</summary>

Chevrons drawn by hand instead of ChevronIcon's direction: NavChevron (Presentation.tsx:115-139), ToolSubmenu's caret (ToolSubmenu.tsx:73-90, covered in menus-onto-moremenu), raw chevron-down.svg turned by CSS (Presentation.tsx:4, 68-71; CSS 41-51) and DetailSection's rotation (WaypointsList.module.css:309-320, covered in section-heads). Other inline glyphs: the info icon drawn twice (MinervaLibraryPage.tsx:257-262 on a hand-rolled .buildInfoButton, CSS 322-343; ImageViewer.tsx:1424-1430); '×' text close buttons (ImageViewer.tsx:1390, MinervaLibraryPage.tsx:625) although icons/close.svg exists; BrowseIcon (Upload.tsx:78-90); TableIcon (FeatureTable.tsx:96-117); the TOC glyph (Presentation.tsx:293-309). icons/optimize-palette.svg (8.9K) has no importer.

Files: `src/components/playback/Presentation.tsx`, `src/components/playback/Presentation.module.css`, `src/components/library/MinervaLibraryPage.tsx`, `src/components/library/MinervaLibraryPage.module.css`, `src/components/shared/viewer/ImageViewer.tsx`, `src/components/shared/Upload.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/icons/optimize-palette.svg`

</details>

<a id="cross-cx-everywhere"></a>
### Class names joined by hand instead of cx()

`cross:cx-everywhere` · Convention · risk low · ~70 lines · not visible · convention 10

**Proposal.** Use cx() for every className.

<details><summary>Current code and files</summary>

There are 25 '[…].filter(Boolean).join(" ")' class joins: AuthorSidebar.tsx:80-85, 124-130, 145-147, 194-199; Presentation.tsx:77-83, 101-106, 320-322, 345-347, 447-453; ChannelLegend.tsx:181-186, 193-198, 317-322, 457-462; Upload.tsx:230-236, 1177-1182 (plus 1305-1310 without the filter); TabBar.tsx:24, 34-39; PanelButtons.tsx:26-28, 52-59; ChannelVisibilitySwatch.tsx:72-75, 108-114; PlaybackModeView.tsx:86-91; ImageExporter.tsx:811-816; ChevronIcon.tsx:25-27; CompactHeader.tsx:68. There are also 66 template-literal classNames across 17 files, some with `${cond ? x : ""}` (ToolSubmenu.tsx:68, 103; ImageArrangeToolbar.tsx:68; ChannelRow.tsx:43-45, 166-168; FeatureTable.tsx:334-336; ChannelContrastEditor.tsx:578-580; ImagesTab, WaypointsList, MinervaLibraryPage and others).

Files: `src/components/authoring/AuthorSidebar.tsx`, `src/components/playback/Presentation.tsx`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/Upload.tsx`, `src/components/shared/TabBar.tsx`, `src/components/shared/panel/PanelButtons.tsx`, `src/components/shared/channel/ChannelVisibilitySwatch.tsx`, `src/components/playback/PlaybackModeView.tsx`, `src/components/playback/ImageExporter.tsx`, `src/components/shared/common/ChevronIcon.tsx`, `src/components/shared/panel/CompactHeader.tsx`, `src/components/authoring/StoryAuthorOverflowMenu.tsx`, `src/components/authoring/StoryTitleBar.tsx`, `src/components/authoring/ToolSubmenu.tsx`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/library/MinervaLibraryPage.tsx`, `src/components/shared/ImportOverlay.tsx`, `src/components/shared/channel/ChannelContrastEditor.tsx`, `src/components/shared/channel/ChannelGroups.tsx`, `src/components/shared/channel/ChannelRow.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/common/ItemList.tsx`, `src/components/shared/tools/TextEditPanel.tsx`, `src/components/shared/viewer/ImageArrangeToolbar.tsx`

</details>

<a id="cross-upload-loaded-source-card"></a>
### Upload's 'loaded source' fallback card looks unreachable

`cross:upload-loaded-source-card` · Dead code · risk medium · ~85 lines · not visible

**Proposal.** First confirm that loaders never outlive their images, for example by logging the case during a session. Then delete the card, its helpers and CSS, Main's computation, and FileHandler's handles state.

**Result (I1).** Same deletion, plus FileHandler's handles state. Instead of logging a session, I confirmed from the code that the state is transient: every import sets loaders and images together, and the hydrate effect reconciles loaders against image ids. With handles gone, FileHandler had no state left, so it became a hook (see shell:filehandler-dead-api).

**Not done (log a session first).** No dev server allowed, so I checked the code paths instead: imports set loaders and images together, and the hydrate effect drops loaders without images. The case lasts at most one render after a story switch.

<details><summary>Current code and files</summary>

Upload.tsx:1130-1152 renders a summary card when the document has no images but a loader exists. Every loader entry carries a document image id (sourceImageId), so this can only show in a transient state. Code that exists only for it: LoadedSourceSummary (Upload.tsx:92-99, 155-156), formatDims (244-249), .imageCardText/.imageCardTitle/.imageCardMeta (Upload.module.css:432-452), and Main's handleNamesLabel/loadedSource computation (Main.tsx:2186-2217, 2340), which is also the only reader of FileHandler's handles.

Files: `src/components/shared/Upload.tsx`, `src/components/shared/Upload.module.css`, `src/components/Main.tsx`, `src/components/shared/FileHandler.tsx`

</details>

<a id="cross-mask-attach-into-more"></a>
### Attach feature table as a ⋯ item, not a captioned glyph

`cross:mask-attach-into-more` · Convention · risk medium · ~55 lines · visible · **needs your call** · convention 8

**Proposal.** Give mask lines a MoreMenu with 'Attach feature table'; while loading, show it as a disabled 'Loading feature table…' item. Delete FeatureTableGlyph, FeatureTableMaskAction, the .attach* CSS and ChannelRow's maskAction prop.

<details><summary>Current code and files</summary>

A mask without a table gets a bordered 22px glyph with a 'Class table' caption under it (FeatureTableGlyph/FeatureTableMaskAction/FeatureTableAttach, FeatureTable.tsx:322-397; .attach/.attachBtn/.attachLabel CSS 1-41). It reaches the row through ChannelRow's maskAction slot and makes mask lines taller than the others. Mask lines have no ⋯, because ChannelMenu returns null for channels that aren't GMM-eligible (MoreMenu.tsx:134-140), so their ⋯ slot stays empty.

Files: `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/shared/channel/ChannelRow.tsx`, `src/components/shared/channel/ChannelEditorPopover.tsx`, `src/components/authoring/imagesTab/MoreMenu.tsx`

</details>

<a id="cross-eye-consolidation"></a>
### Every eye through ChannelVisibilitySwatch, last in the row and in tab order

`cross:eye-consolidation` · Shared component · risk low · ~35 lines · visible · convention 5

**Proposal.** Let ChannelVisibilitySwatch take children (the %) and a dim flag, so ImageEye keeps only its toggle logic; delete ImageEye.module.css. Give the eye and CursorHint their own CSS module and drop the duplicate focus rule. Move the class-row eye to the end of the row. Give Upload a slot after the actions (for example renderImageHeaderEnd) so DOM order matches visual order.

**Result (P3).** New UploadSlots.renderImageHeaderEnd, rendered after Delete in the actions cell. ImagesTab passes ImageEye through it, so DOM/Tab order is Arrange → Replace → Delete → eye. Deleted .imageEyeCell (column 5, -6px margin) and the grid's 5th column.

<details><summary>Current code and files</summary>

ImageEye re-implements the eye button just to add a '60%' label, and it has no aria-pressed (ImageEye.tsx:25-58; ImageEye.module.css:1-29 repeats .channelVisibilityButton). The shared eye and CursorHint are styled from ChannelRow.module.css (118-172), which also has a :focus-visible rule duplicating the minervaTheme.focusRing the button already carries (165-168 vs ChannelVisibilitySwatch.tsx:109). Feature-table class rows put the eye first: [eye][swatch][name] (FeatureTable.tsx:615-660). The image line's eye is visually last (grid column 5, Split.module.css:353-358) but is rendered before Arrange/Replace/Delete in the DOM (Upload.tsx:1088 vs 1089-1121), so Tab reaches it first.

Files: `src/components/authoring/imagesTab/ImageEye.tsx`, `src/components/authoring/imagesTab/ImageEye.module.css`, `src/components/shared/channel/ChannelVisibilitySwatch.tsx`, `src/components/shared/channel/ChannelRow.module.css`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/Upload.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`

</details>

<a id="cross-story-title-renamebox"></a>
### Story title rename uses its own input (no Enter, no Escape)

`cross:story-title-renamebox` · Convention · risk low · ~30 lines · visible · convention 2

**Proposal.** Use RenameBox, anchored with useNameAnchor on the title button. Its onDone runs setMetadata and saveStoryDocument. Delete draftTitle, the focus effect and .titleInput.

**Result (P1).** Same change as the story-title rename finding (Enter and Escape now work, no own input).

<details><summary>Current code and files</summary>

StoryTitleBar swaps a button for an input and commits only on blur (StoryTitleBar.tsx:32-43, 62-110; .titleInput CSS 71-78). Enter does nothing and Escape doesn't restore the old title.

Files: `src/components/authoring/StoryTitleBar.tsx`, `src/components/authoring/StoryTitleBar.module.css`

</details>

<a id="cross-waypoint-title-inline-rename"></a>
### Waypoint name: rename in place (F2/pencil), not in a detail-view Title field

`cross:waypoint-title-inline-rename` · Convention · risk medium · ~30 lines · visible · **needs your call** · convention 2

**Proposal.** Make the row name a TruncatedName whose children render a name button; the thumbnail stays a separate select target, because NamePeek's label and pencil can't sit inside a button. onRename/renaming → updateStory Name, with an empty name becoming 'Untitled waypoint'. Use TruncatedName in the detail header too. Delete the Title field, handleDetailTitleBlur and the .detailTitleInput rules.

<details><summary>Current code and files</summary>

Rows show the title as a CSS-ellipsis span with a native title tooltip, inside the row's single select button (WaypointsList.tsx:669-719; .rowTitle CSS 94-105). The detail header repeats it (819-821). Renaming happens in a labeled form field that writes to the store on every keystroke and trims or defaults on blur (763-774, 829-853; CSS 256-266).

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`

</details>

<a id="cross-library-delete-hidden"></a>
### Library story delete: '×', hidden until hover, revealed via :focus-within

`cross:library-delete-hidden` · Convention · risk low · ~25 lines · visible · convention 3, 7

**Proposal.** Use a PanelIconButton row with TrashIcon ('Delete story'), always shown and quiet at rest (see row-buttons-quiet-at-rest). Delete .scrap and the reveal rules.

**Result (P5).** Checked: the delete is already an always-shown PanelIconButton row with TrashIcon, and .scrap and the reveal rules are gone.

<details><summary>Current code and files</summary>

This is the app's only action hidden until hover. MinervaLibraryPage.tsx:614-626 renders a hand-rolled '×' button, and MinervaLibraryPage.module.css:272-301 keeps it at opacity 0 until .storyRow:hover or .storyRow:focus-within, so it stays shown after a mouse click inside the row.

Files: `src/components/library/MinervaLibraryPage.tsx`, `src/components/library/MinervaLibraryPage.module.css`

</details>

<a id="cross-focus-visible-gaps"></a>
### Buttons with missing or duplicated focus-visible styles

`cross:focus-visible-gaps` · Convention · risk low · ~25 lines · visible · convention 7

**Proposal.** Add or compose minervaTheme.focusRing on the listed buttons, and change the grip rule to .handle:is(:hover, :focus-visible). Replace the seven re-declarations with focusRing (composes).

<details><summary>Current code and files</summary>

These buttons have no minervaTheme.focusRing: Upload's drop zone (Upload.tsx:1169-1190), whose :hover thickens the border with no focus equivalent (Upload.module.css:160-163); the player legend's swatch and name buttons, where `all: unset` removes the outline entirely (ChannelLegend.tsx:179-186, 207-209; CSS 100-107), although ClassLegend's buttons do have the ring (450, 478); ItemList's eye and expand buttons (ItemList.tsx:88, 163); ImageViewer's info button and close (1384, 1415); the waypoint ⋮⋮ grip (WaypointsList.tsx:89-99), which DragDrop.module.css:22-24 inks on :hover only; and ImageExporter's buttons. Meanwhile seven modules re-declare the focusRing outline: ColorPickerPopover.module.css:48-52; ChannelRow.module.css:165-168 (redundant, since the button already has focusRing) and 195-198; MadeWithMinerva.module.css:18-21; Presentation.module.css:196-199 and 258-261; PlaybackModeView.module.css:100-103.

Files: `src/components/shared/Upload.tsx`, `src/components/shared/Upload.module.css`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelLegend.module.css`, `src/components/shared/common/ItemList.tsx`, `src/components/shared/viewer/ImageViewer.tsx`, `src/components/shared/DragDrop.module.css`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/playback/ImageExporter.tsx`, `src/components/shared/ColorPickerPopover.module.css`, `src/components/shared/channel/ChannelRow.module.css`, `src/components/playback/MadeWithMinerva.module.css`, `src/components/playback/Presentation.module.css`, `src/components/playback/PlaybackModeView.module.css`

</details>

<a id="cross-presentation-nav"></a>
### Player nav: controls fire on mousedown only; components defined inside render

`cross:presentation-nav` · Inconsistency · risk medium · ~25 lines · visible · convention 7

**Proposal.** Use one NavButton with onClick for both arrows; if focus must stay on the viewer, keep preventDefault on mousedown. Make Next and the TOC entries buttons. Drop updateGroup after checking the TOC-to-the-same-waypoint case.

**Result (P5).** Same work as presentation-nav-internals; already in place. updateGroup is gone, so the table of contents (or a contents entry) for the waypoint already showing no longer re-applies its group.

<details><summary>Current code and files</summary>

Previous/Next/TOC act on onMouseDown only (Presentation.tsx:283-292, 312-329, 337-354), so Enter and Space do nothing. The 'Next' link is a <p onMouseDown> (355-365) and table-of-contents entries are <li onMouseDown> (377-380); neither can take focus. StoryLeft and StoryRight are near-identical components re-created on every render (312-354). updateGroup (252-259, called at 265-280) re-applies the waypoint's group, which the effect at 217-231 already applies on every index change.

Files: `src/components/playback/Presentation.tsx`, `src/components/playback/Presentation.module.css`

</details>

<a id="cross-waypoint-row-labels"></a>
### Waypoint row buttons: hidden text instead of title/aria-label

`cross:waypoint-row-labels` · Inconsistency · risk low · ~15 lines · visible · convention 9

**Proposal.** Give both buttons a title and aria-label, like every other row button ('Jump to view', 'Update view'). Delete the spans and .visuallyHidden.

**Result (P1).** Covered by the row-buttons change: real title and aria-label on the row buttons, hidden spans and .visuallyHidden deleted.

<details><summary>Current code and files</summary>

The Jump to view and Update view buttons have no tooltip; their names come from visually hidden spans (WaypointsList.tsx:721-738). The badge's hidden 'N annotations' text (700-702) sits inside a button whose aria-label (672) overrides it, so screen readers never hear it. .visuallyHidden exists only for these spans (WaypointsList.module.css:167-177).

Files: `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/waypoints/WaypointsList.module.css`

</details>

<a id="cross-row-buttons-quiet-at-rest"></a>
### Row buttons in full ink at rest outside the Images tab; one shared quiet-row recipe

`cross:row-buttons-quiet-at-rest` · Convention · risk low · ~10 lines · visible · convention 3

**Proposal.** Add a minervaTheme .quietRow recipe: --control-ink set to quiet, ink on :is(:hover, :has(:focus-visible, [aria-expanded="true"])). Apply it to .imageCardRow, .chLine, the waypoint .compactRow, the annotation .item, the class .row and the Library .storyRow. Split keeps only its group-hover nuance. Delete .rowOpenDetailButton's color rules and Upload's copy of the rule.

<details><summary>Current code and files</summary>

The quiet-at-rest rule exists twice in different forms: Split.module.css:211-221 includes [aria-expanded], Upload.module.css:513-521 doesn't. It is missing elsewhere. Waypoint rows show Jump/Update view/Delete in full ink at rest (WaypointsList.tsx:720-749), while only the open-detail chevron is quiet, through its own color rules that depend on stylesheet order (WaypointsList.module.css:83-90). Annotation brush buttons are ink at rest (LayersPanel.tsx:617-636). Feature-table class eyes are ink at rest (FeatureTable.tsx:615-621).

Files: `src/components/shared/minervaTheme.module.css`, `src/components/authoring/imagesTab/Split.module.css`, `src/components/shared/Upload.module.css`, `src/components/authoring/waypoints/WaypointsList.module.css`, `src/components/shared/channel/FeatureTable.module.css`, `src/components/shared/common/ItemList.module.css`, `src/components/library/MinervaLibraryPage.module.css`

</details>

<a id="cross-mask-line-order"></a>
### Mask lines: Class-table glyph after the eye, actions one column off

`cross:mask-line-order` · Convention · risk low · ~0 lines · visible · convention 4, 5

**Proposal.** Render maskAction where the color button goes (before trailing), and pin .channelRowTrailing to the last column (grid-column: -2), as .chLine > .lineActs already is (Split.module.css:278-281).

**Result.** Already done (same change as chan:mask-row-columns).

<details><summary>Current code and files</summary>

ChannelRow renders [color] [trailing] [maskAction] (ChannelRow.tsx:184-192), and .channelRowTrailing has no column set (ChannelRow.module.css:62-68). Masks have no color button, so in an open group a mask line's ⋯/trash/eye cluster lands in the 4-column .chLines grid's palette column (Split.module.css:238), widening it for every line, and the feature-table glyph (FeatureTable.tsx:311-315) lands after the eye. Mask lines' trash and eye no longer line up with the other lines', and the eye isn't last.

Files: `src/components/shared/channel/ChannelRow.tsx`, `src/components/shared/channel/ChannelRow.module.css`

</details>

<a id="cross-annotation-row-trash"></a>
### Annotation delete lives in the header, not on rows

`cross:annotation-row-trash` · Convention · risk low · ~0 lines · visible · **needs your call** · convention 4

**Proposal.** Add a per-row PanelIconButton trash just before the eye ('Delete annotation' / 'Delete annotation group'). Then either drop the header trash (handleHeaderDeleteClick and its button, about 28 lines) or keep it for multi-selection.

<details><summary>Current code and files</summary>

Deleting annotations uses one header trash that acts on the selection (LayersPanel.tsx:557-571, 683-695: 'Delete annotation', 'Delete annotations', 'Delete annotation group'). Rows have no trash, unlike waypoint, channel-group, channel and image rows (WaypointsList.tsx:739-748; Groups.tsx:174-181, 320-328; Upload.tsx:1020-1031).

Files: `src/components/authoring/LayersPanel.tsx`

</details>

<a id="cross-copy-inconsistencies"></a>
### Copy: names in tooltips, mixed table/group terms, empty-state punctuation

`cross:copy-inconsistencies` · Convention · risk low · ~0 lines · visible · **needs your call** · convention 9

**Proposal.** Tooltips 'Delete image', 'Hide' and 'Show', with names only in aria-label. Pick one term ('feature table' or 'class table'). 'Annotation group N' as the default name. 'Edit text' for a shape's text. One form for empty states. 'Add story' on the Library '+'.

<details><summary>Current code and files</summary>

Some tooltips include names where every other tooltip names only the action: 'Delete {image}' (Upload.tsx:1025) vs 'Delete group/waypoint/story/table'; 'Hide {class}' on both the eye and the name (FeatureTable.tsx:617, 654); 'Hide {channel}' (ChannelLegend.tsx:211, 452). One thing goes by two names: the caption says 'Class table' (FeatureTable.tsx:349) but 'feature table' is used everywhere else (FeatureTable.tsx:365, 384, 448, 723; Upload.tsx:1240, 1404, 1452). Annotation groups default to the bare 'Group N' (appStore.ts:1971). 'Edit label'/'Update label' edits a shape's text, while 'Rename annotation' edits its label (LayersPanel.tsx:739, 746, 754). Empty states differ: 'No waypoints yet' (WaypointsList.tsx:630) and 'No annotations yet' (LayersPanel.tsx:717) vs 'No matches.' (ImagesTab.tsx:504). The Library '+' tooltip says 'New story' but the button opens New story / Import story / Import folder (MinervaLibraryPage.tsx:498-499).

Files: `src/components/shared/Upload.tsx`, `src/components/shared/channel/FeatureTable.tsx`, `src/components/shared/channel/ChannelLegend.tsx`, `src/components/authoring/LayersPanel.tsx`, `src/components/authoring/waypoints/WaypointsList.tsx`, `src/components/authoring/imagesTab/ImagesTab.tsx`, `src/components/library/MinervaLibraryPage.tsx`, `src/lib/stores/appStore.ts`

</details>

<a id="cross-selected-row-look"></a>
### Two selected-row looks: blue bar (groups) vs ink bar (everything else)

`cross:selected-row-look` · Inconsistency · risk low · ~3 lines · visible · **needs your call**

**Proposal.** Pick one look for selectLeft (blue, following the Images tab) and use selectLeft for .active.

<details><summary>Current code and files</summary>

A selected channel group gets the wash plus a 2px blue inset (Split.module.css:101-104). A selected waypoint, annotation or menu option gets minervaTheme.selectLeft: the wash plus a 2px ink inset (minervaTheme.module.css:89-92; used at WaypointsList.tsx:653, 915; ItemList.tsx:117; ToolSubmenu.tsx:103).

Files: `src/components/authoring/imagesTab/Split.module.css`, `src/components/shared/minervaTheme.module.css`

</details>

<a id="cross-own-style-lines-eye"></a>
### An image's own-style channel lines have no eye

`cross:own-style-lines-eye` · Convention · risk low · ~-6 lines · visible · **needs your call** · convention 5

**Proposal.** Add the shared eye after the ⋯; hiding calls toggleFromImage. The line disappears once hidden, so its eye-off state would never show, which is why this needs your call.

<details><summary>Current code and files</summary>

Lines for channels drawn in their own style end with only ChannelMenu (⋯) (ImagesTab.tsx:509-523), while group lines end with ⋯/trash/eye (Groups.tsx:171-190). The only way to hide such a channel is its chip.

Files: `src/components/authoring/imagesTab/ImagesTab.tsx`

</details>

<a id="cross-player-legend-eyes"></a>
### Player legend: name-click visibility and a one-way '+N more'

`cross:player-legend-eyes` · Convention · risk low · ~0 lines · visible · **needs your call** · convention 5, 6

**Proposal.** If the reader legend should follow the author conventions: ChannelVisibilitySwatch last on each row, quiet eye-off for hidden rows, and '+N' with a 'show fewer' chevron.

<details><summary>Current code and files</summary>

LegendRow toggles visibility when the name is clicked and dims hidden rows to 0.55 opacity (ChannelLegend.tsx:174-217). ClassLegendList does the same (443-471) and ends in '+{more} more' with no way back (474-484). ClampedChips doesn't fit here: it clamps chip rows, and these are full-width lines.

Files: `src/components/shared/channel/ChannelLegend.tsx`, `src/components/shared/channel/ChannelLegend.module.css`

</details>

<a id="cross-shared-pieces-in-feature-files"></a>
### Shared pieces styled from or named after feature modules

`cross:shared-pieces-in-feature-files` · Inconsistency · risk low · ~0 lines · not visible · convention 10

**Proposal.** Give ImportOverlay its own module, move .draggable into ChannelChip.module.css, and rename ChannelEditorPopover.tsx to ChannelEditor.tsx.

**Result (P3).** ImportOverlay now has its own module. Moving .draggable into ChannelChip.module.css was already done. The ChannelEditorPopover rename belongs to another package.

**Not done.** Renaming shared/channel/ChannelEditorPopover.tsx to ChannelEditor.tsx would break the imports in imagesTab/ImagesTab.tsx and imagesTab/Groups.tsx, which I don't own (see followUps).

**Finished later in the run** (I2 renamed the editor file; ImportOverlay makes its own title id, and the FeatureTable call site no longer passes one).

<details><summary>Current code and files</summary>

ImportOverlay, which FeatureTable.tsx:443 also uses, styles itself from Upload.module.css:251-347. ChannelEditorPopover.tsx exports ChannelEditor, which is a line, not a popover. ChannelChip imports Split.module.css only for .draggable (ChannelChip.tsx:23, 132; Split.module.css:309-311). The MoreMenu and eye cases are covered in menus-onto-moremenu and eye-consolidation.

Files: `src/components/shared/ImportOverlay.tsx`, `src/components/shared/Upload.module.css`, `src/components/shared/channel/ChannelEditorPopover.tsx`, `src/components/authoring/imagesTab/ChannelChip.tsx`, `src/components/authoring/imagesTab/ChannelChip.module.css`, `src/components/authoring/imagesTab/Split.module.css`

</details>

## Svelte Dnd Action - Release Notes

### Unreleased

Breaking: the zones are attachments ([#655](https://github.com/isaacHagoel/svelte-dnd-action/issues/655)). Svelte 5.62 deprecates `use:` actions in favour of `{@attach}`.

- `use:dndzone={{items}}` becomes `{@attach dndzone(() => ({items}))}`, `use:dragHandleZone` becomes `{@attach dragHandleZone(() => ({items}))}` and `use:dragHandle` becomes `{@attach dragHandle}`. See "Upgrading from 0.9.x" in the README.
- The zones take a function that returns their options, so a zone is created once and updated when the state that the function reads changes. They throw if given anything else, because an options object would make `{@attach}` create the zone again each time the items change, in the middle of every drag.
- `onconsider` and `onfinalize` are options, typed from the items. The zones still dispatch `consider` and `finalize` events, so `onconsider`/`onfinalize` attributes still work at runtime, but they are no longer typed.
- The `DndZoneAttributes` type is removed. `Options<T>` includes the handlers.

Breaking: Svelte 5 only, ES modules only.

- Requires svelte >= 5.29 (the peer dependency was `>=3.23.0`). Svelte 3 and 4 users can stay on 0.9.x.
- The package is ES modules only: `dist/index.js` (UMD and CommonJS) and the `require` export condition are gone. `main`, `module` and the `import` and `default` conditions all point to `dist/index.mjs`.
- The build is no longer transpiled with Babel. It ships the source's ES2020 syntax, which every browser that Svelte 5 supports runs.

Typings: `setFeatureFlag` declares its `void` return type, so projects that type-check libraries (`skipLibCheck: false`) under `strict` no longer get an implicit `any` error.

Development:

- Updated the dev dependencies to their latest versions: ESLint 10 (flat config in `eslint.config.js`), Prettier 3, Husky 9 (`.husky/pre-commit`, installed by the `prepare` script), lint-staged 17 and Cypress 16. Babel and the unused `babel-jest` were removed.
- The library is built with Vite 8's library mode, which bundles with Rolldown, instead of Rollup 2 (`vite.config.js`). `rollup`, `rollup-plugin-babel`, `rollup-plugin-copy` and `@rollup/plugin-node-resolve` are removed.
- The repository is ES modules throughout (`"type": "module"`): the Cypress, ESLint and Vite configs and the other-windows playground script are ES modules.
- Added Svelte 5 test pages (`cypress/svelte5`), type-checked with svelte-check and TypeScript 7 (through `@sveltejs/ts-content-mapper`) and built with Vite 8 against `dist/`. `cypress/integration/svelte5.spec.js` drags in them with the mouse and keyboard. `yarn test` builds the library and the pages first.
- The other-windows example is written for Svelte 5.

### [0.9.82](https://github.com/isaacHagoel/svelte-dnd-action/pull/715)

Bugfix: right-to-left (RTL) layouts.

- In a `morphDisabled` RTL zone, the drop animation lines up the right edges of the dragged and shadow elements, so a wider or narrower item no longer lands past its place and jumps. Thanks to [@nureddinhaji](https://github.com/nureddinhaji) for [#714](https://github.com/isaacHagoel/svelte-dnd-action/pull/714).
- The dragged element keeps its `direction` when `dir="rtl"` is set on a wrapper or zone rather than on `<html>`, instead of switching to left-to-right while it is dragged.
- A drag on a horizontally scrolled RTL page (`dir="rtl"` on `<html>` or `<body>`) no longer counts as leaving the document when the dragged element is over the page's left overflow.
- In a horizontal RTL list, keyboard dragging with _ArrowLeft_ moves the item toward the end of the list and _ArrowRight_ toward the start, matching the direction the item moves on screen. Vertical lists and _ArrowUp_/_ArrowDown_ are unchanged.

Bugfix: the document is always considered for auto-scroll during a pointer drag, so a page that only becomes scrollable mid-drag, or only scrolls horizontally, still scrolls (the old check compared `scrollWidth` with `clientHeight`).

### [0.9.81](https://github.com/isaacHagoel/svelte-dnd-action/pull/711)

Bugfix: create the screen-reader instructions for keyboard dragging when a dndzone is first mounted while its document is in the `interactive` state (for example while images are still loading, or in Firefox after `document.write()` + `close()` in an iframe or popup). Previously `aria-describedby` could point at instructions that did not exist.

### [0.9.80](https://github.com/isaacHagoel/svelte-dnd-action/pull/709)

Feature: support dndzones in same-origin iframes and other windows, including pointer and keyboard interaction, document-local screen-reader instructions and announcements, scrolling, and cleanup when the window closes. Thanks to [@chhoumann](https://github.com/chhoumann) for [#708](https://github.com/isaacHagoel/svelte-dnd-action/pull/708).

- Use the zone's own window for events, timers, animation frames and computed styles, so drags continue when the loading window is hidden.
- Both pointer and keyboard transfers stay within the document they started in. Lists inside an iframe or popup work normally, but neither input transfers items between documents.
- Custom screen-reader announcements accept an optional document: `alertToScreenReader(text, zone.ownerDocument)`.
- Enforce keyboard drop restrictions even when a disabled or other-type destination is focused by a click or application code.
- Restrict keyboard reordering to the grabbed item, leaving arrow keys in nested controls and unrelated items untouched.
- Exclude lists nested inside the grabbed item from destination styling and move-between-lists announcements.
- Keep mid-pointer-drag styles and classes limited to eligible destinations, including empty lists, removing the previously applied styling when options change.

### [0.9.79](https://github.com/isaacHagoel/svelte-dnd-action/pull/707)

Bugfix: keep drop-position detection accurate while list items are moving with Svelte's `animate:flip`, preventing the shadow element from becoming stuck at a previously visited position. Fixes [#706](https://github.com/isaacHagoel/svelte-dnd-action/issues/706).

### [0.9.78](https://github.com/isaacHagoel/svelte-dnd-action/pull/702)

Feature: add global `setKeyboardDragTrigger` configuration for choosing whether _Space_, _Enter_ or either key starts and stops keyboard dragging.

- Leave the unselected key completely untouched so applications can use it for actions such as opening or editing the focused item.
- Apply the setting consistently to every dndzone and drag handle, including changes made after zones have rendered.
- Keep the built-in screen-reader instruction synchronized and support trigger-aware translated instructions.

### [0.9.77](https://github.com/isaacHagoel/svelte-dnd-action/pull/698)

Feature: add `setAriaStrings` for localizing the built-in screen-reader instructions and keyboard-drag announcements.

- Override any subset of messages with formatter functions that receive item, zone, position and count context.
- Update the document-wide locale at runtime while keeping English defaults for omitted messages.
- Preserve the library's existing ARIA roles and behavior without enabling `autoAriaDisabled`.

### [0.9.76](https://github.com/isaacHagoel/svelte-dnd-action/pull/695)

Bugfix: include the originating drop-zone label in keyboard drag announcements so screen-reader users hear the list name from drag start and while reordering within the list.

### [0.9.75](https://github.com/isaacHagoel/svelte-dnd-action/pull/694)

Bugfix: keep an active keyboard drag synchronized when a consumer re-render moves or removes the grabbed item.

- Follow an item moved between same-type zones without losing focus or cross-zone keyboard navigation.
- End the drag safely if the item disappears instead of moving an unrelated item from a stale origin.
- Keep zones of other types isolated even when they use the same item id.

### [0.9.74](https://github.com/isaacHagoel/svelte-dnd-action/pull/691)

Bugfix: prevent nested `dragHandleZone` teardown during an active drag from broadcasting a stale update that can hide a real item as the shadow element.

### [0.9.73](https://github.com/isaacHagoel/svelte-dnd-action/pull/690)

Bugfix: preserve the cursor's relative grab point when a dragged element morphs again before its previous size transition completes. Size and position transitions are also synchronized when the first morph happens before delayed transition setup.

### [0.9.72](https://github.com/isaacHagoel/svelte-dnd-action/pull/689)

Bugfixes: harden drag lifecycle cleanup against timing-sensitive updates and teardown.

- Keep pointer observation tied to the exact zones being watched, including when zone types change during an animated drop.
- Cancel pending pointer and delayed-touch gestures when their owning zone is destroyed, and serialize simultaneous touch starts.
- Prevent stale animation frames from reattaching zones after drop cleanup has destroyed them.
- Make keyboard drop handling safe when event handlers synchronously destroy the focused zone.
- Destroy the wrapped dndzone when a `dragHandleZone` action is destroyed.

### [0.9.71](https://github.com/isaacHagoel/svelte-dnd-action/pull/688)

Bugfix: prevent the original-element animation-frame loop from restarting pointer observation while a drop is finalizing, avoiding an uncaught `getBoundingClientRect` error on fast animated drops. Adds defensive observer cleanup for the same race. Fixes [#687](https://github.com/isaacHagoel/svelte-dnd-action/issues/687).

### [0.9.70](https://github.com/isaacHagoel/svelte-dnd-action/pull/685)

Bugfix: stop the `keepOriginalElementInDom` animation-frame loop after a drag is finalized, preventing a delayed crash when the original element leaves the DOM.

### [0.9.69](https://github.com/isaacHagoel/svelte-dnd-action/pull/679)

Feature: Added `useCursorForDetection` option.

- Uses cursor position instead of dragged element's center for drop zone detection.
- Improves accuracy when dragging large elements over small drop targets.

### [0.9.68](https://github.com/isaacHagoel/svelte-dnd-action/pull/650)

Bugfix - dragHandleZones are now testable within playwright

### [0.9.67](https://github.com/isaacHagoel/svelte-dnd-action/pull/675)

Bugfix - very tall elements/zones detection logic fix.

### [0.9.66](https://github.com/isaacHagoel/svelte-dnd-action/pull/670)

Tiny fix to prevent an error when in Svelte 5 runes mode

### [0.9.65](https://github.com/isaacHagoel/svelte-dnd-action/pull/665)

No changes, just added a shameless plug to the Readme for github and NPM

### [0.9.64](https://github.com/isaacHagoel/svelte-dnd-action/pull/657)

Bugfix: change the handling of positioning the shadow element as the last child to support complex layouts like flex-wrap

### [0.9.63](https://github.com/isaacHagoel/svelte-dnd-action/pull/652)

Feature: Added `delayTouchStart` option to improve touch-device UX.

- Allows distinguishing quick scroll gestures from drag starts.
- Accepts **boolean** (`true` = 80 ms default) or **number** (custom delay in ms).

### [0.9.62](https://github.com/isaacHagoel/svelte-dnd-action/pull/651)

Bugfix: the dragHandle now respects the `dragDisabled` prop

### [0.9.61](https://github.com/isaacHagoel/svelte-dnd-action/pull/645)

Bugfix: Fixed an issue in `dragHandle` where clicking and releasing without dragging left `isItemsDragDisabled` as `false`, making the entire element draggable.

### [0.9.60](https://github.com/isaacHagoel/svelte-dnd-action/pull/639)

Bugfix: the touchend listener was emulating a click using the click() function and that broke when the user clicked on an SVG

### [0.9.59](https://github.com/isaacHagoel/svelte-dnd-action/pull/638)

Bugfix: fixed an issue that affected $state (for items) that was introduced by version 0.9.58

### [0.9.58](https://github.com/isaacHagoel/svelte-dnd-action/pull/636)

Svelte 5 $state users (if you store items as $state) - please skip this version!
Bugfix: when the items in the origin zone shrink in height right on drag start, the pointer would find itself outside the dragged element

### [0.9.57](https://github.com/isaacHagoel/svelte-dnd-action/pull/629)

Readme update (`on` vs `on:` handlers in Svelte 5)

### [0.9.56](https://github.com/isaacHagoel/svelte-dnd-action/pull/628)

Fixed dndzones inside an element with the 'popover' attribute

### [0.9.55](https://github.com/isaacHagoel/svelte-dnd-action/pull/626)

Fixed logic that could leave the shadow element invisible after drop if the dom wasn't yet updated to reflect the data list (rare)

### [0.9.54](https://github.com/isaacHagoel/svelte-dnd-action/pull/621)

Readme REPL links updated repl -> playground

### [0.9.53](https://github.com/isaacHagoel/svelte-dnd-action/pull/618)

Added a check to address edge cases where multiScroller is undefined when accessed on destroy

### [0.9.52](https://github.com/isaacHagoel/svelte-dnd-action/pull/610)

Fixed a bug that affected dndzone inside scrollable parents - calculated the target index incorrectly when the element was above a hidden part of the zone

### [0.9.51](https://github.com/isaacHagoel/svelte-dnd-action/pull/608)

Added the option to disable the final drop animation

### [0.9.50](https://github.com/isaacHagoel/svelte-dnd-action/pull/598)

Fixed a bug where library would crash when a store updated "considers" in local storage from another tab

### [0.9.49](https://github.com/isaacHagoel/svelte-dnd-action/pull/588)

Fixed a bug where library would crash if one of the canvas had an empty size

### [0.9.48](https://github.com/isaacHagoel/svelte-dnd-action/pull/582)

Fixed a bug where the scroller would stay active and scroll the page after drop

### [0.9.47](https://github.com/isaacHagoel/svelte-dnd-action/pull/578)

Added examples to the README (for the drag handles wrapper actions).

### [0.9.46](https://github.com/isaacHagoel/svelte-dnd-action/pull/576)

Added two wrapper actions (`dragHandleZone` and `dragHandle`) to make using drag handle easy.

### [0.9.45](https://github.com/isaacHagoel/svelte-dnd-action/pull/573)

Bug fix - calling transformDraggedElement after the element was morphed so that changes transform makes aren't overridden by the morphing.

### [0.9.44](https://github.com/isaacHagoel/svelte-dnd-action/pull/567)

Allows Svelte 5.0.0-next as peer dependency.

### [0.9.43](https://github.com/isaacHagoel/svelte-dnd-action/pull/556)

Fixes an issue on some touch devices, where attempting to drag an item causes the page to scroll.

### [0.9.42](https://github.com/isaacHagoel/svelte-dnd-action/pull/553)

Fixes that won't affect most use cases (but do affect recursive nesting).
Fixed updating the items config prior to configure being called.
Restored using the real id throughout the drag operation after the initial frame to prevent issues from implementations relying on it.
This affects the each loop key should be set up when using `data-is-dnd-shadow-item-hint` (see README).

### [0.9.41](https://github.com/isaacHagoel/svelte-dnd-action/pull/549)

The library can now scroll dropzones and any scrollable element that contains dropzones inside, including the window.
This happens when the mouse pointer is near one of the edges of a scrollable container during drag.

### [0.9.40](https://github.com/isaacHagoel/svelte-dnd-action/pull/542)

Added custom events typings with generics to support TypeScript out of the box.

### [0.9.39](https://github.com/isaacHagoel/svelte-dnd-action/pull/538)

Updated README to help set up sveltekit + typescript

### [0.9.38](https://github.com/isaacHagoel/svelte-dnd-action/pull/533)

Added fault tolerance for use cases in which the user removes the shadow item from the list (e.g zones with limited slots)

### [0.9.37](https://github.com/isaacHagoel/svelte-dnd-action/pull/532)

Added support for class instances as list items

### [0.9.36](https://github.com/isaacHagoel/svelte-dnd-action/pull/528)

Added `import` and `require` to the export block in package.json so that types are properly resolved.

### [0.9.35](https://github.com/isaacHagoel/svelte-dnd-action/pull/527)

Added an export block to package.json to remove a Svelte 5 (actually vite) warning about the deprecated "svelte" entry

### [0.9.34](https://github.com/isaacHagoel/svelte-dnd-action/pull/524)

Don't use this version please. It has a silly mistake that cause an error with Sveltekit 2

### [0.9.33](https://github.com/isaacHagoel/svelte-dnd-action/pull/499)

bugfix - now works properly inside a `<dialog>` element

### [0.9.32](https://github.com/isaacHagoel/svelte-dnd-action/pull/517)

Fixed canvas content not getting cloned on dragged node.

### [0.9.31](https://github.com/isaacHagoel/svelte-dnd-action/pull/496)

Introduce zoneItemTabindex - It allows the user to set custom tabindex to the list container items when not dragging. Can be useful if you use [Drag handles](https://github.com/isaacHagoel/svelte-dnd-action#examples-and-recipes)

### [0.9.30](https://github.com/isaacHagoel/svelte-dnd-action/pull/493)

This version introduces a way for the user to set the flipdurationms to 0, and have it actually have 0 animation (20ms or 1 frame animation). Useful for gaming
as before the 100ms minimum made it so that it was too slow.

### [0.9.29](https://github.com/isaacHagoel/svelte-dnd-action/pull/488)

This version addresses some issues around nested zones. By-default the shadow element now has a temporary id until it's dropped.
This version also adds the option to provide a hint data attribute (`data-is-dnd-shadow-item-hint`) that helps the lib optimise when there is a lot of nesting (see readme).

### [0.9.28](https://github.com/isaacHagoel/svelte-dnd-action/pull/484)

A revert of the problematic part in 0.9.27. This version is functionally equal to 0.9.26

### [0.9.27](https://github.com/isaacHagoel/svelte-dnd-action/pull/481)

PLEASE DON'T USE THIS VERSION
An unsuccessful attempt to support for dropzone being added mid-drag. It breaks in nested scenarios.

### [0.9.26](https://github.com/isaacHagoel/svelte-dnd-action/pull/476)

Readme typo fix in an example: setFeatueFlag -> setFeatureFlag

### [0.9.25](https://github.com/isaacHagoel/svelte-dnd-action/pull/473)

Made the fix that was introduced in version 0.9.23 available via feature flag but inactive by default

### [0.9.24](https://github.com/isaacHagoel/svelte-dnd-action/pull/459)

Updated readme with Svelte 4 types configuration

### [0.9.23](https://github.com/isaacHagoel/svelte-dnd-action/pull/457)

Fix morphing when within css grid

### [0.9.22](https://github.com/isaacHagoel/svelte-dnd-action/pull/410)

Fix repl examples in Readme. Add svelte >=3.23.0 as peerDependency

### [0.9.21](https://github.com/isaacHagoel/svelte-dnd-action/pull/405)

transformDraggedElement is called even if morphing is disabled and a bug that has to do with morphing is now fixed (it was moving the element before styling it)

### [0.9.20](https://github.com/isaacHagoel/svelte-dnd-action/pull/401)

update README to fix global.d.ts example

### [0.9.19](https://github.com/isaacHagoel/svelte-dnd-action/pull/382)

enhancement: DndEvent now allows the use of generics.

### [0.9.18](https://github.com/isaacHagoel/svelte-dnd-action/pull/365)

fix: if a drop zone is removed mid-drag it was causing the lib to throw errors

### [0.9.17](https://github.com/isaacHagoel/svelte-dnd-action/pull/320)

fix: dropdowns (select elements) will now maintain their value during drag

### [0.9.16](https://github.com/isaacHagoel/svelte-dnd-action/pull/356)

fixed a bug that made dropTargetClasses and dropTarget styles work incorrectly when applied to nested zones

### [0.9.15](https://github.com/isaacHagoel/svelte-dnd-action/pull/350)

made the aria support more friendly for multi-page apps (ex: SvelteKit) by having the lib lazy init and clean up the aria divs when the last instance is removed

### [0.9.14](https://github.com/isaacHagoel/svelte-dnd-action/pull/340/)

fixed an issue with items sometimes not making way for the dragged element after autoscroll

### [0.9.13](https://github.com/isaacHagoel/svelte-dnd-action/pull/331/)

fixed the typescript type for dropTargetClasses

### [0.9.12](https://github.com/isaacHagoel/svelte-dnd-action/pull/328/)

added a link example for a basic implementation of multi-drag in the README

### [0.9.11](https://github.com/isaacHagoel/svelte-dnd-action/pull/315/)

added a new option, `zoneTabIndex`, that allows to set custom tabindex in the list container.

### 0.9.10

Please do not use. It was deployed with unintended changes

### [0.9.9](https://github.com/isaacHagoel/svelte-dnd-action/pull/301)

bugfix - works properly when under shadow dom

### [0.9.7](https://github.com/isaacHagoel/svelte-dnd-action/pull/290)

bugfix - works properly now when dropFromOtherDisabled is set to true while the shadow element is in the zone

### [0.9.5](https://github.com/isaacHagoel/svelte-dnd-action/pull/271)

added a new option, `morphDisabled`, that allows to disable morphing of dragged item.

### [0.9.4](https://github.com/isaacHagoel/svelte-dnd-action/pull/274)

bug fix - not crashing when a new dnd zone is created mid drag

### [0.9.3](https://github.com/isaacHagoel/svelte-dnd-action/pull/273)

exporting `DRAGGED_ELEMENT_ID` to allow targeting the dragged element and its subtree using CSS or to fetch it with `document.getElementById`.

### [0.9.2](https://github.com/isaacHagoel/svelte-dnd-action/pull/264)

fixed a race condition that could happen under extremely rapid drag-start -> drop while spam-clicking feverishly

### [0.9.1](https://github.com/isaacHagoel/svelte-dnd-action/pull/256)

exporting `SHADOW_PLACEHOLDER_ITEM_ID` for easier filtering in recursive zones use-cases

### [0.9.0](https://github.com/isaacHagoel/svelte-dnd-action/pull/250)

added the `centreDraggedOnCursor` option to deal with zones that have large items (wide, tall or both) in them that can be dragged over much smaller items. <br/>
in these cases, having the center of the items (which is the focal point that triggers all dnd events), and the cursor be the same point makes it more intuitive to drag the large items around.

### [0.8.6](https://github.com/isaacHagoel/svelte-dnd-action/pull/231)

fixed an issue when dragging an item on top of a droppedFromItemsDisabled zone (it is treated as outside of any now, as it should)

### [0.8.4](https://github.com/isaacHagoel/svelte-dnd-action/pull/226)

fixed a keyboard related bug - it is now possible to tab back to the dragged item after tabbing to external elements mid drag

### [0.8.2](https://github.com/isaacHagoel/svelte-dnd-action/pull/221)

accessibility features now work when the library is dynamically imported (in other words, keyboard navigation now works in the REPL again).

### [0.8.1](https://github.com/isaacHagoel/svelte-dnd-action/pull/220)

Made `dropTargetClasses` when initiating drag via keyboard.

### [v0.8.0](https://github.com/isaacHagoel/svelte-dnd-action/pull/218)

Added a new option, `dropTargetClasses`, that allows adding global classes to a dnd-zone when it is a potential drop target (during drag).

### [v0.7.4](https://github.com/isaacHagoel/svelte-dnd-action/pull/213)

This release introduces a subtle change to the dragStarted event. <br />
If you are using [Dragula Copy on Drag](https://svelte.dev/playground/924b4cc920524065a637fa910fe10193?version=3.31.2), you will need to update your consider handler (add 1 line of code to remove the newly added shadow placeholder, see linked REPL). <br />
Same goes for the [crazy nesting](https://svelte.dev/playground/fe8c9eca04f9417a94a8b6041df77139?version=3.31.2) example <br />
Starting with this version, the initial consider event (dragStarted) places a placeholder item with a new id instead of the dragged item in the items list (old behaviour: removing the dragged item from the list altogether). The placeholder is replaced with the real shadow element (the one that has the same id as the original item) in the next event (basically instantly).
This change makes the initial behaviour of large items (relative to their peers) much smoother.

### [v0.7.0](https://github.com/isaacHagoel/svelte-dnd-action/pull/202)

All the changes in this release only affect pointer (mouse/ touch) based drag and drop operations.
It changes some default behaviours (for the better).

- When an element is being dragged outside of any dnd zone, the placeholder element now appears in the original dnd zone in the original index and indicates where the element would land if dropped. This was added for better UX and to address single sortable list use cases.
- This change includes the introduction of two new triggers, that can be intercepted by the `consider` handler: `DRAGGED_LEFT_ALL` which fires when the placeholder is added to the origin dndzone, and `DRAGGED_ENTERED_ANOTHER` which fires when the placeholder is removed from the origin dnd zone.
- When drag starts - the library now locks the minimum width and height of the origin dropzone for the duration of the drag operation. This is done in order to prevent the container from shrinking and growing jarringly as the element is dragged around. This is especially helpful when the user drags the last element, which in previous versions could make the dndzone shrink underneath such that the dragged element wasn't over it anymore.

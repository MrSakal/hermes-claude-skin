# Changelog

All notable changes to this project are documented here.

## Unreleased

## [1.0.0-beta.5] - 2026-12-03

- The water backdrop draws in a background worker, so its frames no longer hold up clicks, typing or scrolling: the window's main work while it shows dropped from about 37% of a core to under 2%. It looks and moves as before.
- The side panel's expand button has a 20px glyph like the other bar buttons, instead of filling its button.
- Session details (☰) steps out of the bar while a pane is expanded to the whole window, and comes back with "Show session".

## [1.0.0-beta.4] - 2026-12-01

- The side panel's **+** opens two new panes, as in Claude: **Side chat** asks a question about the session without touching the conversation (Hermes' `/btw`; its answer stays out of the transcript), and **Background tasks** lists the session's running and finished subagents and background commands, with their details and a Stop for a running command.
- Side chat, Background tasks and their tabs belong to one session: another session shows its own, and they come back after a restart. They are kept small (the 30 most recent sessions, 50 entries each, about 256 KB in all) and a session not opened for 30 days is forgotten.
- Two more panes in the side panel's **+** list: **Plan** shows the checklist of the session's latest todo card with its done count, and **Runs** lists the session's tool runs and background commands with their time and state.
- A **Transcript style** setting, **Default** or **Terminal**: Terminal sets the conversation in monospace in a centred column, with "> " before your messages and no bubbles. It is on the settings page and in Claude's search.
- The **+** list has no checkmarks: picking an open pane brings it to the front, picking Terminal opens another terminal and Browser another tab.
- Closing the last tab of the side panel leaves the empty panel with its pane list, instead of closing the panel.
- Session details' Context shows the model's whole window ("19% used, 193.7k / 1M"), each part's share of it and the free space, when Hermes reports no live window of its own.
- With the side panel open, the session details button opens and closes on a real click again.
- The pane toggles stay in the top bar while the Browser (or any right pane) is open, instead of dropping into the pane's tab row.
- Composer follows Claude desktop's card: the text on top, a button row inside the card below it (80px empty). Left: +, dictation, voice conversation, the approval mode (Smart); right: model, effort, context ring, then Send/Stop (Queue beside it). The detached corner chevrons on the waveform and microphone are gone (their menus still open on hover), as is the hidden 28px slot beside the waveform; an unused (0%) context ring is not shown; in a narrow column the compact model button shows its icon.
- The sidebar opens at 288px and drags between 200 and 420px, as Claude desktop does.
- The scroll-to-bottom button is a 28px secondary icon button; menu rows have 4px 12px padding; the landing greeting is 22/28; the Changes toggle is hidden on the landing page (no session to diff).
- Sidebar: a session kept open in the background no longer gets a row fill (only the active row does); a collapsed date group shows its chevron; stacked update rows have a 4px gap.
- The Changes pane's ⋮ menu button is vertical like every other pane's.

- Bar glyphs are 20px in the 28px bar buttons; the pane toggles sit on the bar centre also while Terminal, Changes or Files is open; a pinned prompt sticks below the bar instead of over the title; the pet lets clicks through to a control it floats over (the composer's add-context button in a narrow column). The More row is a 32px, 14px row like the other nav rows.
- Sizes follow Claude Code now. The top bar and every pane header (Files, Changes, Terminal, Browser, plugin panes, the sidebar header) are 45px high, and every button in them, Hermes' own and plugins', is 28x28 with an 8px corner and 4px gaps.
- Sessions / Bots is a 70x28 switch like Claude's chat / code switch. Group headers (Pinned, Sessions, a date) are 28px high with their buttons shown on hover or focus, session rows end in a 24px menu button, and nav rows put the icon and label 8px and 36px in.
- Every menu has 14px corners, 6px padding and 28px rows with 4px 12px padding; separators stop 10px short of the edges.
- One scrollbar everywhere: thin, always shown, 10px wide, no arrow buttons.
- Composer: 15px text on a 21px line, 28x28 buttons with 8px corners and 20px icons. The model and effort pills are rounded as one shape and share one focus ring.
- Table headers and cells share a 20px line height; icon buttons are 6px (24px and smaller) or 8px (28px) round everywhere.
- The collapsed status bar no longer leaves anything below the window or a 1px scroll overflow.
- The skin's settings have a page under **Settings ▸ Plugins ▸ Claude Skin**, with sub-pages for the Files, Terminal and Changes card options. It changes the same settings as the search rows and the cards' ⋮ menus, and each shows a change made in the other.
- Hermes' controls the skin restyles or works with (tab Close and Minimize, the browser's address bar, voice and send buttons, New terminal, session search and others) are now found in every language Hermes shows, not only in English and partly French.
- The skin keeps its settings in the plugin storage Hermes gives it. Settings saved by an earlier version are copied there once, the first time this version runs, and the old keys stay as they were.
- The ASCII backdrop is the water alone, switched **On** (the default) or **Off**: the seasonal, holiday and New Year scenes are gone. A scene picked before shows the water; Off stays off. The greeting still follows the time of day, the season and the holidays.
- The water backdrop uses less CPU between its frames, most on high-refresh displays; it looks and moves exactly as before.
- Scrolling a long conversation costs the skin less work: changes Hermes makes while scrolling that no skin rule reads no longer re-check the skin's layout marks.
- Buttons other plugins put in the titlebar are no longer covered by the skin's header and can be clicked again.
- A pane that no plugin registers no longer leaves an empty button in the header.
- The account menu opens Hermes' **Command Center**, with its shortcut beside it.
- With the Claude look off, Hermes looks like Hermes again: model menu rows, the sidebar arrows, the voice hover and the header tooltips no longer change it.
- In a file edit, the **Done** and **Preview** buttons keep their tooltips.
- The edit banner above the composer is styled in every split pane, not only the first.
- On a touch screen the sidebar toggle and its arrows stay fully visible instead of waiting for a hover.
- When a history preview's request fails, the next preview asks Hermes again instead of staying empty.
- Updates: a beta published without GitHub's pre-release flag is no longer offered to stable builds; retrying after a failed update keeps the receipt and backup it reported; no unused staged copy is written next to the plugin; a release file with a byte order mark verifies after the reload; and a newer release further down the release list is found once the list scrolls.

## [1.0.0-beta.3] - 2026-11-05

Fixes.

- In-app updates install again. The update check read the version from the downloaded file in a form the shipped build no longer has, so every update stopped with "Update didn't complete".
- A build of 1.0.0-beta.1 or beta.2 cannot update itself to this one (it carries the old check): install this release by hand once, as in the README; later updates work from inside Hermes.

## [1.0.0-beta.2] - 2026-11-04

Fixes.

- With the browser or Files open, the titlebar buttons on the right can be clicked again; the window still moves from the band above the pane.
- The browser and Files side by side no longer pull each other's width back and forth, which made the panes jump and slowed the whole window.
- Released under the MIT license.

## [1.0.0-beta.1] - 2026-11-03

First beta.

- Claude's look across the whole of Hermes Desktop: sidebar, header, composer, transcript, tool steps, Changes, side panes, menus, dialogs, tooltips, toasts and updater, with Claude's comfortable sizes and type.
- Steps between two pieces of text fold under one line ("Edited plugin.js, ran 2 commands") that opens into a card of the steps; file edits come folded and show their diff as Claude's card. A reply that streams around a tool call keeps the step line 16px under its text and does not jump when it settles.
- Claude's search on Ctrl+K: Hermes' command palette rows, Hermes actions and the skin's settings in one place.
- Seasonal ASCII backdrop, the default: spring, summer, autumn and winter scenes, Halloween, Christmas and New Year fireworks; the empty session's greeting and mark follow it.
- Claude's folded sidebar (hover to peek, click to dock), a draggable sidebar width, and header buttons for every docked plugin pane. In a narrow window the sidebar slides over the chat at its full width, with the same header row (toggle, arrows, chat / bot switch).
- The composer, titlebar tools and sidebar search keep their look in every Hermes language.
- In-app updates from this repository's releases, checked by size and SHA-256 before install, with a rollback copy. A beta build is offered the next beta and the stable release; a stable build only stable releases.
- Light on start and while streaming: a streamed token re-checks only its own turn, and a thread's steps are placed in one layout pass. The shipped plugin is about 730 KB.

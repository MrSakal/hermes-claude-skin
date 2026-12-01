# Settings and uninstall

[Back to the README](../README.md)

## Settings

The skin's settings have a page of their own in Hermes: **Settings ▸ Plugins ▸ Claude Skin**. The page holds the settings below, and its **Files**, **Terminal** and **Changes** pages hold the options of those cards' ⋮ menus. A change there takes effect at once and is the same setting the search row and the ⋮ menus change. Hermes builds without plugin settings pages do not show the page; everything else works as before.

Every setting also lives in Claude's search: click **Search** in the sidebar or press **Ctrl+K** (⌘K on macOS), type part of its name and press Enter. The row switches to its next value in place and the search stays open. The same search also finds sessions, projects and every row of Hermes' own command palette, under that palette's groups. A row that opens a list of its own, such as **Change theme**, carries on in Hermes' palette, and **Ctrl+P** opens Hermes' palette directly. Each choice is saved on this computer, in the plugin storage Hermes gives the skin; settings saved by an earlier version are carried over the first time this version runs.

### Composer width

**Claude Skin: Composer width** steps through **Claude → Claude +20 % → Claude +40 % → Hermes**.

- **Claude**, the default, is a 768px reading column.
- **Claude +20 %** and **Claude +40 %** are 921.6px and 1075.2px.
- **Hermes** gives the composer and the conversation Hermes' own full width.

The Claude widths shrink to fit a narrow pane and keep at least 16px at each side. A floating or popped-out composer always keeps Hermes' width, and the `+` menu above the composer follows whichever width is in use.

### Pinned user messages

**Claude Skin: Pinned user messages** is **Hermes** or **Off**. With **Hermes**, your latest message sticks to the top of the conversation as it scrolls, as Hermes does it. With **Off**, it scrolls away with everything else.

### Clean transcript

**Claude Skin: Clean transcript** is **Off** by default.

With **On**, a turn shows everything while it runs. Once its final answer is in, the skin folds away what led there: finished tool calls, thinking, changed-file lists, system notices and in-between replies. Your messages, final answers, images, artifacts and alerts always stay. When the skin cannot tell a final answer from an in-between reply, which can happen with older messages loaded through **Show previous messages**, it leaves the message showing.

### ASCII backdrop

**Claude Skin: ASCII backdrop** is **On** by default, or **Off**. The backdrop shows only behind a new, empty session.

- **On** draws the water: a grid of faint glyphs lit like light through moving water; a click drops a ripple into it. The greeting's mark turns into a drop.
- **Off** leaves the empty session plain, with Claude's Spark beside the greeting.

A scene picked in an earlier version (Seasonal, a season or a holiday) shows the water; **Off** stays off.

### Greeting

A new, empty conversation greets you with a fresh line each time, in English: a plain one ("Where should we start?"), one for the time of day ("Good evening"), one for the season, or, in their week, one for Halloween, Christmas or New Year ("One more before midnight?"). The line stays put for that conversation.

To be greeted by name, run **Claude Skin: Your name**, type the name and press Enter (or **Save**). **Clear** removes it, and Escape leaves it as it was. Hermes does not know your name, so the skin keeps it on this computer only.

## The history rail

The ticks beside the conversation are quieter and spaced further apart, follow the theme, and grow under the pointer. The rail hides when the chat pane is 862px wide or less. Hovering a tick previews that exchange; when the skin cannot match an older turn to its answer for sure, the preview shows only the question. Clicks, the keyboard and scrolling work as in Hermes.

## Supported Hermes builds

Claude Skin is made for the Hermes Desktop layout of September 2026 and later.

## Uninstall

Turn **Claude Skin** off under **Capabilities → Plugins** and delete its folder:

```sh
rm -rf "${HERMES_HOME:-$HOME/.hermes}/desktop-plugins/claude-chat-look"
```

On Windows, in PowerShell:

```powershell
Remove-Item -Recurse -Force (Join-Path $HOME ".hermes\desktop-plugins\claude-chat-look")
```

If Hermes still shows it, run **Reload desktop plugins**.

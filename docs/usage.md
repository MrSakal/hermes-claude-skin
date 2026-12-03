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

### Transcript style

**Claude Skin: Transcript style** is **Default** or **Terminal**; **Default** is the default.

With **Terminal**, the conversation is set in the monospace font, 13px, in a centred column up to 960px wide. Your messages start with "> " and have no bubble, and thinking lines are dimmed and italic.

### ASCII backdrop

**Claude Skin: ASCII backdrop** is **On** by default, or **Off**. The backdrop shows only behind a new, empty session.

- **On** draws the water: a grid of faint glyphs lit like light through moving water; a click drops a ripple into it. The greeting's mark turns into a drop.
- **Off** leaves the empty session plain, with Claude's Spark beside the greeting.

A scene picked in an earlier version (Seasonal, a season or a holiday) shows the water; **Off** stays off.

### Greeting

A new, empty conversation greets you with a fresh line each time, in the language Hermes shows (see Languages below; the examples here are English): a plain one ("Where should we start?"), one for the time of day ("Good evening"), one for the season, or, in their week, one for Halloween, Christmas or New Year ("One more before midnight?"). The line stays put for that conversation.

To be greeted by name, run **Claude Skin: Your name**, type the name and press Enter (or **Save**). **Clear** removes it, and Escape leaves it as it was. Hermes does not know your name, so the skin keeps it on this computer only.

### Files, Terminal and Changes

Each of the three pages lists the options of its card's ⋮ menu. The menu and the page show the same setting, so a change in one shows in the other at once.

**Files**

| Option | Default | Choices |
| --- | --- | --- |
| File tree position | Automatic | Automatic, Left, Right |
| Preview tabs | On | On, Off |
| Auto save | On | On, Off |
| Tab key indents | On | On, Off (Tab then leaves the editor) |
| Word wrap | On | On, Off |
| Indent guides | On | On, Off |
| Show whitespace | Off | On, Off |
| Scroll past end | Off | On, Off |
| Tab size | 4 | 2, 4, 8 |

**Terminal**

| Option | Default | Choices |
| --- | --- | --- |
| Cursor style | Block | Block, Bar, Underline |
| Blink cursor | On | On, Off |
| Copy on select | Off | On, Off |
| Scrollback | 10,000 lines | 1,000, 5,000, 10,000 lines |

**Changes**

| Option | Default | Choices |
| --- | --- | --- |
| File list position | Automatic | Automatic, Left, Right |
| Group files by folder | Off | On, Off |
| Separate test, build, and generated files | Off | On, Off |
| Side by side | Off | On, Off |
| Word wrap | On | On, Off |
| Highlight changed words | On | On, Off |
| Hide whitespace changes | Off | On, Off |
| Hermes view | Off | On, Off |

The Changes card only shows changes. With **Hermes view** on, Hermes' own Review comes back under the card's header, with its staging, commit and push.

## The history rail

The ticks beside the conversation are quieter and spaced further apart, follow the theme, and grow under the pointer. The rail hides when the chat pane is 862px wide or less. Hovering a tick previews that exchange; when the skin cannot match an older turn to its answer for sure, the preview shows only the question. Clicks, the keyboard and scrolling work as in Hermes.

## Side panel

The **+** in the side panel lists its panes in this order: Changes, Browser, Files, Terminal, Side chat, Background tasks, Plan and Runs. Picking an open pane brings it to the front; picking Terminal or Browser opens another terminal or tab. The shortcuts the list shows are Hermes' own, and a key you rebind in Hermes shows there.

- **Side chat** asks a question about the session through Hermes' `/btw`. The answer comes from what the session already knows and is not written to the transcript. It needs a started session.
- **Background tasks** lists the session's running and finished subagents and background commands; a running command has a Stop.
- **Plan** is the checklist from the session's latest todo card, with how many items are done.
- **Runs** lists the session's tool runs and background commands, with their time and state.
- **Changes** and **Files** need a session with a folder. Changes is read-only unless **Hermes view** is on.
- **Browser** holds at most 9 tabs. **Annotate** opens a toolbar to pick elements and draw on the page; **Add to chat** sends the view with its marks to the composer.

Side chat, Background tasks and their tabs belong to the session: another session shows its own, and they come back after a restart.

## Keyboard shortcuts

| Keys | What it does |
| --- | --- |
| Ctrl+K (⌘K) | Opens Claude's search. Not taken when you bound that key to something else in Hermes, and not in Settings. |
| Alt+Left / Alt+Right (⌘[ / ⌘]) | Back and forward, as the sidebar arrows. Not in text fields or terminals, and not if you bound the key. |
| Ctrl+Shift+Y | Shows or hides the file tree in Files, or the file list in Changes: whichever you clicked last. |
| 1 to 9 | In the open model menu, picks the model with that number. |
| Ctrl+S (⌘S) | In the Files editor, saves and stays in the editor. |
| Ctrl+Enter (⌘Enter) | In the Changes file list, opens the selected file in Files. |

## Languages

The skin speaks Hermes' language: English, Chinese (Simplified and Traditional), Japanese, Arabic, Russian, French, German and Spanish. Any other Hermes language shows English. A language switch in Hermes applies at once.

Some text stays English: the command-palette and search rows ("Claude Skin: Composer width" and the others), the update strip, its tooltip and the release notes, and a few newer labels such as Transcript style, Plan and Runs.

## Hermes appearance settings

The skin's Claude colours apply only with the **Claude Skin** theme chosen in **Settings ▸ Appearance**. Its layout, sizes and shapes apply under any Hermes theme; under another theme the colours come from that theme. The chat text size you set in Hermes scales the skin's text, and the text font is the one Hermes gives it.

## Updates

The skin reads this repository's GitHub releases about once an hour, and again when Hermes returns to the foreground or comes back online with a list older than that. A beta build is offered betas and stable releases; a stable build only stable releases. When one is newer, an update strip appears at the foot of the sidebar. Right-click it to read the release notes.

Nothing installs until you click the strip. The download is checked against the size and SHA-256 the release states, and a failed update puts the previous version back. See [SECURITY.md](../SECURITY.md).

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

# Security

## Versions

Claude Skin is in beta; fixes go into the newest release only.

## Reporting a problem

Use GitHub's private vulnerability reporting on this repository. If that is not available, open an issue asking for a private way to get in touch, and leave the details, keys and conversation content out of it.

## What the plugin can do

Hermes Desktop runs a plugin inside its own window with the app's full rights: the plugin system keeps one plugin's errors from breaking the app, but it is not a sandbox. Read the code, or at least check the published SHA-256, before you install it.

The skin has no server of its own and changes no Hermes file. It talks to two places only:

- **Updates.** On launch, every hour, and when Hermes comes back to the foreground or online with stale information, it reads the release list of `MrSakal/hermes-claude-skin` from the GitHub API, without a GitHub account, cookies, referrer or token. GitHub sees an ordinary request (IP address, user agent); no chat content is sent. Opening the update menu can load the release notes' images, but only from this repository's release and raw files and from GitHub's own attachment hosts. Release notes are shown as text and images; no script or other HTML in them runs.
- **Hermes' own API**, with your Hermes connection's rights, and only for what Hermes' own screens already show: an older turn's history for its preview, folder listings in the Files pane, the Changes pane's git status and diffs, the session list in Claude's search, profile avatars, and the session's subagents and background commands for Background tasks (whose Stop ends a command). Side chat sends your side question to Hermes' `/btw`, which answers it with your own model. With a remote Hermes backend these requests cross the network to that backend. The skin also reads Hermes' own editor scripts from the app itself, to draw indent guides and whitespace in its editor.

## How an update is installed

An update installs only when you click it. Then the skin:

1. takes the newest release above the running version that carries a `plugin.js` asset with a SHA-256 digest and a size under 1,000,000 bytes;
2. downloads it and refuses it when its size or digest differs from what the release states, or when the file does not name this plugin and that release's version;
3. keeps a checked copy of the installed plugin, writes the new one, reads it back, and has the reloaded plugin confirm its own version and digest.

If any step fails, it puts the previous copy back, and says so when even that cannot be confirmed. The file is written in place, not renamed into place, so a crash in the middle of a write can still leave a broken plugin.

These checks prove the file is the one the release names, not who made it: the digest comes from GitHub with the release, and there is no separate signature. Trust in an update is trust in this repository and in GitHub.

To check a manual install, compare the file with `CHECKSUMS.sha256` from the same tag.

## What it keeps on your computer

Your skin settings, the ids of user messages you expanded, the update check's cache and receipts, and the copies of the plugin an update writes. Message text is stored in one place only: the questions you ask in Side chat and their answers, with the goals and summaries of a session's finished subagents, so they come back after a restart. They stay on this computer, kept to the 30 most recent sessions and about 256 KB, and a session not opened for 30 days is forgotten. Nothing else from your conversations is stored. The settings sit in the plugin storage Hermes gives each plugin; the first run of a version that uses it copies the settings an earlier version kept under its own keys there and leaves the old keys in place.

To match Hermes' controls in any language, the skin reads the labels of those controls from Hermes' own translations in the language Hermes is showing. It reads nothing else from them and sends nothing anywhere.

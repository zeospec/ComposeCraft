# Chrome Web Store listing copy

Paste these into the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) when publishing.

## Privacy policy URL (required)

After enabling GitHub Pages + custom domain (see `PUBLISH.md`):

```
https://composecraft.zeospec.com/privacy-policy.html
```

Until Pages is live, you can also paste the contents of `docs/privacy-policy.html` into a **public** Google Doc and use that share link instead.

## Short description (manifest / store, max 132 chars)

Insert HTML emails into Outlook, Gmail, or any compose window, or copy the code to your clipboard for desktop mail apps.

## Detailed description

ComposeCraft turns any HTML email template into a ready-to-send message in seconds.

Load an .html file or paste HTML code directly, then either:

• Copy it to your clipboard, formatted and ready to paste (Ctrl+V / ⌘V) into desktop Outlook or any other rich-text compose window
• Insert it directly into the active tab’s compose editor when you’re working in Outlook on the web or Gmail

No sign-up, no accounts, no data collection. Your HTML never leaves your browser: it’s read from the file or textarea you provide and either written to the system clipboard or inserted into the page you’re already viewing.

Built for:
• Marketers and comms teams pasting newsletter templates into Outlook
• Developers testing HTML email markup across real compose windows
• Anyone who’s tired of HTML email code turning into plain text when pasted

## Category

Productivity

## Language

English

## Single purpose description

Lets a user load or paste HTML email source and insert the rendered content into an email compose window, either directly (Outlook web, Gmail) or via the system clipboard (any mail client).

## Permission justifications

- **activeTab**: Needed to insert the loaded HTML into the compose editor of the tab the user is currently viewing, only when the user clicks “Insert into Compose.”
- **scripting**: Needed to run the insertion code in the active tab’s page context so it can find the compose editor and call `insertHTML`.
- **clipboardWrite**: Needed for the “Copy to Clipboard” button, which writes the HTML (and a plain-text fallback) to the system clipboard so it can be pasted into desktop mail clients that a browser extension can’t reach directly.
- **host_permissions** (`outlook.office.com`, `outlook.office365.com`, `outlook.live.com`, `mail.google.com`): Scopes the direct-insert feature to the specific webmail domains whose compose editors this extension knows how to target.

## Privacy practices tab

- Does this extension collect user data? **No.**
- Remote code: **No.**
- Data collected: none. The extension does not transmit, store, or sync any content anywhere; it only reads the file/textarea provided by the user in the popup and writes to the clipboard or the active tab’s DOM, all locally in the browser.

## Store images (upload from `store-assets/`)

| File | Use | Size |
|------|-----|------|
| `screenshot-1.png` | Screenshot 1 (hero) | 1280×800 |
| `screenshot-2.png` | Screenshot 2 (in context) | 1280×800 |
| `screenshot-3.png` | Screenshot 3 (how it works) | 1280×800 |
| `promo-small.png` | Small promo tile | 440×280 |
| `marquee.png` | Marquee promo (optional) | 1400×560 |

## Package to upload

```
release/ComposeCraft-1.1.0.zip
```

# Chrome Web Store listing copy

Paste these into the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) when publishing.

## Privacy policy URL (required)

After enabling GitHub Pages + custom domain (see `PUBLISH.md`):

```
https://composecraft.zeospec.com/privacy-policy.html
```

Until Pages is live, you can also paste the contents of `docs/privacy-policy.html` into a **public** Google Doc and use that share link instead.

## Title (`manifest.json` `name`)

```
ComposeCraft: Insert HTML for Gmail & Outlook
```

## Short description (manifest / store, max 132 chars)

Load or paste HTML email templates and newsletters, render them in Gmail or Outlook Web, or copy rich HTML for Desktop Outlook.

## Detailed description

ComposeCraft inserts rendered HTML email templates into Gmail, Outlook on the web, and Desktop Outlook without raw tags showing up as plain text.

How it works:
1. Choose or drag-and-drop an .html / .htm file, or paste your HTML email code directly into the popup.
2. Click "Insert into Compose" while a Gmail or Outlook Web draft is open, OR
3. Click "Copy to Clipboard" and press Ctrl+V (or ⌘V on Mac) inside Desktop Outlook, Apple Mail, or any rich-text editor.

Key features:
• Works with Gmail (mail.google.com) and Outlook on the web (outlook.office.com, outlook.office365.com, outlook.live.com)
• Preserves <head> <style> blocks and <body> styles, background colors (bgcolor), text color, and dir attributes when inserting full HTML documents
• Writes both formatted text/html and a clean plain-text fallback to your system clipboard
• Append at your cursor position (keeping signatures) or toggle "Replace existing compose content" to overwrite a draft
• 100% local and private: no sign-up, no accounts, no analytics, and no remote servers. Your HTML never leaves your browser.

Built for:
• Marketers and comms teams sending newsletter templates from Gmail or Outlook
• Developers testing responsive HTML email markup across real compose windows
• Anyone tired of HTML email code pasting as plain text

Website: https://composecraft.zeospec.com/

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
release/ComposeCraft-1.1.1.zip
```

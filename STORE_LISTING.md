# Chrome Web Store listing copy

Paste these into the Chrome Web Store Developer Dashboard when publishing.

## Short description (manifest.json, max 132 chars)

Insert HTML emails into Outlook, Gmail, or any compose window, or copy the code to your clipboard for desktop mail apps.

## Detailed description

ComposeCraft turns any HTML email template into a ready-to-send message in seconds.

Load an .html file or paste HTML code directly, then either:

- Copy it to your clipboard, formatted and ready to paste (Ctrl+V) into desktop Outlook, or any other rich-text compose window
- Insert it directly into the active tab's compose editor when you're working in Outlook on the web or Gmail

No sign-up, no accounts, no data collection. Your HTML never leaves your browser: it's read from the file or textarea you provide and either written to the system clipboard or inserted into the page you're already viewing.

Built for:
- Marketers and comms teams pasting newsletter templates into Outlook
- Developers testing HTML email markup across real compose windows
- Anyone who's tired of HTML email code turning into plain text when pasted

## Category

Productivity

## Single purpose description

(Required by the Chrome Web Store review process — describe the extension's one purpose in a sentence.)

Lets a user load or paste HTML email source and insert the rendered content into an email compose window, either directly (Outlook web, Gmail) or via the system clipboard (any mail client).

## Permission justifications

Chrome Web Store review requires a justification for every permission requested. Use these as-is or adapt them.

- **activeTab**: Needed to insert the loaded HTML into the compose editor of the tab the user is currently viewing, only when the user clicks "Insert into Compose."
- **scripting**: Needed to run the insertion code in the active tab's page context so it can find the compose editor and call `insertHTML`.
- **clipboardWrite**: Needed for the "Copy HTML to Clipboard" button, which writes the HTML (and a plain-text fallback) to the system clipboard so it can be pasted into desktop mail clients that a browser extension can't reach directly.
- **host_permissions** (`outlook.office.com`, `outlook.office365.com`, `outlook.live.com`, `mail.google.com`): Scopes the direct-insert feature to the specific webmail domains whose compose editors this extension knows how to target.

## Privacy practices tab

- Does this extension collect user data? **No.**
- Data collected: none. The extension does not transmit, store, or sync any content anywhere; it only reads the file/textarea provided by the user in the popup and writes to the clipboard or the active tab's DOM, all locally in the browser.

# Publish ComposeCraft to the Chrome Web Store

Follow these steps in order.

## 1. Make the site & privacy policy public (GitHub Pages + custom domain)

The store requires a **public HTTPS URL**. This repo includes the full site in `docs/` (`docs/index.html`, `docs/privacy-policy.html`, and `docs/CNAME` for `composecraft.zeospec.com`).

1. Push this repo to GitHub: `origin` → `https://github.com/zeospec/ComposeCraft.git`
2. In your DNS provider for `zeospec.com`, add a `CNAME` record:
   - Name / Host: `composecraft`
   - Target / Value: `zeospec.github.io`
3. On GitHub: **Settings → Pages**
   - Source: **Deploy from a branch**
   - Branch: `main` → folder **`/docs`**
   - Custom domain: `composecraft.zeospec.com` (and enable **Enforce HTTPS** once DNS verifies)
4. Verify live URLs:

   - **https://composecraft.zeospec.com/**
   - **https://composecraft.zeospec.com/privacy-policy.html**

### Alternative: Google Doc

1. Open a new Google Doc
2. Paste the text from `docs/privacy-policy.html` (or copy the readable text)
3. **Share → Anyone with the link → Viewer**
4. Use that link as the Privacy policy URL in the dashboard

## 2. Register as a Chrome Web Store developer

1. Open https://chrome.google.com/webstore/devconsole
2. Accept the developer agreement
3. Pay the one-time **US$5** registration fee

## 3. Upload the package

1. Dashboard → **New item**
2. Upload: `release/ComposeCraft-1.1.0.zip`
3. Confirm the package validates (manifest at ZIP root)

## 4. Fill the Store listing tab

Use copy from `STORE_LISTING.md`.

Upload images from `store-assets/`:

- Screenshots: `screenshot-1.png`, `screenshot-2.png`, `screenshot-3.png`
- Small tile: `promo-small.png`
- Optional marquee: `marquee.png`

## 5. Fill the Privacy tab

- Privacy policy URL: the GitHub Pages (or Google Doc) link from step 1
- Single purpose: from `STORE_LISTING.md`
- Justify each permission (copy from `STORE_LISTING.md`)
- Declare: **no user data collected**, **no remote code**

## 6. Distribution

- Visibility: **Public** (or Unlisted if you want a soft launch)
- Regions: all, or your preferred countries

## 7. Submit for review

Click **Submit for review**. First review for a new developer often takes several days.

## Local test before submit (recommended)

1. `chrome://extensions` → Developer mode → **Load unpacked**
2. Select this project folder
3. Verify Insert on Gmail / Outlook Web and Copy to Clipboard

## Updating later

1. Bump `"version"` in `manifest.json` (must increase)
2. Rebuild the zip (see script below or `PUBLISH.md` notes)
3. Upload a new package in the dashboard → Submit for review

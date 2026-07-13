const fileInput = document.getElementById("fileInput");
const fileNameEl = document.getElementById("fileName");
const htmlInput = document.getElementById("htmlInput");
const replaceExisting = document.getElementById("replaceExisting");
const copyBtn = document.getElementById("copyBtn");
const insertBtn = document.getElementById("insertBtn");
const statusEl = document.getElementById("status");

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    htmlInput.value = text;
    fileNameEl.textContent = file.name;
    setStatus(`Loaded "${file.name}" (${text.length.toLocaleString()} chars).`, "ok");
  } catch (err) {
    setStatus(`Failed to read file: ${err.message}`, "err");
  }
});

copyBtn.addEventListener("click", async () => {
  const html = htmlInput.value;
  if (!html.trim()) {
    setStatus("Nothing to copy: load a file or paste HTML first.", "err");
    return;
  }
  try {
    const plainText = stripTags(html);
    const item = new ClipboardItem({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": new Blob([plainText], { type: "text/plain" }),
    });
    await navigator.clipboard.write([item]);
    setStatus("Copied! Click inside the compose window and press Ctrl+V.", "ok");
  } catch (err) {
    setStatus(`Copy failed: ${err.message}`, "err");
  }
});

insertBtn.addEventListener("click", async () => {
  const html = htmlInput.value;
  if (!html.trim()) {
    setStatus("Nothing to insert: load a file or paste HTML first.", "err");
    return;
  }

  setStatus("Inserting...", "ok");

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      setStatus("No active tab found.", "err");
      return;
    }

    const [{ result } = {}] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: insertHtmlIntoActiveEditor,
      args: [html, replaceExisting.checked],
    });

    if (result && result.ok) {
      setStatus("Inserted into the compose window.", "ok");
    } else {
      const reason = result && result.error ? result.error : "Unknown error.";
      setStatus(
        `Couldn't insert automatically (${reason}). Open the compose window in this tab, or use "Copy HTML to Clipboard" and paste manually.`,
        "err"
      );
    }
  } catch (err) {
    setStatus(
      `Insert failed: ${err.message}. Use "Copy HTML to Clipboard" and paste manually instead.`,
      "err"
    );
  }
});

function setStatus(message, kind) {
  statusEl.textContent = message;
  statusEl.className = `status ${kind === "err" ? "err" : "ok"}`;
  statusEl.hidden = false;
}

function stripTags(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.body.textContent || "";
}

// Injected into the active tab. Must be self-contained (no closures over
// outer variables) since chrome.scripting serializes it into the page.
function insertHtmlIntoActiveEditor(html, replace) {
  const selectors = [
    'div[aria-label="Message body"][contenteditable="true"]', // Outlook on the web
    'div[aria-label="Message Body"][contenteditable="true"]', // Gmail
    'div[contenteditable="true"][role="textbox"]', // generic rich-text editors
    'div[contenteditable="true"]',
  ];

  // A page can have more than one contenteditable at once (signature editor,
  // an inline reply, a search box). Prefer the largest visible one, since the
  // compose body is reliably bigger than those.
  let editor = null;
  let bestArea = 0;
  for (const selector of selectors) {
    const candidates = Array.from(document.querySelectorAll(selector)).filter(
      (el) => el.offsetParent !== null
    );
    for (const el of candidates) {
      const rect = el.getBoundingClientRect();
      const area = rect.width * rect.height;
      if (area > bestArea) {
        bestArea = area;
        editor = el;
      }
    }
    if (editor) break;
  }

  if (!editor) {
    return { ok: false, error: "no compose editor found on this page" };
  }

  editor.focus();

  if (replace) {
    document.execCommand("selectAll", false, null);
  }

  const success = document.execCommand("insertHTML", false, html);
  return success
    ? { ok: true }
    : { ok: false, error: "insertHTML command was rejected by the page" };
}

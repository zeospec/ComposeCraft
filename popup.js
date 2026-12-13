const fileInput = document.getElementById("fileInput");
const fileBtn = document.querySelector(".file-btn");
const fileNameEl = document.getElementById("fileName");
const htmlInput = document.getElementById("htmlInput");
const dropZone = document.getElementById("dropZone");
const clearBtn = document.getElementById("clearBtn");
const replaceExisting = document.getElementById("replaceExisting");
const copyBtn = document.getElementById("copyBtn");
const insertBtn = document.getElementById("insertBtn");
const statusEl = document.getElementById("status");
const pasteShortcutEl = document.getElementById("pasteShortcut");

const isMac = /mac/i.test(
  navigator.userAgentData?.platform || navigator.platform || navigator.userAgent
);
const pasteShortcut = isMac ? "⌘V" : "Ctrl+V";
pasteShortcutEl.textContent = pasteShortcut;

const SELECTOR_TIERS = [
  [
    'div[aria-label="Message body"][contenteditable="true"]', // Outlook on the web
    'div[aria-label="Message Body"][contenteditable="true"]', // Gmail (English)
    'div[g_editable="true"][contenteditable="true"]', // Gmail (all locales)
    'div[role="textbox"][aria-multiline="true"][contenteditable="true"]', // Outlook / rich editors
  ],
  ['div[contenteditable="true"][role="textbox"]'],
  ['div[contenteditable="true"]'],
];

fileBtn.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    fileInput.click();
  }
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;
  await loadHtmlFile(file);
  fileInput.value = "";
});

htmlInput.addEventListener("input", () => {
  syncEditorControls();
});

clearBtn.addEventListener("click", () => {
  htmlInput.value = "";
  fileInput.value = "";
  fileNameEl.textContent = "No file selected";
  syncEditorControls();
  hideStatus();
  htmlInput.focus();
});

let dragDepth = 0;

document.addEventListener("dragenter", (event) => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  dragDepth += 1;
  dropZone.classList.add("drag-over");
});

document.addEventListener("dragover", (event) => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
});

document.addEventListener("dragleave", (event) => {
  if (!hasFiles(event)) return;
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) {
    dropZone.classList.remove("drag-over");
  }
});

document.addEventListener("drop", async (event) => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  dragDepth = 0;
  dropZone.classList.remove("drag-over");

  const file = event.dataTransfer.files[0];
  if (!file) return;
  if (!isHtmlFile(file)) {
    setStatus("Unsupported file type: please drop an .html or .htm file.", "err");
    return;
  }
  await loadHtmlFile(file);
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
    setStatus(`Copied! Click inside the compose window and press ${pasteShortcut}.`, "ok");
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

    const targetFrameId = await findTargetFrameId(tab.id);
    if (targetFrameId === null) {
      setStatus(
        'Couldn\'t insert automatically (no compose editor found on this page). Open the compose window in this tab, or use "Copy to Clipboard" and paste manually.',
        "err"
      );
      return;
    }

    const [{ result } = {}] = await chrome.scripting.executeScript({
      target: { tabId: tab.id, frameIds: [targetFrameId] },
      func: insertHtmlIntoActiveEditor,
      args: [html, replaceExisting.checked, SELECTOR_TIERS],
    });

    if (result && result.ok) {
      setStatus("Inserted into the compose window.", "ok");
    } else {
      const reason = result && result.error ? result.error : "Unknown error.";
      setStatus(
        `Couldn't insert automatically (${reason}). Open the compose window in this tab, or use "Copy to Clipboard" and paste manually.`,
        "err"
      );
    }
  } catch (err) {
    setStatus(
      `Insert failed: ${err.message}. Use "Copy to Clipboard" and paste manually instead.`,
      "err"
    );
  }
});

async function loadHtmlFile(file) {
  try {
    const text = await file.text();
    htmlInput.value = text;
    fileNameEl.textContent = file.name;
    syncEditorControls();
    setStatus(`Loaded "${file.name}" (${text.length.toLocaleString()} chars).`, "ok");
  } catch (err) {
    setStatus(`Failed to read file: ${err.message}`, "err");
  }
}

function syncEditorControls() {
  clearBtn.hidden = htmlInput.value.length === 0;
}

function hasFiles(event) {
  return Boolean(event.dataTransfer && Array.from(event.dataTransfer.types).includes("Files"));
}

function isHtmlFile(file) {
  return file.type === "text/html" || /\.(html?|xhtml)$/i.test(file.name);
}

function setStatus(message, kind) {
  statusEl.textContent = message;
  statusEl.className = `status ${kind === "err" ? "err" : "ok"}`;
  statusEl.hidden = false;
}

function hideStatus() {
  statusEl.hidden = true;
  statusEl.textContent = "";
}

function stripTags(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  if (!doc.body) return "";
  doc.body.querySelectorAll("style, script, noscript, title").forEach((el) => el.remove());
  return (doc.body.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
}

async function findTargetFrameId(tabId) {
  let probes = [];
  try {
    probes = await chrome.scripting.executeScript({
      target: { tabId, allFrames: true },
      func: probeBestEditorInFrame,
      args: [SELECTOR_TIERS],
    });
  } catch {
    probes = await chrome.scripting.executeScript({
      target: { tabId },
      func: probeBestEditorInFrame,
      args: [SELECTOR_TIERS],
    });
  }

  let best = null;
  for (const entry of probes) {
    const res = entry && entry.result;
    if (!res || !res.found) continue;
    if (
      !best ||
      res.priority < best.priority ||
      (res.priority === best.priority && res.area > best.area)
    ) {
      best = { frameId: entry.frameId ?? 0, priority: res.priority, area: res.area };
    }
  }
  return best ? best.frameId : null;
}

// Injected into frames to locate the best compose editor without mutating DOM.
// Must remain self-contained (no closures over outer variables).
function probeBestEditorInFrame(selectorTiers) {
  for (let priority = 0; priority < selectorTiers.length; priority += 1) {
    let bestArea = 0;
    for (const selector of selectorTiers[priority]) {
      const candidates = document.querySelectorAll(selector);
      for (const el of candidates) {
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") continue;
        const rect = el.getBoundingClientRect();
        const area = rect.width * rect.height;
        if (area > bestArea) {
          bestArea = area;
        }
      }
    }
    if (bestArea > 0) {
      return { found: true, priority, area: bestArea };
    }
  }

  return { found: false };
}

// Injected into the winning frame. Must be self-contained (no closures over
// outer variables) since chrome.scripting serializes it into the page.
function insertHtmlIntoActiveEditor(rawHtml, replace, selectorTiers) {

  let editor = null;
  for (const tier of selectorTiers) {
    let bestArea = 0;
    for (const selector of tier) {
      const candidates = document.querySelectorAll(selector);
      for (const el of candidates) {
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") continue;
        const rect = el.getBoundingClientRect();
        const area = rect.width * rect.height;
        if (area > bestArea) {
          bestArea = area;
          editor = el;
        }
      }
    }
    if (editor) break;
  }

  if (!editor) {
    return { ok: false, error: "no compose editor found on this page" };
  }

  function normalizeEmailHtml(source) {
    const isFullDoc = /<(?:!doctype|html|head|body)\b/i.test(source);
    const doc = new DOMParser().parseFromString(source, "text/html");
    doc.querySelectorAll("script").forEach((el) => el.remove());

    const headStyles = Array.from(doc.head ? doc.head.querySelectorAll("style") : [])
      .map((styleEl) => styleEl.outerHTML)
      .join("");

    if (!doc.body) {
      return headStyles;
    }

    if (!isFullDoc) {
      return `${headStyles}${doc.body.innerHTML}`;
    }

    const wrapper = doc.createElement("div");
    const bodyStyle = doc.body.getAttribute("style");
    if (bodyStyle) {
      wrapper.setAttribute("style", bodyStyle);
    }

    const bgcolor = doc.body.getAttribute("bgcolor");
    if (bgcolor && !wrapper.style.backgroundColor) {
      wrapper.style.backgroundColor = bgcolor;
    }

    const textColor = doc.body.getAttribute("text");
    if (textColor && !wrapper.style.color) {
      wrapper.style.color = textColor;
    }

    const dir = doc.body.getAttribute("dir");
    if (dir) {
      wrapper.setAttribute("dir", dir);
    }

    wrapper.innerHTML = doc.body.innerHTML;
    const bodyHtml = wrapper.attributes.length > 0 ? wrapper.outerHTML : doc.body.innerHTML;
    return `${headStyles}${bodyHtml}`;
  }

  const preparedHtml = normalizeEmailHtml(rawHtml);

  try {
    editor.focus({ preventScroll: true });
  } catch {
    editor.focus();
  }

  const sel = window.getSelection();
  if (sel) {
    if (replace) {
      const range = document.createRange();
      range.selectNodeContents(editor);
      sel.removeAllRanges();
      sel.addRange(range);
    } else if (!sel.rangeCount || !editor.contains(sel.anchorNode)) {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }

  const success = document.execCommand("insertHTML", false, preparedHtml);
  return success
    ? { ok: true }
    : { ok: false, error: "insertHTML command was rejected by the page" };
}

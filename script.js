const baseUrlInput = document.getElementById("baseUrl");
const namesInput = document.getElementById("names");
const nameCount = document.getElementById("nameCount");
const generateBtn = document.getElementById("generateBtn");
const clearBtn = document.getElementById("clearBtn");
const emptyState = document.getElementById("emptyState");
const resultsArea = document.getElementById("resultsArea");
const resultList = document.getElementById("resultList");
const resultCount = document.getElementById("resultCount");
const resultBadge = document.getElementById("resultBadge");
const copyAllBtn = document.getElementById("copyAllBtn");
const downloadBtn = document.getElementById("downloadBtn");
const duplicateNote = document.getElementById("duplicateNote");
const toast = document.getElementById("toast");

let generatedLinks = [];
let toastTimer;

function getNames() {
  // Trim setiap baris dan abaikan baris kosong.
  return namesInput.value.split(/\r?\n/).map(name => name.trim()).filter(Boolean);
}

function updateNameCount() {
  const count = getNames().length;
  nameCount.textContent = `${count} nama`;
}
namesInput.addEventListener("input", updateNameCount);

function normalizeBaseUrl(value) {
  let url = value.trim();
  if (!url) throw new Error("Masukkan URL utama undangan terlebih dahulu.");
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
    return parsed.href.replace(/\/+$/, "");
  } catch {
    throw new Error("Format URL utama tidak valid. Contoh: https://domain-undangan.com/");
  }
}

function createGuestUrl(base, name) {
  // encodeURIComponent mengubah spasi menjadi %20 dan karakter khusus menjadi encoding URL.
  return `${base}/?to={encodeURIComponent(name)}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);
  } catch {
    // Fallback untuk browser yang tidak mengizinkan Clipboard API.
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const copied = document.execCommand("copy");
    helper.remove();
    showToast(copied ? successMessage : "Gagal menyalin. Silakan salin manual.");
  }
}

function renderResults() {
  resultList.innerHTML = "";
  generatedLinks.forEach((item, index) => {
    const row = document.createElement("article");
    row.className = "result-item";

    const info = document.createElement("div");
    info.className = "result-info";

    const name = document.createElement("div");
    name.className = "guest-name";
    name.textContent = item.name;

    const url = document.createElement("div");
    url.className = "guest-url";
    url.textContent = item.url;
    url.title = item.url;

    const copy = document.createElement("button");
    copy.className = "copy-one";
    copy.type = "button";
    copy.title = `Salin link ${item.name}`;
    copy.setAttribute("aria-label", `Salin link ${item.name}`);
    copy.textContent = "▣";
    copy.addEventListener("click", () => copyText(item.url, `Link ${item.name} berhasil disalin.`));

    info.append(name, url);
    row.append(info, copy);
    resultList.appendChild(row);
  });

  resultCount.textContent = generatedLinks.length;
  resultBadge.textContent = `${generatedLinks.length} LINK DIBUAT`;
  emptyState.hidden = true;
  resultsArea.hidden = false;
}

generateBtn.addEventListener("click", () => {
  const names = getNames();
  if (!names.length) {
    showToast("Masukkan minimal satu nama tamu.");
    namesInput.focus();
    return;
  }

  let base;
  try {
    base = normalizeBaseUrl(baseUrlInput.value);
  } catch (error) {
    showToast(error.message);
    baseUrlInput.focus();
    return;
  }

  // Hilangkan nama duplikat tanpa mengubah urutan kemunculan pertama.
  const uniqueNames = [...new Set(names)];
  const duplicateCount = names.length - uniqueNames.length;

  generatedLinks = uniqueNames.map(name => ({
    name,
    url: createGuestUrl(base, name)
  }));

  duplicateNote.textContent = duplicateCount ? `${duplicateCount} nama duplikat dilewati` : `${names.length} nama diproses`;
  renderResults();
  showToast(`${generatedLinks.length} link berhasil dibuat.`);
});

clearBtn.addEventListener("click", () => {
  namesInput.value = "";
  generatedLinks = [];
  updateNameCount();
  resultList.innerHTML = "";
  resultsArea.hidden = true;
  emptyState.hidden = false;
  resultBadge.textContent = "MENUNGGU INPUT";
  duplicateNote.textContent = "";
  namesInput.focus();
});

copyAllBtn.addEventListener("click", () => {
  if (!generatedLinks.length) return;
  const text = generatedLinks.map(item => `${item.name}\n${item.url}`).join("\n\n");
  copyText(text, "Semua nama dan link berhasil disalin.");
});

downloadBtn.addEventListener("click", () => {
  if (!generatedLinks.length) return;
  const rows = [["Nama Tamu", "Link Undangan"], ...generatedLinks.map(item => [item.name, item.url])];
  const csv = "\uFEFF" + rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = "daftar-link-undangan.csv";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
  showToast("File CSV berhasil diunduh.");
});

updateNameCount();

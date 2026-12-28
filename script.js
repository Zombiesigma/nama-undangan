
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

// ==========================================
// 1. MENGAMBIL DAFTAR NAMA TAMU
// ==========================================

function getNames() {
  return namesInput.value
    .split(/\r?\n/)
    .map(name => name.trim())
    .filter(Boolean);
}

function updateNameCount() {
  const count = getNames().length;
  nameCount.textContent = `${count} nama`;
}

namesInput.addEventListener("input", updateNameCount);


// ==========================================
// 2. VALIDASI URL UTAMA
// ==========================================

function normalizeBaseUrl(value) {
  let url = value.trim();

  if (!url) {
    throw new Error(
      "Masukkan URL utama undangan terlebih dahulu."
    );
  }

  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }

  try {
    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error();
    }

    // Hapus slash di bagian akhir.
    return parsed.href.replace(/\/+$/, "");

  } catch {
    throw new Error(
      "Format URL tidak valid. Contoh: https://domain-undangan.com/"
    );
  }
}


// ==========================================
// 3. GENERATE LINK PERSONAL TAMU
// ==========================================

function createGuestUrl(base, name) {
  return `${base}/?to=${encodeURIComponent(name)}`;
}


// ==========================================
// 4. TEMPLATE PESAN UNDANGAN
// ==========================================

function createInvitationMessage(name, url) {
  return `Assalamu'alaikum Wr. Wb.
Bismillahirrahmanirrahim.

Yth. ${name}

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i, teman sekaligus sahabat, untuk menghadiri acara pernikahan kami :

Yugis & Yunita

Berikut link undangan kami untuk info lengkap dari acara bisa kunjungi :

${url}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan untuk hadir dan memberikan doa restu.

Mohon maaf perihal undangan hanya dibagikan melalui pesan ini. Terima kasih banyak atas perhatiannya.

Wassalamu'alaikum Wr. Wb.

Terima Kasih.`;
}


// ==========================================
// 5. NOTIFIKASI TOAST
// ==========================================

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2300);
}


// ==========================================
// 6. FUNGSI COPY TEXT
// ==========================================

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);

  } catch {
    // Fallback jika Clipboard API tidak tersedia.

    const helper = document.createElement("textarea");

    helper.value = text;
    helper.style.position = "fixed";
    helper.style.opacity = "0";

    document.body.appendChild(helper);

    helper.select();

    const copied = document.execCommand("copy");

    helper.remove();

    showToast(
      copied
        ? successMessage
        : "Gagal menyalin. Silakan salin manual."
    );
  }
}


// ==========================================
// 7. MENAMPILKAN HASIL GENERATOR
// ==========================================

function renderResults() {
  resultList.innerHTML = "";

  generatedLinks.forEach((item, index) => {

    const row = document.createElement("article");
    row.className = "result-item";

    // Informasi tamu.
    const info = document.createElement("div");
    info.className = "result-info";

    const name = document.createElement("div");
    name.className = "guest-name";
    name.textContent = item.name;

    const url = document.createElement("div");
    url.className = "guest-url";
    url.textContent = item.url;
    url.title = item.url;

    // Tombol copy pesan undangan.
    const copy = document.createElement("button");

    copy.className = "copy-one";
    copy.type = "button";
    copy.title = `Salin pesan ${item.name}`;
    copy.setAttribute(
      "aria-label",
      `Salin pesan ${item.name}`
    );

    copy.textContent = "▣";

    copy.addEventListener("click", () => {

      const message = createInvitationMessage(
        item.name,
        item.url
      );

      copyText(
        message,
        `Pesan undangan ${item.name} berhasil disalin.`
      );

    });

    info.append(name, url);
    row.append(info, copy);

    resultList.appendChild(row);

  });

  resultCount.textContent = generatedLinks.length;

  resultBadge.textContent =
    `${generatedLinks.length} LINK DIBUAT`;

  emptyState.hidden = true;
  resultsArea.hidden = false;
}


// ==========================================
// 8. TOMBOL GENERATE
// ==========================================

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

  // Hilangkan nama duplikat.
  const uniqueNames = [...new Set(names)];

  const duplicateCount =
    names.length - uniqueNames.length;

  // Generate semua link.
  generatedLinks = uniqueNames.map(name => ({

    name: name,

    url: createGuestUrl(base, name)

  }));

  duplicateNote.textContent = duplicateCount
    ? `${duplicateCount} nama duplikat dilewati`
    : `${names.length} nama diproses`;

  renderResults();

  showToast(
    `${generatedLinks.length} link dan pesan berhasil dibuat.`
  );

});


// ==========================================
// 9. TOMBOL BERSIHKAN DAFTAR
// ==========================================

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


// ==========================================
// 10. COPY SEMUA PESAN UNDANGAN
// ==========================================

copyAllBtn.addEventListener("click", () => {

  if (!generatedLinks.length) {
    return;
  }

  const messages = generatedLinks.map(item => {

    return createInvitationMessage(
      item.name,
      item.url
    );

  });

  // Pisahkan setiap pesan agar mudah dibedakan.
  const allMessages = messages.join(
    "\n\n================================\n\n"
  );

  copyText(
    allMessages,
    "Semua pesan undangan berhasil disalin."
  );

});


// ==========================================
// 11. DOWNLOAD CSV
// ==========================================

downloadBtn.addEventListener("click", () => {

  if (!generatedLinks.length) {
    return;
  }

  const rows = [
    ["Nama Tamu", "Link Undangan", "Pesan Undangan"],

    ...generatedLinks.map(item => [

      item.name,

      item.url,

      createInvitationMessage(item.name, item.url)

    ])

  ];

  const csv = "\uFEFF" +

    rows.map(row =>

      row.map(value =>

        `"${String(value).replace(/"/g, '""')}"`

      ).join(",")

    ).join("\r\n");

  const blob = new Blob(
    [csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const objectUrl = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = objectUrl;

  anchor.download = "daftar-undangan-yugis-yunita.csv";

  document.body.appendChild(anchor);

  anchor.click();

  anchor.remove();

  URL.revokeObjectURL(objectUrl);

  showToast("File CSV berhasil diunduh.");

});


// ==========================================
// 12. INISIALISASI
// ==========================================

updateNameCount();

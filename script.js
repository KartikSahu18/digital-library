// =============================================
//  DIGITAL LIBRARY - ASSET MANAGER
//  All data is stored in the browser (localStorage)
// =============================================

const STORAGE_KEY = "digitalLibraryAssets";
const MAX_FILE_SIZE = 1024 * 1024; // 1 MB

// Icon shown for each asset type
const ICONS = {
  Book: "📘", Journal: "📰", Thesis: "🎓", Document: "📄",
  Image: "🖼️", Video: "🎬", Audio: "🎧"
};

// Sample data loaded the first time the app is opened
const SAMPLE_DATA = [
  { id: 1, title: "Introduction to Algorithms", type: "Book", category: "Computer Science", author: "Thomas H. Cormen", year: 2009, tags: ["algorithms", "programming"], description: "A comprehensive textbook covering a broad range of algorithms.", link: "", file: null, fileName: "", added: Date.now() - 600000 },
  { id: 2, title: "Journal of Applied Physics – Vol 12", type: "Journal", category: "Physics", author: "Physics Dept.", year: 2023, tags: ["research", "physics"], description: "Quarterly research journal issue.", link: "", file: null, fileName: "", added: Date.now() - 500000 },
  { id: 3, title: "Machine Learning in Healthcare", type: "Thesis", category: "Computer Science", author: "Priya Sharma", year: 2024, tags: ["ml", "healthcare", "phd"], description: "PhD thesis on applying ML models to diagnostics.", link: "", file: null, fileName: "", added: Date.now() - 400000 },
  { id: 4, title: "Campus Annual Day 2024", type: "Video", category: "Events", author: "Media Cell", year: 2024, tags: ["event", "campus"], description: "Recording of the annual day celebration.", link: "https://example.com/video", file: null, fileName: "", added: Date.now() - 300000 },
  { id: 5, title: "Library Building Photo", type: "Image", category: "Archives", author: "Photography Club", year: 1998, tags: ["history", "building"], description: "Historic photo of the original library building.", link: "", file: null, fileName: "", added: Date.now() - 200000 },
  { id: 6, title: "Guest Lecture: Indian Economy", type: "Audio", category: "Economics", author: "Dr. R. Mehta", year: 2022, tags: ["lecture", "economy"], description: "Audio recording of the guest lecture series.", link: "", file: null, fileName: "", added: Date.now() - 100000 }
];

let assets = [];
let currentView = "grid";

// ---------- STORAGE ----------
function loadAssets() {
  const saved = localStorage.getItem(STORAGE_KEY);
  assets = saved ? JSON.parse(saved) : SAMPLE_DATA.slice();
  saveToStorage();
}

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
    return true;
  } catch (e) {
    alert("Browser storage is full. Try removing some uploaded files.");
    return false;
  }
}

// ---------- RENDERING ----------
function renderAssets() {
  const search = document.getElementById("searchBox").value.toLowerCase();
  const type = document.getElementById("filterType").value;
  const category = document.getElementById("filterCategory").value;
  const sortBy = document.getElementById("sortBy").value;

  // 1. Filter
  let list = assets.filter(function (a) {
    const text = (a.title + " " + a.author + " " + a.tags.join(" ")).toLowerCase();
    return text.includes(search) &&
           (type === "" || a.type === type) &&
           (category === "" || a.category === category);
  });

  // 2. Sort
  list.sort(function (a, b) {
    if (sortBy === "title") return a.title.localeCompare(b.title);
    if (sortBy === "year") return (b.year || 0) - (a.year || 0);
    if (sortBy === "oldest") return a.added - b.added;
    return b.added - a.added; // newest
  });

  // 3. Build HTML
  const grid = document.getElementById("assetGrid");
  grid.className = "asset-grid " + (currentView === "list" ? "list" : "");

  if (list.length === 0) {
    grid.innerHTML = '<div class="empty">No assets found. Try another search or add a new asset.</div>';
  } else {
    grid.innerHTML = list.map(cardHTML).join("");
  }

  document.getElementById("resultCount").textContent =
    "Showing " + list.length + " of " + assets.length + " assets";

  updateStats();
  updateCategoryOptions();
}

function cardHTML(a) {
  const thumb = (a.type === "Image" && a.file)
    ? '<img src="' + a.file + '" alt="">'
    : (ICONS[a.type] || "📁");

  return `
    <div class="asset-card">
      <div class="asset-thumb">${thumb}</div>
      <div class="asset-body">
        <h3>${escapeHTML(a.title)}</h3>
        <div class="asset-meta">${escapeHTML(a.author || "Unknown")} ${a.year ? "· " + a.year : ""}</div>
        <span class="badge">${a.type}</span>
        <span class="badge cat">${escapeHTML(a.category)}</span>
      </div>
      <div class="asset-actions">
        <button class="btn btn-sm" onclick="viewAsset(${a.id})">View</button>
        <button class="btn btn-sm" onclick="openForm(${a.id})">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteAsset(${a.id})">Delete</button>
      </div>
    </div>`;
}

function updateStats() {
  const media = ["Image", "Video", "Audio"];
  const categories = new Set(assets.map(a => a.category));
  document.getElementById("statTotal").textContent = assets.length;
  document.getElementById("statBooks").textContent = assets.filter(a => a.type === "Book").length;
  document.getElementById("statMedia").textContent = assets.filter(a => media.includes(a.type)).length;
  document.getElementById("statCategories").textContent = categories.size;
}

function updateCategoryOptions() {
  const select = document.getElementById("filterCategory");
  const current = select.value;
  const categories = [...new Set(assets.map(a => a.category))].sort();

  select.innerHTML = '<option value="">All Categories</option>' +
    categories.map(c => `<option ${c === current ? "selected" : ""}>${escapeHTML(c)}</option>`).join("");

  document.getElementById("categoryList").innerHTML =
    categories.map(c => `<option value="${escapeHTML(c)}">`).join("");
}

function setView(view) {
  currentView = view;
  document.getElementById("gridBtn").classList.toggle("active", view === "grid");
  document.getElementById("listBtn").classList.toggle("active", view === "list");
  renderAssets();
}

// ---------- ADD / EDIT ----------
function openForm(id) {
  const form = document.getElementById("assetForm");
  form.reset();
  document.getElementById("assetId").value = "";
  document.getElementById("fileNote").textContent = "";
  document.getElementById("formTitle").textContent = "Add New Asset";

  if (id) {
    const a = assets.find(x => x.id === id);
    document.getElementById("formTitle").textContent = "Edit Asset";
    document.getElementById("assetId").value = a.id;
    document.getElementById("title").value = a.title;
    document.getElementById("type").value = a.type;
    document.getElementById("category").value = a.category;
    document.getElementById("author").value = a.author;
    document.getElementById("year").value = a.year || "";
    document.getElementById("tags").value = a.tags.join(", ");
    document.getElementById("description").value = a.description;
    document.getElementById("link").value = a.link;
    if (a.fileName) {
      document.getElementById("fileNote").textContent = "Current file: " + a.fileName + " (choose a new file to replace it)";
    }
  }
  openModal("formModal");
}

function saveAsset(event) {
  event.preventDefault();
  const fileInput = document.getElementById("fileInput");
  const file = fileInput.files[0];

  if (file && file.size > MAX_FILE_SIZE) {
    alert("File is too large. Please choose a file under 1 MB, or use an external link instead.");
    return;
  }

  if (file) {
    // Read the file as text the browser can store (Data URL)
    const reader = new FileReader();
    reader.onload = function () { storeAsset(reader.result, file.name); };
    reader.readAsDataURL(file);
  } else {
    storeAsset(null, null);
  }
}

function storeAsset(fileData, fileName) {
  const id = Number(document.getElementById("assetId").value);
  const existing = assets.find(a => a.id === id);

  const asset = {
    id: id || Date.now(),
    title: document.getElementById("title").value.trim(),
    type: document.getElementById("type").value,
    category: document.getElementById("category").value.trim(),
    author: document.getElementById("author").value.trim(),
    year: Number(document.getElementById("year").value) || "",
    tags: document.getElementById("tags").value.split(",").map(t => t.trim()).filter(t => t),
    description: document.getElementById("description").value.trim(),
    link: document.getElementById("link").value.trim(),
    file: fileData || (existing ? existing.file : null),
    fileName: fileName || (existing ? existing.fileName : ""),
    added: existing ? existing.added : Date.now()
  };

  if (existing) {
    assets[assets.indexOf(existing)] = asset;
  } else {
    assets.push(asset);
  }

  if (saveToStorage()) {
    closeModal("formModal");
    renderAssets();
  }
}

// ---------- VIEW ----------
function viewAsset(id) {
  const a = assets.find(x => x.id === id);
  let preview = ICONS[a.type] || "📁";

  if (a.file) {
    if (a.type === "Image") preview = `<img src="${a.file}" alt="">`;
    if (a.type === "Video") preview = `<video src="${a.file}" controls></video>`;
    if (a.type === "Audio") preview = `<audio src="${a.file}" controls></audio>`;
  }

  document.getElementById("viewContent").innerHTML = `
    <div class="detail-preview">${preview}</div>
    <h3 style="margin-bottom:10px">${escapeHTML(a.title)}</h3>
    <div class="detail-row"><b>Type</b> ${a.type}</div>
    <div class="detail-row"><b>Category</b> ${escapeHTML(a.category)}</div>
    <div class="detail-row"><b>Author</b> ${escapeHTML(a.author || "—")}</div>
    <div class="detail-row"><b>Year</b> ${a.year || "—"}</div>
    <div class="detail-row"><b>Tags</b> ${a.tags.length ? a.tags.map(t => '<span class="badge">' + escapeHTML(t) + '</span>').join("") : "—"}</div>
    <div class="detail-row"><b>Description</b> ${escapeHTML(a.description || "—")}</div>
    <div class="detail-row"><b>Added on</b> ${new Date(a.added).toLocaleDateString()}</div>
    <div class="detail-actions">
      ${a.file ? `<a class="btn btn-primary" href="${a.file}" download="${escapeHTML(a.fileName)}">⬇ Download File</a>` : ""}
      ${a.link ? `<a class="btn" href="${escapeHTML(a.link)}" target="_blank">🔗 Open Link</a>` : ""}
      <button class="btn" onclick="closeModal('viewModal'); openForm(${a.id})">Edit</button>
    </div>`;
  openModal("viewModal");
}

// ---------- DELETE ----------
function deleteAsset(id) {
  const a = assets.find(x => x.id === id);
  if (confirm('Delete "' + a.title + '"? This cannot be undone.')) {
    assets = assets.filter(x => x.id !== id);
    saveToStorage();
    renderAssets();
  }
}

// ---------- BACKUP ----------
function exportData() {
  const blob = new Blob([JSON.stringify(assets, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "library-backup.json";
  link.click();
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function () {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data)) throw new Error();
      assets = data;
      saveToStorage();
      renderAssets();
      alert("Imported " + data.length + " assets.");
    } catch (e) {
      alert("Invalid backup file.");
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

function resetData() {
  if (confirm("This will delete all your assets and restore the sample data. Continue?")) {
    assets = SAMPLE_DATA.slice();
    saveToStorage();
    renderAssets();
  }
}

// ---------- HELPERS ----------
function openModal(id) { document.getElementById(id).classList.add("show"); }
function closeModal(id) { document.getElementById(id).classList.remove("show"); }

// Close modal when clicking outside the box
document.querySelectorAll(".modal").forEach(function (m) {
  m.addEventListener("click", function (e) { if (e.target === m) closeModal(m.id); });
});

// Prevents broken layout if someone types HTML in a field
function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ---------- START ----------
loadAssets();
renderAssets();

const key = "rewind.memories.v1";
const dialog = document.querySelector("#editor");
const form = document.querySelector("#memoryForm");
const dateField = document.querySelector("#memoryDate");
const imageField = document.querySelector("#memoryImage");
const preview = document.querySelector("#imagePreview");
let memories = read();
let editingId = null;
let imageData = "";
function read() { try { const data = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(data) ? data.filter(m => m && typeof m.caption === "string" && /^\d{4}-\d{2}-\d{2}$/.test(m.date)) : []; } catch { return []; } }
function persist() { try { localStorage.setItem(key, JSON.stringify(memories)); return true; } catch { alert("The browser could not store this memory. Try a smaller image or remove old entries."); return false; } }
function render() {
  const timeline = document.querySelector("#timeline"); timeline.replaceChildren();
  const sorted = [...memories].sort((a,b) => b.date.localeCompare(a.date));
  document.querySelector("#empty").hidden = sorted.length > 0;
  document.querySelector("#memoryCount").textContent = `${memories.length} ${memories.length === 1 ? "ENTRY" : "ENTRIES"}`;
  sorted.forEach(memory => {
    const row = document.createElement("article"); row.className = "entry";
    const time = document.createElement("time"); time.dateTime = memory.date; time.textContent = new Date(`${memory.date}T12:00:00`).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
    const dot = document.createElement("span"); dot.className = "dot";
    const card = document.createElement("div"); card.className = `memory${memory.image ? "" : " no-image"}`;
    if (memory.image) { const image = document.createElement("img"); image.src = memory.image; image.alt = `Image for ${memory.caption}`; card.append(image); }
    const copy = document.createElement("div"); const title = document.createElement("h2"); title.textContent = memory.caption;
    const actions = document.createElement("div"); actions.className = "memory-actions";
    const edit = document.createElement("button"); edit.type = "button"; edit.textContent = "Edit"; edit.addEventListener("click", () => openEditor(memory));
    const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "Delete"; remove.addEventListener("click", () => {
      if (!confirm("Delete this memory from this browser?")) return;
      memories = memories.filter(item => item.id !== memory.id); if (persist()) render();
    });
    actions.append(edit,remove); copy.append(title,actions); card.append(copy); row.append(time,dot,card); timeline.append(row);
  });
}
function openEditor(memory) {
  editingId = memory ? memory.id : null; imageData = memory ? memory.image || "" : "";
  document.querySelector("#formEyebrow").textContent = memory ? "EDIT MEMORY" : "NEW MEMORY";
  document.querySelector("#formTitle").textContent = memory ? "Keep the details true" : "Save a moment";
  document.querySelector("#memoryCaption").value = memory ? memory.caption : "";
  dateField.value = memory ? memory.date : new Date().toISOString().slice(0,10);
  imageField.value = ""; preview.src = imageData; preview.hidden = !imageData;
  dialog.showModal();
}
imageField.addEventListener("change", () => {
  const file = imageField.files[0]; if (!file) return;
  if (!file.type.startsWith("image/") || file.size > 600 * 1024) { alert("Choose an image under 600 KB."); imageField.value = ""; return; }
  const reader = new FileReader();
  reader.onload = () => { imageData = String(reader.result); preview.src = imageData; preview.hidden = false; };
  reader.onerror = () => alert("The image could not be read.");
  reader.readAsDataURL(file);
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const caption = document.querySelector("#memoryCaption").value.trim();
  if (!caption || !dateField.value) return;
  if (editingId) {
    const memory = memories.find(item => item.id === editingId);
    if (memory) { memory.caption = caption; memory.date = dateField.value; memory.image = imageData; }
  } else memories.push({ id: `${Date.now()}-${Math.random()}`, caption, date: dateField.value, image: imageData });
  if (persist()) { dialog.close(); render(); }
});
document.querySelector("#openEditor").addEventListener("click", () => openEditor(null));
document.querySelector("#closeEditor").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
render();

const KEY = "notes-list";
const form = document.getElementById("form");
const text = document.getElementById("text");
const list = document.getElementById("list");
const error = document.getElementById("error");
const offline = document.getElementById("offline");

function load() {
  return JSON.parse(localStorage.getItem(KEY)) || [];
}

function render() {
  list.replaceChildren(...load().map((note) => {
    const item = document.createElement("li");
    const body = document.createElement("p");
    const button = document.createElement("button");
    body.textContent = note.text;
    button.type = "button";
    button.textContent = "Delete";
    button.setAttribute("aria-label", "Delete note: " + note.text.slice(0, 50));
    button.addEventListener("click", () => remove(note));
    item.append(body, button);
    return item;
  }));
}

// Reads the saved list again before each change, so a second open tab loses nothing.
function change(update, message) {
  try {
    localStorage.setItem(KEY, JSON.stringify(update(load())));
    render();
    error.textContent = "";
    return true;
  } catch {
    error.textContent = message;
    return false;
  }
}

function remove(note) {
  if (!confirm(`Delete this note?\n\n${note.text.slice(0, 100)}`)) return;
  if (change((notes) => notes.filter((n) => n.id !== note.id), "The note could not be deleted.")) {
    document.getElementById("list-title").focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = text.value.trim();
  if (!value) return;
  const note = { id: crypto.randomUUID(), text: value };
  if (change((notes) => [note, ...notes], "The note could not be saved. Your text is still in the box.")) {
    text.value = "";
  }
});

function showConnection() {
  offline.textContent = navigator.onLine ? "" : "You are offline. Your notes are still here.";
}

addEventListener("online", showConnection);
addEventListener("offline", showConnection);
addEventListener("storage", render);

showConnection();
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(console.error);
}
try {
  render();
} catch {
  error.textContent = "Your saved notes could not be read.";
}

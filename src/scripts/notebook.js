import { createStoryIndex } from "./story-index.js";
import { stories } from "../data/stories.js";
import {
  STORAGE_KEY,
  emptyEntry,
  emptyNotebook,
  validateNotebook,
  wordCount,
  todayLocal,
} from "../lib/notebook-store.js";

import { $ } from "./dom.js";
import { setupDialogs } from "./dialogs.js";
const ids = stories.map((story) => story.id);
$("#search-icon").innerHTML =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';

let state = emptyNotebook(),
  tab = "notes",
  saveError = false,
  toastTimer;
try {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) state = validateNotebook(JSON.parse(stored), ids);
} catch {
  saveError = true;
  queueMicrotask(() =>
    toast(
      "Your saved notebook could not be loaded. Restore a backup before editing.",
    ),
  );
}
const readHash = () => {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return "";
  }
};
const hashId = readHash();
if (ids.includes(hashId)) state.selected = hashId;
const currentStory = () =>
  stories.find((s) => s.id === state.selected) || stories[0];
const entryFor = (id) => state.entries[id] || emptyEntry();
const currentEntry = () => entryFor(state.selected);

function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 4500);
}
function updateSaveStatus() {
  $("#save-status").textContent = saveError
    ? "Not saved · export a backup"
    : "Saved on this device";
  $(".notes-meta").classList.toggle("error", saveError);
}
function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    saveError = false;
  } catch {
    if (!saveError)
      toast(
        "This device could not save your changes. Use Backup to export them.",
      );
    saveError = true;
  }
  updateSaveStatus();
}
function updateEntry(changes) {
  state.entries[state.selected] = {
    ...currentEntry(),
    ...changes,
    updatedAt: new Date().toISOString(),
  };
  persist();
}
const renderList = createStoryIndex({
  entryFor,
  getSelected: () => state.selected,
  selectStory,
});
const placeholders = {
  notes: "Your thoughts on this story…",
  quotes: "A line you want to come back to…",
  questions: "What are you still wondering about?",
};
const tabLabels = {
  notes: "My notes",
  quotes: "Memorable lines",
  questions: "Questions",
};
function renderEditor() {
  const value = currentEntry()[tab];
  $("#notes").value = value;
  $("#notes").placeholder = placeholders[tab];
  $("#notes").setAttribute("aria-label", tabLabels[tab]);
  $("#notes-panel").setAttribute("aria-labelledby", `tab-${tab}`);
  document.querySelectorAll("[data-tab]").forEach((button) => {
    const active = button.dataset.tab === tab;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  });
  renderNoteMeta();
}
function renderNoteMeta() {
  const value = $("#notes").value,
    count = wordCount(value);
  $("#word-count").textContent = `${count} ${count === 1 ? "word" : "words"}`;
  updateSaveStatus();
}
function renderStory() {
  const story = currentStory(),
    entry = currentEntry(),
    index = stories.indexOf(story);
  document.title = `${story.title} · The Positronic Notebook`;
  $("#story-number").textContent =
    `${String(story.number).padStart(2, "0")} / ${stories.length}`;
  $("#story-title").textContent = story.title;
  $("#story-title").style.fontSize = story.title.length > 24 ? "1.8rem" : "";
  $("#story-year").textContent = story.year;
  $("#story-collection").textContent = story.collection;
  $("#reading-status").value = entry.status;
  $("#reading-status").closest("notebook-select").refresh?.();
  $("#date-row").hidden = entry.status !== "read";
  $("#finished-date").value = entry.finishedDate;
  const favorite = $("#favorite-button");
  favorite.textContent = entry.favorite ? "★" : "☆";
  favorite.setAttribute("aria-pressed", String(entry.favorite));
  favorite.setAttribute(
    "aria-label",
    entry.favorite ? "Remove story from favorites" : "Add story to favorites",
  );
  $("#page-position").textContent = String(index + 1).padStart(2, "0");
  $("#previous-button").disabled = index === 0;
  $("#previous-button").textContent =
    index === 0 ? "First story" : "Previous story";
  $("#next-button").disabled = index === stories.length - 1;
  $("#next-button").textContent =
    index === stories.length - 1
      ? "Last story"
      : `Next: ${stories[index + 1].title}`;
  renderEditor();
  renderList();
}
function closeMenu() {
  $("#contents-page").classList.remove("open");
  $("#menu-button").setAttribute("aria-expanded", "false");
}
function selectStory(id) {
  if (!ids.includes(id)) return;
  state.selected = id;
  persist();
  history.replaceState(null, "", `#${id}`);
  renderStory();
  closeMenu();
}
$("#notes").addEventListener("input", () => {
  updateEntry({ [tab]: $("#notes").value });
  renderNoteMeta();
});
document.querySelectorAll("[data-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    tab = button.dataset.tab;
    renderEditor();
  });
  button.addEventListener("keydown", (event) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const tabs = Object.keys(tabLabels);
    const index = tabs.indexOf(tab);
    tab =
      tabs[
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? 2
            : (index + (event.key === "ArrowRight" ? 1 : 2)) % 3
      ];
    renderEditor();
    $(`#tab-${tab}`).focus();
  });
});
$("#favorite-button").addEventListener("click", () => {
  updateEntry({ favorite: !currentEntry().favorite });
  renderStory();
});
$("#reading-status").addEventListener("change", (event) => {
  const status = event.target.value;
  updateEntry({
    status,
    finishedDate:
      status === "read" ? currentEntry().finishedDate || todayLocal() : "",
  });
  renderStory();
});
$("#finished-date").addEventListener("change", (event) =>
  updateEntry({ finishedDate: event.target.value }),
);
$("#previous-button").addEventListener("click", () => {
  const index = stories.findIndex((s) => s.id === state.selected);
  if (index > 0) selectStory(stories[index - 1].id);
});
$("#next-button").addEventListener("click", () => {
  const index = stories.findIndex((s) => s.id === state.selected);
  if (index < stories.length - 1) selectStory(stories[index + 1].id);
});
$("#search").addEventListener("input", renderList);
$("#collection").addEventListener("change", renderList);
$("#menu-button").setAttribute("aria-expanded", "false");
$("#menu-button").setAttribute("aria-controls", "contents-page");
$("#menu-button").addEventListener("click", () => {
  $("#contents-page").classList.add("open");
  $("#menu-button").setAttribute("aria-expanded", "true");
  $("#close-menu").focus();
});
$("#close-menu").addEventListener("click", () => {
  closeMenu();
  $("#menu-button").focus();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});
window.addEventListener("hashchange", () => {
  const id = readHash();
  if (ids.includes(id)) selectStory(id);
});

setupDialogs({
  getState: () => state,
  entryFor,
  selectStory,
  restoreNotebook(imported) {
    state = imported;
    persist();
    history.replaceState(null, "", `#${state.selected}`);
    renderStory();
    return !saveError;
  },
  toast,
});
renderStory();

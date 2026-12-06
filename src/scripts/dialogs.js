import { $ } from "./dom.js";
import { stories } from "../data/stories.js";
import { validateNotebook, todayLocal } from "../lib/notebook-store.js";
const ids = stories.map((story) => story.id);
export function setupDialogs({
  getState,
  entryFor,
  selectStory,
  restoreNotebook,
  toast,
}) {
  const modal = $("#modal");
  function openModal(title, content) {
    $("#modal-content").innerHTML = `<h2>${title}</h2>${content}`;
    modal.showModal();
  }
  function openTemplate(name) {
    const template = $(`#${name}-template`);
    $("#modal-content").replaceChildren(template.content.cloneNode(true));
    modal.showModal();
  }
  $("#close-modal").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      const box = modal.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        modal.close();
    }
  });
  $("#laws-button").addEventListener("click", () => openTemplate("laws"));
  $("#about-button").addEventListener("click", () => openTemplate("about"));
  $("#overview-button").addEventListener("click", () => {
    const read = stories.filter((s) => entryFor(s.id).status === "read").length,
      reading = stories.filter(
        (s) => entryFor(s.id).status === "reading",
      ).length;
    openModal(
      "Your reading log.",
      `<div class="reading-summary">${read} FINISHED · ${reading} READING · ${stories.length - read - reading} TO DISCOVER</div><div id="log-list"></div>`,
    );
    for (const story of stories) {
      const entry = entryFor(story.id),
        button = document.createElement("button");
      button.className = "log-row";
      const title = document.createElement("span");
      title.textContent = story.title;
      const detail = document.createElement("small");
      detail.textContent = `${story.collection} · ${story.year}${entry.favorite ? " · Favorite" : ""}`;
      title.append(detail);
      const status = document.createElement("span");
      status.className = "log-status";
      status.textContent =
        entry.status === "read"
          ? `Finished${entry.finishedDate ? " · " + entry.finishedDate : ""}`
          : entry.status === "reading"
            ? "Reading"
            : "To be read";
      button.append(title, status);
      button.addEventListener("click", () => {
        selectStory(story.id);
        modal.close();
      });
      $("#log-list").append(button);
    }
  });
  $("#backup-button").addEventListener("click", () => {
    const count = Object.values(getState().entries).filter(
      (e) => e.notes || e.quotes || e.questions,
    ).length;
    openTemplate("backup");
    $("#backup-summary").textContent =
      `${count} ${count === 1 ? "story has" : "stories have"} notes · ${stories.filter((s) => entryFor(s.id).status === "read").length} stories finished`;
    $("#export-button").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(getState(), null, 2)], {
          type: "application/json",
        }),
        url = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = url;
      a.download = `positronic-notebook-${todayLocal()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("Notebook backup downloaded.");
    });
    $("#import-button").addEventListener("click", () =>
      $("#import-file").click(),
    );
    $("#import-file").addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        if (file.size > 5 * 1024 * 1024)
          throw new Error("This backup is too large (maximum 5 MB).");
        const imported = validateNotebook(JSON.parse(await file.text()), ids);
        const container = $("#import-preview");
        container.replaceChildren();
        const p = document.createElement("p");
        p.textContent = `Ready to restore ${Object.keys(imported.entries).length} story entries. This replaces your current notes and progress. Download a backup first if you want to keep them.`;
        const button = document.createElement("button");
        button.className = "primary-button";
        button.textContent = "Replace notebook & restore";
        button.addEventListener("click", () => {
          const saved = restoreNotebook(imported);
          modal.close();
          toast(
            saved
              ? "Your notebook has been restored."
              : "Restored in memory. Export a backup to keep it.",
          );
        });
        container.append(p, button);
      } catch (error) {
        $("#import-preview").textContent =
          error instanceof SyntaxError
            ? "That file is not valid JSON. Choose a notebook backup."
            : error.message;
      }
      event.target.value = "";
    });
  });
}

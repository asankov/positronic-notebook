import { $ } from "./dom.js";
import { stories, collections } from "../data/stories.js";

export function createStoryIndex({ entryFor, getSelected, selectStory }) {
  return function renderList() {
    const search = $("#search").value.toLocaleLowerCase().trim(),
      collection = $("#collection").value;
    const matching = stories.filter((story) => {
      const entry = entryFor(story.id);
      const text =
        `${story.title} ${story.year} ${story.collection}`.toLocaleLowerCase();
      if (search && !text.includes(search)) return false;
      if (collection === "all") return true;
      if (collection === "The Complete Robot") return story.number <= 31;
      if (collection === "favorites") return entry.favorite;
      if (collection === "read" || collection === "reading")
        return entry.status === collection;
      return story.collection === collection;
    });
    const list = $("#story-list");
    list.replaceChildren();
    for (const collection of collections) {
      const group = matching.filter((story) => story.collection === collection);
      if (!group.length) continue;
      const label = document.createElement("div");
      label.className = "collection-label";
      label.textContent =
        collection === "The Complete Robot"
          ? "More from The Complete Robot"
          : collection;
      list.append(label);
      for (const story of group) {
        const entry = entryFor(story.id),
          button = document.createElement("button");
        button.className = `story-link${story.id === getSelected() ? " active" : ""}`;
        if (story.id === getSelected())
          button.setAttribute("aria-current", "page");
        button.dataset.storyId = story.id;
        const num = document.createElement("span");
        num.className = "story-order";
        num.textContent = String(story.number).padStart(2, "0");
        const title = document.createElement("span");
        title.className = "story-link-title";
        title.textContent = story.title;
        const dot = document.createElement("span");
        dot.className = `story-dot ${entry.status}`;
        dot.setAttribute(
          "aria-label",
          entry.status === "read"
            ? "Finished"
            : entry.status === "reading"
              ? "Reading"
              : "To be read",
        );
        button.append(num, title, dot);
        button.addEventListener("click", () => selectStory(story.id));
        list.append(button);
      }
    }
    if (!matching.length) {
      const empty = document.createElement("p");
      empty.className = "no-stories";
      empty.textContent = "No stories here yet. Try another search or filter.";
      list.append(empty);
    }
    const read = stories.filter(
      (story) => entryFor(story.id).status === "read",
    ).length;
    $("#progress-count").textContent = `${read} / ${stories.length} read`;
  };
}

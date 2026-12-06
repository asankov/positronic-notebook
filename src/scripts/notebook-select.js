/** A select-only combobox with a styled, keyboard-accessible listbox. */
class NotebookSelect extends HTMLElement {
  connectedCallback() {
    if (this.trigger) return;
    this.select = this.querySelector("select");
    if (!this.select) return;
    this.controller = new AbortController();
    const { signal } = this.controller;
    this.options = [...this.select.options];
    this.active = this.select.selectedIndex;
    this.trigger = document.createElement("button");
    this.trigger.type = "button";
    this.trigger.className = "select-trigger";
    this.trigger.setAttribute("role", "combobox");
    this.trigger.setAttribute(
      "aria-label",
      this.select.getAttribute("aria-label"),
    );
    this.trigger.setAttribute("aria-haspopup", "listbox");
    this.trigger.setAttribute("aria-expanded", "false");
    this.menu = document.createElement("div");
    this.menu.id = `${this.select.id}-options`;
    this.menu.className = "select-menu";
    this.menu.hidden = true;
    this.menu.setAttribute("role", "listbox");
    this.menu.setAttribute(
      "aria-label",
      this.select.getAttribute("aria-label"),
    );
    this.trigger.setAttribute("aria-controls", this.menu.id);
    this.items = [];

    for (const child of this.select.children) {
      if (child.tagName === "OPTGROUP") {
        const group = document.createElement("div");
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", child.label);
        const label = document.createElement("div");
        label.className = "select-group-label";
        label.setAttribute("aria-hidden", "true");
        label.textContent = child.label;
        group.append(label);
        for (const option of child.children)
          group.append(this.createOption(option));
        this.menu.append(group);
      } else {
        this.menu.append(this.createOption(child));
      }
    }

    this.append(this.trigger, this.menu);
    this.select.hidden = true;
    this.refresh();
    this.trigger.addEventListener(
      "click",
      () => (this.isOpen ? this.close() : this.open()),
      { signal },
    );
    this.trigger.addEventListener("keydown", (event) => this.onKeydown(event), {
      signal,
    });
    this.select.addEventListener("change", () => this.refresh(), { signal });
    this.menu.addEventListener(
      "pointerdown",
      (event) => event.preventDefault(),
      { signal },
    );
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!this.contains(event.target)) this.close();
      },
      { signal },
    );
    this.addEventListener(
      "focusout",
      (event) => {
        if (!this.contains(event.relatedTarget)) this.close();
      },
      { signal },
    );
  }

  disconnectedCallback() {
    this.controller?.abort();
    clearTimeout(this.typeTimer);
  }

  get isOpen() {
    return !this.menu.hidden;
  }

  createOption(option) {
    const index = this.options.indexOf(option);
    const item = document.createElement("div");
    item.id = `${this.select.id}-option-${index}`;
    item.className = "select-option";
    item.setAttribute("role", "option");
    item.textContent = option.textContent;
    item.addEventListener("click", () => this.commit(index), {
      signal: this.controller.signal,
    });
    this.items[index] = item;
    return item;
  }

  refresh() {
    this.trigger.textContent =
      this.select.selectedOptions[0]?.textContent || "";
    this.dataset.value = this.select.value;
    this.items.forEach((item, index) => {
      item.setAttribute(
        "aria-selected",
        String(index === this.select.selectedIndex),
      );
    });
  }

  open() {
    this.menu.hidden = false;
    this.trigger.setAttribute("aria-expanded", "true");
    this.highlight(this.select.selectedIndex);
  }

  close() {
    this.menu.hidden = true;
    this.trigger.setAttribute("aria-expanded", "false");
    this.trigger.removeAttribute("aria-activedescendant");
    this.typeBuffer = "";
  }

  highlight(index) {
    this.active = Math.max(0, Math.min(this.options.length - 1, index));
    this.items.forEach((item, i) =>
      item.classList.toggle("is-active", i === this.active),
    );
    this.trigger.setAttribute(
      "aria-activedescendant",
      this.items[this.active].id,
    );
    this.items[this.active].scrollIntoView({ block: "nearest" });
  }

  commit(index) {
    this.select.selectedIndex = index;
    this.refresh();
    this.close();
    this.select.dispatchEvent(new Event("change", { bubbles: true }));
    this.trigger.focus();
  }

  onKeydown(event) {
    const { key } = event;
    if (key === "Escape") {
      if (this.isOpen) event.stopPropagation();
      this.close();
      return;
    }
    if (key === "Tab") {
      if (this.isOpen) this.commit(this.active);
      return;
    }
    if (["Enter", " ", "ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      event.preventDefault();
      if (!this.isOpen) {
        this.open();
        if (key === "Home") this.highlight(0);
        if (key === "End") this.highlight(this.options.length - 1);
        return;
      }
      if (key === "Enter" || key === " ") this.commit(this.active);
      if (key === "ArrowDown") this.highlight(this.active + 1);
      if (key === "ArrowUp") this.highlight(this.active - 1);
      if (key === "Home") this.highlight(0);
      if (key === "End") this.highlight(this.options.length - 1);
      return;
    }
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (!this.isOpen) this.open();
      this.typeBuffer = (this.typeBuffer || "") + key.toLocaleLowerCase();
      clearTimeout(this.typeTimer);
      this.typeTimer = setTimeout(() => {
        this.typeBuffer = "";
      }, 600);
      const index = this.options.findIndex((option) =>
        option.textContent
          .trim()
          .toLocaleLowerCase()
          .startsWith(this.typeBuffer),
      );
      if (index >= 0) this.highlight(index);
    }
  }
}

if (!customElements.get("notebook-select"))
  customElements.define("notebook-select", NotebookSelect);

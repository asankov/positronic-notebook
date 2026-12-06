export const STORAGE_KEY = "positronic-notebook:v1";
export const emptyEntry = () => ({
  notes: "",
  quotes: "",
  questions: "",
  status: "unread",
  favorite: false,
  finishedDate: "",
  updatedAt: "",
});
export const emptyNotebook = () => ({
  version: 1,
  selected: "robbie",
  entries: {},
});
export function validateNotebook(value, ids) {
  if (
    !value ||
    value.version !== 1 ||
    typeof value.entries !== "object" ||
    !value.entries ||
    Array.isArray(value.entries)
  )
    throw new Error("This is not a Positronic Notebook backup.");
  const result = emptyNotebook();
  result.selected = ids.includes(value.selected) ? value.selected : ids[0];
  for (const [id, entry] of Object.entries(value.entries)) {
    if (!ids.includes(id)) continue;
    if (!entry || typeof entry !== "object")
      throw new Error("A story entry is invalid.");
    const clean = emptyEntry();
    for (const field of [
      "notes",
      "quotes",
      "questions",
      "finishedDate",
      "updatedAt",
    ]) {
      if (entry[field] !== undefined && typeof entry[field] !== "string")
        throw new Error("A note has an invalid format.");
      clean[field] = entry[field] || "";
    }
    if (clean.finishedDate && !/^\d{4}-\d{2}-\d{2}$/.test(clean.finishedDate))
      throw new Error("A reading date is invalid.");
    if (!["unread", "reading", "read"].includes(entry.status))
      throw new Error("A reading status is invalid.");
    clean.status = entry.status;
    clean.favorite = entry.favorite === true;
    result.entries[id] = clean;
  }
  return result;
}
export function wordCount(value) {
  return value.trim() ? value.trim().split(/\s+/u).length : 0;
}
export function todayLocal() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

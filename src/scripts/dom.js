/** Query a required element and fail clearly if the page contract changes. */
export function $(selector) {
  const element = document.querySelector(selector);
  if (!element) throw new Error(`Missing notebook element: ${selector}`);
  return element;
}

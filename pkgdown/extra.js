// Replaces the light switch menu of pkgdown with a button for light and dark mode.
// The setting is stored as in pkgdown. Before the first click, the mode of the system is used.
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const menuButton = document.getElementById("dropdown-lightswitch");
  if (!menuButton) return;

  const button = document.createElement("button");
  button.type = "button";
  button.id = "lightswitch";
  button.className = "nav-link";
  const icon = document.createElement("span");
  button.append(icon);

  const nextTheme = () => (root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark");
  const update = () => {
    const label = `Switch to ${nextTheme()} mode`;
    icon.className = nextTheme() === "dark" ? "fa fa-moon fa-lg" : "fa fa-sun fa-lg";
    button.title = label;
    button.setAttribute("aria-label", label);
  };

  button.addEventListener("click", () => {
    const theme = nextTheme();
    root.setAttribute("data-bs-theme", theme);
    localStorage.setItem("theme", theme);
  });

  new MutationObserver(update).observe(root, { attributeFilter: ["data-bs-theme"] });
  update();

  const item = menuButton.closest(".nav-item");
  item.classList.remove("dropdown");
  item.replaceChildren(button);
});

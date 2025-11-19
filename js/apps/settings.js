(function() {
  window.Win94 = window.Win94 || {};
  window.Win94.apps = window.Win94.apps || {};

  // Utility DOM helpers
  const $ = (sel, root = document) => root.querySelector(sel);

  window.Win94.apps.settings = {
    title: "Settings",
    width: 320,
    height: 220,
    content: createSettingsContent,
  };

  function createSettingsContent(container) {
    container.innerHTML = "";

    const list = document.createElement("div");
    list.className = "settings-list";

    // Wallpaper selector
    const wp = document.createElement("div");
    wp.className = "settings-option";
    const wpLabel = document.createElement("span");
    wpLabel.textContent = "Wallpaper:";
    const wpSelect = document.createElement("select");
    const wallpapers = [
      { label: "Teal Gradient (Default)", value: "teal" },
      { label: "Midnight", value: "midnight" },
      { label: "Sunset", value: "sunset" },
      { label: "Plain Blue", value: "blue" },
    ];
    wallpapers.forEach((w) => {
      const opt = document.createElement("option");
      opt.value = w.value;
      opt.textContent = w.label;
      wpSelect.appendChild(opt);
    });
    wp.appendChild(wpLabel);
    wp.appendChild(wpSelect);
    list.appendChild(wp);

    // Sound toggle (visual only)
    const snd = document.createElement("div");
    snd.className = "settings-option";
    const sndLabel = document.createElement("span");
    sndLabel.textContent = "System sounds:";
    const sndCheck = document.createElement("input");
    sndCheck.type = "checkbox";
    sndCheck.checked = true;
    snd.appendChild(sndLabel);
    snd.appendChild(sndCheck);
    list.appendChild(snd);

    // Retro mode info
    const info = document.createElement("div");
    info.style.fontSize = "9px";
    info.style.marginTop = "4px";
    info.textContent = "Win94 is a client-side simulation for retro fun.";
    list.appendChild(info);

    wpSelect.addEventListener("change", () => {
      applyWallpaper(wpSelect.value);
    });

    container.appendChild(list);
  }

  function applyWallpaper(mode) {
    const wall = $("#wallpaper");
    if (!wall) return;
    switch (mode) {
      case "midnight":
        wall.style.background = "#000000"; // Solid black for high contrast
        break;
      case "sunset":
        wall.style.background = "#ff8080"; // Solid pinkish
        break;
      case "blue":
        wall.style.background = "#0000ff"; // Solid blue
        break;
      case "teal":
      default:
        wall.style.background = "#008080"; // Classic Win95 Teal
        break;
    }
  }
})();
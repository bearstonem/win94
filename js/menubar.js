(function() {
  window.Win94 = window.Win94 || {};

  function createMenuBar(container, menus) {
    const bar = document.createElement("div");
    bar.className = "menu-bar";

    let activeMenu = null;

    menus.forEach(menu => {
      const btn = document.createElement("div");
      btn.className = "menu-btn";
      // Underline first letter logic could go here (access keys)
      btn.innerHTML = `<span class="menu-label">${menu.label}</span>`;
      
      btn.addEventListener("mousedown", (e) => {
        e.stopPropagation();
        if (activeMenu === menu) {
          closeMenu();
        } else {
          openMenu(menu, btn);
        }
      });

      btn.addEventListener("mouseenter", () => {
        if (activeMenu && activeMenu !== menu) {
          openMenu(menu, btn);
        }
      });

      bar.appendChild(btn);
    });

    function openMenu(menu, btn) {
      closeMenu();
      activeMenu = menu;
      btn.classList.add("active");

      const dropdown = document.createElement("div");
      dropdown.className = "menu-dropdown win95-border-outset";
      
      // Position
      const rect = btn.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      // Relative to container if container is relative/absolute? 
      // Actually, dropdown should probably be appended to body or a high-level overlay to avoid clipping,
      // but for simplicity let's append to the button or bar and use absolute positioning.
      // Appending to bar is safer for cleanup.
      dropdown.style.top = (btn.offsetHeight) + "px";
      dropdown.style.left = (btn.offsetLeft) + "px";

      menu.items.forEach(item => {
        if (item.separator) {
          const sep = document.createElement("div");
          sep.className = "menu-separator";
          dropdown.appendChild(sep);
        } else {
          const row = document.createElement("div");
          row.className = "menu-item";
          if (item.disabled) row.classList.add("disabled");
          
          row.textContent = item.label;
          
          if (!item.disabled) {
            row.addEventListener("click", (e) => {
              e.stopPropagation();
              closeMenu();
              if (item.action) item.action();
            });
          }
          
          dropdown.appendChild(row);
        }
      });

      bar.appendChild(dropdown);

      // Close on click outside
      const closeHandler = (e) => {
        if (!bar.contains(e.target)) {
          closeMenu();
          document.removeEventListener("mousedown", closeHandler);
        }
      };
      document.addEventListener("mousedown", closeHandler);
    }

    function closeMenu() {
      if (!activeMenu) return;
      const activeBtn = Array.from(bar.children).find(c => c.classList.contains("active"));
      if (activeBtn) activeBtn.classList.remove("active");
      
      const dropdown = bar.querySelector(".menu-dropdown");
      if (dropdown) dropdown.remove();
      
      activeMenu = null;
    }

    container.appendChild(bar);
    return { close: closeMenu };
  }

  window.Win94.createMenuBar = createMenuBar;
})();
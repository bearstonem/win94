(function() {
  window.Win94 = window.Win94 || {};
  const { createWindow, closeAllWindows, createNode, deleteNode } = window.Win94;

  // Utility DOM helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const DESKTOP = $("#desktop");
  const START_BUTTON = $("#start-button");
  const START_MENU = $("#start-menu");
  const BOOT_SCREEN = $("#boot-screen");
  const BOOT_BAR = $(".boot-bar");
  const CLOCK = $("#taskbar-clock");
  const SHUTDOWN_OVERLAY = $("#shutdown-overlay");
  const SHUTDOWN_CONFIRM = $("#shutdown-confirm");
  const SHUTDOWN_CANCEL = $("#shutdown-cancel");

  // Boot sequence
  function startBootSequence() {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 7 + Math.random() * 8;
      if (progress >= 100) progress = 100;
      if (BOOT_BAR) BOOT_BAR.style.width = progress + "%";
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          if (BOOT_SCREEN) BOOT_SCREEN.style.display = "none";
          if (DESKTOP) DESKTOP.classList.remove("hidden");
        }, 400);
      }
    }, 140);
  }

  // Clock
  function startClock() {
    if (!CLOCK) return;
    const update = () => {
      const d = new Date();
      let h = d.getHours();
      const m = d.getMinutes().toString().padStart(2, "0");
      const ampm = h >= 12 ? "PM" : "AM";
      h = h % 12;
      if (h === 0) h = 12;
      CLOCK.textContent = `${h}:${m} ${ampm}`;
    };
    update();
    setInterval(update, 1000 * 30);
  }

  // Start menu
  function setupStartMenu() {
    if (!START_BUTTON || !START_MENU) return;

    const toggleMenu = () => {
      const hidden = START_MENU.classList.contains("hidden");
      if (hidden) {
        START_MENU.classList.remove("hidden");
      } else {
        START_MENU.classList.add("hidden");
      }
    };

    START_BUTTON.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    // Close menu when clicking outside
    document.addEventListener("click", (e) => {
      if (!START_MENU.classList.contains("hidden")) {
        if (!START_MENU.contains(e.target) && e.target !== START_BUTTON) {
          START_MENU.classList.add("hidden");
        }
      }
    });

    // Menu items open apps
    $$(".start-menu-item[data-app]", START_MENU).forEach((item) => {
      item.addEventListener("click", () => {
        const appId = item.getAttribute("data-app");
        START_MENU.classList.add("hidden");
        createWindow(appId);
      });
    });

    // Shutdown
    const shutdownItem = $("#start-shutdown");
    if (shutdownItem) {
      shutdownItem.addEventListener("click", () => {
        START_MENU.classList.add("hidden");
        showShutdown();
      });
    }
  }

  // Desktop icons
  function setupDesktopIcons() {
    $$(".desktop-icon").forEach((icon) => {
      setupIconEvents(icon);
    });

    // Deselect on desktop click
    DESKTOP.addEventListener("mousedown", (e) => {
      // If clicking directly on desktop/wallpaper, deselect icons
      if (e.target === DESKTOP || e.target.id === "wallpaper") {
        $$(".desktop-icon").forEach(i => i.classList.remove("selected"));
      }
      
      // Hide context menu on ANY click outside of it
      const ctx = $("#context-menu");
      if (ctx && !ctx.contains(e.target)) {
        ctx.classList.add("hidden");
      }
    });

    // Context Menu
    DESKTOP.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      const ctx = $("#context-menu");
      if (!ctx) return;
      
      ctx.style.left = e.clientX + "px";
      ctx.style.top = e.clientY + "px";
      ctx.classList.remove("hidden");
    });

    // Context menu items click
    $$(".context-item").forEach(item => {
      item.addEventListener("click", (e) => {
        const ctx = $("#context-menu");
        if (ctx) ctx.classList.add("hidden");
        
        if (item.id === "ctx-new") {
          createNewFolder(e.clientX, e.clientY); // Use click position or default
        }
      });
    });
  }

  function createNewFolder(x, y) {
    // Create in FS
    // Generate unique name
    let name = "New Folder";
    let counter = 2;
    while (!createNode([], name, "folder")) {
      name = `New Folder (${counter++})`;
    }

    const iconsContainer = $("#desktop-icons");
    const folder = document.createElement("div");
    folder.className = "desktop-icon";
    folder.dataset.app = "explorer"; // Opens explorer by default
    folder.dataset.type = "folder"; // Mark as user created folder
    folder.dataset.path = name; // Store path name
    
    // Find a free spot or use mouse position (simplified for now: just append)
    const count = $$(".desktop-icon").length;
    const col = Math.floor(count / 6);
    const row = count % 6;
    
    folder.style.left = (10 + col * 90) + "px";
    folder.style.top = (10 + row * 90) + "px";

    folder.innerHTML = `
      <div class="icon-graphic folder-icon"></div>
      <span>${name}</span>
    `;
    
    iconsContainer.appendChild(folder);
    setupIconEvents(folder);
  }

  function setupIconEvents(icon) {
    // Double click to open
    icon.addEventListener("dblclick", () => {
      const appId = icon.getAttribute("data-app");
      const path = icon.dataset.path ? [icon.dataset.path] : [];
      createWindow(appId, { initialPath: path });
    });

    // Dragging
    icon.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return; // Only left click
      e.preventDefault();
      
      // Select icon visual
      $$(".desktop-icon").forEach(i => i.classList.remove("selected"));
      icon.classList.add("selected");

      const rect = icon.getBoundingClientRect();
      const shiftX = e.clientX - rect.left;
      const shiftY = e.clientY - rect.top;

      function onMouseMove(e) {
        let newLeft = e.clientX - shiftX;
        let newTop = e.clientY - shiftY;

        // Boundaries
        const desktopRect = DESKTOP.getBoundingClientRect();
        const maxLeft = desktopRect.width - icon.offsetWidth;
        const maxTop = desktopRect.height - icon.offsetHeight - 32; // -32 for taskbar

        newLeft = Math.max(0, Math.min(newLeft, maxLeft));
        newTop = Math.max(0, Math.min(newTop, maxTop));

        icon.style.left = newLeft + "px";
        icon.style.top = newTop + "px";
      }

      function onMouseUp() {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
      }

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    });

    // Context Menu for Icons (Delete)
    icon.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation(); // Prevent desktop context menu
      
      // Create a temporary context menu for the icon
      // Or reuse the main one but with different items?
      // Let's create a simple custom one for icons or modify the existing one.
      // For simplicity, let's modify the existing one to show "Delete" if it's a user folder.
      
      if (icon.dataset.type === "folder") {
        showIconContextMenu(e.clientX, e.clientY, icon);
      }
    });
  }

  function showIconContextMenu(x, y, icon) {
    // Remove existing context menu if any
    let ctx = $("#icon-context-menu");
    if (ctx) ctx.remove();

    ctx = document.createElement("div");
    ctx.id = "icon-context-menu";
    ctx.style.position = "absolute";
    ctx.style.left = x + "px";
    ctx.style.top = y + "px";
    ctx.style.zIndex = "9999";
    ctx.style.background = "var(--win95-gray)";
    ctx.style.borderTop = "1px solid var(--win95-gray-light)";
    ctx.style.borderLeft = "1px solid var(--win95-gray-light)";
    ctx.style.borderRight = "1px solid var(--win95-black)";
    ctx.style.borderBottom = "1px solid var(--win95-black)";
    ctx.style.boxShadow = "1px 1px 0 var(--win95-gray-dark) inset, -1px -1px 0 var(--win95-gray-dark) inset";
    ctx.style.padding = "2px";
    ctx.style.display = "flex";
    ctx.style.flexDirection = "column";
    ctx.style.width = "150px";

    const deleteItem = document.createElement("div");
    deleteItem.className = "context-item";
    deleteItem.textContent = "Delete";
    deleteItem.addEventListener("click", () => {
      if (icon.dataset.path) {
        deleteNode([], icon.dataset.path);
      }
      icon.remove();
      ctx.remove();
    });

    ctx.appendChild(deleteItem);
    document.body.appendChild(ctx);

    // Close on click outside
    const closeMenu = (e) => {
      if (!ctx.contains(e.target)) {
        ctx.remove();
        document.removeEventListener("mousedown", closeMenu);
      }
    };
    document.addEventListener("mousedown", closeMenu);
  }

  // Shutdown overlay
  function showShutdown() {
    if (!SHUTDOWN_OVERLAY) return;
    SHUTDOWN_OVERLAY.classList.remove("hidden");
  }

  function hideShutdown() {
    if (!SHUTDOWN_OVERLAY) return;
    SHUTDOWN_OVERLAY.classList.add("hidden");
  }

  function setupShutdown() {
    if (!SHUTDOWN_OVERLAY) return;
    if (SHUTDOWN_CONFIRM) {
      SHUTDOWN_CONFIRM.addEventListener("click", () => {
        // Reset state to boot screen
        DESKTOP.classList.add("hidden");
        // Remove all windows and task items
        closeAllWindows();
        // Show boot again
        BOOT_BAR.style.width = "0%";
        BOOT_SCREEN.style.display = "flex";
        hideShutdown();
        startBootSequence();
      });
    }
    if (SHUTDOWN_CANCEL) {
      SHUTDOWN_CANCEL.addEventListener("click", hideShutdown);
    }
  }

  // Initialization
  window.addEventListener("DOMContentLoaded", () => {
    startBootSequence();
    startClock();
    setupStartMenu();
    setupDesktopIcons();
    setupShutdown();
  });
})();
(function() {
  window.Win94 = window.Win94 || {};
  const { apps } = window.Win94;

  // Utility DOM helpers
  const $ = (sel, root = document) => root.querySelector(sel);

  const WINDOWS_CONTAINER = $("#windows-container");
  const TASKBAR_APPS = $("#taskbar-apps");

  // Z-index management
  let topZ = 10;
  const windows = new Map(); // id -> {el, taskbarBtn, minimized}

  function createWindow(appId, args = {}) {
    const app = window.Win94.apps[appId]; // Access dynamically in case of load order
    if (!app) return null;

    // Reuse if already open (unless it's notepad, which allows multiple)
    if (appId !== "notepad") {
      for (const [id, meta] of windows.entries()) {
        if (meta.appId === appId) {
          if (meta.minimized) {
            restoreWindow(id);
          }
          focusWindow(id);
          return meta.el;
        }
      }
    }

    const id = "win-" + Date.now() + "-" + Math.floor(Math.random() * 9999);
    const win = document.createElement("div");
    win.className = "window";
    win.dataset.winId = id;
    win.style.width = app.width + "px";
    win.style.height = app.height + "px";
    win.style.left = 40 + (windows.size * 20) + "px";
    win.style.top = 40 + (windows.size * 15) + "px";

    const titlebar = document.createElement("div");
    titlebar.className = "window-titlebar";

    const title = document.createElement("span");
    title.className = "window-title";
    title.textContent = app.title;

    const controls = document.createElement("div");
    controls.className = "window-controls";

    const btnMin = document.createElement("div");
    btnMin.className = "window-btn";
    btnMin.textContent = "_";

    const btnMax = document.createElement("div");
    btnMax.className = "window-btn";
    btnMax.textContent = "▢";

    const btnClose = document.createElement("div");
    btnClose.className = "window-btn";
    btnClose.textContent = "X";

    controls.appendChild(btnMin);
    controls.appendChild(btnMax);
    controls.appendChild(btnClose);

    titlebar.appendChild(title);
    titlebar.appendChild(controls);

    const body = document.createElement("div");
    body.className = "window-body";
    // Fill body via app factory
    // Pass createWindow to app content so it can open other windows
    app.content(body, { appId, windowId: id, createWindow, ...args });

    const resizeHandle = document.createElement("div");
    resizeHandle.className = "window-resize-handle";

    win.appendChild(titlebar);
    win.appendChild(body);
    win.appendChild(resizeHandle);
    WINDOWS_CONTAINER.appendChild(win);

    const taskButton = document.createElement("div");
    taskButton.className = "taskbar-item active";
    taskButton.textContent = app.title;
    TASKBAR_APPS.appendChild(taskButton);

    const meta = {
      id,
      appId,
      el: win,
      title,
      taskbarBtn: taskButton,
      minimized: false,
      maximized: false,
      prevRect: null,
    };
    windows.set(id, meta);

    // Bind events
    bindWindowEvents(meta, titlebar, btnMin, btnMax, btnClose, taskButton, resizeHandle);

    focusWindow(id);
    return win;
  }

  function bindWindowEvents(meta, titlebar, btnMin, btnMax, btnClose, taskButton, resizeHandle) {
    const { id, el } = meta;

    el.addEventListener("mousedown", () => focusWindow(id));

    // Dragging
    let dragData = null;
    titlebar.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      focusWindow(id);
      const rect = el.getBoundingClientRect();
      dragData = {
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
      };
      document.addEventListener("mousemove", onDrag);
      document.addEventListener("mouseup", endDrag);
    });

    function onDrag(e) {
      if (!dragData || meta.maximized) return;
      const bounds = WINDOWS_CONTAINER.getBoundingClientRect();
      let x = e.clientX - dragData.offsetX;
      let y = e.clientY - dragData.offsetY;
      // Keep within desktop bounds
      const maxX = bounds.width - el.offsetWidth;
      const maxY = bounds.height - el.offsetHeight;
      x = Math.max(0, Math.min(x, maxX));
      y = Math.max(0, Math.min(y, maxY));
      el.style.left = x + "px";
      el.style.top = y + "px";
    }

    function endDrag() {
      document.removeEventListener("mousemove", onDrag);
      document.removeEventListener("mouseup", endDrag);
      dragData = null;
    }

    // Minimize
    btnMin.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMinimize(id);
    });

    // Maximize / restore
    btnMax.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMaximize(id);
    });

    // Close
    btnClose.addEventListener("click", (e) => {
      e.stopPropagation();
      closeWindow(id);
    });

    // Taskbar button toggle
    taskButton.addEventListener("click", () => {
      const metaNow = windows.get(id);
      if (!metaNow) return;
      if (metaNow.minimized) {
        restoreWindow(id);
        focusWindow(id);
      } else {
        // If focused, minimize; otherwise focus
        if (el.classList.contains("focused")) {
          toggleMinimize(id);
        } else {
          focusWindow(id);
        }
      }
    });

    // Resizing
    if (resizeHandle) {
      resizeHandle.addEventListener("mousedown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        focusWindow(id);
        
        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = el.offsetWidth;
        const startHeight = el.offsetHeight;

        function onMouseMove(e) {
          const newWidth = startWidth + (e.clientX - startX);
          const newHeight = startHeight + (e.clientY - startY);
          
          // Min size limits
          if (newWidth > 200) el.style.width = newWidth + "px";
          if (newHeight > 100) el.style.height = newHeight + "px";
        }

        function onMouseUp() {
          document.removeEventListener("mousemove", onMouseMove);
          document.removeEventListener("mouseup", onMouseUp);
        }

        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
      });
    }
  }

  function focusWindow(id) {
    const meta = windows.get(id);
    if (!meta) return;
    // Clear focused class from all
    windows.forEach((m) => m.el.classList.remove("focused"));
    meta.el.classList.add("focused");
    topZ += 1;
    meta.el.style.zIndex = String(topZ);
    // Activate corresponding taskbar
    windows.forEach((m) => m.taskbarBtn.classList.remove("active"));
    meta.taskbarBtn.classList.add("active");
  }

  function toggleMinimize(id) {
    const meta = windows.get(id);
    if (!meta) return;
    if (meta.minimized) {
      restoreWindow(id);
    } else {
      meta.el.style.display = "none";
      meta.minimized = true;
      meta.taskbarBtn.classList.remove("active");
    }
  }

  function restoreWindow(id) {
    const meta = windows.get(id);
    if (!meta) return;
    meta.el.style.display = "flex";
    meta.minimized = false;
    meta.taskbarBtn.classList.add("active");
  }

  function toggleMaximize(id) {
    const meta = windows.get(id);
    if (!meta) return;
    const { el } = meta;
    if (!meta.maximized) {
      // Save previous rect
      meta.prevRect = {
        left: el.style.left,
        top: el.style.top,
        width: el.style.width,
        height: el.style.height,
      };
      el.style.left = "0px";
      el.style.top = "0px";
      el.style.width = "100%";
      el.style.height = "100%";
      meta.maximized = true;
    } else {
      if (meta.prevRect) {
        el.style.left = meta.prevRect.left;
        el.style.top = meta.prevRect.top;
        el.style.width = meta.prevRect.width;
        el.style.height = meta.prevRect.height;
      }
      meta.maximized = false;
    }
    focusWindow(id);
  }

  function closeWindow(id) {
    const meta = windows.get(id);
    if (!meta) return;
    if (meta.el && meta.el.parentNode) meta.el.parentNode.removeChild(meta.el);
    if (meta.taskbarBtn && meta.taskbarBtn.parentNode) {
      meta.taskbarBtn.parentNode.removeChild(meta.taskbarBtn);
    }
    windows.delete(id);
    // Focus last window if any remain
    let lastId = null;
    windows.forEach((m) => {
      if (!lastId || Number(m.el.style.zIndex || 0) >= Number(windows.get(lastId).el.style.zIndex || 0)) {
        lastId = m.id;
      }
    });
    if (lastId) {
      focusWindow(lastId);
    }
  }

  function closeAllWindows() {
    windows.forEach((meta, id) => closeWindow(id));
  }

  window.Win94.createWindow = createWindow;
  window.Win94.closeWindow = closeWindow;
  window.Win94.closeAllWindows = closeAllWindows;
})();
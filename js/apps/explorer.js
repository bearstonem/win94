(function() {
  window.Win94 = window.Win94 || {};
  window.Win94.apps = window.Win94.apps || {};
  const { getNode, createNode, deleteNode } = window.Win94;

  // Utility DOM helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  window.Win94.apps.explorer = {
    title: "My Computer",
    width: 420,
    height: 260,
    content: createExplorerContent,
  };

  function createExplorerContent(container, { createWindow, initialPath }) {
    container.innerHTML = "";

    // State
    let currentPath = initialPath || []; // empty = root
    let selectedItem = null;

    const layout = document.createElement("div");
    layout.className = "explorer-layout";

    // Menu Bar
    if (window.Win94.createMenuBar) {
      window.Win94.createMenuBar(layout, [
        {
          label: "File",
          items: [
            { label: "New Folder", action: () => createNewFolder() },
            { label: "New Text Document", action: () => createNewFile() },
            { separator: true },
            { label: "Delete", action: () => deleteSelected() },
            { label: "Rename", disabled: true },
            { separator: true },
            { label: "Close", action: () => { /* Close window logic? */ } }
          ]
        },
        {
          label: "Edit",
          items: [
            { label: "Undo", disabled: true },
            { separator: true },
            { label: "Cut", disabled: true },
            { label: "Copy", disabled: true },
            { label: "Paste", disabled: true },
            { separator: true },
            { label: "Select All", action: () => selectAll() }
          ]
        },
        {
          label: "View",
          items: [
            { label: "Toolbar", disabled: true }, // Checkbox?
            { label: "Status Bar", disabled: true },
            { separator: true },
            { label: "Large Icons", disabled: true },
            { label: "Small Icons", disabled: true },
            { label: "List", disabled: true },
            { label: "Details", disabled: true }
          ]
        },
        {
          label: "Help",
          items: [
            { label: "About Windows 95", action: () => alert("Win94 Web OS\nSimulation of Windows 95") }
          ]
        }
      ]);
    }

    // Toolbar
    const toolbar = document.createElement("div");
    toolbar.className = "explorer-toolbar";

    const btnUp = document.createElement("button");
    btnUp.className = "btn";
    btnUp.textContent = "Up";
    btnUp.style.minWidth = "30px";
    
    // Keep toolbar simple if we have menu bar, or keep buttons for convenience
    // Win95 had toolbar with icons. Let's keep text buttons for now but maybe fewer.
    
    toolbar.appendChild(btnUp);

    // Address Bar
    const address = document.createElement("div");
    address.className = "explorer-address";
    const addrLabel = document.createElement("span");
    addrLabel.textContent = "Address";
    const addrBar = document.createElement("div");
    addrBar.className = "explorer-address-bar";
    address.appendChild(addrLabel);
    address.appendChild(addrBar);

    // Content Area
    const content = document.createElement("div");
    content.className = "explorer-content";
    content.style.color = "#000";

    function render() {
      content.innerHTML = "";
      selectedItem = null;
      
      // Update Address
      addrBar.textContent = "My Computer" + (currentPath.length ? "\\" + currentPath.join("\\") : "");
      btnUp.disabled = currentPath.length === 0;

      const node = getNode(currentPath);
      if (!node || node.type !== "folder") return;

      // Render children
      Object.keys(node.children).forEach(name => {
        const child = node.children[name];
        const item = document.createElement("div");
        item.className = "explorer-item";
        
        const icon = document.createElement("div");
        icon.className = "explorer-item-icon";
        if (child.type === "folder") {
          icon.classList.add("folder-icon");
        } else {
          icon.classList.add("notepad-icon"); // Generic file icon
        }
        
        const label = document.createElement("div");
        label.textContent = name;
        
        item.appendChild(icon);
        item.appendChild(label);

        // Selection
        item.addEventListener("click", (e) => {
          e.stopPropagation();
          $$(".explorer-item", content).forEach(i => i.style.backgroundColor = "transparent");
          item.style.backgroundColor = "#000080";
          item.style.color = "#fff";
          selectedItem = name;
        });

        // Navigation / Open
        item.addEventListener("dblclick", () => {
          if (child.type === "folder") {
            currentPath.push(name);
            render();
          } else {
            // Open file
            createWindow("notepad", { 
              fileName: name, 
              fileContent: child.content,
              filePath: [...currentPath, name]
            });
          }
        });

        content.appendChild(item);
      });
    }

    // Actions
    btnUp.addEventListener("click", () => {
      if (currentPath.length > 0) {
        currentPath.pop();
        render();
      }
    });

    function createNewFolder() {
      const name = prompt("Folder name:", "New Folder");
      if (name) {
        if (createNode(currentPath, name, "folder")) {
          render();
        } else {
          alert("Invalid name or already exists.");
        }
      }
    }

    function createNewFile() {
      const name = prompt("File name:", "New Text Document.txt");
      if (name) {
        if (createNode(currentPath, name, "file")) {
          render();
        } else {
          alert("Invalid name or already exists.");
        }
      }
    }

    function deleteSelected() {
      if (selectedItem) {
        if (confirm(`Delete '${selectedItem}'?`)) {
          if (deleteNode(currentPath, selectedItem)) {
            render();
          }
        }
      }
    }

    function selectAll() {
      $$(".explorer-item", content).forEach(i => {
        i.style.backgroundColor = "#000080";
        i.style.color = "#fff";
      });
    }

    // Deselect
    content.addEventListener("click", () => {
      $$(".explorer-item", content).forEach(i => {
        i.style.backgroundColor = "transparent";
        i.style.color = "#000";
      });
      selectedItem = null;
    });

    layout.appendChild(toolbar);
    layout.appendChild(address);
    layout.appendChild(content);
    container.appendChild(layout);

    render();
  }
})();
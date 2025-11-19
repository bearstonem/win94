(function() {
  window.Win94 = window.Win94 || {};
  window.Win94.apps = window.Win94.apps || {};
  const { fileSystem } = window.Win94;

  window.Win94.apps.notepad = {
    title: "Notepad",
    width: 380,
    height: 260,
    content: createNotepadContent,
  };

  function createNotepadContent(container, args) {
    container.innerHTML = "";
    
    let { fileName, fileContent, filePath } = args || {};
    let currentFilePath = filePath || null;
    let isDirty = false;

    // Menu Bar
    if (window.Win94.createMenuBar) {
      window.Win94.createMenuBar(container, [
        {
          label: "File",
          items: [
            { label: "New", action: () => newFile() },
            { label: "Open...", action: () => openFile() },
            { label: "Save", action: () => saveFile() },
            { label: "Save As...", action: () => saveFileAs() },
            { separator: true },
            { label: "Page Setup...", disabled: true },
            { label: "Print...", disabled: true },
            { separator: true },
            { label: "Exit", action: () => exitNotepad() }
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
            { label: "Delete", disabled: true },
            { separator: true },
            { label: "Select All", action: () => { textarea.select(); } },
            { label: "Time/Date", action: () => { textarea.setRangeText(new Date().toLocaleString()); } },
            { separator: true },
            { label: "Word Wrap", action: () => toggleWordWrap() }
          ]
        },
        {
          label: "Search",
          items: [
            { label: "Find...", disabled: true },
            { label: "Find Next", disabled: true }
          ]
        },
        {
          label: "Help",
          items: [
            { label: "About Notepad", action: () => alert("Notepad\nWindows 95 Simulation") }
          ]
        }
      ]);
    }

    const textarea = document.createElement("textarea");
    textarea.className = "text-area notepad-textarea";
    textarea.spellcheck = false;
    textarea.value = fileContent !== undefined ? fileContent : "";

    const status = document.createElement("div");
    status.style.fontSize = "9px";
    status.style.marginTop = "2px";
    status.textContent = "Ln 1, Col 1";

    function newFile() {
      if (isDirty && !confirm("The text in the Untitled file has changed.\n\nDo you want to save the changes?")) return;
      textarea.value = "";
      currentFilePath = null;
      isDirty = false;
    }

    function openFile() {
      if (isDirty && !confirm("The text in the Untitled file has changed.\n\nDo you want to save the changes?")) return;
      const pathStr = prompt("Enter file path to open (e.g., Documents/Notes.txt):");
      if (!pathStr) return;
      
      const path = pathStr.split("/");
      const node = window.Win94.getNode(path);
      if (node && node.type === "file") {
        textarea.value = node.content;
        currentFilePath = path;
        isDirty = false;
      } else {
        alert("Cannot find the " + pathStr + " file.\n\nDo you want to create a new file?");
      }
    }

    function saveFile() {
      if (currentFilePath) {
        const node = window.Win94.getNode(currentFilePath);
        if (node) {
          node.content = textarea.value;
          isDirty = false;
        } else {
          saveFileAs();
        }
      } else {
        saveFileAs();
      }
    }

    function saveFileAs() {
      const pathStr = prompt("Save As (e.g., Documents/MyFile.txt):", currentFilePath ? currentFilePath.join("/") : "Documents/*.txt");
      if (!pathStr) return;
      
      const path = pathStr.split("/");
      const name = path.pop();
      const folderPath = path;
      
      // Check if folder exists
      const folderNode = folderPath.length > 0 ? window.Win94.getNode(folderPath) : window.Win94.fileSystem.root;
      
      if (folderNode && folderNode.type === "folder") {
        window.Win94.createNode(folderPath, name, "file", textarea.value);
        currentFilePath = [...folderPath, name];
        isDirty = false;
      } else {
        alert("Path does not exist.");
      }
    }

    function exitNotepad() {
      if (isDirty && !confirm("The text in the file has changed.\n\nDo you want to save the changes?")) return;
      if (args.windowId && window.Win94.closeWindow) {
        window.Win94.closeWindow(args.windowId);
      }
    }

    function toggleWordWrap() {
      textarea.classList.toggle("word-wrap");
    }

    textarea.addEventListener("input", () => {
      isDirty = true;
    });

    textarea.addEventListener("keyup", () => {
      const value = textarea.value;
      const lines = value.split("\n");
      const caret = textarea.selectionStart;
      let line = 0;
      let col = 0;
      let acc = 0;
      for (let i = 0; i < lines.length; i++) {
        const length = lines[i].length + 1;
        if (caret <= acc + length - 1) {
          line = i + 1;
          col = caret - acc + 1;
          break;
        }
        acc += length;
      }
      status.textContent = `Ln ${line}, Col ${col}`;
    });

    container.appendChild(textarea);
    // container.appendChild(status); // Notepad in Win95 didn't always have status bar, but let's keep it or remove it for accuracy?
    // Win95 Notepad didn't have a status bar by default. Let's remove it for accuracy.
  }
})();
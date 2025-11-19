(function() {
  window.Win94 = window.Win94 || {};

  const fileSystem = {
    root: {
      type: "folder",
      children: {
        "Documents": {
          type: "folder",
          children: {
            "Resume.txt": { type: "file", content: "John Doe\nSoftware Engineer" },
            "Notes.txt": { type: "file", content: "1. Buy milk\n2. Walk dog" }
          }
        },
        "Images": {
          type: "folder",
          children: {}
        },
        "Readme.txt": { type: "file", content: "Welcome to Win94!\n\nDouble-click icons to open apps." }
      }
    }
  };

  function getNode(path) {
    let node = fileSystem.root;
    for (const p of path) {
      if (node.children && node.children[p]) {
        node = node.children[p];
      } else {
        return null;
      }
    }
    return node;
  }

  function createNode(path, name, type, content = "") {
    const parent = getNode(path);
    if (parent && parent.type === "folder") {
      if (!parent.children[name]) {
        parent.children[name] = type === "folder"
          ? { type: "folder", children: {} }
          : { type: "file", content };
        return true;
      }
    }
    return false;
  }

  function deleteNode(path, name) {
    const parent = getNode(path);
    if (parent && parent.children[name]) {
      delete parent.children[name];
      return true;
    }
    return false;
  }

  window.Win94.fileSystem = fileSystem;
  window.Win94.getNode = getNode;
  window.Win94.createNode = createNode;
  window.Win94.deleteNode = deleteNode;
})();
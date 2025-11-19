(function() {
  window.Win94 = window.Win94 || {};
  window.Win94.apps = window.Win94.apps || {};

  window.Win94.apps.wolf3d = {
    title: "Wolfenstein 3D",
    width: 640,
    height: 480,
    content: createWolf3dContent,
  };

  function createWolf3dContent(container) {
    container.innerHTML = "";
    container.style.backgroundColor = "#000";

    const iframe = document.createElement("iframe");
    // Using Archive.org embed which is reliable and works in iframes
    iframe.src = "https://archive.org/embed/Wolfenstein3d";
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.style.border = "none";
    
    container.appendChild(iframe);
  }
})();
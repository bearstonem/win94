(function() {
  window.Win94 = window.Win94 || {};
  window.Win94.apps = window.Win94.apps || {};

  window.Win94.apps.diablo = {
    title: "Diablo",
    width: 640,
    height: 480,
    content: createDiabloContent,
  };

  function createDiabloContent(container) {
    container.innerHTML = "";
    container.style.backgroundColor = "#000";

    const iframe = document.createElement("iframe");
    iframe.src = "https://d07riv.github.io/diabloweb/";
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.style.border = "none";
    
    // Note: The game might capture mouse/keyboard.
    // Users might need to click inside to focus.
    
    container.appendChild(iframe);
  }
})();
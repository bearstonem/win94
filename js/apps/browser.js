(function() {
  window.Win94 = window.Win94 || {};
  window.Win94.apps = window.Win94.apps || {};

  window.Win94.apps.browser = {
    title: "Web Browser",
    width: 460,
    height: 300,
    content: createBrowserContent,
  };

  function createBrowserContent(container) {
    container.innerHTML = "";

    const toolbar = document.createElement("div");
    toolbar.className = "browser-toolbar";

    const label = document.createElement("span");
    label.textContent = "URL";

    const input = document.createElement("input");
    input.type = "text";
    input.className = "text-input browser-url";
    input.value = "https://www.wikipedia.org";

    const go = document.createElement("button");
    go.className = "btn";
    go.textContent = "Go";

    toolbar.appendChild(label);
    toolbar.appendChild(input);
    toolbar.appendChild(go);

    const view = document.createElement("iframe");
    view.style.flex = "1";
    view.style.border = "2px inset #ffffff";
    view.style.backgroundColor = "#ffffff";
    view.style.width = "100%";
    
    function loadUrl(url) {
      if (!url.startsWith("http")) {
        url = "https://" + url;
      }
      view.src = url;
      input.value = url;
    }

    loadUrl(input.value);

    go.addEventListener("click", () => loadUrl(input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") loadUrl(input.value);
    });

    container.appendChild(toolbar);
    container.appendChild(view);
  }
})();
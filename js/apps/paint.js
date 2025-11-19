(function() {
  window.Win94 = window.Win94 || {};
  window.Win94.apps = window.Win94.apps || {};

  window.Win94.apps.paint = {
    title: "Paint",
    width: 420,
    height: 280,
    content: createPaintContent,
  };

  function createPaintContent(container) {
    container.innerHTML = "";
    container.className = "paint-layout";

    // State
    let layers = [];
    let activeLayerIndex = -1;
    let currentTool = "brush"; // brush, eraser
    let currentColor = "#000000";
    let brushSize = 2;
    const width = 300;
    const height = 200;

    // --- UI Structure ---
    
    // Top Bar (Colors & Options)
    const topBar = document.createElement("div");
    topBar.className = "paint-top-bar";
    
    const colors = ["#000000", "#ffffff", "#ff0000", "#00aa00", "#0000ff", "#ffff00", "#ff00ff", "#00ffff"];
    colors.forEach(c => {
      const swatch = document.createElement("div");
      swatch.style.width = "16px";
      swatch.style.height = "16px";
      swatch.style.border = "1px solid #000";
      swatch.style.backgroundColor = c;
      swatch.style.cursor = "pointer";
      swatch.addEventListener("click", () => currentColor = c);
      topBar.appendChild(swatch);
    });

    const sizeLabel = document.createElement("span");
    sizeLabel.textContent = "Size:";
    sizeLabel.style.fontSize = "10px";
    sizeLabel.style.marginLeft = "8px";
    topBar.appendChild(sizeLabel);

    const sizeInput = document.createElement("input");
    sizeInput.type = "range";
    sizeInput.min = "1";
    sizeInput.max = "10";
    sizeInput.value = "2";
    sizeInput.style.width = "50px";
    sizeInput.addEventListener("input", (e) => brushSize = parseInt(e.target.value));
    topBar.appendChild(sizeInput);

    container.appendChild(topBar);

    // Main Area
    const mainArea = document.createElement("div");
    mainArea.className = "paint-main-area";

    // Tools (Left)
    const toolsPanel = document.createElement("div");
    toolsPanel.className = "paint-tools";
    
    const btnBrush = document.createElement("div");
    btnBrush.className = "paint-tool-btn active";
    btnBrush.textContent = "🖌️";
    btnBrush.title = "Brush";
    
    const btnEraser = document.createElement("div");
    btnEraser.className = "paint-tool-btn";
    btnEraser.textContent = "🧹";
    btnEraser.title = "Eraser";

    btnBrush.addEventListener("click", () => {
      currentTool = "brush";
      btnBrush.classList.add("active");
      btnEraser.classList.remove("active");
    });
    
    btnEraser.addEventListener("click", () => {
      currentTool = "eraser";
      btnEraser.classList.add("active");
      btnBrush.classList.remove("active");
    });

    toolsPanel.appendChild(btnBrush);
    toolsPanel.appendChild(btnEraser);
    mainArea.appendChild(toolsPanel);

    // Workspace (Center)
    const workspace = document.createElement("div");
    workspace.className = "paint-workspace";
    
    const stack = document.createElement("div");
    stack.className = "paint-canvas-stack";
    stack.style.width = width + "px";
    stack.style.height = height + "px";
    workspace.appendChild(stack);
    mainArea.appendChild(workspace);

    // Layers Panel (Right)
    const layersPanel = document.createElement("div");
    layersPanel.className = "paint-layers-panel";
    
    const layerActions = document.createElement("div");
    layerActions.style.display = "flex";
    layerActions.style.gap = "2px";
    layerActions.style.marginBottom = "2px";
    
    const btnAddLayer = document.createElement("button");
    btnAddLayer.className = "btn";
    btnAddLayer.textContent = "+";
    btnAddLayer.style.padding = "0 4px";
    
    const btnDelLayer = document.createElement("button");
    btnDelLayer.className = "btn";
    btnDelLayer.textContent = "-";
    btnDelLayer.style.padding = "0 4px";

    layerActions.appendChild(btnAddLayer);
    layerActions.appendChild(btnDelLayer);
    layersPanel.appendChild(layerActions);

    const layerList = document.createElement("div");
    layerList.className = "paint-layer-list";
    layersPanel.appendChild(layerList);

    mainArea.appendChild(layersPanel);
    container.appendChild(mainArea);

    // --- Logic ---

    function renderLayerList() {
      layerList.innerHTML = "";
      // Render in reverse order (top layer first in list)
      for (let i = layers.length - 1; i >= 0; i--) {
        const layer = layers[i];
        const item = document.createElement("div");
        item.className = "paint-layer-item";
        if (i === activeLayerIndex) item.classList.add("active");
        
        const vis = document.createElement("span");
        vis.className = "paint-layer-vis";
        vis.textContent = layer.visible ? "👁️" : "○";
        vis.addEventListener("click", (e) => {
          e.stopPropagation();
          layer.visible = !layer.visible;
          layer.canvas.style.display = layer.visible ? "block" : "none";
          renderLayerList();
        });

        const name = document.createElement("span");
        name.textContent = `Layer ${i + 1}`;
        
        item.appendChild(vis);
        item.appendChild(name);
        item.addEventListener("click", () => {
          activeLayerIndex = i;
          renderLayerList();
        });
        
        layerList.appendChild(item);
      }
    }

    function addLayer() {
      const canvas = document.createElement("canvas");
      canvas.className = "paint-layer-canvas";
      canvas.width = width;
      canvas.height = height;
      stack.appendChild(canvas);
      
      const ctx = canvas.getContext("2d");
      // If it's the first layer, fill with white
      if (layers.length === 0) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }

      layers.push({ canvas, ctx, visible: true });
      activeLayerIndex = layers.length - 1;
      renderLayerList();
    }

    function deleteLayer() {
      if (layers.length <= 1) return; // Keep at least one
      const layer = layers[activeLayerIndex];
      stack.removeChild(layer.canvas);
      layers.splice(activeLayerIndex, 1);
      if (activeLayerIndex >= layers.length) activeLayerIndex = layers.length - 1;
      renderLayerList();
    }

    btnAddLayer.addEventListener("click", addLayer);
    btnDelLayer.addEventListener("click", deleteLayer);

    // Drawing
    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;

    stack.addEventListener("mousedown", (e) => {
      if (activeLayerIndex < 0 || !layers[activeLayerIndex].visible) return;
      isDrawing = true;
      const rect = stack.getBoundingClientRect();
      lastX = e.clientX - rect.left;
      lastY = e.clientY - rect.top;
      draw(lastX, lastY, false); // Dot
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDrawing) return;
      const rect = stack.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      draw(x, y, true);
      lastX = x;
      lastY = y;
    });

    window.addEventListener("mouseup", () => {
      isDrawing = false;
    });

    function draw(x, y, isLine) {
      const ctx = layers[activeLayerIndex].ctx;
      ctx.lineWidth = brushSize;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (currentTool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = currentColor;
        ctx.fillStyle = currentColor;
      }

      if (isLine) {
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        // Dot
        ctx.beginPath();
        ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Init
    addLayer();
  }
})();
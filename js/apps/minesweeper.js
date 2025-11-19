(function() {
  window.Win94 = window.Win94 || {};
  window.Win94.apps = window.Win94.apps || {};

  window.Win94.apps.minesweeper = {
    title: "Minesweeper",
    width: 200,
    height: 240,
    content: createMinesweeperContent,
  };

  function createMinesweeperContent(container) {
    container.innerHTML = "";
    
    const toolbar = document.createElement("div");
    toolbar.style.display = "flex";
    toolbar.style.justifyContent = "center";
    toolbar.style.marginBottom = "4px";
    
    const resetBtn = document.createElement("button");
    resetBtn.className = "btn";
    resetBtn.textContent = "😊";
    resetBtn.style.fontSize = "14px";
    resetBtn.style.padding = "2px 6px";
    
    toolbar.appendChild(resetBtn);
    container.appendChild(toolbar);

    const board = document.createElement("div");
    board.className = "minesweeper-board";
    container.appendChild(board);

    // Game state
    const rows = 8;
    const cols = 8;
    const mines = 10;
    let grid = [];
    let gameOver = false;

    function initGame() {
      gameOver = false;
      resetBtn.textContent = "😊";
      board.innerHTML = "";
      grid = [];

      // Create grid
      for (let r = 0; r < rows; r++) {
        const rowEl = document.createElement("div");
        rowEl.className = "ms-row";
        const rowData = [];
        for (let c = 0; c < cols; c++) {
          const cell = document.createElement("div");
          cell.className = "ms-cell";
          cell.dataset.r = r;
          cell.dataset.c = c;
          
          cell.addEventListener("click", () => handleClick(r, c));
          cell.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            handleRightClick(r, c);
          });

          rowEl.appendChild(cell);
          rowData.push({
            el: cell,
            mine: false,
            revealed: false,
            flagged: false,
            count: 0
          });
        }
        board.appendChild(rowEl);
        grid.push(rowData);
      }

      // Place mines
      let placed = 0;
      while (placed < mines) {
        const r = Math.floor(Math.random() * rows);
        const c = Math.floor(Math.random() * cols);
        if (!grid[r][c].mine) {
          grid[r][c].mine = true;
          placed++;
        }
      }

      // Calculate counts
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c].mine) continue;
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].mine) {
                count++;
              }
            }
          }
          grid[r][c].count = count;
        }
      }
    }

    function handleClick(r, c) {
      if (gameOver || grid[r][c].flagged || grid[r][c].revealed) return;
      
      const cell = grid[r][c];
      cell.revealed = true;
      cell.el.classList.add("revealed");

      if (cell.mine) {
        cell.el.classList.add("mine");
        cell.el.textContent = "💣";
        gameOver = true;
        resetBtn.textContent = "😵";
        revealAll();
      } else {
        if (cell.count > 0) {
          cell.el.textContent = cell.count;
          // Colors
          const colors = ["blue", "green", "red", "darkblue", "brown", "cyan", "black", "gray"];
          cell.el.style.color = colors[cell.count - 1] || "black";
        } else {
          // Flood fill
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                handleClick(nr, nc);
              }
            }
          }
        }
      }
    }

    function handleRightClick(r, c) {
      if (gameOver || grid[r][c].revealed) return;
      const cell = grid[r][c];
      cell.flagged = !cell.flagged;
      cell.el.textContent = cell.flagged ? "🚩" : "";
    }

    function revealAll() {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = grid[r][c];
          if (cell.mine) {
            cell.el.classList.add("revealed", "mine");
            cell.el.textContent = "💣";
          }
        }
      }
    }

    resetBtn.addEventListener("click", initGame);
    initGame();
  }
})();
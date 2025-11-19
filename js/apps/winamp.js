(function() {
  window.Win94 = window.Win94 || {};
  window.Win94.apps = window.Win94.apps || {};

  window.Win94.apps.winamp = {
    title: "Winamp",
    width: 275,
    height: 140, 
    content: createWinampContent,
  };

  function createWinampContent(container) {
    container.style.background = "#222";
    container.style.color = "#0f0";
    container.style.fontFamily = "monospace";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.padding = "0";
    container.style.overflow = "hidden";

    const style = document.createElement('style');
    style.textContent = `
      .winamp-main {
        width: 100%;
        height: 100%;
        background-color: #191919;
        display: flex;
        flex-direction: column;
        position: relative;
        user-select: none;
        font-family: Arial, sans-serif;
      }
      .wa-display {
        background: #000;
        height: 40px;
        margin: 10px 10px 0 10px;
        border: 1px solid #444;
        position: relative;
        cursor: default;
      }
      .wa-time {
        color: #0f0;
        font-size: 24px;
        position: absolute;
        left: 10px;
        top: 5px;
        font-family: "Courier New", monospace;
        font-weight: bold;
        letter-spacing: 2px;
      }
      .wa-title-scroll {
        color: #0f0;
        font-size: 10px;
        position: absolute;
        left: 5px;
        bottom: 2px;
        white-space: nowrap;
        overflow: hidden;
        width: 90%;
        font-family: "Courier New", monospace;
      }
      .wa-controls {
        display: flex;
        justify-content: center;
        margin-top: 10px;
        gap: 2px;
      }
      .wa-btn {
        width: 23px;
        height: 18px;
        background: linear-gradient(to bottom, #ccc, #999);
        border: 1px outset #fff;
        font-size: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: black;
        font-weight: bold;
      }
      .wa-btn:active {
        border: 1px inset #fff;
        background: linear-gradient(to bottom, #999, #ccc);
      }
      .wa-sliders {
        margin: 10px;
        display: flex;
        gap: 10px;
        align-items: center;
      }
      .wa-slider-container {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .wa-slider-label {
        font-size: 8px;
        color: #aaa;
        text-align: center;
      }
      .wa-slider {
        height: 4px;
        background: #333;
        border: 1px solid #555;
        position: relative;
      }
      .wa-slider-thumb {
        width: 8px;
        height: 8px;
        background: #888;
        border: 1px outset #ccc;
        position: absolute;
        top: -3px;
        left: 50%;
        cursor: pointer;
      }
      .wa-visualizer {
        position: absolute;
        right: 5px;
        top: 5px;
        width: 60px;
        height: 30px;
        display: flex;
        align-items: flex-end;
        gap: 1px;
      }
      .wa-bar {
        flex: 1;
        background: #0f0;
        height: 0%;
        transition: height 0.1s;
      }
    `;
    container.appendChild(style);

    container.innerHTML += `
      <div class="winamp-main">
        <div class="wa-display">
          <div class="wa-time">00:00</div>
          <div class="wa-visualizer">
            <div class="wa-bar"></div><div class="wa-bar"></div><div class="wa-bar"></div>
            <div class="wa-bar"></div><div class="wa-bar"></div><div class="wa-bar"></div>
            <div class="wa-bar"></div><div class="wa-bar"></div><div class="wa-bar"></div>
            <div class="wa-bar"></div>
          </div>
          <div class="wa-title-scroll">Winamp 2.91 - DEMO.MP3 *** 128kbps *** 44kHz</div>
        </div>
        <div class="wa-sliders">
           <div class="wa-slider-container">
             <div class="wa-slider-label">VOLUME</div>
             <div class="wa-slider" title="Volume"><div class="wa-slider-thumb" style="left:80%"></div></div>
           </div>
           <div class="wa-slider-container">
             <div class="wa-slider-label">BALANCE</div>
             <div class="wa-slider" title="Balance"><div class="wa-slider-thumb"></div></div>
           </div>
        </div>
        <div class="wa-controls">
          <div class="wa-btn" title="Previous">|<</div>
          <div class="wa-btn" title="Play">></div>
          <div class="wa-btn" title="Pause">||</div>
          <div class="wa-btn" title="Stop">[]</div>
          <div class="wa-btn" title="Next">>|</div>
          <div class="wa-btn" title="Open">^</div>
        </div>
      </div>
    `;

    // Basic interactivity
    const timeDisplay = container.querySelector('.wa-time');
    const playBtn = container.querySelector('.wa-btn[title="Play"]');
    const stopBtn = container.querySelector('.wa-btn[title="Stop"]');
    const pauseBtn = container.querySelector('.wa-btn[title="Pause"]');
    const bars = Array.from(container.querySelectorAll('.wa-bar'));
    
    let isPlaying = false;
    let timer = null;
    let vizTimer = null;
    let seconds = 0;

    function formatTime(s) {
      const m = Math.floor(s / 60);
      const sec = s % 60;
      return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
    }

    function updateViz() {
      bars.forEach(bar => {
        bar.style.height = Math.random() * 100 + "%";
      });
    }

    playBtn.addEventListener('click', () => {
      if (isPlaying) return;
      isPlaying = true;
      timer = setInterval(() => {
        seconds++;
        timeDisplay.textContent = formatTime(seconds);
      }, 1000);
      vizTimer = setInterval(updateViz, 100);
    });

    stopBtn.addEventListener('click', () => {
      isPlaying = false;
      clearInterval(timer);
      clearInterval(vizTimer);
      seconds = 0;
      timeDisplay.textContent = "00:00";
      bars.forEach(bar => bar.style.height = "0%");
    });

    pauseBtn.addEventListener('click', () => {
      isPlaying = false;
      clearInterval(timer);
      clearInterval(vizTimer);
    });
  }
})();
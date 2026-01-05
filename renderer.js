const { ipcRenderer } = require("electron");

document.addEventListener("DOMContentLoaded", function () {
  const crosshair = document.getElementById("crosshair");
  let isLocked = true; // FIX: Default LOCKED biar ga ganggu game
  let dragStart = { x: 0, y: 0 };
  let crosshairStart = { x: 0, y: 0 };

  // FIX: Function untuk toggle click-through
  function setClickThrough(enable) {
    if (ipcRenderer) {
      ipcRenderer.send("set-click-through", enable);
    }
  }

  // FIX: Set click-through sesuai lock state
  function updateClickThrough() {
    setClickThrough(isLocked);
    document.body.style.cursor = isLocked ? "default" : "move";
  }

  // Load position dengan SAFETY CHECK
  const saved = localStorage.getItem("crosshairPos");
  if (saved) {
    try {
      const pos = JSON.parse(saved);

      // CHECK: Pastikan posisi tidak di luar layar
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;

      if (
        pos.x > screenWidth ||
        pos.x < -100 ||
        pos.y > screenHeight ||
        pos.y < -100
      ) {
        resetToCenter();
        console.log("🔄 Posisi diluar layar, reset ke tengah");
      } else {
        crosshair.style.left = pos.x + "px";
        crosshair.style.top = pos.y + "px";
        crosshair.style.transform = "none";
        isLocked = pos.locked !== undefined ? pos.locked : true; // FIX: Default locked
      }
    } catch (error) {
      resetToCenter();
      console.log("🔄 Error load posisi, reset ke tengah");
    }
  }

  // FIX: Initialize click-through
  updateClickThrough();

  // BATASI AREA GESER - biar ga bisa keluar layar
  function setPosition(x, y) {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    const boundedX = Math.max(0, Math.min(x, screenWidth - 40));
    const boundedY = Math.max(0, Math.min(y, screenHeight - 40));

    crosshair.style.left = boundedX + "px";
    crosshair.style.top = boundedY + "px";
    crosshair.style.transform = "none";
  }

  function resetToCenter() {
    crosshair.style.left = "50%";
    crosshair.style.top = "50%";
    crosshair.style.transform = "translate(-50%, -50%)";
    savePosition();
  }

  // Mouse events dengan BOUNDARY CHECK
  document.addEventListener("mousedown", function (e) {
    if (isLocked) return;
    dragStart = { x: e.clientX, y: e.clientY };
    const rect = crosshair.getBoundingClientRect();
    crosshairStart = { x: rect.left, y: rect.top };
    document.body.style.cursor = "grabbing";
  });

  document.addEventListener("mousemove", function (e) {
    if (!dragStart.x || isLocked) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;

    const newX = crosshairStart.x + dx;
    const newY = crosshairStart.y + dy;

    setPosition(newX, newY);
  });

  document.addEventListener("mouseup", function () {
    dragStart = { x: 0, y: 0 };
    updateClickThrough(); // FIX: Update cursor setelah drag
    savePosition();
  });

  // Keyboard events
  document.addEventListener("keydown", function (e) {
    if (e.code === "Space") {
      e.preventDefault();
      isLocked = !isLocked;

      // FIX: Update click-through saat toggle lock
      updateClickThrough();
      flashCrosshair();
      savePosition();

      console.log(
        isLocked ? "🔒 LOCKED - Mouse bisa ke game" : "🔓 UNLOCKED - Drag mode"
      );
    }
    if (e.code === "Escape") window.close();
    if (e.code === "KeyR") {
      resetToCenter();
    }
    if (e.code === "KeyH") {
      resetToCenter();
      console.log("🔄 HOTFIX: Crosshair dikembalikan ke tengah");
    }
    if (e.code === "KeyD") {
      // FIX: Temporary unlock untuk adjust cepat
      if (isLocked) {
        isLocked = false;
        updateClickThrough();
        flashCrosshair();
        console.log("⏳ Temporary unlock - SPASI untuk lock kembali");

        // Auto lock setelah 8 detik
        setTimeout(() => {
          if (!isLocked) {
            isLocked = true;
            updateClickThrough();
            console.log("🔒 Auto-locked");
            savePosition();
          }
        }, 8000);
      }
    }
  });

  // Flash effect untuk feedback
  function flashCrosshair() {
    const lines = document.querySelectorAll(".line");
    const dot = document.querySelector(".dot");

    if (isLocked) {
      // LOCKED: Biru (mouse bisa tembus ke game)
      lines.forEach((line) => {
        line.style.background = "#0000FF";
        line.style.boxShadow = "0 0 8px #0000FF";
      });
      dot.style.background = "#0000FF";
      dot.style.boxShadow = "0 0 8px #0000FF";
    } else {
      // UNLOCKED: Hijau & merah (bisa drag)
      lines.forEach((line) => {
        line.style.background = "#00FF00";
        line.style.boxShadow = "0 0 8px #00FF00";
      });
      dot.style.background = "#FF0000";
      dot.style.boxShadow = "0 0 8px #FF0000";
    }

    setTimeout(() => {
      if (isLocked) {
        lines.forEach((line) => {
          line.style.background = "#0000FF";
          line.style.boxShadow = "0 0 5px #0000FF";
        });
        dot.style.background = "#0000FF";
        dot.style.boxShadow = "0 0 5px #0000FF";
      } else {
        lines.forEach((line) => {
          line.style.background = "#00FF00";
          line.style.boxShadow = "0 0 5px #00FF00";
        });
        dot.style.background = "#FF0000";
        dot.style.boxShadow = "0 0 8px #FF0000";
      }
    }, 300);
  }

  function savePosition() {
    const rect = crosshair.getBoundingClientRect();
    localStorage.setItem(
      "crosshairPos",
      JSON.stringify({
        x: rect.left,
        y: rect.top,
        locked: isLocked,
      })
    );
  }

  console.log("🎮 CROSSHAIR GAMING MODE loaded!");
  console.log("🔒 DEFAULT: LOCKED (mouse bisa tembus ke game)");
  console.log("SPACE = Toggle Lock/Unlock");
  console.log("D = Temporary unlock (8 detik)");
  console.log("R = Reset ke tengah");
  console.log("ESC = Exit");

  window.focus();
});

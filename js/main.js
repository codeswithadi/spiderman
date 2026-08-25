const cursor = document.getElementById("custom-cursor");
document.addEventListener("mousemove", (e) => {
  gsap.to(cursor, {
    x: e.clientX,
    y: e.clientY,
    duration: 0.1,
    ease: "power2.out",
  });
});

// Hide cursor on leaving window boundaries
document.addEventListener("mouseleave", () => {
  cursor.classList.add("hidden");
});
document.addEventListener("mouseenter", () => {
  cursor.classList.remove("hidden");
});

// Hover scale cursor interaction
document
  .querySelectorAll("button, a, .sound-pad, .draggable-card, .w-16")
  .forEach((item) => {
    item.addEventListener("mouseenter", () => {
      gsap.to(cursor, {
        scale: 1.8,
        borderColor: "#ffffff",
        backgroundColor: "rgba(255,0,85,0.2)",
        duration: 0.2,
      });
    });
    item.addEventListener("mouseleave", () => {
      gsap.to(cursor, {
        scale: 1,
        borderColor: "#ff0055",
        backgroundColor: "transparent",
        duration: 0.2,
      });
    });
  });

const dates = [
  "356 SM",
  "338 SM",
  "336 SM",
  "334 SM",
  "333 SM",
  "331 SM",
  "326 SM",
  "323 SM",
];
let currentProgress = 0;
let dateIndex = 0;

const loaderInterval = setInterval(() => {
  currentProgress += Math.floor(Math.random() * 15) + 5;
  if (currentProgress >= 100) {
    currentProgress = 100;
    clearInterval(loaderInterval);
    finishLoading();
  }

  document.getElementById("loader-progress").style.width =
    currentProgress + "%";

  // Cycle dates rapidly
  if (dateIndex < dates.length - 1) {
    document.getElementById("loader-year").textContent = dates[dateIndex];
    dateIndex++;
  }
}, 120);

function finishLoading() {
  gsap.to("#loader", {
    yPercent: -100,
    duration: 1,
    ease: "power4.inOut",
    onComplete: () => {
      document.getElementById("loader").style.display = "none";
      // Trigger entry animations for Hero Section
      animateHeroArrival();
    },
  });
}

// Allow skipping
document.getElementById("skip-loader").addEventListener("click", () => {
  clearInterval(loaderInterval);
  finishLoading();
});

// Entrance GSAP animation for hero
function animateHeroArrival() {
  gsap.from("header h1", {
    y: 100,
    opacity: 0,
    duration: 1.2,
    ease: "power4.out",
  });
  gsap.from("#hero-statue", {
    scale: 0.8,
    opacity: 0,
    duration: 1.5,
    ease: "power3.out",
    delay: 0.2,
  });
}

let audioCtx = null;
let isSynthActive = false;
let mainAmbientDrone = null;
let filterNode = null;

function initSynth() {
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    // Create a low sub bass hum for war atmospheric resonance
    mainAmbientDrone = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    filterNode = audioCtx.createBiquadFilter();

    mainAmbientDrone.type = "sawtooth";
    mainAmbientDrone.frequency.setValueAtTime(55, audioCtx.currentTime); // Low A string hum

    filterNode.type = "lowpass";
    filterNode.frequency.setValueAtTime(150, audioCtx.currentTime); // Keep it deep

    gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime); // Muted volume

    // Connections
    mainAmbientDrone.connect(filterNode);
    filterNode.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    mainAmbientDrone.start();
    isSynthActive = true;
  } catch (error) {
    console.log("Audio API failed to load: ", error);
  }
}

// Toggle synth button handler
// const synthBtn = document.getElementById('synth-toggle');
// synthBtn.addEventListener('click', () => {
//     if (!audioCtx) {
//         initSynth();
//         synthBtn.innerHTML = '<i class="fa-solid fa-volume-high mr-2 text-green-400"></i> SOUNDSCAPE AKTIF';
//         synthBtn.classList.remove('bg-red-600');
//         synthBtn.classList.add('bg-zinc-800', 'text-green-400', 'border-green-400');
//         playShortTone(330, 'sine', 0.5); // Warm feedback tone
//     } else if (audioCtx.state === 'suspended') {
//         audioCtx.resume();
//         synthBtn.innerHTML = '<i class="fa-solid fa-volume-high mr-2 text-green-400"></i> SOUNDSCAPE AKTIF';
//         isSynthActive = true;
//         playShortTone(440, 'sine', 0.3);
//     } else if (audioCtx.state === 'running') {
//         audioCtx.suspend();
//         synthBtn.innerHTML = '<i class="fa-solid fa-volume-xmark mr-2 text-red-500"></i> SOUNDSCAPE MATI';
//         isSynthActive = false;
//     }
// });

// Trigger dynamic short tones for hover effect or actions
function playShortTone(freq, type, duration = 0.4) {
  if (!audioCtx || audioCtx.state === "suspended") return;

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(
    0.001,
    audioCtx.currentTime + duration,
  );

  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// Handle Interactive Sound Pads
document.querySelectorAll(".sound-pad").forEach((pad) => {
  pad.addEventListener("click", () => {
    const freq = parseFloat(pad.getAttribute("data-freq"));
    const type = pad.getAttribute("data-type");
    playShortTone(freq, type, 0.8);

    // Add tiny visual pop animation
    gsap.to(pad, {
      backgroundColor: "#ff0055",
      color: "#fff",
      scale: 0.95,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
    });
  });
});

// Initialize GSAP Draggable plugin
window.addEventListener("load", () => {
  // Check if Draggable is available
  if (typeof Draggable !== "undefined") {
    Draggable.create(".draggable-card", {
      bounds: "#drag-board",
      inertia: true,
      onDragStart: function () {
        playShortTone(180, "sine", 0.1);
        gsap.to(this.target, {
          scale: 1.05,
          zIndex: 50,
          shadow: "12px 12px 0px #ff0055",
        });
      },
      onDragEnd: function () {
        playShortTone(120, "triangle", 0.15);
        gsap.to(this.target, { scale: 1, shadow: "6px 6px 0px #ff0055" });
      },
    });
  }
});

const knotContainer = document.getElementById("knot-container");
const intactKnot = document.getElementById("intact-knot");
const brokenRopes = document.getElementById("broken-ropes");
const swordSlash = document.getElementById("sword-slash");
const knotResolvedMsg = document.getElementById("knot-resolved-msg");
const statusText = document.getElementById("knot-status-text");
const slashOverlay = document.getElementById("slash-overlay");
let isResolved = false;

// Mouse coordinates for dynamic drawing of slash trace
let startX, startY;

knotContainer.addEventListener("mousedown", (e) => {
  if (isResolved) return;
  const rect = knotContainer.getBoundingClientRect();
  startX = e.clientX - rect.left;
  startY = e.clientY - rect.top;
});

knotContainer.addEventListener("mouseup", (e) => {
  if (isResolved) return;
  const rect = knotContainer.getBoundingClientRect();
  const endX = e.clientX - rect.left;
  const endY = e.clientY - rect.top;

  // Determine if horizontal/diagonal movement is significant enough to qualify as sword cut
  const distance = Math.hypot(endX - startX, endY - startY);
  if (distance > 120) {
    triggerGordianCut(startX, startY, endX, endY);
  }
});

// Touch event compatibility for mobile devices
knotContainer.addEventListener("touchstart", (e) => {
  if (isResolved) return;
  const rect = knotContainer.getBoundingClientRect();
  startX = e.touches[0].clientX - rect.left;
  startY = e.touches[0].clientY - rect.top;
});

knotContainer.addEventListener("touchend", (e) => {
  if (isResolved) return;
  const rect = knotContainer.getBoundingClientRect();
  const endX = e.changedTouches[0].clientX - rect.left;
  const endY = e.changedTouches[0].clientY - rect.top;

  const distance = Math.hypot(endX - startX, endY - startY);
  if (distance > 100) {
    triggerGordianCut(startX, startY, endX, endY);
  }
});

function triggerGordianCut(x1, y1, x2, y2) {
  isResolved = true;

  // Generate metallic slice audio
  playShortTone(80, "sawtooth", 0.1);
  setTimeout(() => playShortTone(880, "sine", 0.6), 50);

  // Animate sword cutting line representation
  swordSlash.setAttribute("x1", x1);
  swordSlash.setAttribute("y1", y1);
  swordSlash.setAttribute("x2", x2);
  swordSlash.setAttribute("y2", y2);

  gsap.set(swordSlash, { opacity: 1 });
  gsap.to(swordSlash, {
    opacity: 0,
    duration: 0.4,
    ease: "power2.out",
  });

  // Screen shake / slash flash overlay
  gsap.to(slashOverlay, {
    opacity: 0.8,
    duration: 0.05,
    yoyo: true,
    repeat: 1,
    onComplete: () => {
      gsap.set(slashOverlay, { opacity: 0 });
    },
  });

  // Heavy screen shake on canvas
  gsap.to(knotContainer, {
    x: "random(-15, 15)",
    y: "random(-15, 15)",
    duration: 0.05,
    repeat: 8,
    yoyo: true,
    onComplete: () => {
      gsap.set(knotContainer, { x: 0, y: 0 });

      // Reveal broken ropes and success panel
      intactKnot.classList.add("hidden");
      brokenRopes.classList.remove("hidden");
      gsap.to(brokenRopes, { opacity: 1, duration: 0.5 });

      // Display resolved overlay message with award winning styling
      statusText.innerHTML =
        '<span class="text-green-400 font-bold">REALITY STABILIZED</span>';
      knotResolvedMsg.classList.remove("hidden");
      gsap.to(knotResolvedMsg, {
        opacity: 1,
        scale: 1,
        duration: 0.6,
        ease: "elastic.out(1, 0.75)",
      });
    },
  });
}

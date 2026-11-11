(() => {
  const ACCEPTED_PASSWORDS = new Set(["12022026"]);

  const STORAGE_KEY = "kashish-unlocked";

  const tabTitles = {
    letter: "Letter",
    moments: "Moments",
    reasons: "Reasons",
    vault: "Vault",
  };

  const lockScreen = document.getElementById("lockScreen");
  const lockForm = document.getElementById("lockForm");
  const passwordInput = document.getElementById("passwordInput");
  const lockHint = document.getElementById("lockHint");
  const app = document.getElementById("app");
  const brandTitle = document.getElementById("brandTitle");
  const particleCanvas = document.getElementById("particleCanvas");
  const toast = document.getElementById("toastPill");
  const toastText = document.getElementById("toastText");
  const waxSealBtn = document.getElementById("waxSealBtn");
  const envelopeCover = document.getElementById("envelopeCover");
  const letterContent = document.getElementById("letterContent");
  const letterGreeting = document.getElementById("letterGreeting");
  const letterBody = document.getElementById("letterBody");
  const hugBtn = document.getElementById("sendHugBtn");
  const kissBtn = document.getElementById("leaveKissBtn");
  const navItems = document.querySelectorAll(".nav-item");
  const panels = document.querySelectorAll(".tab-panel");

  let toastTimer;
  let letterLoaded = false;

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function loadLetterFromFile() {
    if (!letterGreeting || !letterBody || letterLoaded) {
      return;
    }

    try {
      const response = await fetch("letter.txt", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Could not load letter.txt");
      }

      const raw = await response.text();
      const lines = raw
        .replace(/\r\n/g, "\n")
        .trim()
        .split("\n");

      const greeting = (lines[0] || "Hi kittu,").trim();
      const rest = lines.slice(1).join("\n").trim();
      const paragraphs = rest
        .split(/\n\s*\n/)
        .map((part) => part.replace(/\n+/g, " ").trim())
        .filter(Boolean);

      letterGreeting.textContent = greeting;
      letterBody.innerHTML = paragraphs
        .map((paragraph, index) => {
          const className = index === 0 ? ' class="dropcap"' : "";
          return `<p${className}>${escapeHtml(paragraph)}</p>`;
        })
        .join("");

      letterLoaded = true;
    } catch (error) {
      letterGreeting.textContent = "Hi kittu,";
      letterBody.innerHTML =
        "<p>Could not load the letter right now. Please try again.</p>";
      console.error(error);
    }
  }

  function normalizePassword(value) {
    return value.trim().toLowerCase().replace(/\s+/g, " ");
  }

  function unlockApp() {
    lockScreen.hidden = true;
    app.hidden = false;
    sessionStorage.setItem(STORAGE_KEY, "1");
  }

  function showToast(message) {
    toastText.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2400);
  }

  function spawnParticles(symbol, count = 14) {
    for (let i = 0; i < count; i += 1) {
      const particle = document.createElement("div");
      particle.textContent = symbol;
      particle.style.position = "absolute";
      particle.style.left = `${7 + Math.random() * 86}%`;
      particle.style.bottom = "18%";
      particle.style.fontSize = `${14 + Math.random() * 18}px`;
      particle.style.opacity = "1";
      particle.style.transition = `all ${1.5 + Math.random()}s cubic-bezier(0.25, 1, 0.5, 1)`;
      particle.style.transform = `translateY(0) scale(0.6) rotate(${Math.random() * 60 - 30}deg)`;
      particleCanvas.appendChild(particle);

      requestAnimationFrame(() => {
        const driftX = (Math.random() - 0.5) * 140;
        const driftY = -(window.innerHeight * 0.6 + Math.random() * 120);
        particle.style.transform = `translate(${driftX}px, ${driftY}px) scale(${1.1 + Math.random() * 0.4}) rotate(${Math.random() * 90 - 45}deg)`;
        particle.style.opacity = "0";
      });

      setTimeout(() => {
        particle.remove();
      }, 2800);
    }
  }

  function switchTab(tabName) {
    navItems.forEach((item) => {
      item.classList.toggle("active", item.dataset.tab === tabName);
    });

    panels.forEach((panel) => {
      const isActive = panel.dataset.panel === tabName;
      panel.hidden = !isActive;
      panel.classList.toggle("active", isActive);
    });

    brandTitle.textContent = tabTitles[tabName] || "Letter";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      switchTab(item.dataset.tab);
    });
  });

  if (lockForm) {
    lockForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const entered = normalizePassword(passwordInput.value);

      if (ACCEPTED_PASSWORDS.has(entered)) {
        unlockApp();
        showToast("Welcome in, Kashish 💛");
        return;
      }

      lockHint.hidden = false;
      lockHint.textContent = "Hint: the day it all started";
      passwordInput.value = "";
      passwordInput.focus();
      passwordInput.classList.add("shake");
      setTimeout(() => passwordInput.classList.remove("shake"), 450);
    });
  }

  if (waxSealBtn) {
    waxSealBtn.addEventListener("click", async () => {
      await loadLetterFromFile();
      spawnParticles("✨", 12);
      spawnParticles("❤️", 16);
      envelopeCover.classList.add("fade-out");

      setTimeout(() => {
        envelopeCover.classList.add("hidden");
        letterContent.classList.remove("hidden");
        letterContent.classList.add("show");
        showToast("The letter is open! Made with all my love.");
      }, 380);
    });
  }

  if (hugBtn) {
    hugBtn.addEventListener("click", () => {
      spawnParticles("🫂", 10);
      spawnParticles("💖", 14);
      showToast("A warm tight hug is wrapped around you right now! 💕");
    });
  }

  if (kissBtn) {
    kissBtn.addEventListener("click", () => {
      spawnParticles("💋", 12);
      spawnParticles("🌸", 10);
      showToast("A sweet tender kiss planted softly on your cheek! 😚");
    });
  }

  if (sessionStorage.getItem(STORAGE_KEY) === "1") {
    unlockApp();
  }

  switchTab("letter");
  loadLetterFromFile();
})();


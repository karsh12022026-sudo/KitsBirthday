const quizData = [
  {
    question: "What is our favorite song?",
    options: ["Tum Hi Ho", "Raabta", "Darkhaast", "Perfect"],
    correct: ["Darkhaast"],
  },
  {
    question: "Favorite hangout place?",
    options: ["Malviya Nagar", "Vaishali Nagar", "C-Scheme", "Raja Park"],
    correct: ["Vaishali Nagar"],
  },
  {
    question: "Favorite date till now?",
    options: ["Our first movie", "Coffee shop meeting", "The next one", "Long drive"],
    correct: ["The next one"],
  },
  {
    question: "When does Kashish look extreme beautiful?",
    options: [
      "When she wakes up",
      "In a traditional dress",
      "Just now when she will see me.",
      "When she is mad at me",
    ],
    correct: ["Just now when she will see me."],
  },
  {
    question: "What is her fav. memory about us?",
    options: [
      "Khole ke Hanuman ji date",
      "Harshwardhan bhai",
      "12th Feb when I express my feelings to her",
      "5 April",
    ],
    allCorrect: true,
  },
];

const photoAssets = [
  { src: "images/1.jpeg", caption: "Memory 01" },
  { src: "images/2.jpeg", caption: "Memory 02" },
  { src: "images/3.jpeg", caption: "Memory 03" },
  { src: "images/4.jpeg", caption: "Memory 04" },
  { src: "images/5.jpeg", caption: "Memory 05" },
];

const countdownElements = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
};

const questionCount = document.getElementById("questionCount");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("options");
const feedback = document.getElementById("feedback");
const polaroidTrack = document.getElementById("polaroidTrack");
const finale = document.getElementById("finale");
const slideshow = document.getElementById("slideshow");
const confettiCanvas = document.getElementById("confettiCanvas");
const confettiContext = confettiCanvas.getContext("2d");

let currentQuestionIndex = 0;
let isLocked = false;
let unlockedPhotos = [];
let confettiPieces = [];
let confettiAnimationId;
let slideIndex = 0;

function pad(value) {
  return String(value).padStart(2, "0");
}

function getNextBirthdayTarget() {
  const now = new Date();
  let target = new Date(now.getFullYear(), 7, 6, 0, 0, 0);

  if (target <= now) {
    target = new Date(now.getFullYear() + 1, 7, 6, 0, 0, 0);
  }

  return target;
}

function updateCountdown() {
  const target = getNextBirthdayTarget();
  const now = new Date();
  const difference = Math.max(target - now, 0);
  const totalSeconds = Math.floor(difference / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  countdownElements.days.textContent = pad(days);
  countdownElements.hours.textContent = pad(hours);
  countdownElements.minutes.textContent = pad(minutes);
  countdownElements.seconds.textContent = pad(seconds);
}

function renderQuestion() {
  const currentQuestion = quizData[currentQuestionIndex];
  isLocked = false;

  questionCount.textContent = `Question ${currentQuestionIndex + 1} of ${quizData.length}`;
  questionText.textContent = currentQuestion.question;
  feedback.innerHTML = "";
  optionsContainer.innerHTML = "";

  currentQuestion.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-button";
    button.textContent = option;
    button.style.animationDelay = `${index * 110}ms`;
    button.addEventListener("click", () => handleAnswer(option, button));
    optionsContainer.appendChild(button);
  });
}

function handleAnswer(selectedOption, button) {
  if (isLocked) {
    return;
  }

  const currentQuestion = quizData[currentQuestionIndex];
  const isCorrect =
    currentQuestion.allCorrect || currentQuestion.correct.includes(selectedOption);

  if (!isCorrect) {
    showIncorrectFeedback(button);
    return;
  }

  isLocked = true;
  button.classList.add("correct");
  feedback.innerHTML = `
    <div class="feedback-card">
      <strong>🐼🌻</strong>
      <span>Correct! A new memory unlocked.</span>
    </div>
  `;

  launchConfetti();
  revealPhoto(currentQuestionIndex);

  window.setTimeout(() => {
    currentQuestionIndex += 1;

    if (currentQuestionIndex >= quizData.length) {
      showFinale();
      return;
    }

    renderQuestion();
  }, 1700);
}

function showIncorrectFeedback(button) {
  button.classList.remove("wiggle");
  void button.offsetWidth;
  button.classList.add("wiggle");

  feedback.innerHTML = `
    <div class="feedback-card">
      <strong>🐼💧</strong>
      <span>now kashish has to give a kissiiiiiii</span>
    </div>
  `;

  window.setTimeout(() => {
    button.classList.remove("wiggle");
  }, 560);
}

function revealPhoto(index) {
  const photo = photoAssets[index % photoAssets.length];
  unlockedPhotos.push(photo);

  const figure = document.createElement("figure");
  figure.className = "polaroid";
  figure.style.setProperty("--tilt", `${index % 2 === 0 ? -3 : 3}deg`);

  const image = document.createElement("img");
  image.src = photo.src;
  image.alt = `Romantic birthday memory ${index + 1} for Kashish`;
  image.loading = "lazy";

  const caption = document.createElement("figcaption");
  caption.textContent = photo.caption;

  figure.append(image, caption);
  polaroidTrack.appendChild(figure);

  requestAnimationFrame(() => {
    figure.classList.add("show");
  });
}

function resizeConfettiCanvas() {
  const ratio = window.devicePixelRatio || 1;
  confettiCanvas.width = window.innerWidth * ratio;
  confettiCanvas.height = window.innerHeight * ratio;
  confettiCanvas.style.width = `${window.innerWidth}px`;
  confettiCanvas.style.height = `${window.innerHeight}px`;
  confettiContext.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createConfettiPiece() {
  const colors = ["#f7c948", "#9fbc8f", "#fff1b8", "#f59e9e", "#ffffff"];

  return {
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * 80,
    size: 7 + Math.random() * 9,
    color: colors[Math.floor(Math.random() * colors.length)],
    velocityX: -2 + Math.random() * 4,
    velocityY: 3 + Math.random() * 4,
    rotation: Math.random() * 360,
    rotationSpeed: -8 + Math.random() * 16,
    shape: Math.random() > 0.5 ? "circle" : "rect",
  };
}

function launchConfetti() {
  cancelAnimationFrame(confettiAnimationId);
  confettiPieces = Array.from({ length: 150 }, createConfettiPiece);
  animateConfetti();

  window.setTimeout(() => {
    confettiPieces = [];
  }, 1550);
}

function animateConfetti() {
  confettiContext.clearRect(0, 0, window.innerWidth, window.innerHeight);

  confettiPieces.forEach((piece) => {
    piece.x += piece.velocityX;
    piece.y += piece.velocityY;
    piece.rotation += piece.rotationSpeed;

    confettiContext.save();
    confettiContext.translate(piece.x, piece.y);
    confettiContext.rotate((piece.rotation * Math.PI) / 180);
    confettiContext.fillStyle = piece.color;

    if (piece.shape === "circle") {
      confettiContext.beginPath();
      confettiContext.arc(0, 0, piece.size / 2, 0, Math.PI * 2);
      confettiContext.fill();
    } else {
      confettiContext.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.7);
    }

    confettiContext.restore();
  });

  confettiPieces = confettiPieces.filter((piece) => piece.y < window.innerHeight + 30);

  if (confettiPieces.length > 0) {
    confettiAnimationId = requestAnimationFrame(animateConfetti);
  } else {
    confettiContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function showFinale() {
  document.getElementById("quizSection").style.display = "none";
  finale.hidden = false;
  finale.classList.add("is-visible");
  buildSlideshow();
  finale.scrollIntoView({ behavior: "smooth", block: "start" });
  launchConfetti();
}

function buildSlideshow() {
  slideshow.innerHTML = "";

  unlockedPhotos.forEach((photo, index) => {
    const slide = document.createElement("div");
    slide.className = `slide${index === 0 ? " active" : ""}`;

    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = `Birthday slideshow memory ${index + 1} for Kashish`;

    slide.appendChild(image);
    slideshow.appendChild(slide);
  });

  window.setInterval(() => {
    const slides = slideshow.querySelectorAll(".slide");

    if (slides.length < 2) {
      return;
    }

    slides[slideIndex].classList.remove("active");
    slideIndex = (slideIndex + 1) % slides.length;
    slides[slideIndex].classList.add("active");
  }, 2400);
}

resizeConfettiCanvas();
updateCountdown();
renderQuestion();

window.addEventListener("resize", resizeConfettiCanvas);
window.setInterval(updateCountdown, 1000);

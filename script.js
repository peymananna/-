// داده‌های نمونه از ابیات حافظ (برای فال و بازی)
// هر مورد: { text: "بیت/ابیات", ref: "غزل/شماره" }
const HAFEZ_COUPLETS = [
  { text: "الا یا ایها الساقی ادر کأساً و ناولها\nکه عشق آسان نمود اول ولی افتاد مشکل‌ها", ref: "غزل ۱" },
  { text: "اگر آن تُرک شیرازی به دست آرد دل ما را\nبه خال هندویش بخشم سمرقند و بخارا را", ref: "غزل ۳" },
  { text: "در ازل پرتو حسنت ز تجلی دم زد\nعشق پیدا شد و آتش به همه عالم زد", ref: "غزل ۴" },
  { text: "ساقیا برخیز و درده جام را\nخاک بر سر کن غم ایام را", ref: "غزل ۲۲" },
  { text: "دوش دیدم که ملایک در میخانه زدند\nگل آدم بسرشتند و به پیمانه زدند", ref: "غزل ۲۵" },
  { text: "ما بدین در نه پیِ حشمت و جاه آمده‌ایم\nاز بدِ حادثه اینجا به پناه آمده‌ایم", ref: "غزل ۵۱" },
  { text: "در این زمانه رفیقی که خالی از خلل است\nصُراحیی می ناب و سفینه‌ای غزل است", ref: "غزل ۲۹۰" },
  { text: "به می سجاده رنگین کن گرت پیر مُغان گوید\nکه سالک بی‌خبر نبود ز راه و رسم منزل‌ها", ref: "غزل ۱" },
  { text: "صبا به لطف بگو آن غزال رعنا را\nکه سر به کوه و بیابان تو داده‌ای ما را", ref: "غزل ۱۷۸" },
  { text: "هر آن که جانب اهل خدا نگه دارد\nخداش در همه حال از بلا نگه دارد", ref: "غزل ۴۳۷" }
];

// ابزارهای کمکی
function getRandomInt(maxExclusive) {
  return Math.floor(Math.random() * maxExclusive);
}

function pickRandom(array) {
  return array[getRandomInt(array.length)];
}

// منطق فال
const falPoemEl = document.getElementById('fal-poem');
const falRefEl = document.getElementById('fal-ref');
const drawFalBtn = document.getElementById('drawFalBtn');
const anotherFalBtn = document.getElementById('anotherFalBtn');
const copyFalBtn = document.getElementById('copyFalBtn');
const shareFalLink = document.getElementById('shareFalLink');
const falInterpretationEl = document.getElementById('fal-interpretation');
const audioEl = document.getElementById('hafez-audio');
const audioToggleBtn = document.getElementById('audioToggleBtn');

function drawFal() {
  const item = pickRandom(HAFEZ_COUPLETS);
  falPoemEl.textContent = item.text;
  falRefEl.textContent = item.ref;
  falInterpretationEl.textContent = interpretFal(item.text);
  const shareText = encodeURIComponent(`${item.text}\n(${item.ref})\n${falInterpretationEl.textContent}`);
  shareFalLink.href = `https://twitter.com/intent/tweet?text=${shareText}`;
}

function copyFalToClipboard() {
  const text = `${falPoemEl.textContent}\n(${falRefEl.textContent})`;
  navigator.clipboard?.writeText(text).then(() => {
    copyFalBtn.textContent = 'کپی شد';
    setTimeout(() => (copyFalBtn.textContent = 'کپی فال'), 1200);
  }).catch(() => {
    alert('امکان کپی در این مرورگر محدود است.');
  });
}

drawFalBtn?.addEventListener('click', drawFal);
anotherFalBtn?.addEventListener('click', drawFal);
copyFalBtn?.addEventListener('click', copyFalToClipboard);

// بازی حدس ادامه بیت
// ایده: نیم‌مصراع اول نمایش داده می‌شود و 4 گزینه برای نیم‌مصراع دوم پیشنهاد می‌شود.
const startGameBtn = document.getElementById('startGameBtn');
const nextRoundBtn = document.getElementById('nextRoundBtn');
const gameCoupletEl = document.getElementById('game-couplet');
const optionsEl = document.getElementById('options');
const feedbackEl = document.getElementById('feedback');
const scoreEl = document.getElementById('score');
const roundEl = document.getElementById('round');
const roundsTotalEl = document.getElementById('roundsTotal');

const GAME_ROUNDS = 5;
roundsTotalEl.textContent = String(GAME_ROUNDS);

let currentRound = 0;
let currentCorrect = '';
let score = 0;

function splitToHemistichs(text) {
  const parts = text.split('\n');
  if (parts.length >= 2) return [parts[0], parts[1]];
  const mid = Math.floor(text.length / 2);
  return [text.slice(0, mid), text.slice(mid)];
}

function setupRound() {
  const item = pickRandom(HAFEZ_COUPLETS);
  const [first, second] = splitToHemistichs(item.text);
  currentCorrect = second.trim();
  gameCoupletEl.textContent = first.trim() + ' …';
  feedbackEl.textContent = '';

  const distractors = new Set();
  while (distractors.size < 3) {
    const other = pickRandom(HAFEZ_COUPLETS);
    const [, sec] = splitToHemistichs(other.text);
    if (sec.trim() !== currentCorrect) distractors.add(sec.trim());
  }

  const options = [currentCorrect, ...Array.from(distractors)];
  for (let i = options.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    [options[i], options[j]] = [options[j], options[i]];
  }

  optionsEl.innerHTML = '';
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'secondary';
    btn.type = 'button';
    btn.setAttribute('role', 'option');
    btn.textContent = opt;
    btn.addEventListener('click', () => onGuess(opt));
    optionsEl.appendChild(btn);
  });

  nextRoundBtn.disabled = true;
}

function onGuess(selected) {
  if (!currentCorrect) return;
  if (selected === currentCorrect) {
    score += 1;
    feedbackEl.textContent = 'آفرین! درست بود.';
    feedbackEl.className = 'feedback ok';
  } else {
    feedbackEl.textContent = 'اشتباه شد. دوباره تلاش کن.';
    feedbackEl.className = 'feedback bad';
  }
  scoreEl.textContent = String(score);
  nextRoundBtn.disabled = false;
}

function startGame() {
  currentRound = 0;
  score = 0;
  scoreEl.textContent = '0';
  roundEl.textContent = '1';
  setupRound();
}

function nextRound() {
  if (currentRound + 1 >= GAME_ROUNDS) {
    feedbackEl.textContent = `بازی تمام شد! امتیاز نهایی: ${score}/${GAME_ROUNDS}`;
    feedbackEl.className = 'feedback';
    currentCorrect = '';
    return;
  }
  currentRound += 1;
  roundEl.textContent = String(currentRound + 1);
  setupRound();
}

startGameBtn?.addEventListener('click', startGame);
nextRoundBtn?.addEventListener('click', nextRound);

// کلیدهای میانبر ساده
document.addEventListener('keydown', (e) => {
  if (e.key === 'f') drawFal();
  if (e.key === 'n') nextRoundBtn?.click();
});

// کنترل پخش آهنگ
audioToggleBtn?.addEventListener('click', async () => {
  try {
    if (!audioEl) return;
    if (audioEl.paused) {
      await audioEl.play();
      audioToggleBtn.textContent = 'توقف پخش';
      audioToggleBtn.setAttribute('aria-pressed', 'true');
    } else {
      audioEl.pause();
      audioToggleBtn.textContent = 'پخش آهنگ';
      audioToggleBtn.setAttribute('aria-pressed', 'false');
    }
  } catch (err) {
    alert('پخش خودکار مجاز نیست؛ یک بار با لمس/کلیک دوباره امتحان کن.');
  }
});

// تفسیر ساده فال مبتنی‌بر کلیدواژه‌های رایج
function interpretFal(text) {
  const t = text.replace(/\n/g, ' ');
  const rules = [
    { k: [/عشق/, /دلداده/, /دل/], msg: 'نشان از گرمی دل و پیروزی در کار عشق است. با صبر و راستی به نیتت می‌رسی.' },
    { k: [/صبر/, /بردباری/, /تحمل/], msg: 'کلید گشایشِ کار تو صبر و خویشتن‌داری است. شتاب نکن.' },
    { k: [/می\s|می\b/, /ساقی/, /پیر/], msg: 'صحبتِ نیک و راهنمای دانا برایت گره‌گشا خواهد بود.' },
    { k: [/بلا/, /غم/, /مشکل/], msg: 'رنج موقتی است؛ با امیدواری و توکل به زودی رفع می‌شود.' },
    { k: [/دولت/, /بخت/, /اقبال/], msg: 'فال تو نیک است؛ زمان به نفع تو می‌چرخد، همت کن.' }
  ];
  for (const r of rules) {
    if (r.k.some(rx => rx.test(t))) return r.msg;
  }
  return 'نیت تو میسّر می‌شود، اما باید با تدبیر و آرامش پیش بروی.';
}



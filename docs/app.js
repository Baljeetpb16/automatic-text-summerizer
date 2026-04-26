/**
 * app.js — Automatic Text Summarizer (client-side demo)
 *
 * Current mode: IN-BROWSER EXTRACTIVE summarization.
 *   - Splits text into sentences.
 *   - Scores each sentence by the frequency of its content words.
 *   - Returns the top-N sentences in their original order.
 *
 * ── HOW TO SWAP IN A REAL BACKEND ──────────────────────────────────────────
 * Replace the body of `summarizeText()` below with a fetch() call, e.g.:
 *
 *   async function summarizeText(text, numSentences) {
 *     const resp = await fetch('/api/summarize', {
 *       method: 'POST',
 *       headers: { 'Content-Type': 'application/json' },
 *       body: JSON.stringify({ text, sentences: numSentences }),
 *     });
 *     if (!resp.ok) throw new Error(`Server error ${resp.status}`);
 *     const data = await resp.json();
 *     return data.summary;  // adjust to your API's response shape
 *   }
 *
 * Everything else (UI wiring, loading states, copy button) stays the same.
 * ───────────────────────────────────────────────────────────────────────────
 */

'use strict';

// ── Sample texts ─────────────────────────────────────────────────────────────
const SAMPLES = {
  science: `The human brain is one of the most complex structures in the known universe. \
It contains roughly 86 billion neurons, each connected to thousands of others through synapses. \
These connections form neural pathways that enable everything from basic motor functions to abstract thought. \
Neuroscientists have spent decades mapping these pathways using technologies such as functional MRI and \
electroencephalography. Recent advances in machine learning have allowed researchers to decode patterns of \
brain activity and even reconstruct images that a person is viewing. Despite these breakthroughs, much about \
consciousness, memory consolidation, and the neural basis of emotion remains poorly understood. \
Scientists believe that continued research at the intersection of neuroscience and artificial intelligence \
will yield transformative insights in the coming decades.`,

  history: `The Renaissance was a period of profound cultural and intellectual transformation that began in \
14th-century Italy and gradually spread throughout Europe. It marked the transition from the medieval world \
to modernity, driven by a renewed interest in classical Greek and Roman philosophy, literature, and art. \
Wealthy patrons such as the Medici family in Florence funded artists and scholars, enabling the flourishing \
of painting, sculpture, and architecture. Leonardo da Vinci exemplified the Renaissance ideal of the \
"universal man," excelling in art, science, engineering, and anatomy simultaneously. The invention of \
the printing press by Johannes Gutenberg around 1440 accelerated the spread of Renaissance ideas by making \
books affordable and widely available. The period laid the groundwork for the Scientific Revolution and \
ultimately the Age of Enlightenment.`,

  tech: `Artificial intelligence has moved from a niche academic discipline to a transformative technology \
reshaping nearly every industry. Machine learning models, particularly deep neural networks, can now \
recognize images, translate languages, generate text, and even compose music with remarkable accuracy. \
Large language models such as GPT-4 have demonstrated emergent capabilities — performing tasks they were \
never explicitly trained on — prompting intense debate among researchers about the nature of intelligence. \
In healthcare, AI-assisted diagnostic tools are detecting cancers earlier and predicting patient outcomes \
with greater precision than traditional methods. In software engineering, AI code assistants are dramatically \
accelerating developer productivity. Experts caution, however, that responsible deployment requires \
addressing bias, transparency, privacy, and the long-term societal impact of automation on employment.`,
};

// ── DOM references ────────────────────────────────────────────────────────────
const inputEl        = document.getElementById('input-text');
const outputEl       = document.getElementById('output-area');
const summarizeBtn   = document.getElementById('summarize-btn');
const clearBtn       = document.getElementById('clear-btn');
const copyBtn        = document.getElementById('copy-btn');
const wordCountEl    = document.getElementById('word-count');
const summaryCountEl = document.getElementById('summary-word-count');
const sentenceInput  = document.getElementById('sentence-count');
const sampleBtns     = document.querySelectorAll('.sample-btn');

// ── Word-count helper ─────────────────────────────────────────────────────────
function countWords(text) {
  return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
}

function updateWordCount() {
  const n = countWords(inputEl.value);
  wordCountEl.textContent = `${n} word${n !== 1 ? 's' : ''}`;
}

// ── In-browser extractive summarizer ─────────────────────────────────────────
/**
 * Splits `text` into sentences and returns up to `numSentences` of the
 * highest-scoring ones (scored by normalized word frequency), preserving
 * original order.
 *
 * @param {string} text
 * @param {number} numSentences
 * @returns {Promise<string>}  resolves with the summary string
 */
async function summarizeText(text, numSentences) {
  // ── Swap this entire function body for a fetch() call to use a real backend.

  // 1. Split into sentences (handles ., !, ?)
  const sentences = text
    .replace(/\s+/g, ' ')
    .trim()
    .match(/[^.!?]+[.!?]*/g) || [];

  const cleaned = sentences.map(s => s.trim()).filter(s => s.length > 0);

  if (cleaned.length === 0) throw new Error('No sentences found in input.');
  if (cleaned.length <= numSentences) return cleaned.join(' ');

  // 2. Build word-frequency map (lower-cased, stop-words removed)
  const STOP_WORDS = new Set([
    'a','an','the','is','are','was','were','be','been','being',
    'have','has','had','do','does','did','will','would','could',
    'should','may','might','shall','can','to','of','in','on','at',
    'by','for','with','as','from','and','or','but','not','it','its',
    'this','that','these','those','i','we','you','he','she','they',
    'my','our','your','his','her','their','me','us','him','them',
  ]);

  const freq = {};
  cleaned.forEach(sentence => {
    sentence
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => w && !STOP_WORDS.has(w))
      .forEach(word => { freq[word] = (freq[word] || 0) + 1; });
  });

  // 3. Score each sentence
  const maxFreq = Math.max(...Object.values(freq), 1);
  const scored = cleaned.map((sentence, idx) => {
    const words = sentence
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => w && !STOP_WORDS.has(w));

    const score = words.reduce((sum, w) => sum + (freq[w] || 0) / maxFreq, 0);
    return { sentence, score, idx };
  });

  // 4. Pick top-N, restore original order
  const topN = scored
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, numSentences)
    .sort((a, b) => a.idx - b.idx);

  return topN.map(item => item.sentence).join(' ');
}

// ── Render output ─────────────────────────────────────────────────────────────
function renderOutput(summary) {
  outputEl.innerHTML = '';
  const p = document.createElement('p');
  p.textContent = summary;
  outputEl.appendChild(p);

  const n = countWords(summary);
  summaryCountEl.textContent = `${n} word${n !== 1 ? 's' : ''}`;
  copyBtn.style.display = 'inline-flex';
}

function renderError(msg) {
  outputEl.innerHTML = `<p style="color:#dc2626;">${msg}</p>`;
  summaryCountEl.textContent = '';
  copyBtn.style.display = 'none';
}

function renderLoading() {
  outputEl.innerHTML = '<span class="spinner"></span>';
  copyBtn.style.display = 'none';
}

// ── Main summarize action ─────────────────────────────────────────────────────
async function handleSummarize() {
  const text = inputEl.value.trim();
  if (!text) {
    renderError('Please enter some text first.');
    return;
  }

  const numSentences = Math.max(1, parseInt(sentenceInput.value, 10) || 3);

  summarizeBtn.disabled = true;
  summarizeBtn.innerHTML = '<span class="spinner"></span> Summarizing…';
  renderLoading();

  try {
    const summary = await summarizeText(text, numSentences);
    renderOutput(summary);
  } catch (err) {
    renderError(`Error: ${err.message}`);
  } finally {
    summarizeBtn.disabled = false;
    summarizeBtn.textContent = 'Summarize';
  }
}

// ── Clear ─────────────────────────────────────────────────────────────────────
function handleClear() {
  inputEl.value = '';
  outputEl.innerHTML = '<p class="placeholder-text">Your summary will appear here…</p>';
  wordCountEl.textContent = '0 words';
  summaryCountEl.textContent = '';
  copyBtn.style.display = 'none';
  inputEl.focus();
}

// ── Copy to clipboard ─────────────────────────────────────────────────────────
async function handleCopy() {
  const text = outputEl.textContent;
  try {
    await navigator.clipboard.writeText(text);
    const original = copyBtn.textContent;
    copyBtn.textContent = 'Copied ✓';
    setTimeout(() => { copyBtn.textContent = original; }, 1500);
  } catch {
    copyBtn.textContent = 'Copy failed';
  }
}

// ── Sample text loader ────────────────────────────────────────────────────────
function loadSample(key) {
  inputEl.value = SAMPLES[key] || '';
  updateWordCount();
  inputEl.focus();
}

// ── Event listeners ───────────────────────────────────────────────────────────
inputEl.addEventListener('input', updateWordCount);
summarizeBtn.addEventListener('click', handleSummarize);
clearBtn.addEventListener('click', handleClear);
copyBtn.addEventListener('click', handleCopy);

sampleBtns.forEach(btn => {
  btn.addEventListener('click', () => loadSample(btn.dataset.sample));
});

// Allow Ctrl/Cmd+Enter to trigger summarize
inputEl.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleSummarize();
});

// ── Init ──────────────────────────────────────────────────────────────────────
updateWordCount();

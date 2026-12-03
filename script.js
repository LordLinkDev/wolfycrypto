const roleInput = document.querySelector('#role');
const coupleInput = document.querySelector('#couple');
const messageInput = document.querySelector('#message');
const receivedInput = document.querySelector('#received');
const encodeButton = document.querySelector('#encode');
const decodeButton = document.querySelector('#decode');
const copyButton = document.querySelector('#copy');
const output = document.querySelector('#output');

const tabs = document.querySelectorAll('.tab');
const encodePanel = document.querySelector('#encode-panel');
const decodePanel = document.querySelector('#decode-panel');

function cleanText(text) {
  return text.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/g, '').trim();
}

function splitWords(text, count) {
  const words = text.split(' ');
  if (words.length <= count) {
    const extras = ['Je suis là.', 'Je reste attentif.', 'Je suis prêt.'];
    const lines = words.length ? [words.join(' ')] : ['Je suis là'];
    while (lines.length < count) lines.push(extras[lines.length]);
    return lines;
  }

  const lines = [];
  let start = 0;
  for (let index = 0; index < count; index++) {
    const remaining = count - index;
    const size = Math.ceil((words.length - start) / remaining);
    lines.push(words.slice(start, start + size).join(' '));
    start += size;
  }
  return lines;
}

function encodeText() {
  const role = roleInput.value;
  const couple = coupleInput.checked;
  const text = cleanText(messageInput.value);

  if (!text) {
    output.textContent = 'Écris une phrase naturelle avant de générer.';
    copyButton.disabled = true;
    return;
  }

  const sentenceCount = role === 'villageois' ? 1 : role === 'loupgarou' ? 2 : 3;
  const sentences = splitWords(text, sentenceCount);
  let generated = sentences.join('. ') + (couple ? '.' : '');

  if (couple) generated = generated.replace(/[.!?]+$/, '.');

  output.textContent = generated;
  copyButton.disabled = false;
}

function countSentences(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const matches = trimmed.match(/[^.!?]+(?:[.!?]+|$)/g);
  return matches ? matches.filter(part => part.replace(/[.!?\s]/g, '').length > 0).length : 0;
}

function decodeText() {
  const text = receivedInput.value.trim();
  if (!text) {
    output.textContent = 'Colle un message avant de l’analyser.';
    copyButton.disabled = true;
    return;
  }

  const sentenceCount = countSentences(text);
  let role;
  if (sentenceCount === 1) role = 'Villageois';
  else if (sentenceCount === 2) role = 'Loup-Garou';
  else if (sentenceCount >= 3) role = 'Solo';
  else role = 'Rôle indéterminé';

  const isCouple = /\.$/.test(text);
  output.textContent = `Rôle probable : ${role}\nCouple : ${isCouple ? 'Oui (terminé par un point)' : 'Non'}\nAnalyse : ${sentenceCount} phrase${sentenceCount > 1 ? 's' : ''}`;
  copyButton.disabled = false;
}

for (const tab of tabs) {
  tab.addEventListener('click', () => {
    tabs.forEach(item => item.classList.toggle('active', item === tab));
    const decoding = tab.dataset.tab === 'decode';
    encodePanel.classList.toggle('hidden', decoding);
    decodePanel.classList.toggle('hidden', !decoding);
    output.textContent = decoding
      ? 'Colle un message reçu pour l’analyser.'
      : 'Choisis un rôle pour générer ton message.';
    copyButton.disabled = true;
  });
}

encodeButton.addEventListener('click', encodeText);
decodeButton.addEventListener('click', decodeText);
copyButton.addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.textContent);
  copyButton.textContent = 'Copié !';
  setTimeout(() => { copyButton.textContent = 'Copier'; }, 1200);
});

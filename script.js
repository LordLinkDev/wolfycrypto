const roleInput = document.querySelector('#role');
const messageInput = document.querySelector('#message');
const methodSelect = document.querySelector('#method');
const keyInput = document.querySelector('#key');
const encodeButton = document.querySelector('#encode');
const copyButton = document.querySelector('#copy');
const output = document.querySelector('#output');

function caesar(text, shift) {
  return [...text].map(character => {
    if (!/[a-z]/i.test(character)) return character;
    const start = character === character.toUpperCase() ? 65 : 97;
    return String.fromCharCode((character.charCodeAt(0) - start + shift) % 26 + start);
  }).join('');
}

function encodeText() {
  const role = roleInput.value.trim();
  const message = messageInput.value.trim();

  if (!role && !message) {
    output.textContent = 'Ajoute au moins un rôle ou un message.';
    copyButton.disabled = true;
    return;
  }

  const payload = JSON.stringify({ role, message });
  let encoded;

  if (methodSelect.value === 'caesar') {
    const shift = Math.max(1, Math.min(25, Number(keyInput.value) || 3));
    encoded = caesar(payload, shift);
  } else {
    encoded = btoa(unescape(encodeURIComponent(payload)));
  }

  output.textContent = encoded;
  copyButton.disabled = false;
}

encodeButton.addEventListener('click', encodeText);
copyButton.addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.textContent);
  copyButton.textContent = 'Copié !';
  setTimeout(() => { copyButton.textContent = 'Copier'; }, 1200);
});

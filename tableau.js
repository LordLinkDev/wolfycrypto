const starts = ['Bon', 'Bah', 'Ah', 'Alors', 'Du coup', 'Donc', 'Ben'];

const roles = [
  'Villageois',
  'Loup-Garou',
  'Loup-Garou noir',
  'Loup-Garou blanc',
  'Mercenaire',
  'Rat infecté',
  'Nain Tracassin',
  'Voyante',
  'Sorcière',
  'Petite fille',
  'Chasseur',
  'Garde',
  'Cupidon',
  'Mentaliste',
  'Nécromancien',
  'Fossoyeur',
  'Dictateur',
  'Chaperon rouge',
  'Pyromancien',
  'Héritier'
];

const defaults = {
  'Bon': ['Villageois', 'Loup-Garou', 'Chaperon rouge'],
  'Bah': ['Sorcière', 'Chasseur', 'Loup-Garou'],
  'Ah': ['Garde', 'Petite fille', 'Loup-Garou noir'],
  'Alors': ['Héritier', 'Mercenaire', 'Loup-Garou blanc'],
  'Du coup': ['Voyante', 'Pyromancien', 'Nain Tracassin'],
  'Donc': ['Nécromancien', 'Fossoyeur', 'Rat infecté'],
  'Ben': ['Loup-Garou noir', 'Dictateur', 'Sans correspondance']
};

const startSelect = document.querySelector('#start');
const punctuationSelect = document.querySelector('#punctuation');
const nameInput = document.querySelector('#name');
const coupleInput = document.querySelector('#couple');
const talkativeWolfInput = document.querySelector('#talkative-wolf');
const generateButton = document.querySelector('#generate-phrase');
const copyButton = document.querySelector('#copy-phrase');
const output = document.querySelector('#phrase-output');
const tableBody = document.querySelector('#role-table');

function roleFor(start, punctuation) {
  const values = defaults[start] || defaults.Bon;
  const index = punctuation === '.' ? 0 : punctuation === '?' ? 1 : 2;
  return values[index];
}

for (const start of starts) {
  const row = document.createElement('tr');
  row.innerHTML = `<th>${start}</th>`;

  for (const punctuation of ['.', '?', '!']) {
    const cell = document.createElement('td');
    cell.textContent = roleFor(start, punctuation);
    cell.dataset.start = start;
    cell.dataset.punctuation = punctuation;
    row.appendChild(cell);
  }

  tableBody.appendChild(row);
}

function generatePhrase() {
  const start = startSelect.value;
  const punctuation = punctuationSelect.value;
  const person = nameInput.value.trim();
  const role = talkativeWolfInput.checked
    ? 'Loup-Garou bavard'
    : roleFor(start, punctuation);

  const base = person
    ? `${start} ${person}`
    : `${start}`;

  const ending = talkativeWolfInput.checked
    ? punctuation.repeat(3)
    : punctuation;

  const phrase = coupleInput.checked
    ? `${base} ok${ending}`
    : `${base}${ending}`;

  output.textContent = `${phrase}\nRôle codé : ${role}`;
  output.dataset.phrase = phrase;
  output.dataset.role = role;
  copyButton.disabled = false;
}

generateButton.addEventListener('click', generatePhrase);

copyButton.addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.dataset.phrase || output.textContent);
  copyButton.textContent = 'Copié !';
  setTimeout(() => { copyButton.textContent = 'Copier'; }, 1200);
});

for (const cell of tableBody.querySelectorAll('td')) {
  cell.addEventListener('click', () => {
    startSelect.value = cell.dataset.start;
    punctuationSelect.value = cell.dataset.punctuation;
    generatePhrase();
  });
}

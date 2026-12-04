const starts = ['Bon', 'Bah', 'Ah', 'Alors', 'Du coup', 'Donc', 'Ben'];

const roles = [
  'Villageois', 'Loup-Garou', 'Voyante', 'Sorcière', 'Chasseur', 'Cupidon',
  'Garde', 'Petite fille', 'Corbeau', 'Idiote du village', 'Mercenaire',
  'Rat infecté', 'Rumpelstiltskin', 'Chaperon rouge', 'Chaperon bleu',
  'Chaperon rose', 'Pillard', 'Pyromancien', 'Héritier', 'Mentaliste',
  'Nécromancien', 'Fossoyeur', 'Dictateur', 'Solitaire'
];

const defaults = {
  'Bon': ['Villageois', 'Loup-Garou', 'Voyante'],
  'Bah': ['Sorcière', 'Chasseur', 'Cupidon'],
  'Ah': ['Garde', 'Petite fille', 'Corbeau'],
  'Alors': ['Idiote du village', 'Mercenaire', 'Rat infecté'],
  'Du coup': ['Rumpelstiltskin', 'Pyromancien', 'Mentaliste'],
  'Donc': ['Héritier', 'Nécromancien', 'Fossoyeur'],
  'Ben': ['Dictateur', 'Solitaire', 'Villageois']
};

const startSelect = document.querySelector('#start');
const punctuationSelect = document.querySelector('#punctuation');
const nameInput = document.querySelector('#name');
const generateButton = document.querySelector('#generate-phrase');
const copyButton = document.querySelector('#copy-phrase');
const output = document.querySelector('#phrase-output');
const tableBody = document.querySelector('#role-table');
const roleList = document.querySelector('#role-list');

function roleFor(start, punctuation) {
  const key = `${start}|${punctuation}`;
  const saved = localStorage.getItem(key);
  if (saved) return saved;
  const values = defaults[start] || defaults.Bon;
  const index = punctuation === '.' ? 0 : punctuation === '?' ? 1 : 2;
  return values[index];
}

for (const start of starts) {
  const row = document.createElement('tr');
  row.innerHTML = `<th>${start}</th>`;
  for (const punctuation of ['.', '?', '!']) {
    const cell = document.createElement('td');
    const select = document.createElement('select');
    select.className = 'table-role-select';

    for (const role of roles) {
      const option = document.createElement('option');
      option.value = role;
      option.textContent = role;
      select.appendChild(option);
    }

    select.value = roleFor(start, punctuation);
    select.dataset.start = start;
    select.dataset.punctuation = punctuation;
    select.addEventListener('change', () => {
      localStorage.setItem(`${start}|${punctuation}`, select.value);
    });

    cell.appendChild(select);
    row.appendChild(cell);
  }
  tableBody.appendChild(row);
}

roleList.innerHTML = roles.map(role => `<span>${role}</span>`).join('');

function generatePhrase() {
  const start = startSelect.value;
  const punctuation = punctuationSelect.value;
  const person = nameInput.value.trim();
  const role = roleFor(start, punctuation);

  const phrase = person
    ? `${start} ${person}${punctuation}`
    : `${start}${punctuation}`;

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

for (const select of tableBody.querySelectorAll('.table-role-select')) {
  select.addEventListener('change', () => {
    const start = select.closest('tr').querySelector('th').textContent;
    startSelect.value = start;
    punctuationSelect.value = select.dataset.punctuation;
  });
}

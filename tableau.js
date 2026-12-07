const starts = ['Bon', 'Bah', 'Ah', 'Alors', 'Du coup', 'Donc', 'Ben'];

const roles = [
  'Villageois', 'Loup-Garou', 'Loup-Garou noir', 'Loup-Garou blanc',
  'Mercenaire', 'Rat malade', 'Nain Tracassin', 'Voyante', 'Sorcière',
  'Petite fille', 'Chasseur', 'Garde', 'Cupidon', 'Mentaliste',
  'Nécromancien', 'Fossoyeur', 'Dictateur', 'Chaperon rouge',
  'Pyromancien', 'Héritier'
];

const defaults = {
  'Bon': ['Villageois', 'Sorcière', 'Chaperon rouge'],
  'Bah': ['Mercenaire', 'Voyante', 'Loup-Garou'],
  'Ah': ['Chasseur', 'Petite fille', 'Loup-Garou noir'],
  'Alors': ['Garde', 'Cupidon', 'Loup-Garou blanc'],
  'Du coup': ['Mentaliste', 'Pyromancien', 'Nain Tracassin'],
  'Donc': ['Nécromancien', 'Fossoyeur', 'Rat malade'],
  'Ben': ['Héritier', 'Dictateur', 'Sans correspondance']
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
    const role = roleFor(start, punctuation);
    const combo = `${start}${punctuation}`;

    cell.textContent = role;
    cell.dataset.start = start;
    cell.dataset.punctuation = punctuation;
    cell.dataset.combo = combo;
    cell.title = `${combo} — ${role}\nCliquer pour copier`;
    cell.dataset.preview = `${combo} → ${role}`;
    cell.setAttribute('aria-label', `${combo} — ${role}. Cliquer pour copier.`);
    cell.classList.add('qol-cell');

    cell.addEventListener('mouseenter', () => {
      cell.dataset.preview = `${combo} → ${role}`;
      const row = cell.closest('tr');
      row.classList.add('hover-row');

      const columnIndex = Array.from(row.children).indexOf(cell);
      const header = tableBody.closest('table').querySelector(`thead th:nth-child(${columnIndex + 1})`);
      header?.classList.add('hover-column-header');

      tableBody.querySelectorAll('tr').forEach(tableRow => {
        tableRow.children[columnIndex]?.classList.add('hover-column');
      });
    });

    cell.addEventListener('mouseleave', () => {
      cell.closest('tr')?.classList.remove('hover-row');
      tableBody.closest('table').querySelectorAll('.hover-column-header').forEach(item => {
        item.classList.remove('hover-column-header');
      });
      tableBody.querySelectorAll('.hover-column').forEach(item => {
        item.classList.remove('hover-column');
      });
    });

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
  cell.addEventListener('click', async () => {
    startSelect.value = cell.dataset.start;
    punctuationSelect.value = cell.dataset.punctuation;
    generatePhrase();

    const combo = cell.dataset.combo;
    await navigator.clipboard.writeText(combo);

    const previous = cell.textContent;
    cell.textContent = 'Copié !';
    cell.classList.add('copied');

    setTimeout(() => {
      cell.textContent = previous;
      cell.classList.remove('copied');
    }, 900);
  });
}

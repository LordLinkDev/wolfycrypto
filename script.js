const campInput = document.querySelector('#camp');
const positionInput = document.querySelector('#position');
const playersInput = document.querySelector('#players');
const yellowInput = document.querySelector('#yellow');
const redInput = document.querySelector('#red');
const coupleInput = document.querySelector('#couple');
const partnerInput = document.querySelector('#partner');
const voyantInput = document.querySelector('#voyant');
const voyantTargetInput = document.querySelector('#voyant-target');
const voyantRoleInput = document.querySelector('#voyant-role');
const mentalisteInput = document.querySelector('#mentaliste');
const mentalResultInput = document.querySelector('#mental-result');
const mentalTargetInput = document.querySelector('#mental-target');
const generateButton = document.querySelector('#generate');
const copyButton = document.querySelector('#copy');
const output = document.querySelector('#output');
const circle = document.querySelector('#circle');
const redLabel = document.querySelector('#red-label');
const coupleFields = document.querySelector('#couple-fields');
const voyantFields = document.querySelector('#voyant-fields');
const mentalisteFields = document.querySelector('#mentaliste-fields');

positionInput.value = '1';
yellowInput.value = '1';

function toggleFields(check, fields) {
  check.addEventListener('change', () => fields.classList.toggle('hidden', !check.checked));
}

toggleFields(coupleInput, coupleFields);
toggleFields(voyantInput, voyantFields);
toggleFields(mentalisteInput, mentalisteFields);

function validSeat(value, players) {
  return Number.isInteger(value) && value >= 1 && value <= players;
}

function clockwiseDistance(from, target, players) {
  return ((target - from) + players) % players;
}

function numberToLetter(distance) {
  if (distance === 0) return '0';
  if (distance > 0 && distance < 26) return String.fromCharCode(64 + distance);
  return String(distance);
}

function roleInitial(role) {
  const cleaned = role.trim().toUpperCase();
  if (!cleaned) return null;
  const initials = {
    'VILLAGEOIS': 'V', 'LOUP-GAROU': 'L', 'LOUP GAROU': 'L',
    'VOYANTE': 'W', 'VOYANT': 'W', 'SORCIERE': 'S', 'GARDE': 'G',
    'CHASSEUR': 'C', 'CUPIDON': 'C', 'JUGE': 'J', 'IDIOT': 'I',
    'SOLITAIRE': 'O', 'MENTALISTE': 'M', 'RENARD': 'R'
  };
  return initials[cleaned] || cleaned[0];
}

function generate() {
  const camp = campInput.value;
  const players = Number(playersInput.value);
  const red = Number(redInput.value);

  if (!validSeat(red, players)) {
    output.textContent = 'Place le pirate rouge sur une place du cercle.';
    copyButton.disabled = true;
    return;
  }

  if (red === 1) {
    output.textContent = 'Le pirate rouge représente une autre personne que toi.';
    copyButton.disabled = true;
    return;
  }

  const redLetter = numberToLetter(red - 1);
  const words = camp === 'villageois' ? 1 : camp === 'loupgarou' ? 2 : 3;
  const campName = camp === 'villageois' ? 'Villageois' : camp === 'loupgarou' ? 'Loup-Garou' : 'Rôle solitaire';
  const instructions = [
    'Manchot jaune / toi : toujours sur la place 0.',
    `Pirate rouge / destinataire : place réelle ${red} (${redLetter}).`,
    'Important : compte toutes les places du cercle, y compris celles devenues des tombes.',
    'Rotation : pars du manchot jaune et avance vers sa droite : 0, A, B, C…',
    `Écris exactement ${words} mot${words > 1 ? 's' : ''}.`
  ];

  if (coupleInput.checked) {
    const partnerDistance = relativeLetterToDistance(partnerInput.value);
    if (partnerDistance === null) {
      output.textContent = 'Indique la position relative de ton couple avec une lettre comme C, ou avec 0.';
      copyButton.disabled = true;
      return;
    }
    const letter = numberToLetter(partnerDistance);
    instructions.push(`Couple : fais commencer le premier mot par ${letter}.`);
  } else {
    instructions.push('Couple : aucune information de partenaire.');
  }

  if (voyantInput.checked) {
    const targetDistance = relativeLetterToDistance(voyantTargetInput.value);
    const role = voyantRoleInput.value.trim();
    if (targetDistance === null || !role) {
      output.textContent = 'Indique la place relative de la personne que tu as spéculée avec une lettre comme F.';
      copyButton.disabled = true;
      return;
    }
    const targetLetter = numberToLetter(targetDistance);
    instructions.push(`Voyante : commence le deuxième mot par ${targetLetter} et utilise l’initiale ${roleInitial(role)} pour le rôle ${role}.`);
  }

  if (mentalisteInput.checked) {
    const targetDistance = relativeLetterToDistance(mentalTargetInput.value);
    if (targetDistance === null) {
      output.textContent = 'Indique la place relative de la cible du mentaliste avec une lettre comme B.';
      copyButton.disabled = true;
      return;
    }
    const targetLetter = numberToLetter(targetDistance);
    const punctuation = mentalResultInput.value === 'mechant' ? 'un point .' : mentalResultInput.value === 'gentil' ? 'un point d’interrogation ?' : 'un point d’exclamation !';
    instructions.push(`Mentaliste : commence le dernier mot par ${targetLetter}.`);
    instructions.push(`Résultat : termine toute la phrase avec ${punctuation}.`);
  }

  instructions.push(`Camp principal : ${campName}.`);
  output.textContent = instructions.join('\n');
  copyButton.disabled = false;
}

function buildCircle() {
  const players = Math.max(6, Math.min(20, Number(playersInput.value) || 12));
  circle.innerHTML = '';

  for (let index = 1; index <= players; index++) {
    const seat = document.createElement('button');
    seat.type = 'button';
    seat.className = 'seat';
    seat.dataset.seat = String(index);

    const angle = ((index - 1) / players) * Math.PI * 2 - Math.PI / 2;
    seat.style.left = `${50 + Math.cos(angle) * 42}%`;
    seat.style.top = `${50 + Math.sin(angle) * 42}%`;

    const code = index === 1 ? '0' : numberToLetter(index - 1);
    seat.innerHTML = `<span class="seat-code">${code}</span><span class="seat-number">${index}</span>`;
    seat.title = `${code} — place réelle ${index}`;
    seat.addEventListener('click', () => placeRed(index));
    circle.appendChild(seat);
  }

  updateCircleSelections();
}

function placeRed(index) {
  if (index === 1) {
    output.textContent = 'Le pirate rouge représente une autre personne que toi.';
    copyButton.disabled = true;
    return;
  }

  redInput.value = String(index);
  redLabel.textContent = `Place ${index} — ${numberToLetter(index - 1)}`;
  updateCircleSelections();
}

function updateCircleSelections() {
  const red = Number(redInput.value);
  circle.querySelectorAll('.seat').forEach(seat => {
    const index = Number(seat.dataset.seat);
    seat.classList.toggle('yellow', index === 1);
    seat.classList.toggle('red', index === red);
  });
}

playersInput.addEventListener('change', () => {
  const players = Number(playersInput.value);
  if (Number(redInput.value) > players) {
    redInput.value = '';
    redLabel.textContent = 'Non placé';
  }
  buildCircle();
});

buildCircle();
generateButton.addEventListener('click', generate);
copyButton.addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.textContent);
  copyButton.textContent = 'Copié !';
  setTimeout(() => { copyButton.textContent = 'Copier'; }, 1200);
});

function relativeLetterToDistance(value) {
  const cleaned = String(value).trim().toUpperCase();
  if (/^\d+$/.test(cleaned)) {
    const number = Number(cleaned);
    return number >= 0 ? number : null;
  }
  if (/^[A-Z]$/.test(cleaned) && cleaned !== '0') {
    return cleaned.charCodeAt(0) - 64;
  }
  if (cleaned === '0') return 0;
  return null;
}

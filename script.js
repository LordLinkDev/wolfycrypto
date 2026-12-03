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

let selectedMarker = 'yellow';

function toggleFields(check, fields) {
  check.addEventListener('change', () => fields.classList.toggle('hidden', !check.checked));
}

toggleFields(coupleInput, coupleFields);
toggleFields(voyantInput, voyantFields);
toggleFields(mentalisteInput, mentalisteFields);

function validSeat(value, players) {
  return Number.isInteger(value) && value >= 1 && value <= players;
}

function clockwiseDistance(yellow, target, players) {
  return ((target - yellow) + players) % players;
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
  const position = Number(positionInput.value);
  const yellow = Number(yellowInput.value);
  const red = Number(redInput.value);

  if (!validSeat(position, players) || !validSeat(yellow, players) || !validSeat(red, players)) {
    output.textContent = 'Renseigne une place valide pour toi, le manchot jaune et le pirate rouge.';
    copyButton.disabled = true;
    return;
  }

  if (yellow === red) {
    output.textContent = 'Le manchot jaune et le pirate rouge doivent occuper deux places différentes.';
    copyButton.disabled = true;
    return;
  }

  const yellowToRedDistance = clockwiseDistance(yellow, red, players);
  if (yellowToRedDistance === 0) {
    output.textContent = 'Les repères ne peuvent pas être sur la même place.';
    copyButton.disabled = true;
    return;
  }

  const ownDistance = clockwiseDistance(yellow, position, players);
  const ownLetter = numberToLetter(ownDistance);
  const redDistance = yellowToRedDistance;
  const redLetter = numberToLetter(redDistance);

  const words = camp === 'villageois' ? 1 : camp === 'loupgarou' ? 2 : 3;
  const campName = camp === 'villageois' ? 'Villageois' : camp === 'loupgarou' ? 'Loup-Garou' : 'Rôle solitaire';
  const instructions = [
    `Repères : manchot jaune = 0, pirate rouge = place ${red} (${redLetter}).`,
    `Important : compte toutes les places du cercle, y compris celles devenues des tombes.`,
    `Ta place réelle est ${position}, donc tu es sur la lettre ${ownLetter}.`,
    `Rotation : place-toi comme si le manchot jaune était le départ, puis avance vers sa droite : 0, A, B, C…`,
    `Écris exactement ${words} mot${words > 1 ? 's' : ''}.`
  ];

  if (coupleInput.checked) {
    const partner = Number(partnerInput.value);
    if (!validSeat(partner, players)) {
      output.textContent = 'Indique la place réelle de ton partenaire.';
      copyButton.disabled = true;
      return;
    }

    const letterDistance = clockwiseDistance(yellow, partner, players);
    const letter = numberToLetter(letterDistance);
    instructions.push(`Couple : fais commencer le premier mot par ${letter}.`);
    instructions.push(`Cette lettre correspond au partenaire situé ${letterDistance} place${letterDistance > 1 ? 's' : ''} à droite du manchot jaune.`);
  } else {
    instructions.push('Couple : aucune information de partenaire.');
  }

  if (voyantInput.checked) {
    const target = Number(voyantTargetInput.value);
    const role = voyantRoleInput.value.trim();
    if (!validSeat(target, players) || !role) {
      output.textContent = 'Indique la place réelle de la cible et son rôle.';
      copyButton.disabled = true;
      return;
    }

    const letterDistance = clockwiseDistance(yellow, target, players);
    const targetLetter = numberToLetter(letterDistance);
    const roleInitialLetter = roleInitial(role);
    instructions.push(`Voyante : fais commencer le deuxième mot par ${targetLetter}, puis utilise l’initiale ${roleInitialLetter} pour le rôle ${role}.`);
  }

  if (mentalisteInput.checked) {
    const target = Number(mentalTargetInput.value);
    if (!validSeat(target, players)) {
      output.textContent = 'Indique la place réelle de la cible du mentaliste.';
      copyButton.disabled = true;
      return;
    }

    const letterDistance = clockwiseDistance(yellow, target, players);
    const targetLetter = numberToLetter(letterDistance);
    const result = mentalResultInput.value;
    const punctuation = result === 'mechant' ? 'un point .' : result === 'gentil' ? 'un point d’interrogation ?' : 'un point d’exclamation !';
    instructions.push(`Mentaliste : fais commencer le dernier mot par ${targetLetter}.`);
    instructions.push(`Résultat mentaliste : termine toute la phrase avec ${punctuation}.`);
  }

  instructions.push(`Camp principal : ${campName}.`);
  output.textContent = instructions.join('\n');
  copyButton.disabled = false;
}

function buildCircle() {
  const players = Math.max(6, Math.min(20, Number(playersInput.value) || 12));
  circle.innerHTML = '';
  yellowInput.value = '1';

  for (let index = 1; index <= players; index++) {
    const seat = document.createElement('button');
    seat.type = 'button';
    seat.className = 'seat';
    seat.dataset.seat = String(index);

    const angle = ((index - 1) / players) * Math.PI * 2 - Math.PI / 2;
    const radius = 42;
    seat.style.left = `${50 + Math.cos(angle) * radius}%`;
    seat.style.top = `${50 + Math.sin(angle) * radius}%`;

    const relative = index - 1;
    const code = relative === 0 ? '0' : numberToLetter(relative);
    seat.innerHTML = `<span class="seat-code">${code}</span><span class="seat-number">${index}</span>`;
    seat.title = `${code} — place réelle ${index}`;

    seat.addEventListener('click', () => placeRed(index));
    circle.appendChild(seat);
  }

  updateCircleSelections();
}

function placeRed(index) {
  if (index === 1) {
    output.textContent = 'Le pirate rouge doit occuper une place différente du manchot jaune.';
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
    seat.classList.toggle('mine', index === Number(positionInput.value));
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
positionInput.addEventListener('input', updateCircleSelections);

buildCircle();
generateButton.addEventListener('click', generate);
copyButton.addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.textContent);
  copyButton.textContent = 'Copié !';
  setTimeout(() => { copyButton.textContent = 'Copier'; }, 1200);
});

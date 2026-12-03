const campInput = document.querySelector('#camp');
const positionInput = document.querySelector('#position');
const playersInput = document.querySelector('#players');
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

const coupleFields = document.querySelector('#couple-fields');
const voyantFields = document.querySelector('#voyant-fields');
const mentalisteFields = document.querySelector('#mentaliste-fields');

function toggleFields(check, fields) {
  check.addEventListener('change', () => fields.classList.toggle('hidden', !check.checked));
}

toggleFields(coupleInput, coupleFields);
toggleFields(voyantInput, voyantFields);
toggleFields(mentalisteInput, mentalisteFields);

function numberToLetter(distance) {
  if (distance < 0) return null;
  if (distance < 26) return String.fromCharCode(65 + distance);
  return String(distance).split('').join('-');
}

function clockwiseDistance(from, to, players) {
  return ((to - from) + players) % players;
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

function validCirclePosition(value, players) {
  return Number.isInteger(value) && value >= 1 && value <= players;
}

function generate() {
  const camp = campInput.value;
  const position = Number(positionInput.value);
  const players = Number(playersInput.value);

  if (!validCirclePosition(position, players)) {
    output.textContent = `Donne une position valide entre 1 et ${players || 20} et indique le nombre de joueurs.`;
    copyButton.disabled = true;
    return;
  }

  const words = camp === 'villageois' ? 1 : camp === 'loupgarou' ? 2 : 3;
  const campName = camp === 'villageois' ? 'Villageois' : camp === 'loupgarou' ? 'Loup-Garou' : 'Rôle solitaire';

  const instructions = [
    `Écris exactement ${words} mot${words > 1 ? 's' : ''} dans ton message.`,
    `Commence avec une majuscule naturelle; reste dans une phrase courte pour ne pas attirer l’attention.`
  ];

  if (coupleInput.checked) {
    const partner = Number(partnerInput.value);
    if (!validCirclePosition(partner, players)) {
      output.textContent = 'Indique la position valide de ton partenaire dans le cercle.';
      copyButton.disabled = true;
      return;
    }

    const distance = clockwiseDistance(position, partner, players);
    if (distance === 0) {
      output.textContent = 'Tu ne peux pas être ton propre partenaire.';
      copyButton.disabled = true;
      return;
    }

    const letter = numberToLetter(distance - 1);
    instructions.push(`Couple : ton partenaire est ${distance} place${distance > 1 ? 's' : ''} à ta droite.`);
    instructions.push(`Fais commencer le premier mot par la lettre ${letter}.`);
  } else {
    instructions.push('Couple : aucun partenaire.');
  }

  if (voyantInput.checked) {
    const target = Number(voyantTargetInput.value);
    const role = voyantRoleInput.value.trim();
    if (!validCirclePosition(target, players) || !role) {
      output.textContent = 'Indique la position inspectée et le rôle observé.';
      copyButton.disabled = true;
      return;
    }

    const distance = clockwiseDistance(position, target, players);
    if (distance === 0) {
      output.textContent = 'La voyante ne peut pas inspecter sa propre position.';
      copyButton.disabled = true;
      return;
    }

    const targetLetter = numberToLetter(distance - 1);
    const roleInitialLetter = roleInitial(role);
    const wordSlot = words >= 2 ? 'le deuxième mot' : 'la deuxième lettre du premier mot';
    instructions.push(`Voyante : la cible est ${distance} place${distance > 1 ? 's' : ''} à ta droite (${targetLetter}).`);
    instructions.push(`Commence ${wordSlot} par la lettre ${targetLetter}. Utilise ensuite/à côté l’initiale ${roleInitialLetter} pour le rôle ${role}.`);
  }

  if (mentalisteInput.checked) {
    const result = mentalResultInput.value;
    const target = Number(mentalTargetInput.value);
    if (!validCirclePosition(target, players)) {
      output.textContent = 'Indique la position de la cible du mentaliste.';
      copyButton.disabled = true;
      return;
    }

    const distance = clockwiseDistance(position, target, players);
    if (distance === 0) {
      output.textContent = 'Le mentaliste ne peut pas cibler sa propre position.';
      copyButton.disabled = true;
      return;
    }

    const targetLetter = numberToLetter(distance - 1);
    const mentalPunctuation = result === 'mechant' ? 'un point .' : result === 'gentil' ? 'un point d’interrogation ?' : 'un point d’exclamation !';
    const wordSlot = words >= 3 ? 'le troisième mot' : 'la lettre restante du dernier mot';
    instructions.push(`Mentaliste : la cible est ${distance} place${distance > 1 ? 's' : ''} à ta droite (${targetLetter}).`);
    instructions.push(`Commence ${wordSlot} par la lettre ${targetLetter}. Termine aussi toute la phrase avec ${mentalPunctuation}.`);
  }

  instructions.push(`Camp principal : ${campName}.`);
  output.textContent = instructions.join('\n');
  copyButton.disabled = false;
}

generateButton.addEventListener('click', generate);
copyButton.addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.textContent);
  copyButton.textContent = 'Copié !';
  setTimeout(() => { copyButton.textContent = 'Copier'; }, 1200);
});

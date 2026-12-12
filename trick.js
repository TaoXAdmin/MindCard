// The same vocabulary drives both rehearsal and recognition.
const [ranks, suits, groups, actions, endings, template, label] = {
  fr: [
    'As Deux Trois Quatre Cinq Six Sept Huit Neuf Dix Valet Dame Roi',
    'Cœur Carreau Pique Trèfle',
    ['Au hasard', 'Au départ', 'Ensuite', 'Au final', 'Personnellement'],
    ['imaginé', 'choisi', 'retenu'],
    ['Tu as suivi ton intuition ?', 'Tu as encore son image en tête ?', 'Concentre-toi dessus.', 'On va voir si tu as de la chance.'],
    'tu as $ une carte.', 'Entraînement'
  ],
  en: [
    'Ace Two Three Four Five Six Seven Eight Nine Ten Jack Queen King',
    'Hearts Diamonds Spades Clubs',
    ['At random', 'At first', 'Then', 'Finally', 'Personally'],
    ['imagined', 'chose', 'remembered'],
    ['Did you follow your intuition?', 'Can you see its image?', 'Focus on it.', 'Let’s see if you have any luck.'],
    'you $ a card.', 'Practice'
  ],
  es: [
    'As Dos Tres Cuatro Cinco Seis Siete Ocho Nueve Diez Jota Reina Rey',
    'Corazones Diamantes Picas Tréboles',
    ['Al azar', 'Al principio', 'Después', 'Al final', 'Personalmente'],
    ['imaginaste', 'elegiste', 'recordaste'],
    ['¿Seguiste tu intuición?', '¿Ves su imagen?', 'Concéntrate en ella.', 'Vamos a ver si tienes suerte.'],
    '$ una carta.', 'Practicar'
  ]
}[language];
const cues = {
  fr: ['intuition', 'image', 'concentre|concentrer|concentrez|concentration', 'chance'],
  en: ['intuition', 'image', 'focus', 'luck'],
  es: ['intuicion', 'imagen', 'concentrate|concentracion', 'suerte']
}[language];
const verbs = language === 'fr'
  ? ['imagine|imaginer|imaginee|imaginez', 'choisi|choisie|choisis|choisit|choisir', 'retenu|retenue']
  : actions;
const names = ranks.split(' ').map(rank => suits.split(' ').map(suit =>
  rank + (language === 'en' ? ' of ' : ' de ') + suit));

function matchCue(options, words, start, limit) {
  for (let i = start; i < Math.min(words.length, start + limit); i++) {
    for (const [index, option] of options.entries()) {
      for (const alias of option.split('|')) {
        const parts = clean(alias).split(' ');
        if (parts.every((word, j) => words[i + j] === word)) {
          return {index, next:i + parts.length};
        }
      }
    }
  }
}

function decodeSpeech(text) {
  const words = text.split(' ');
  let group, cursor = 0;
  // A new opening cancels a stale or incomplete recap.
  while (cursor < words.length) {
    const next = matchCue(groups, words, cursor, words.length);
    if (!next) break;
    group = next;
    cursor = next.next;
  }
  if (!group) return;
  const action = matchCue(verbs, words, cursor, 8);
  if (!action) return;
  const suit = matchCue(cues, words, action.next, 16);
  if (!suit) return;
  const rank = group.index ? 1 + (group.index - 1) * 3 + action.index : 0;
  return images(names[rank][suit.index]);
}

function practice() {
  const panel = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = label;
  const select = document.createElement('select');
  select.setAttribute('aria-label', label);
  const phrase = document.createElement('p');
  names.flat().forEach((name, i) => select.add(new Option(name, i)));
  select.onchange = () => {
    const rank = Math.floor(select.value / 4);
    const group = groups[Math.ceil(rank / 3)];
    const action = actions[rank ? (rank - 1) % 3 : 1];
    phrase.textContent = group + ', ' + template.replace('$', action) + ' ' + endings[select.value % 4];
  };
  select.onchange();
  panel.append(summary, select, phrase);
  document.querySelector('main').append(panel);
}
practice();

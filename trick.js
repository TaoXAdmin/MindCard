// The same vocabulary drives both rehearsal and recognition.
const [ranks, suits, groups, actions, endings, template, label] = {
  it: [
    'Asso Due Tre Quattro Cinque Sei Sette Otto Nove Dieci Fante Donna Re',
    'Cuori Quadri Picche Fiori',
    ['A caso', 'All’inizio', 'Poi', 'Alla fine', 'Personalmente'],
    ['immaginato', 'scelto', 'ricordato'],
    ['Hai seguito il tuo istinto?', 'Hai ancora in mente la sua immagine?', 'Concentrati sulla carta.', 'Vediamo se hai fortuna.'],
    'hai $ una carta.', 'Allenamento'
  ],
  de: [
    'Ass Zwei Drei Vier Fünf Sechs Sieben Acht Neun Zehn Bube Dame König',
    'Herz Karo Pik Kreuz',
    ['Zufällig', 'Am Anfang', 'Dann', 'Am Ende', 'Persönlich'],
    ['vorgestellt', 'ausgesucht', 'gemerkt'],
    ['Bist du deiner Intuition gefolgt?', 'Siehst du das Bild noch vor dir?', 'Konzentrier dich darauf.', 'Mal sehen, ob du Glück hast.'],
    'hast du dir eine Karte $.', 'Üben'
  ],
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
  it: ['istinto|intuizione', 'immagine', 'concentrati|concentrazione', 'fortuna'],
  de: ['intuition', 'bild', 'konzentrier|konzentriere|konzentration', 'gluck'],
  fr: ['intuition', 'image', 'concentre|concentrer|concentrez|concentration', 'chance'],
  en: ['intuition', 'image', 'focus', 'luck'],
  es: ['intuicion', 'imagen', 'concentrate|concentracion', 'suerte']
}[language];
const verbs = language === 'fr'
  ? ['imagine|imaginer|imaginee|imaginez', 'choisi|choisie|choisis|choisit|choisir', 'retenu|retenue']
  : actions;
const names = ranks.split(' ').map(rank => suits.split(' ').map(suit =>
  language === 'de' ? suit + '-' + rank :
  rank + ({en:' of ', it:' di '}[language] || ' de ') + suit));

function matchCue(options, words, start, limit) {
  for (let i = start; i < Math.min(words.length, start + limit); i++) {
    for (const [index, option] of options.entries()) {
      for (const alias of option.split('|')) {
        const parts = clean(alias).split(' ');
        if (parts.every((word, j) => words[i + j] === word)) {
          return {index, start:i, next:i + parts.length};
        }
      }
    }
  }
}

function decodeSpeech(text, hit = () => {}) {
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
  hit(group.start, group.next);
  const action = matchCue(verbs, words, cursor, 8);
  if (!action) return;
  hit(action.start, action.next);
  const suit = matchCue(cues, words, action.next, 16);
  if (!suit) return;
  hit(suit.start, suit.next);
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
    phrase.textContent = group + (language === 'de' ? ' ' : ', ') + template.replace('$', action) + ' ' + endings[select.value % 4];
  };
  select.onchange();
  panel.append(summary, select, phrase);
  document.getElementById('tools').prepend(panel);
}
practice();

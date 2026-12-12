# MindCard · répétition

Ouvrir [MindCard](https://taoxadmin.github.io/MindCard/), déplier **Entraînement**, choisir la carte et répéter la phrase. Replier avant le tour. Toucher **Écouter** juste avant le récapitulatif et attendre « Parlez maintenant ». Le navigateur ne sait pas distinguer le magicien du spectateur.

### 1. Situer la valeur

| Début de phrase | Imaginé | Choisi | Retenu |
|---|---|---|---|
| Au départ | 2 | 3 | 4 |
| Ensuite | 5 | 6 | 7 |
| Au final | 8 | 9 | 10 |
| Personnellement | Valet | Dame | Roi |
| Au hasard | As | As | As |

Du début à la fin, on monte dans les nombres. Les figures sont des personnes. Pour l’as, retenir le son « as » dans « hasard ». Dans chaque ligne, on imagine les possibilités, on choisit, on retient. Pour l’as, dire simplement « Au hasard, tu as choisi une carte ».

### 2. Finir avec l’enseigne

| Enseigne | Image mentale | Réplique |
|---|---|---|
| Cœur | Le ressenti | Tu as suivi ton **intuition** ? |
| Carreau | La vitre | Tu as encore son **image** en tête ? |
| Pique | Une pointe, un seul point | **Concentre**-toi dessus. |
| Trèfle | Le porte-bonheur | On va voir si tu as de la **chance**. |

Pour la dame de carreau, « Personnellement, tu as choisi une carte. Tu as encore son image en tête ? » Pour le dix de pique, « Au final, tu as retenu une carte. Concentre-toi dessus. »

Une seule ouverture, un seul verbe et une seule fin, dans cet ordre. Éviter de rajouter « au hasard » ou « ensuite » en cours de phrase. En cas de doute, arrêter puis relancer. Les anciens codes ont été remplacés. Les pages anglaise et espagnole proposent leurs propres phrases dans le sélecteur.

### Spectacle en voix locale

Avant le spectacle, autoriser le micro et charger le modèle. Laisser **Répétition** désactivée. Appuyer une seule fois sur **Écouter**, attendre **Parlez maintenant** et poser le téléphone écran contre la table sans le verrouiller. Après le récapitulatif, marquer une seconde de pause. La détection lance la révélation et coupe le micro automatiquement. **Annuler** sert uniquement à interrompre le tour. La page demande le maintien de l’écran allumé pendant l’écoute, sous réserve de l’autorisation du système.

### Transcription et répétition

- Le texte s’affiche directement pendant l’écoute. Les indices en pointillé restent provisoires. Un trait continu signale les indices confirmés. Faire défiler pour relire. **Effacer** coupe l’écoute et retire le texte.
- Activer **Répétition** avant d’écouter pour conserver la phrase et la réponse à l’écran sans redirection. Désactiver cette option pour le spectacle.
- Activer **Voix locale** pour éviter la reconnaissance native et ses éventuels sons. La transcription arrive après une pause. Ce choix est mémorisé par le navigateur pour les trois tours. Tester au préalable sur le téléphone utilisé. Le site ne contrôle pas les alertes d’iOS.

### Micro et compatibilité

- [Français](./index.html) · [English](./en.html) · [Español](./sp.html) · [Italiano](./it.html) · [Deutsch](./de.html). Utiliser HTTPS ou localhost. Autoriser le micro, garder la page visible et vérifier le résultat en répétition.
- Le mode navigateur peut transmettre la parole au service vocal du navigateur. Sur Safari vérifier Siri et les autorisations. Seules les transcriptions finales déclenchent la révélation.
- **Voix locale** est présélectionnée sans API native, notamment sur Firefox. Précharger avant le spectacle avec une bonne connexion. Le moteur télécharge Transformers.js depuis jsDelivr et Whisper Tiny depuis Hugging Face. Le son reste sur l’appareil dans ce mode. Attendre « Parlez maintenant », dire la phrase et marquer une seconde de pause. En ambiance bruyante, l’analyse démarre au plus tard après huit secondes de signal enregistré par segment. Le micro continue d’écouter pendant le calcul. Le délai et la précision dépendent de l’appareil et du bruit.
- En cas d’échec utiliser la dictée du clavier ou saisir la phrase puis valider. La révélation ouvre un site externe. Arrêter et relancer efface le contexte vocal.
- Depuis la racine du dépôt, lancer les tests avec `node test.cjs`. Ils simulent le navigateur et les transcriptions, sans microphone.

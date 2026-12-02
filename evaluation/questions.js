// Banque de questions de l'évaluation « Algorithmique L1 » (pseudo-code, notation du cours).
// type "qcm"    : 1 point, une seule bonne réponse (index dans choix).
// type "valeur" : 2 points, l'étudiant tape la valeur obtenue (trace). "attendus" liste les réponses acceptées.
// "algo" (facultatif) : pseudo-code affiché sous l'énoncé.
window.EVALUATION = {
  id: "algo-l1-pseudocode",
  titre: "Évaluation : apprendre à raisonner comme un programmeur",
  questions: [
    {
      type: "qcm", theme: "Raisonnement",
      question: "Parmi ces propositions, laquelle décrit le mieux un algorithme ?",
      choix: [
        "Un programme écrit dans un langage informatique",
        "Une suite finie et ordonnée d'instructions précises qui résout un problème",
        "Une liste d'idées pour résoudre un problème, dans n'importe quel ordre",
        "Un schéma qui représente un ordinateur",
      ],
      reponse: 1,
      explication: "Un algorithme est une suite finie (il se termine), ordonnée (l'ordre compte) et précise (chaque instruction a un seul sens) d'instructions. Il ne dépend d'aucun langage.",
    },
    {
      type: "qcm", theme: "Raisonnement",
      question: "On veut afficher le prix à payer pour un nombre de pains (150 FCFA le pain). Quelle est l'entrée de l'algorithme ?",
      choix: ["Le prix à payer", "Le nombre de pains", "Le calcul nombre × 150", "Le prix d'un pain"],
      reponse: 1,
      explication: "L'entrée est ce que l'utilisateur donne (on le lit avec Lire) : le nombre de pains. Le prix d'un pain est une constante, le calcul est le traitement, et le prix à payer est la sortie.",
    },
    {
      type: "qcm", theme: "Raisonnement",
      question: "Pour calculer la moyenne de trois notes, un étudiant écrit l'instruction ci-dessous. Quel est le problème ?",
      algo: "moy ← n1 + n2 + n3 / 3",
      choix: [
        "Aucun, c'est correct",
        "Erreur de syntaxe : il faut un = au lieu de ←",
        "Erreur de logique : seule n3 est divisée par 3, il manque des parenthèses",
        "Erreur de syntaxe : on ne peut pas diviser dans une affectation",
      ],
      reponse: 2,
      explication: "La division passe avant l'addition : on calcule n1 + n2 + (n3 / 3). L'algorithme est bien écrit mais donne un mauvais résultat : c'est une erreur de logique. Correction : moy ← (n1 + n2 + n3) / 3.",
    },
    {
      type: "qcm", theme: "Variables",
      question: "Quel type faut-il pour une variable qui contient une note comme 14,5 ?",
      choix: ["Entier", "Réel", "Booléen", "Caractère"],
      reponse: 1,
      explication: "14,5 a une partie décimale : c'est un Réel. Entier ne contient que des nombres sans virgule, Booléen ne contient que Vrai ou Faux, Caractère un seul symbole.",
    },
    {
      type: "qcm", theme: "Affectation",
      question: "Que signifie l'instruction x ← x + 1 ?",
      choix: [
        "C'est une équation impossible",
        "On compare x et x + 1",
        "On calcule x + 1 avec la valeur actuelle de x, puis on range le résultat dans x",
        "On crée une deuxième variable x",
      ],
      reponse: 2,
      explication: "← se lit « reçoit ». On calcule d'abord la partie droite avec les valeurs actuelles, puis on range le résultat dans la variable de gauche. Si x valait 4, il vaut 5 après.",
    },
    {
      type: "valeur", theme: "Trace",
      question: "Fais la trace de ces instructions. Quelle est la valeur finale de b ?",
      algo: "a ← 3\nb ← a + 2\na ← b × 2\nb ← a − b",
      attendus: ["5"],
      solution: "a ← 3        a = 3\nb ← a + 2    b = 5\na ← b × 2    a = 10\nb ← a − b    b = 10 − 5 = 5",
      explication: "Pour chaque affectation, on calcule la partie droite avec les valeurs de la ligne précédente. À la fin : a = 10 et b = 5.",
    },
    {
      type: "qcm", theme: "Opérateurs",
      question: "Que vaut 17 mod 5 ?",
      choix: ["3,4", "3", "2", "85"],
      reponse: 2,
      explication: "mod donne le reste de la division entière : 17 = 3 × 5 + 2, donc 17 mod 5 = 2. Le quotient (3) s'obtient avec 17 div 5.",
    },
    {
      type: "qcm", theme: "Affectation",
      question: "On veut échanger les valeurs de a et b. Quelle version est correcte ?",
      choix: [
        "a ← b  puis  b ← a",
        "b ← a  puis  a ← b",
        "temp ← a  puis  a ← b  puis  b ← temp",
        "a ← a  puis  b ← b",
      ],
      reponse: 2,
      explication: "Avec a ← b puis b ← a, l'ancienne valeur de a est écrasée avant d'être copiée : les deux variables finissent avec la valeur de b. Il faut la mettre de côté dans une variable temporaire.",
    },
    {
      type: "qcm", theme: "Conditions",
      question: "Avec moy = 15, qu'affiche cet algorithme ?",
      algo: "Si moy ≥ 10 Alors\n    Écrire \"Passable\"\nSinonSi moy ≥ 14 Alors\n    Écrire \"Bien\"\nSinon\n    Écrire \"Ajourné\"\nFinSi",
      choix: ["Bien", "Passable", "Passable puis Bien", "Ajourné"],
      reponse: 1,
      explication: "Les conditions sont testées de haut en bas et seule la première vraie s'exécute. 15 ≥ 10 est vrai, donc « Passable » s'affiche et le SinonSi n'est jamais testé. Il fallait tester la condition la plus forte (≥ 14) en premier.",
    },
    {
      type: "qcm", theme: "Conditions",
      question: "Quelle condition est vraie seulement si n est pair ?",
      choix: ["n div 2 = 0", "n mod 2 = 0", "n mod 2 = 1", "n / 2 = 0"],
      reponse: 1,
      explication: "Un nombre est pair si le reste de sa division par 2 est nul : n mod 2 = 0. n mod 2 = 1 teste au contraire s'il est impair.",
    },
    {
      type: "qcm", theme: "ET / OU / NON",
      question: "Quelle condition vérifie qu'une note est comprise entre 0 et 20 (inclus) ?",
      choix: [
        "(note ≥ 0) OU (note ≤ 20)",
        "(note ≥ 0) ET (note ≤ 20)",
        "(note > 0) ET (note < 20)",
        "NON (note ≥ 0)",
      ],
      reponse: 1,
      explication: "Il faut que les deux conditions soient vraies en même temps : ET. Avec OU, 50 passerait (50 ≥ 0) et −3 aussi (−3 ≤ 20). Avec > et <, 0 et 20 seraient refusés alors qu'ils sont valides.",
    },
    {
      type: "qcm", theme: "ET / OU / NON",
      question: "Avec a = 4 et b = 9, que vaut (a > 3) ET (b < 5) ?",
      choix: ["Vrai", "Faux"],
      reponse: 1,
      explication: "a > 3 est Vrai mais b < 5 est Faux. ET n'est vrai que si les deux sont vraies : Vrai ET Faux = Faux.",
    },
    {
      type: "qcm", theme: "ET / OU / NON",
      question: "Quel est le contraire de la condition x ≥ 10 ?",
      choix: ["x ≤ 10", "x < 10", "x > 10", "x ≠ 10"],
      reponse: 1,
      explication: "Si x n'est pas supérieur ou égal à 10, il est strictement inférieur : x < 10. x ≤ 10 est un piège : 10 vérifie à la fois x ≥ 10 et x ≤ 10.",
    },
    {
      type: "valeur", theme: "Boucle Pour",
      question: "Combien de fois le mot « Bonjour » est-il affiché ?",
      algo: "Pour i ← 3 à 8 Faire\n    Écrire \"Bonjour\"\nFinPour",
      attendus: ["6", "six"],
      solution: "i prend les valeurs 3, 4, 5, 6, 7, 8\nNombre de tours = fin − début + 1 = 8 − 3 + 1 = 6",
      explication: "Une boucle Pour de début à fin fait fin − début + 1 tours, car la valeur de fin est incluse.",
    },
    {
      type: "qcm", theme: "Boucles",
      question: "On lit des notes jusqu'à ce que l'utilisateur tape −1. On ne sait pas combien il y en aura. Quelle boucle choisir ?",
      choix: ["Pour", "TantQue", "Aucune, il faut un Si", "Selon"],
      reponse: 1,
      explication: "On ne connaît pas le nombre de tours à l'avance : on répète tant qu'une condition est vraie (note ≠ −1). C'est TantQue. Pour s'utilise quand le nombre de tours est connu.",
    },
    {
      type: "qcm", theme: "Boucles",
      question: "Que se passe-t-il avec cet algorithme ?",
      algo: "i ← 1\nTantQue i ≤ 5 Faire\n    Écrire i\nFinTantQue",
      choix: [
        "Il affiche 1 2 3 4 5",
        "Il n'affiche rien",
        "Il affiche 1 à l'infini : c'est une boucle infinie",
        "Il affiche 5",
      ],
      reponse: 2,
      explication: "i n'est jamais modifié dans le corps de la boucle, donc i ≤ 5 reste toujours vrai. Il manque i ← i + 1. Dans un TantQue, quelque chose doit changer à chaque tour.",
    },
    {
      type: "qcm", theme: "Boucles",
      question: "Quelle est la différence entre TantQue et Répéter … Jusqu'à ?",
      choix: [
        "Aucune",
        "Répéter exécute le corps au moins une fois, TantQue peut ne faire aucun tour",
        "TantQue exécute le corps au moins une fois, Répéter peut ne faire aucun tour",
        "Répéter ne peut pas contenir de condition",
      ],
      reponse: 1,
      explication: "TantQue teste la condition avant chaque tour : si elle est fausse dès le départ, aucun tour. Répéter teste après : le corps s'exécute au moins une fois.",
    },
    {
      type: "valeur", theme: "Accumulateur",
      question: "Quelle valeur est affichée avec n = 5 ?",
      algo: "Lire n\nsomme ← 0\nPour i ← 1 à n Faire\n    somme ← somme + i\nFinPour\nÉcrire somme",
      attendus: ["15"],
      solution: "avant : somme = 0\ni = 1 : somme = 1\ni = 2 : somme = 3\ni = 3 : somme = 6\ni = 4 : somme = 10\ni = 5 : somme = 15",
      explication: "C'est un accumulateur : on initialise à 0 avant la boucle, et on ajoute i à chaque tour. On obtient 1 + 2 + 3 + 4 + 5 = 15.",
    },
    {
      type: "qcm", theme: "Accumulateur",
      question: "Pour calculer une factorielle (1 × 2 × … × n), comment initialiser la variable fact avant la boucle ?",
      choix: ["fact ← 0", "fact ← 1", "fact ← n", "Pas besoin d'initialiser"],
      reponse: 1,
      explication: "Pour un produit, on part de 1 (l'élément neutre de la multiplication). Si on part de 0, tout reste à 0. Pour une somme, on part de 0.",
    },
    {
      type: "valeur", theme: "Compteur",
      question: "On saisit les notes 12, 8, 10, 15, 9 dans cet ordre. Quelle valeur est affichée ?",
      algo: "nb ← 0\nPour i ← 1 à 5 Faire\n    Lire note\n    Si note ≥ 10 Alors\n        nb ← nb + 1\n    FinSi\nFinPour\nÉcrire nb",
      attendus: ["3", "trois"],
      solution: "12 ≥ 10 oui → nb = 1\n8  ≥ 10 non → nb = 1\n10 ≥ 10 oui → nb = 2\n15 ≥ 10 oui → nb = 3\n9  ≥ 10 non → nb = 3",
      explication: "C'est un compteur : il augmente de 1 seulement quand la condition est vraie. Attention au cas limite 10 : 10 ≥ 10 est vrai.",
    },
    {
      type: "qcm", theme: "Max / min",
      question: "Pour trouver le maximum d'une série de nombres saisis, comment initialiser max ?",
      choix: [
        "max ← 0",
        "max ← la première valeur lue",
        "max ← 1000",
        "max ← −1",
      ],
      reponse: 1,
      explication: "Avec max ← 0, si tous les nombres sont négatifs (−8, −2, −5), on trouverait 0, qui n'est même pas dans la série. On initialise toujours avec la première valeur, et la boucle commence à la deuxième.",
    },
    {
      type: "valeur", theme: "Max / min",
      question: "Avec a = 4, b = 9, c = 7, quelle valeur est affichée ?",
      algo: "Lire a, b, c\nmax ← a\nSi b > max Alors\n    max ← b\nFinSi\nSi c > max Alors\n    max ← c\nFinSi\nÉcrire max",
      attendus: ["9"],
      solution: "max ← a           max = 4\nb > max ? 9 > 4   oui → max = 9\nc > max ? 7 > 9   non → max = 9",
      explication: "Méthode du champion : on suppose que a est le plus grand, et chaque nombre qui le bat devient le nouveau champion.",
    },
    {
      type: "valeur", theme: "Max / min",
      question: "On saisit n = 5 puis les nombres 12, 7, 15, 9, 3. Quelle valeur de min est affichée ?",
      algo: "Lire n\nLire x\nmin ← x\nPour i ← 2 à n Faire\n    Lire x\n    Si x < min Alors\n        min ← x\n    FinSi\nFinPour\nÉcrire min",
      attendus: ["3"],
      solution: "x = 12 → min = 12\nx = 7  → 7 < 12  oui → min = 7\nx = 15 → 15 < 7  non\nx = 9  → 9 < 7   non\nx = 3  → 3 < 7   oui → min = 3",
      explication: "On initialise min avec le premier nombre, puis la boucle traite les n − 1 suivants (de 2 à n). Le plus petit est 3.",
    },
    {
      type: "valeur", theme: "TantQue",
      question: "Avec a = 48 et b = 18, quelle valeur est affichée ?",
      algo: "TantQue b ≠ 0 Faire\n    r ← a mod b\n    a ← b\n    b ← r\nFinTantQue\nÉcrire a",
      attendus: ["6", "six"],
      solution: "tour 1 : r = 48 mod 18 = 12, a = 18, b = 12\ntour 2 : r = 18 mod 12 = 6,  a = 12, b = 6\ntour 3 : r = 12 mod 6 = 0,   a = 6,  b = 0\nb = 0 : on sort et on affiche 6",
      explication: "C'est l'algorithme d'Euclide : il calcule le PGCD de 48 et 18, qui vaut 6.",
    },
  ],
};

// Correcteur des questions « valeur », partagé par app.js et admin.html.
// Accepte la valeur seule (« 9 ») ou entourée de texte (« max = 9 », « 3 admis ») :
// pour une réponse attendue numérique, on prend le dernier nombre écrit.
window.CORRIGER = function (q, v) {
  const norm = (s) => String(s ?? "").trim().toLowerCase().replace(/[\s"«»'’]/g, "").replace(/\.$/, "").replace(",", ".");
  const brut = String(v ?? "").trim();
  if (!brut) return false;
  if (q.attendus.some((a) => norm(a) === norm(brut))) return true;
  const nums = brut.replace(/(\d),(\d)/g, "$1.$2").match(/-?\d+(?:\.\d+)?/g);
  if (nums) {
    const dernier = Number(nums[nums.length - 1]);
    if (q.attendus.some((a) => !isNaN(Number(a)) && Number(a) === dernier)) return true;
  }
  const mots = brut.toLowerCase().split(/[^a-zà-ÿ]+/).filter(Boolean);
  return q.attendus.some((a) => isNaN(Number(a)) && mots.includes(a.toLowerCase()));
};

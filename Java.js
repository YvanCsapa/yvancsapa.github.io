// Salutation aléatoire
var greetings = [
  'Bonjour !',
  'Bienvenue sur mon site !',
  'Salut, comment ça va ?',
  'Hello, friend!'
];

var greeting = greetings[Math.floor(Math.random() * greetings.length)];
document.getElementById('greeting').textContent = greeting;

// Date du jour
var today = new Date();
document.getElementById('today').textContent = today.toDateString() + ' ' + today.toLocaleTimeString();

// Bouton jour / nuit
function changeSky() {
  document.body.classList.toggle('night');
}

// Compteur de caresses
var pets = 0;

function petCat() {
  pets = pets + 1;
  document.getElementById('pet-count').textContent = pets;

  if (pets >= 10) {
    document.getElementById('cat-mood').classList.add('visible');
  }
}
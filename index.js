// Définition des constantes pour la taille du plateau de jeu
const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
// Tableau représentant le plateau de jeu
const board = [];
// Éléments audio pour les sons du jeu
const bgm = document.createElement("audio");
const gov = document.createElement("audio")
const breakSound = document.createElement("audio");
const drop = document.createElement("audio");
let rotatedShape;
let gameInterval;
let demarre = true;
let gameTemp = false;
let gameoverr = false;
let score = 0;
let lives = 3; // Nombre de vies initiales
let timerSeconds = 0 /* 180 */; // 3 minutes
let pautime
let historyBoard = document.getElementById("history")
var messageShown = false; // Flag to track if the message has been shown


// Initialisation des éléments audio avec leurs sources et paramètres
bgm.setAttribute("src", "./assets/bgm.mp3");
bgm.muted = true;

breakSound.setAttribute("src", "./assets/break.mp3");
breakSound.muted = true;

drop.setAttribute("src", "./assets/drop.mp3");
drop.muted = true;
gov.setAttribute("src", "./assets/Game_Over.mp3")
gov.muted = true;

// Initialisation du plateau de jeu avec des cases vides
for (let row = 0; row < BOARD_HEIGHT; row++) {
  board[row] = [];
  for (let col = 0; col < BOARD_WIDTH; col++) {
    board[row][col] = 0;
  }
}

const tetrominoes = [
  {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: "#ffd800",
  },
  {
    shape: [
      [0, 2, 0],
      [2, 2, 2],
    ],
    color: "#7925DD",
  },
  {
    shape: [
      [0, 3, 3],
      [3, 3, 0],
    ],
    color: "orange",
  },
  {
    shape: [
      [4, 4, 0],
      [0, 4, 4],
    ],
    color: "red",
  },
  {
    shape: [
      [5, 0, 0],
      [5, 5, 5],
    ],
    color: "green",
  },
  {
    shape: [
      [0, 0, 6],
      [6, 6, 6],
    ],
    color: "#ff6400 ",
  },
  { shape: [[7, 7, 7, 7]], color: "#00b5ff" },
];

let nextTetromino = randomTetromino();
let currentTetromino;

// Initialisation du tétraminos courant
drawNextTetromino(nextTetromino);

// Fonction pour choisir aléatoirement un tétraminos parmi ceux disponibles
function randomTetromino() {
  const index = Math.floor(Math.random() * tetrominoes.length);
  const tetromino = tetrominoes[index];
  // Calcul de la position de départ horizontale pour centrer le tétraminos
  const initialCol = Math.floor((BOARD_WIDTH - tetromino.shape[0].length) / 2);
  return {
    shape: tetromino.shape,
    color: tetromino.color,
    row: 0,
    col: initialCol,
  };
}

// Fonction pour dessiner le tétraminos courant sur le plateau de jeu
function drawTetromino() {
  const shape = currentTetromino.shape;
  const color = currentTetromino.color;
  const row = currentTetromino.row;
  const col = currentTetromino.col;

  // Parcourir chaque case du tétraminos et dessiner les blocs correspondants
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const block = document.createElement("div");
        block.classList.add("block");
        block.style.backgroundColor = color;
        block.style.top = (row + r) * 35 + "px";
        block.style.left = (col + c) * 35 + "px";
        block.setAttribute("id", `block-${row + r}-${col + c}`);
        document.getElementById("_bricks").appendChild(block);
      }
    }
  }
}
// Fonction pour dessiner le prochain tétraminos dans la zone dédiée
function drawNextTetromino(nextTetromino) {
  const nextTetrominoContainer = document.getElementById("next_tetromino");
  nextTetrominoContainer.innerHTML = ""; // Efface le contenu précédent

  // Parcours chaque case du tétraminos et dessine les blocs correspondants
  for (let r = 0; r < nextTetromino.shape.length; r++) {
    for (let c = 0; c < nextTetromino.shape[r].length; c++) {
      if (nextTetromino.shape[r][c]) {
        const block = document.createElement("div");
        block.classList.add("block");
        block.style.backgroundColor = nextTetromino.color;
        block.style.top = r * 20 + "px"; // Ajustez la position verticale
        block.style.left = c * 20 + "px"; // Ajustez la position horizontale
        nextTetrominoContainer.appendChild(block);
      }
    }
  }
}
// Fonction pour effacer le tétraminos courant du plateau de jeu
function eraseTetromino() {
  for (let i = 0; i < currentTetromino.shape.length; i++) {
    for (let j = 0; j < currentTetromino.shape[i].length; j++) {
      if (currentTetromino.shape[i][j] !== 0) {
        let row = currentTetromino.row + i;
        let col = currentTetromino.col + j;
        let block = document.getElementById(`block-${row}-${col}`);

        if (block) {
          document.getElementById("_bricks").removeChild(block);
        }
      }
    }
  }
}

// Fonction pour vérifier si le tétraminos peut se déplacer dans la direction spécifiée
function canTetrominoMove(rowOffset, colOffset) {
  for (let i = 0; i < currentTetromino.shape.length; i++) {
    for (let j = 0; j < currentTetromino.shape[i].length; j++) {
      if (currentTetromino.shape[i][j] !== 0) {
        let row = currentTetromino.row + i + rowOffset;
        let col = currentTetromino.col + j + colOffset;

        // Si le tétraminos atteint le haut de l'écran, le joueur perd une vie
        if (row < 0) {
          lives--; // Décrémenter le nombre de vies
          document.getElementById("lives").textContent = "Lives: " + lives; // Mettre à jour l'affichage des vies
          if (lives <= 0) {
            gameOver(); // Si le joueur n'a plus de vies, déclencher le game over
          }
          return false; // Empêcher le tétraminos de se déplacer vers le haut
        }

        if (row >= BOARD_HEIGHT || col < 0 || col >= BOARD_WIDTH || (row >= 0 && board[row][col] !== 0)) {
          return false;
        }
      }
    }
  }
  isMovePossible = true;
  return true;
}

// Fonction pour vérifier si le tétraminos peut être tourné
function canTetrominoRotate() {
  for (let i = 0; i < rotatedShape.length; i++) {
    for (let j = 0; j < rotatedShape[i].length; j++) {
      if (rotatedShape[i][j] !== 0) {
        let row = currentTetromino.row + i;
        let col = currentTetromino.col + j;

        // Vérifiez si la rotation amène le tétramino en dehors du plateau
        if (col < 0 || col >= BOARD_WIDTH || row >= BOARD_HEIGHT) {
          return false;
        }

        // Vérifiez si le tétramino touche une case déjà occupée sur le plateau
        if (row >= 0 && board[row][col] !== 0) {
          return false;
        }
      }
    }
  }
  return true;
}



// Fonction pour verrouiller le tétraminos en place lorsqu'il ne peut plus descendre
function lockTetromino() {
  for (let i = 0; i < currentTetromino.shape.length; i++) {
    for (let j = 0; j < currentTetromino.shape[i].length; j++) {
      if (currentTetromino.shape[i][j] !== 0) {
        let row = currentTetromino.row + i;
        let col = currentTetromino.col + j;
        board[row][col] = currentTetromino.color;
      }
    }
  }

  let rowsCleared = clearRows();
  if (rowsCleared > 0) {
    score += rowsCleared * 10;
    document.getElementById("score").textContent = "Score" + score;
  }
  score += 4;
  document.getElementById("score").textContent = "Score :" + score;

  if (score > 400 && !messageShown) {
      historyBoard.innerHTML = "<h4>As you reach a milestone score, the ship's computer announces:</h4>\
      <p>Captain, we've reached a significant waypoint. We're now within striking distance of the first habitable planet. Keep up the good work, and remember, every line you clear brings us one step closer to our new home.</p>";
  
      historyBoard.style.opacity = "1";
      historyBoard.style.transition = 'opacity 3s ease-in';
  
      setTimeout(function() {
          historyBoard.style.opacity = '0';
          messageShown = true; // Set the flag to true after showing the message
      }, 7000); // Set a delay of 10 seconds before fading out
  }
 
  updateNextTetromino()
 
}

// Fonction pour effacer les lignes complètes et mettre à jour le plateau de jeu
function clearRows() {
  let rowsCleared = 0;


  for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
    let rowFilled = true;

    for (let x = 0; x < BOARD_WIDTH; x++) {
      if (board[y][x] === 0) {
        rowFilled = false;
        break;
      }
    }

    if (rowFilled) {
      breakSound.muted = false;
      breakSound.play();
      rowsCleared++;

      for (let yy = y; yy > 0; yy--) {
        for (let x = 0; x < BOARD_WIDTH; x++) {
          board[yy][x] = board[yy - 1][x];
        }
      }

      for (let x = 0; x < BOARD_WIDTH; x++) {
        board[0][x] = 0;
      }
      document.getElementById("_bricks").innerHTML = "";
      for (let row = 0; row < BOARD_HEIGHT; row++) {
        for (let col = 0; col < BOARD_WIDTH; col++) {
          if (board[row][col]) {
            const block = document.createElement("div");
            block.classList.add("block");
            block.style.backgroundColor = board[row][col];
            block.style.top = row * 35 + "px";
            block.style.left = col * 35 + "px";
            block.style.position = "absolute"
            block.setAttribute("id", `block-${row}-${col}`);
            document.getElementById("_bricks").appendChild(block);
          }
        }
      }

      y++;
    }
  }
  return rowsCleared;
}

// Fonction pour tourner le tétraminos courant
function rotateTetromino() {
  rotatedShape = [];
  if (!gameTemp) {
    return
  }
  for (let i = 0; i < currentTetromino.shape[0].length; i++) {
    let row = [];
    for (let j = currentTetromino.shape.length - 1; j >= 0; j--) {
      row.push(currentTetromino.shape[j][i]);
    }
    rotatedShape.push(row);
  }
  if (canTetrominoRotate()) {
    console.log('yes');
    eraseTetromino();
    currentTetromino.shape = rotatedShape;
    drawTetromino();
  }
}

// Fonction pour déplacer le tétraminos dans la direction spécifiée
function moveTetromino(direction) {
  let row = currentTetromino.row;
  let col = currentTetromino.col;
  if (!gameTemp) {
    return;
  }

  if (direction === "left") {
    if (canTetrominoMove(0, -1)) {
      eraseTetromino();
      col -= 1;
      currentTetromino.col = col;
      currentTetromino.row = row;
      drawTetromino();
    }
  } else if (direction === "right") {
    if (canTetrominoMove(0, 1)) {
      eraseTetromino();
      col += 1;
      currentTetromino.col = col;
      currentTetromino.row = row;
      drawTetromino();
    }
  } else {
    if (canTetrominoMove(1, 0)) {
      eraseTetromino();
      row++;
      currentTetromino.col = col;
      currentTetromino.row = row;
      drawTetromino();
    } else {
      // Vérifie si le haut de l'écran est touché
      if (row <= 0) {
        // Si oui, diminuez le nombre de vies
        lives--;
        // Mettez à jour l'affichage du nombre de vies
        document.getElementById("lives").textContent = "Lives: " + lives;
        // Vérifiez si le joueur n'a plus de vies
        if (lives <= 0) {
          // Si le joueur n'a plus de vies, c'est le game over
          gameOver();
          return;
        } else {
          // Si le joueur a encore des vies, redémarrez le jeu
          restartGame();
          return;
        }
      }
      lockTetromino();
    }
  }
}


// Fonction pour mettre à jour la minuterie
function updateTimer() {
  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;
  const timerDisplay = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  document.getElementById("timer").textContent = timerDisplay;

  if (!gameoverr){
    timerSeconds++;
  }
}



// Fonction principale du jeu
function gameLoop() {
  // Appeler la fonction moveTetromino("down") à chaque trame d'animation
  moveTetromino("down");
  
  if (gameTemp) {

    // Planifier la prochaine frame après un délai spécifique (par exemple, 500 ms)
    setTimeout(() => {
      gameInterval = requestAnimationFrame(gameLoop);
    }, 500); // Augmentez ou diminuez ce délai pour ajuster la vitesse du jeu
  } else {
    // Si le jeu est terminé, arrêter la boucle de jeu
    cancelAnimationFrame(gameInterval);
    return
  }
}
document.getElementById('startButton').addEventListener('click', startGame);

function startGame() {
  gov.pause();
  if (!gameTemp) {
    // Appeler la fonction updateTimer() chaque seconde
    pautime = setInterval(updateTimer, 1000);
    gameTemp = true;
    gameInterval = requestAnimationFrame(gameLoop);
  }
  startButton.style.display = "none"; // Masquer le bouton "Start"
  pauseButton.style.display = "inline-block"; // Afficher le bouton "Pause"
  restartButton.style.display= "inline-block"

  if (demarre) {

    historyBoard.innerHTML = "<h4>Welcome to \"Tetris: The Galactic Journey\"!</h4>\
    <p>In the distant future, humanity has colonized the stars. As a Tetris Master aboard the spaceship \"Galaxy Express,\" your mission is to clear the debris left behind by the ancient civilizations that once thrived across the cosmos. Each line you clear brings us one step closer to a new home among the stars. Good luck, and may the force of gravity be with you!</p>"

    historyBoard.style.opacity = "1";
    historyBoard.style.transition = 'opacity 3s ease-in';

    setTimeout(function() {
        historyBoard.style.opacity = '0';
    }, 7000); // Set a delay of 10 seconds before fading out
    

    currentTetromino = nextTetromino;
    currentTetromino.row = 0; // Réinitialiser la position verticale
    currentTetromino.col = Math.floor((BOARD_WIDTH - currentTetromino.shape[0].length) / 2); // Calculer la position horizontale pour centrer
    drawTetromino();
    demarre = false;
  }
  
}

// Écouter les événements de pression des touches du clavier
document.addEventListener("keydown", handleKeyPress);

// Fonction pour gérer les pressions de touche du clavier
function handleKeyPress(event) {
  switch (event.keyCode) {
    case 37:
      moveTetromino("left");
      drop.play();
      break;
    case 39:
      moveTetromino("right"); 
      drop.play();
      break;
    case 40:
      moveTetromino("down");
      drop.play();
      break;
    case 38:  
      rotateTetromino();
      drop.play();
      break;
    case 32:
      dropTetromino();
      break;
    case 80:
      pauseGame();
      break;
    default:
      break;
  }
}
document.getElementById('pauseButton').addEventListener('click', pauseGame);
// Fonction pour gérer la pause du jeu
function pauseGame() {
  if (gameTemp) {
    pauseButton.style.display = "none"; // Masquer le bouton "Pause"
    restartButton.style.display = "inline-block"; // Afficher le bouton "Restart"
    startButton.innerHTML = "Continue"; // Changer le texte du bouton "Start" en "Continue"
    startButton.style.display = "inline-block"; // Afficher le bouton "Start"
    gameTemp = false
    clearInterval(gameInterval);
    // cancelAnimationFrame(gameInterval);
    gameInterval = null;
    clearInterval(pautime)
    pautime = null


  } /* else {
    gameInterval = setInterval(moveTetromino, 500);
  } */
}
window.addEventListener("blur", pauseGame)

// Écouter les clics sur le corps de la page pour activer le son de fond
document.body.addEventListener("click", () => {
  bgm.play();
  bgm.muted = false;
  drop.muted = false;
  gov.muted = false;
});
document.getElementById('restartButton').addEventListener('click', restartGam);
// Fonction pour redémarrer le jeu
function restartGame() {

  restartButton.style.display = "none"; // Masquer le bouton "Restart"
  pauseButton.style.display = "inline-block"; // Afficher le bouton "Pause"
  startButton.innerHTML = "Start"; // Changer le texte du bouton "Start" en "Start"
  // Effacer le tétraminos actuel du plateau de jeu
  eraseTetromino();

  // Réinitialiser le plateau de jeu avec des cases vides
  for (let row = 0; row < BOARD_HEIGHT; row++) {
    for (let col = 0; col < BOARD_WIDTH; col++) {
      board[row][col] = 0; // Réinitialiser chaque case à 0
    }
  }

  // Dessiner le prochain tétraminos dans la zone dédiée
  nextTetromino = randomTetromino();
  drawNextTetromino(nextTetromino);

  // Générer un nouveau tétraminos initial
  currentTetromino = randomTetromino();

  // Effacer le contenu du plateau de jeu dans le DOM
  document.getElementById("_bricks").innerHTML = "";

  // Démarrer un nouveau jeu
  startGame();

}
function restartGam() {
  document.location.reload()
}
// Fonction pour faire descendre instantanément le tétraminos jusqu'au bas du plateau de jeu
function dropTetromino() {
  if (gameoverr) {
    return
  }
  if (!gameTemp) {
    return
  }
  let row = currentTetromino.row;
  let col = currentTetromino.col;

  drop.muted = false;
  drop.play();

  while (canTetrominoMove(1, 0)) {
    eraseTetromino();
    row++;
    currentTetromino.col = col;
    currentTetromino.row = row;
    drawTetromino();
  }
  lockTetromino();
}

// Fonction pour afficher l'écran de Game Over
function gameOver() {
  bgm.pause()

  gov.play()
  gameoverr = true;
  // Cacher le bouton "Pause"
  pauseButton.style.display = "none";
  // Afficher le bouton "Restart"
  restartButton.style.display = "inline-block";


  historyBoard.innerHTML = "<p>Alas, the journey ends here. The cosmic debris proved too formidable today. Yet, remember, every line you cleared was a testament to your skill and determination. The 'kill screen' of Tetris awaits those who dare to push their limits further. Perhaps next time, you'll unlock the secrets of the galaxy and find a path to a new beginning. Until then, the stars await your return.</p>"
  historyBoard.style.opacity = '1';
  historyBoard.style.transition = 'opacity 2s ease-in'

  // Créer le conteneur du message de Game Over
  const gameOverContainer = document.createElement("div");
  gameOverContainer.textContent = "Game Over!:(";
  gameOverContainer.style.fontSize = "48px";
  gameOverContainer.style.color = "white";
  gameOverContainer.style.position = "fixed";
  gameOverContainer.style.color = "white";
  gameOverContainer.style.top = "40%";
  gameOverContainer.style.left = "30.5%";
  gameOverContainer.style.transform = "translate(-50%, -50%)";
  gameOverContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
  gameOverContainer.style.padding = "20px";
  gameOverContainer.style.borderRadius = "10px";
  gameOverContainer.style.textAlign = "center";
  document.body.appendChild(gameOverContainer);
  gameTemp = false;



}

function updateNextTetromino() {
  currentTetromino = nextTetromino;
  nextTetromino = randomTetromino()
  drawNextTetromino(nextTetromino); // Dessiner le prochain tétraminos

}

var currentPlayer = 1;
var diceResult = 0;
var playerPositions = [1, 1]; /* 0 for player1 and 1 for player2 */
var positions = setPositions();

function setPositions() {
  var positions = [];
  
  var snakePositions = [13, 38, 46, 73, 81, 87];
  var snakeNewPositions = [2, 17, 26, 43, 51, 67];

  var ladderPositions = [3, 9, 32, 48, 56, 78];
  var ladderNewPositions = [4, 28, 72, 59, 86, 89];

  var ladderSnakePositions = [25, 65, 70];
  var ladderSnakeNewPositions = {
    25: { snake: 5, ladder: 45 },
    65: { snake: 44, ladder: 74 },
    70: { snake: 49, ladder: 90 }
  };

  var allInPositions = [21, 40, 57, 75];
  var sheepPositions = [16, 47, 68, 84]; 

  for (var i = 1; i <= 90; i++) {
    positions[i] = {};
    positions[i].from = i;

    if (snakePositions.indexOf(i) !== -1) {
      positions[i].to = snakeNewPositions[snakePositions.indexOf(i)];
      positions[i].type = "Snake";
    } else if (ladderPositions.indexOf(i) !== -1) {
      positions[i].to = ladderNewPositions[ladderPositions.indexOf(i)];
      positions[i].type = "Ladder";
    } else if (ladderSnakePositions.indexOf(i) !== -1) {
      positions[i].to = ladderSnakeNewPositions[i];
      positions[i].type = "ladderSnake";
    } else if (allInPositions.indexOf(i) !== -1) {
      positions[i].to = -1;
      positions[i].type = "allin";
    } else if (sheepPositions.indexOf(i) !== -1) {
      positions[i].to = -2;
      positions[i].type = "swap";
    } else {
      positions[i].to = i;
      positions[i].type = "Normal";
    }
  }

  return positions;
}

function movePlayer(diceRoll) {
  var player = currentPlayer;
  var currentPosition = playerPositions[player - 1];
  
  document.getElementById("position" + currentPosition).innerHTML = 
    "<img src='images/" + currentPosition + ".png' height='70' width='80'>";
  
  var newPosition = currentPosition + diceRoll;
  
  if (newPosition > 90) {
    newPosition = 90 - (newPosition - 90);
    alert("Overshot! Moving back to position " + newPosition);
  }
  
  if (positions[newPosition].type !== "Normal") {
    handleSpecialPosition(newPosition, player);
    newPosition = playerPositions[player - 1]; 
  } else {
    playerPositions[player - 1] = newPosition; 
  }
  
  changePosition(playerPositions[player - 1], player);
  
  if (hasPlayerWon(player)) {
    document.getElementById("gameStatus").textContent = "Player " + player + " wins!";
    return;
  }
  
  changePlayerTurn();
}

function handleSpecialPosition(currentPosition, player) {
  var specialType = positions[currentPosition].type;

  if (specialType === "ladderSnake") {
    var rollOutcome = Math.floor(Math.random() * 11); 
    var moveTo = rollOutcome <= 4 ? positions[currentPosition].to.snake : positions[currentPosition].to.ladder;

    alert("Ladder/Snake roll: " + rollOutcome + ". Moving to " + 
      (rollOutcome <= 4 ? "snake" : "ladder") + " position: " + moveTo);
    playerPositions[player - 1] = moveTo;

  } else if (specialType === "allin") {
    var gamble = confirm("You have landed on an 'All In' position. Would you like to gamble your position?");
    if (gamble) {
      var chance = Math.floor(Math.random() * 100) + 1; 
      if (chance <= currentPosition) {
        alert("All In successful! You move to position 90.");
        playerPositions[player - 1] = 90;
      } else {
        alert("All In failed. You move back to position 1.");
        playerPositions[player - 1] = 1;
      }
    } else {
      alert("You chose not to gamble. Staying at position " + currentPosition + ".");
      playerPositions[player - 1] = currentPosition; 
    }

  } else if (specialType === "swap") {
    var otherPlayer = player === 1 ? 2 : 1;
    alert("You landed on a sheep, swap position! Moving to the other player's position at " + 
      playerPositions[otherPlayer - 1]);
    playerPositions[player - 1] = playerPositions[otherPlayer - 1];

  } else if (specialType === "Snake" || specialType === "Ladder") {
    alert(specialType + " at position " + currentPosition + ". Moving to position " + 
      positions[currentPosition].to);
    playerPositions[player - 1] = positions[currentPosition].to;
  }
}

function changePlayerTurn() {
  if (diceResult !== 6) {
    currentPlayer = currentPlayer === 1 ? 2 : 1;
  }
  document.getElementById("playerTurn").textContent = "Player " + currentPlayer + "'s turn";
}

function changePosition(newPosition, player) {
  var imageFolder = player === 1 ? "imagesRed" : "imagesWhite"; 
  var pawnImage = imageFolder + "/" + newPosition + ".png"; 
  var positionElement = document.getElementById("position" + newPosition);

  if (playerPositions[0] === playerPositions[1]) {
    pawnImage = "imagesBoth/" + newPosition + ".png";
  }

  positionElement.innerHTML = "<img src='" + pawnImage + "' height='70' width='80'>";
}

function hasPlayerWon(player) {
  if (playerPositions[player - 1] === 90) {
    document.getElementById("gameStatus").textContent = "Player " + player + " wins!";
    document.getElementById("diceButton").disabled = true;
    return true;
  }
  return false;
}

/* Ensure the dice button is enabled at the start of the game */
window.onload = function() {
  document.getElementById("diceButton").disabled = false;
};

function rollDice() {
  if (document.getElementById("gameStatus").textContent.includes("wins")) {
    return; /* No action if game is over */
  }

  diceResult = Math.floor(Math.random() * 6) + 1;
  document.getElementById("diceResult").textContent = "Dice Roll: " + diceResult;

  document.getElementById("diceImage").innerHTML = 
    "<img src='imagesDice/" + diceResult + ".png' height='50' width='50'>";
  
  movePlayer(diceResult);
}

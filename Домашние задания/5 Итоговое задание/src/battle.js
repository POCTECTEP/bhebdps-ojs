/**
 * @param {Player[]} players
 * @returns {Player[]}
 */
function getAlivePlayers(players) {
  return players.filter(player => !player.isDead());
}

/**
 * @param {Player[]} players
 */
function runRound(players) {
  for (const player of players) {
    if (player.isDead()) {
      continue;
    }
    player.turn(getAlivePlayers(players));
  }
}

/**
 * @param {Player|null} winner
 * @returns {Player|null}
 */
function announceWinner(winner) {
  if (winner) {
    console.log(`Победитель: ${winner.name}`);
  } else {
    console.log('Победителей нет');
  }
  return winner;
}

/**
 * Проводит поединок между персонажами и возвращает победителя
 * @param {Player[]} players
 * @returns {Player|null}
 */
function play(players) {
  while (getAlivePlayers(players).length > 1) {
    runRound(players);
  }
  return announceWinner(getAlivePlayers(players)[0] || null);
}

module.exports = { play };
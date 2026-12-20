const weapons = require('./weapons');
const players = require('./players');
const { play } = require('./battle');

module.exports = {
  ...weapons,
  ...players,
  play
};

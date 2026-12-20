const { Player, Warrior, Archer } = require('../src/players');
const { play } = require('../src/battle');

let randomSpy;
let logSpy;

beforeEach(() => {
  randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.5);
  logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  randomSpy.mockRestore();
  logSpy.mockRestore();
});

describe('play', () => {
  test('возвращает победителя при двух игроках', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(2, 'Лучник');
    const winner = play([warrior, archer]);
    expect(winner).toBeTruthy();
    expect(winner.isDead()).toBe(false);
  });

  test('возвращает единственного живого игрока', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(2, 'Лучник');
    archer.life = 0;
    const winner = play([warrior, archer]);
    expect(winner).toBe(warrior);
  });

  test('возвращает null, если все мертвы', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(2, 'Лучник');
    warrior.life = 0;
    archer.life = 0;
    expect(play([warrior, archer])).toBeNull();
  });
});

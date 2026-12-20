const index = require('../src/index');

test('index экспортирует все классы и функцию play', () => {
  expect(typeof index.Weapon).toBe('function');
  expect(typeof index.Arm).toBe('function');
  expect(typeof index.Bow).toBe('function');
  expect(typeof index.Sword).toBe('function');
  expect(typeof index.Knife).toBe('function');
  expect(typeof index.Staff).toBe('function');
  expect(typeof index.LongBow).toBe('function');
  expect(typeof index.Axe).toBe('function');
  expect(typeof index.StormStaff).toBe('function');
  expect(typeof index.Player).toBe('function');
  expect(typeof index.Warrior).toBe('function');
  expect(typeof index.Archer).toBe('function');
  expect(typeof index.Mage).toBe('function');
  expect(typeof index.Dwarf).toBe('function');
  expect(typeof index.Crossbowman).toBe('function');
  expect(typeof index.Demiurge).toBe('function');
  expect(typeof index.play).toBe('function');
});
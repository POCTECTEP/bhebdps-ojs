const {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
} = require('../src/players');
const {
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('../src/weapons');

let randomSpy;
let logSpy;

beforeEach(() => {
  randomSpy = jest.spyOn(Math, 'random');
  logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  randomSpy.mockRestore();
  logSpy.mockRestore();
});

describe('Player', () => {
  test('конструктор устанавливает значения по умолчанию', () => {
    const player = new Player(10, 'Бэтмен');
    expect(player.life).toBe(100);
    expect(player.magic).toBe(20);
    expect(player.speed).toBe(1);
    expect(player.attack).toBe(10);
    expect(player.agility).toBe(5);
    expect(player.luck).toBe(10);
    expect(player.description).toBe('Игрок');
    expect(player.weapon).toBeInstanceOf(Arm);
    expect(player.position).toBe(10);
    expect(player.name).toBe('Бэтмен');
  });

  test('getLuck возвращает корректное значение', () => {
    randomSpy.mockReturnValue(0.5);
    const player = new Player(10, 'Тест');
    expect(player.getLuck()).toBeCloseTo(0.6);
  });

  test('getDamage возвращает 0, если дистанция больше дальности оружия', () => {
    randomSpy.mockReturnValue(0.5);
    const player = new Player(10, 'Тест');
    expect(player.getDamage(2)).toBe(0);
  });

  test('getDamage рассчитывает урон корректно', () => {
    randomSpy.mockReturnValue(0.5);
    const player = new Player(10, 'Тест');
    const damage = player.getDamage(1);
    expect(damage).toBeCloseTo((10 + 1) * 0.6 / 1);
  });

  test('takeDamage уменьшает жизнь, не падая ниже 0', () => {
    const player = new Player(10, 'Тест');
    player.takeDamage(30);
    expect(player.life).toBe(70);
    player.takeDamage(100);
    expect(player.life).toBe(0);
  });

  test('isDead возвращает true при жизни 0', () => {
    const player = new Player(10, 'Тест');
    expect(player.isDead()).toBe(false);
    player.takeDamage(100);
    expect(player.isDead()).toBe(true);
  });

  test('moveLeft и moveRight ограничены скоростью', () => {
    const player = new Player(6, 'Тест');
    player.moveLeft(5);
    expect(player.position).toBe(5);
    player.moveRight(10);
    expect(player.position).toBe(6);
  });

  test('move вызывает moveLeft/moveRight', () => {
    const player = new Player(6, 'Тест');
    player.move(-2);
    expect(player.position).toBe(5);
    player.move(1);
    expect(player.position).toBe(6);
    player.move(0);
    expect(player.position).toBe(6);
  });

  test('isAttackBlocked возвращает true/false', () => {
    randomSpy.mockReturnValue(0.95);
    const player = new Player(10, 'Тест');
    expect(player.isAttackBlocked()).toBe(true);
    randomSpy.mockReturnValue(0.1);
    expect(player.isAttackBlocked()).toBe(false);
  });

  test('dodged возвращает true/false', () => {
    randomSpy.mockReturnValue(0.95);
    const player = new Player(10, 'Тест');
    expect(player.dodged()).toBe(true);
    randomSpy.mockReturnValue(0.1);
    expect(player.dodged()).toBe(false);
  });

  test('takeAttack: блокировка наносит урон оружию', () => {
    const player = new Player(10, 'Тест');
    randomSpy.mockReturnValue(0.95);
    player.takeAttack(10);
    expect(player.life).toBe(100);
  });

  test('takeAttack: уклонение не наносит урон', () => {
    const player = new Player(10, 'Тест');
    randomSpy.mockReturnValueOnce(0.1);
    randomSpy.mockReturnValueOnce(0.95);
    player.takeAttack(10);
    expect(player.life).toBe(100);
  });

  test('takeAttack: получение урона', () => {
    const player = new Player(10, 'Тест');
    randomSpy.mockReturnValue(0.1);
    player.takeAttack(10);
    expect(player.life).toBe(90);
  });

  test('checkWeapon: Sword -> Knife', () => {
    const warrior = new Warrior(0, 'Тест');
    warrior.weapon.takeDamage(1000);
    warrior.checkWeapon();
    expect(warrior.weapon).toBeInstanceOf(Knife);
  });

  test('checkWeapon: Knife -> Arm', () => {
    const warrior = new Warrior(0, 'Тест');
    warrior.weapon = new Knife();
    warrior.weapon.takeDamage(1000);
    warrior.checkWeapon();
    expect(warrior.weapon).toBeInstanceOf(Arm);
  });

  test('checkWeapon: Arm не заменяется', () => {
    const player = new Player(0, 'Тест');
    player.weapon.takeDamage(1000);
    player.checkWeapon();
    expect(player.weapon).toBeInstanceOf(Arm);
  });

  test('tryAttack: атака не достаёт', () => {
    const warrior = new Warrior(0, 'А');
    const archer = new Archer(5, 'Б');
    warrior.tryAttack(archer);
    expect(archer.life).toBe(80);
  });

  test('tryAttack: атака на дистанции', () => {
    randomSpy.mockReturnValue(0.5);
    const warrior = new Warrior(0, 'А');
    const archer = new Archer(1, 'Б');
    warrior.tryAttack(archer);
    expect(archer.life).toBeLessThan(80);
  });

  test('tryAttack: атака в одной позиции', () => {
    randomSpy.mockReturnValue(0.5);
    const warrior = new Warrior(0, 'А');
    const archer = new Archer(0, 'Б');
    warrior.tryAttack(archer);
    expect(archer.position).toBeGreaterThan(0);
    expect(archer.life).toBeLessThan(80);
  });

  test('chooseEnemy выбирает противника с минимальным здоровьем', () => {
    const firstPlayer = new Player(0, 'А');
    const secondPlayer = new Player(1, 'Б');
    const thirdPlayer = new Player(2, 'В');
    thirdPlayer.life = 30;
    expect(
      firstPlayer.chooseEnemy([firstPlayer, secondPlayer, thirdPlayer])
    ).toBe(thirdPlayer);
  });

  test('chooseEnemy возвращает null, если врагов нет', () => {
    const player = new Player(0, 'А');
    expect(player.chooseEnemy([player])).toBeNull();
  });

    test('chooseEnemy: не заменяет минимум, если следующий не меньше', () => {
    const firstPlayer = new Player(0, 'А');
    const secondPlayer = new Player(1, 'Б');
    const thirdPlayer = new Player(2, 'В');
    const fourthPlayer = new Player(3, 'Г');
    secondPlayer.life = 30;
    fourthPlayer.life = 50;
    const enemy = firstPlayer.chooseEnemy([
        firstPlayer,
        secondPlayer,
        thirdPlayer,
        fourthPlayer
    ]);
    expect(enemy).toBe(secondPlayer);
});

  test('moveToEnemy двигает вправо/влево', () => {
    const firstPlayer = new Player(0, 'А');
    const secondPlayer = new Player(5, 'Б');
    firstPlayer.moveToEnemy(secondPlayer);
    expect(firstPlayer.position).toBe(1);
    firstPlayer.moveToEnemy(new Player(-5, 'В'));
    expect(firstPlayer.position).toBe(0);
  });

  test('turn выполняет последовательность действий', () => {
    randomSpy.mockReturnValue(0.5);
    const warrior = new Warrior(0, 'А');
    const archer = new Archer(1, 'Б');
    warrior.turn([warrior, archer]);
    expect(warrior.position).toBe(1);
    expect(archer.life).toBeLessThan(80);
  });

  test('turn не выполняется для мёртвого игрока', () => {
    const warrior = new Warrior(0, 'А');
    warrior.life = 0;
    const archer = new Archer(1, 'Б');
    warrior.turn([warrior, archer]);
    expect(archer.life).toBe(80);
  });

  test('turn не выполняется без врагов', () => {
    const warrior = new Warrior(0, 'А');
    warrior.turn([warrior]);
    expect(warrior.position).toBe(0);
  });
});

describe('Warrior', () => {
  test('конструктор', () => {
    const warrior = new Warrior(5, 'Воин');
    expect(warrior.life).toBe(120);
    expect(warrior.speed).toBe(2);
    expect(warrior.description).toBe('Воин');
    expect(warrior.weapon).toBeInstanceOf(Sword);
  });

  test('takeDamage: урон по магии при жизни < 50% и удаче > 0.8', () => {
    const warrior = new Warrior(0, 'Воин');
    warrior.life = 50;
    randomSpy.mockReturnValue(0.95);
    warrior.takeDamage(5);
    expect(warrior.life).toBe(50);
    expect(warrior.magic).toBe(15);
  });

  test('takeDamage: урон по жизни при удаче <= 0.8', () => {
    const warrior = new Warrior(0, 'Воин');
    warrior.life = 50;
    randomSpy.mockReturnValue(0.1);
    warrior.takeDamage(5);
    expect(warrior.life).toBe(45);
    expect(warrior.magic).toBe(20);
  });

  test('takeDamage: урон по жизни при нулевой мане', () => {
    const warrior = new Warrior(0, 'Воин');
    warrior.life = 50;
    warrior.magic = 0;
    randomSpy.mockReturnValue(0.95);
    warrior.takeDamage(5);
    expect(warrior.life).toBe(45);
    expect(warrior.magic).toBe(0);
  });

  test('takeDamage: урон по магии с превышением', () => {
    const warrior = new Warrior(0, 'Воин');
    warrior.life = 50;
    warrior.magic = 3;
    randomSpy.mockReturnValue(0.95);
    warrior.takeDamage(10);
    expect(warrior.magic).toBe(0);
    expect(warrior.life).toBe(43);
  });

  test('takeDamage: урон по жизни при жизни >= 50%', () => {
    const warrior = new Warrior(0, 'Воин');
    warrior.life = 80;
    randomSpy.mockReturnValue(0.95);
    warrior.takeDamage(10);
    expect(warrior.life).toBe(70);
  });
});

describe('Archer', () => {
  test('конструктор', () => {
    const archer = new Archer(5, 'Лучник');
    expect(archer.life).toBe(80);
    expect(archer.magic).toBe(35);
    expect(archer.attack).toBe(5);
    expect(archer.agility).toBe(10);
    expect(archer.description).toBe('Лучник');
    expect(archer.weapon).toBeInstanceOf(Bow);
  });

  test('getDamage: формула лучника', () => {
    randomSpy.mockReturnValue(0.5);
    const archer = new Archer(0, 'Лучник');
    const damage = archer.getDamage(2);
    expect(damage).toBeCloseTo((5 + 10) * 0.6 * 2 / 3);
  });

  test('getDamage возвращает 0 за пределами дальности', () => {
    randomSpy.mockReturnValue(0.5);
    const archer = new Archer(0, 'Лучник');
    expect(archer.getDamage(5)).toBe(0);
  });
});

describe('Mage', () => {
  test('конструктор', () => {
    const mage = new Mage(5, 'Маг');
    expect(mage.life).toBe(70);
    expect(mage.magic).toBe(100);
    expect(mage.attack).toBe(5);
    expect(mage.agility).toBe(8);
    expect(mage.description).toBe('Маг');
    expect(mage.weapon).toBeInstanceOf(Staff);
  });

  test('takeDamage: снижение урона при мане > 50%', () => {
    const mage = new Mage(0, 'Маг');
    mage.takeDamage(50);
    expect(mage.life).toBe(45);
    expect(mage.magic).toBe(88);
  });

  test('takeDamage: полный урон при мане <= 50%', () => {
    const mage = new Mage(0, 'Маг');
    mage.magic = 40;
    mage.takeDamage(10);
    expect(mage.life).toBe(60);
    expect(mage.magic).toBe(40);
  });

  test('takeDamage: полный урон при мане ровно 50%', () => {
    const mage = new Mage(0, 'Маг');
    mage.magic = 50;
    mage.takeDamage(10);
    expect(mage.life).toBe(60);
    expect(mage.magic).toBe(50);
    });
});

describe('Dwarf', () => {
  test('конструктор', () => {
    const dwarf = new Dwarf(5, 'Гном');
    expect(dwarf.life).toBe(130);
    expect(dwarf.attack).toBe(15);
    expect(dwarf.luck).toBe(20);
    expect(dwarf.description).toBe('Гном');
    expect(dwarf.weapon).toBeInstanceOf(Axe);
  });

  test('takeDamage: каждый шестой удар уменьшается вдвое', () => {
    const dwarf = new Dwarf(0, 'Гном');
    randomSpy.mockReturnValue(0.5);
    for (let index = 0; index < 5; index++) {
      dwarf.takeDamage(10);
    }
    expect(dwarf.hitCount).toBe(5);
    dwarf.takeDamage(10);
    expect(dwarf.hitCount).toBe(6);
    expect(dwarf.life).toBeLessThan(130 - 5 * 10);
  });

  test('takeDamage: шестой удар без уменьшения при удаче <= 0.5', () => {
    const dwarf = new Dwarf(0, 'Гном');
    randomSpy.mockReturnValue(0.1);
    for (let index = 0; index < 6; index++) {
      dwarf.takeDamage(10);
    }
    expect(dwarf.life).toBe(130 - 60);
  });

    test('takeDamage: шестой удар без уменьшения при удаче ровно 0.5', () => {
    const dwarf = new Dwarf(0, 'Гном');
    randomSpy.mockReturnValue(0.3);
    for (let index = 0; index < 6; index++) {
        dwarf.takeDamage(10);
    }
    expect(dwarf.life).toBe(70);
    });
});

describe('Crossbowman', () => {
  test('конструктор', () => {
    const crossbowman = new Crossbowman(5, 'Арбалетчик');
    expect(crossbowman.life).toBe(85);
    expect(crossbowman.attack).toBe(8);
    expect(crossbowman.agility).toBe(20);
    expect(crossbowman.luck).toBe(15);
    expect(crossbowman.description).toBe('Арбалетчик');
    expect(crossbowman.weapon).toBeInstanceOf(LongBow);
  });
});

describe('Demiurge', () => {
  test('конструктор', () => {
    const demiurge = new Demiurge(5, 'Демиург');
    expect(demiurge.life).toBe(80);
    expect(demiurge.magic).toBe(120);
    expect(demiurge.attack).toBe(6);
    expect(demiurge.luck).toBe(12);
    expect(demiurge.description).toBe('Демиург');
    expect(demiurge.weapon).toBeInstanceOf(StormStaff);
  });

  test('getDamage: бонус 1.5x при мане > 0 и удаче > 0.6', () => {
    randomSpy.mockReturnValue(0.95);
    const demiurge = new Demiurge(0, 'Демиург');
    const damage = demiurge.getDamage(1);
    expect(damage).toBeCloseTo((6 + 10) * 1.07 * 1.5);
  });

  test('getDamage: без бонуса при удаче <= 0.6', () => {
    randomSpy.mockReturnValue(0.1);
    const demiurge = new Demiurge(0, 'Демиург');
    const damage = demiurge.getDamage(1);
    expect(damage).toBeCloseTo((6 + 10) * 0.22);
  });

  test('getDamage: без бонуса при нулевой мане', () => {
    randomSpy.mockReturnValue(0.95);
    const demiurge = new Demiurge(0, 'Демиург');
    demiurge.magic = 0;
    const damage = demiurge.getDamage(1);
    expect(damage).toBeCloseTo((6 + 10) * 1.07);
  });

  test('getDamage возвращает 0 за пределами дальности', () => {
    randomSpy.mockReturnValue(0.5);
    const demiurge = new Demiurge(0, 'Демиург');
    expect(demiurge.getDamage(5)).toBe(0);
  });
});

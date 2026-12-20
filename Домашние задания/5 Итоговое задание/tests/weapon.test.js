const {
  Weapon,
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('../src/weapons');

describe('Weapon', () => {
  test('конструктор устанавливает свойства', () => {
    const weapon = new Weapon('Старый меч', 20, 10, 1);
    expect(weapon.name).toBe('Старый меч');
    expect(weapon.attack).toBe(20);
    expect(weapon.durability).toBe(10);
    expect(weapon.initDurability).toBe(10);
    expect(weapon.range).toBe(1);
  });

  test('takeDamage уменьшает прочность', () => {
    const weapon = new Weapon('Меч', 20, 10, 1);
    weapon.takeDamage(5);
    expect(weapon.durability).toBe(5);
    weapon.takeDamage(50);
    expect(weapon.durability).toBe(0);
  });

  test('takeDamage не падает ниже 0', () => {
    const weapon = new Weapon('Меч', 20, 10, 1);
    weapon.takeDamage(100);
    expect(weapon.durability).toBe(0);
  });

  test('getDamage возвращает полную атаку при прочности >= 30%', () => {
    const weapon = new Weapon('Меч', 20, 10, 1);
    expect(weapon.getDamage()).toBe(20);
  });

  test('getDamage возвращает половину атаки при прочности < 30%', () => {
    const weapon = new Weapon('Меч', 20, 10, 1);
    weapon.takeDamage(8);
    expect(weapon.getDamage()).toBe(10);
  });

  test('getDamage возвращает 0 при прочности 0', () => {
    const weapon = new Weapon('Меч', 20, 10, 1);
    weapon.takeDamage(10);
    expect(weapon.getDamage()).toBe(0);
  });

  test('isBroken возвращает true при прочности 0', () => {
    const weapon = new Weapon('Меч', 20, 10, 1);
    expect(weapon.isBroken()).toBe(false);
    weapon.takeDamage(10);
    expect(weapon.isBroken()).toBe(true);
  });
});

describe('Weapon subclasses', () => {
  test('Arm', () => {
    const arm = new Arm();
    expect(arm.name).toBe('Рука');
    expect(arm.attack).toBe(1);
    expect(arm.durability).toBe(Infinity);
    expect(arm.initDurability).toBe(Infinity);
    expect(arm.range).toBe(1);
  });

  test('Arm takeDamage сохраняет Infinity', () => {
    const arm = new Arm();
    arm.takeDamage(20);
    expect(arm.durability).toBe(Infinity);
  });

  test('Arm getDamage возвращает 1', () => {
    const arm = new Arm();
    expect(arm.getDamage()).toBe(1);
  });

  test('Arm isBroken возвращает false', () => {
    const arm = new Arm();
    expect(arm.isBroken()).toBe(false);
  });

  test('Bow', () => {
    const bow = new Bow();
    expect(bow.name).toBe('Лук');
    expect(bow.attack).toBe(10);
    expect(bow.durability).toBe(200);
    expect(bow.initDurability).toBe(200);
    expect(bow.range).toBe(3);
  });

  test('Bow getDamage поведение', () => {
    const bow = new Bow();
    expect(bow.getDamage()).toBe(10);
    bow.takeDamage(100);
    expect(bow.getDamage()).toBe(10);
    bow.takeDamage(50);
    expect(bow.getDamage()).toBe(5);
    bow.takeDamage(50);
    expect(bow.getDamage()).toBe(0);
  });

  test('Sword', () => {
    const sword = new Sword();
    expect(sword.name).toBe('Меч');
    expect(sword.attack).toBe(25);
    expect(sword.durability).toBe(500);
    expect(sword.range).toBe(1);
  });

  test('Knife', () => {
    const knife = new Knife();
    expect(knife.name).toBe('Нож');
    expect(knife.attack).toBe(5);
    expect(knife.durability).toBe(300);
    expect(knife.range).toBe(1);
  });

  test('Staff', () => {
    const staff = new Staff();
    expect(staff.name).toBe('Посох');
    expect(staff.attack).toBe(8);
    expect(staff.durability).toBe(300);
    expect(staff.range).toBe(2);
  });

  test('LongBow', () => {
    const longBow = new LongBow();
    expect(longBow.name).toBe('Длинный лук');
    expect(longBow.attack).toBe(15);
    expect(longBow.durability).toBe(200);
    expect(longBow.range).toBe(4);
  });

  test('Axe', () => {
    const axe = new Axe();
    expect(axe.name).toBe('Секира');
    expect(axe.attack).toBe(27);
    expect(axe.durability).toBe(800);
    expect(axe.initDurability).toBe(800);
    expect(axe.range).toBe(1);
  });

  test('StormStaff', () => {
    const stormStaff = new StormStaff();
    expect(stormStaff.name).toBe('Посох Бури');
    expect(stormStaff.attack).toBe(10);
    expect(stormStaff.durability).toBe(300);
    expect(stormStaff.range).toBe(3);
  });
});

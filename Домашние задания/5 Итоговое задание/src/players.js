const {
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('./weapons');

/**
 * @class Player
 * @description Базовый класс игрока
 */
class Player {
  /**
   * @param {number} position
   * @param {string} name
   */
  constructor(position, name) {
    this.life = 100;
    this.maxLife = 100;
    this.magic = 20;
    this.maxMagic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;
  }

  /**
   * @returns {number}
   */
  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  /**
   * @param {number} distance
   * @returns {number}
   */
  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }
    const luckValue = this.getLuck();
    return (this.attack + this.weapon.getDamage()) * luckValue / distance;
  }

  /**
   * @param {number} damage
   */
  takeDamage(damage) {
    this.life = Math.max(0, this.life - damage);
  }

  /**
   * @returns {boolean}
   */
  isDead() {
    return this.life === 0;
  }

  /**
   * @param {number} distance
   */
  moveLeft(distance) {
    this.position -= Math.min(Math.abs(distance), this.speed);
  }

  /**
   * @param {number} distance
   */
  moveRight(distance) {
    this.position += Math.min(Math.abs(distance), this.speed);
  }

  /**
   * @param {number} distance
   */
  move(distance) {
    if (distance < 0) {
      this.moveLeft(-distance);
    } else {
      this.moveRight(distance);
    }
  }

  /**
   * @returns {boolean}
   */
  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  /**
   * @returns {boolean}
   */
  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  /**
   * @param {number} damage
   */
  _handleBlocked(damage) {
    this.weapon.takeDamage(damage);
    this.checkWeapon();
    console.log(`${this.name} заблокировал атаку, оружие повреждено`);
  }

  /**
   * @returns {void}
   */
  _dodge() {
    console.log(`${this.name} уклонился от атаки`);
  }

  /**
   * @param {number} damage
   */
  _logDamaged(damage) {
    console.log(`${this.name} получает урон ${damage}, жизнь: ${this.life}`);
    if (this.isDead()) {
      console.log(`${this.name} погибает`);
    }
  }

  /**
   * @param {number} damage
   */
  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      return this._handleBlocked(damage);
    }
    if (this.dodged()) {
      return this._dodge();
    }
    this.takeDamage(damage);
    this._logDamaged(damage);
  }

  /**
   * Проверяет и заменяет сломанное оружие на следующее классом ниже
   */
  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }
    if (this.weapon instanceof Knife) {
      this.weapon = new Arm();
      return;
    }
    this.weapon = new Knife();
  }

  /**
   * @param {Player} enemy
   * @param {number} distance
   */
  _applyAttack(enemy, distance) {
    if (distance === 0) {
      enemy.moveRight(1);
      enemy.takeAttack(this.getDamage(1) * 2);
      return;
    }
    enemy.takeAttack(this.getDamage(distance));
  }

  /**
   * @param {Player} enemy
   */
  tryAttack(enemy) {
    const distance = Math.abs(this.position - enemy.position);
    if (this.weapon.range < distance) {
      console.log(`${this.name} не достаёт до ${enemy.name}`);
      return;
    }
    this.weapon.takeDamage(10 * this.getLuck());
    this.checkWeapon();
    this._applyAttack(enemy, distance);
  }

  /**
   * @param {Player[]} players
   * @returns {Player|null}
   */
  chooseEnemy(players) {
    const enemies = players.filter(
      player => player !== this && !player.isDead()
    );
    if (enemies.length === 0) {
      return null;
    }
    return enemies.reduce((minimum, player) => {
      if (player.life < minimum.life) {
        return player;
      }
      return minimum;
    });
  }

  /**
   * @param {Player} enemy
   */
  moveToEnemy(enemy) {
    const distance = enemy.position - this.position;
    if (distance > 0) {
      this.moveRight(distance);
    } else {
      this.moveLeft(-distance);
    }
  }

  /**
   * @param {Player} enemy
   */
  _announceTarget(enemy) {
    console.log(
      `${this.name} (${this.position}) выбирает целью ${enemy.name} (${enemy.position})`
    );
  }

  /**
   * @param {Player[]} players
   */
  turn(players) {
    if (this.isDead()) {
      return;
    }
    const enemy = this.chooseEnemy(players);
    if (!enemy) {
      return;
    }
    this._announceTarget(enemy);
    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }
}

/**
 * @class Warrior
 * @extends Player
 */
class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.maxLife = 120;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();
  }

  /**
   * @returns {boolean}
   */
  _shouldUseMagic() {
    return (
      this.life < this.maxLife * 0.5 &&
      this.getLuck() > 0.8 &&
      this.magic > 0
    );
  }

  /**
   * @param {number} damage
   */
  _absorbWithMagic(damage) {
    const magicDamage = Math.min(this.magic, damage);
    this.magic -= magicDamage;
    const lifeDamage = damage - magicDamage;
    this.life = Math.max(0, this.life - lifeDamage);
  }

  /**
   * @param {number} damage
   */
  takeDamage(damage) {
    if (!this._shouldUseMagic()) {
      super.takeDamage(damage);
      return;
    }
    this._absorbWithMagic(damage);
  }
}

/**
 * @class Archer
 * @extends Player
 */
class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.maxLife = 80;
    this.magic = 35;
    this.maxMagic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
  }

  /**
   * @param {number} distance
   * @returns {number}
   */
  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }
    const luckValue = this.getLuck();
    const baseDamage = this.attack + this.weapon.getDamage();
    return baseDamage * luckValue * distance / this.weapon.range;
  }
}

/**
 * @class Mage
 * @extends Player
 */
class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.maxLife = 70;
    this.magic = 100;
    this.maxMagic = 100;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
  }

  /**
   * @param {number} damage
   */
  takeDamage(damage) {
    if (this.magic > this.maxMagic * 0.5) {
      damage = damage / 2;
      this.magic -= 12;
    }
    super.takeDamage(damage);
  }
}

/**
 * @class Dwarf
 * @extends Warrior
 */
class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.maxLife = 130;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.hitCount = 0;
  }

  /**
   * @param {number} damage
   */
  takeDamage(damage) {
    this.hitCount += 1;
    if (this.hitCount % 6 === 0 && this.getLuck() > 0.5) {
      damage = damage / 2;
    }
    super.takeDamage(damage);
  }
}

/**
 * @class Crossbowman
 * @extends Archer
 */
class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.maxLife = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
  }
}

/**
 * @class Demiurge
 * @extends Mage
 */
class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.maxLife = 80;
    this.magic = 120;
    this.maxMagic = 120;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
  }

  /**
   * @param {number} distance
   * @returns {number}
   */
  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }
    const luckValue = this.getLuck();
    const baseDamage =
      (this.attack + this.weapon.getDamage()) * luckValue / distance;
    return this.magic > 0 && luckValue > 0.6 ? baseDamage * 1.5 : baseDamage;
  }
}

module.exports = {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
};
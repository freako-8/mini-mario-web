
/*
Mini Mario - Phaser 3 minimal platformer
Works on desktop + mobile (on-screen buttons)
Author: ChatGPT (generated)
Language: Arabic UI
*/

const config = {
  type: Phaser.AUTO,
  parent: 'gameContainer',
  width: 960,
  height: 540,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 1000 },
      debug: false
    }
  },
  scene: {
    preload: preload,
    create: create,
    update: update
  }
};

const game = new Phaser.Game(config);

let player, cursors, platforms, coins, enemies, score = 0, scoreText;
let leftBtn, rightBtn, jumpBtn;
let moveLeft = false, moveRight = false;

function preload() {
  // We'll create textures with graphics in create() — no external assets needed
}

function create() {
  // Sky + ground color
  this.cameras.main.setBackgroundColor('#87ceeb');

  // Create a simple tile-like ground using static group
  platforms = this.physics.add.staticGroup();

  // ground platform (wide)
  platforms.create(480, 520, null).setDisplaySize(2000, 40).refreshBody().setTintFill(0x8B4513);

  // Some floating platforms
  platforms.create(400, 400, null).setDisplaySize(200, 24).refreshBody().setTintFill(0x8B4513);
  platforms.create(700, 320, null).setDisplaySize(160, 24).refreshBody().setTintFill(0x8B4513);
  platforms.create(1000, 260, null).setDisplaySize(200, 24).refreshBody().setTintFill(0x8B4513);
  platforms.create(1300, 380, null).setDisplaySize(240, 24).refreshBody().setTintFill(0x8B4513);

  // Create player as a simple rectangle texture
  const graphics = this.add.graphics();
  graphics.fillStyle(0xff3333, 1);
  graphics.fillRoundedRect(0, 0, 40, 56, 6);
  graphics.generateTexture('player', 40, 56);
  graphics.clear();

  // coin texture
  graphics.fillStyle(0xffd700, 1);
  graphics.fillCircle(12, 12, 12);
  graphics.generateTexture('coin', 24, 24);
  graphics.clear();

  // enemy texture
  graphics.fillStyle(0x00aa00, 1);
  graphics.fillRoundedRect(0, 0, 36, 36, 6);
  graphics.generateTexture('enemy', 36, 36);
  graphics.clear();

  player = this.physics.add.sprite(150, 400, 'player');
  player.setCollideWorldBounds(true);
  player.setBounce(0.05);
  player.body.setSize(36, 56);
  player.body.setOffset(2, 0);

  // camera follow
  this.cameras.main.startFollow(player, true, 0.08, 0.08);
  this.cameras.main.setBounds(0, 0, 2000, 540);
  this.physics.world.setBounds(0, 0, 2000, 540);

  // coins group
  coins = this.physics.add.group({ allowGravity: false, immovable: true });
  for (let i = 0; i < 18; i++) {
    const x = 300 + i * 110;
    const y = 300 + ((i % 4) * 40);
    const c = coins.create(x, y, 'coin');
    c.setScale(1);
  }

  // enemies group
  enemies = this.physics.add.group();
  const e1 = enemies.create(900, 470, 'enemy');
  e1.setCollideWorldBounds(true);
  e1.setBounce(0);
  e1.setVelocityX(-60);
  const e2 = enemies.create(1400, 350, 'enemy');
  e2.setVelocityX(80);

  // collisions
  this.physics.add.collider(player, platforms, onPlayerGround, null, this);
  this.physics.add.collider(enemies, platforms);
  this.physics.add.collider(enemies, enemies);
  this.physics.add.overlap(player, coins, collectCoin, null, this);
  this.physics.add.collider(player, enemies, hitEnemy, null, this);

  // controls
  cursors = this.input.keyboard.createCursorKeys();

  // touch buttons
  leftBtn = document.getElementById('leftBtn');
  rightBtn = document.getElementById('rightBtn');
  jumpBtn = document.getElementById('jumpBtn');

  // Prevent touch from also panning the page
  ['touchstart','touchmove','touchend'].forEach(ev => {
    document.addEventListener(ev, function(e){ e.preventDefault(); }, {passive:false});
  });

  leftBtn.addEventListener('pointerdown', () => moveLeft = true);
  leftBtn.addEventListener('pointerup', () => moveLeft = false);
  leftBtn.addEventListener('pointerout', () => moveLeft = false);

  rightBtn.addEventListener('pointerdown', () => moveRight = true);
  rightBtn.addEventListener('pointerup', () => moveRight = false);
  rightBtn.addEventListener('pointerout', () => moveRight = false);

  jumpBtn.addEventListener('pointerdown', () => {
    if (player.body.blocked.down) {
      player.setVelocityY(-520);
    }
  });

  // also support taps on right half of screen to jump
  this.input.on('pointerdown', (pointer) => {
    if (pointer.x > this.cameras.main.width * 0.6) {
      if (player.body.blocked.down) player.setVelocityY(-520);
    }
  });

  // score UI
  score = 0;
  scoreText = document.getElementById('score');
  updateScoreText();

  // restart button
  document.getElementById('restart').addEventListener('click', () => {
    resetScene(this);
  });
}

function update(time, delta) {
  const speed = 200;

  // keyboard
  if (cursors.left.isDown || moveLeft) {
    player.setVelocityX(-speed);
    player.flipX = true;
  } else if (cursors.right.isDown || moveRight) {
    player.setVelocityX(speed);
    player.flipX = false;
  } else {
    player.setVelocityX(0);
  }

  // simple enemy patrol reversal
  enemies.getChildren().forEach(e => {
    if (e.body.blocked.left) e.setVelocityX(60);
    if (e.body.blocked.right) e.setVelocityX(-60);
  });

  // lose if fall below world
  if (player.y > 800) {
    endGame(this);
  }
}

function collectCoin(playerObj, coin) {
  coin.destroy();
  score += 10;
  updateScoreText();
}

function hitEnemy(playerObj, enemy) {
  // if player is falling (stomping) then kill enemy
  if (playerObj.body.velocity.y > 0) {
    enemy.destroy();
    score += 50;
    updateScoreText();
    playerObj.setVelocityY(-240); // bounce
  } else {
    // otherwise player dies -> restart
    endGame(this.scene ? this.scene : this);
  }
}

function onPlayerGround() {
  // placeholder hook, could set animation state
}

function updateScoreText() {
  document.getElementById('score').innerText = score;
}

function endGame(scene) {
  // show restart UI
  document.getElementById('playAgain').style.display = 'block';
  // pause physics
  scene.physics.pause();
  scene.playerDead = true;
}

function resetScene(scene) {
  // simple full reset: reload page
  window.location.reload();
}

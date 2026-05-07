// 基础道具类
class BaseItem {
  constructor(type, x, y) {
    const config = GameConfig.ITEMS[type];
    this.type = type;
    this.x = x;
    this.y = y;
    this.width = config.width;
    this.height = config.height;
    this.renderWidth = this.width;
    this.renderHeight = this.height;
    this.score = config.score;
    this.weight = config.weight;
    this.color = config.color;
    this.name = config.name;
    this.collected = false;
    this.hooked = false; // 新增：被钩住状态
    this.animationTime = 0;
    this.image = null;
  }

  update(deltaTime) {
    this.animationTime += deltaTime;
  }

  render(ctx) {
    if (this.collected) return;

    ctx.save();

    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

    // 对所有物体应用呼吸动画效果
    const scale = 1 + Math.sin(this.animationTime * 3) * 0.05;
    ctx.scale(scale, scale);

    if (this.image && this.image.complete) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        this.image,
        -this.renderWidth / 2,
        -this.renderHeight / 2,
        this.renderWidth,
        this.renderHeight
      );
    } else {
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 1;
      ctx.strokeRect(
        -this.width / 2,
        -this.height / 2,
        this.width,
        this.height
      );
    }

    ctx.restore();
  }
}

// 静态道具
class StaticItem extends BaseItem {
  constructor(type, x, y) {
    super(type, x, y);
  }
}

// 移动道具（鱼类）
class MovingItem extends BaseItem {
  constructor(type, x, y) {
    super(type, x, y);
    this.speed = GameConfig.ITEMS[type].speed || 50;
    this.direction = Math.random() > 0.5 ? 1 : -1;
    this.moveRange = {
      minX: 20,
      maxX: GameConfig.CANVAS_WIDTH - 20 - this.width,
    };
    // 确保初始位置在有效范围内
    this.x = Math.max(
      this.moveRange.minX,
      Math.min(this.x, this.moveRange.maxX)
    );
  }

  update(deltaTime) {
    super.update(deltaTime);
    if (this.collected) return;

    // 计算新位置
    const newX = this.x + this.direction * this.speed * deltaTime;

    // 检查边界碰撞
    if (newX <= this.moveRange.minX) {
      // 碰到左边界
      this.x = this.moveRange.minX;
      this.direction = 1; // 向右移动
    } else if (newX >= this.moveRange.maxX) {
      // 碰到右边界
      this.x = this.moveRange.maxX;
      this.direction = -1; // 向左移动
    } else {
      // 正常移动
      this.x = newX;
    }
  }
}

// 道具管理器
class ItemManager {
  constructor() {
    this.items = [];
    this.fishSmallImage = new Image();
    this.fishSmallImage.src = "assets/images/characters/seal/seal.png";
    this.diamondImage = new Image();
    this.diamondImage.src = "assets/images/characters/seal/big_haishi.png";
    this.goldImage = new Image();
    this.goldImage.src = "assets/images/money.png";
    this.goldMediumImage = new Image();
    this.goldMediumImage.src = "assets/images/characters/seal/seal.png";
    this.goldLargeImage = new Image();
    this.goldLargeImage.src = "assets/images/characters/seal/seal.png";

    // 石头图片
    this.stoneImage = new Image();
    this.stoneImage.src = "assets/images/boom.png";
    this.stoneMediumImage = new Image();
    this.stoneMediumImage.src =
      "assets/images/characters/stone/Stone_Medium.png";
    this.stoneLargeImage = new Image();
    this.stoneLargeImage.src = "assets/images/can.png";
    this.spawnPadding = 8;
    this.maxSpawnAttempts = 30;
  }

  clear() {
    this.items = [];
  }

  generateItems(levelConfig) {
    this.clear();

    levelConfig.items.forEach((itemConfig) => {
      for (let i = 0; i < itemConfig.count; i++) {
        this.createRandomItem(itemConfig.type);
      }
    });
  }

  createRandomItem(type) {
    const config = GameConfig.ITEMS[type];
    if (!config) return;

    let item = null;
    for (let attempt = 0; attempt < this.maxSpawnAttempts; attempt++) {
      const x =
        Math.random() * (GameConfig.CANVAS_WIDTH - config.width - 100) + 50;
      const y =
        Math.random() * (GameConfig.CANVAS_HEIGHT - config.height - 200) + 150;
      const candidate =
        config.type === "moving"
          ? new MovingItem(type, x, y)
          : new StaticItem(type, x, y);

      this.applyItemVisualConfig(type, candidate);
      if (!this.willOverlapExistingItems(candidate)) {
        item = candidate;
        break;
      }

      if (attempt === this.maxSpawnAttempts - 1) {
        // 多次尝试都失败时保底落地，避免生成流程卡死
        item = candidate;
      }
    }

    this.items.push(item);
  }

  applyItemVisualConfig(type, item) {
    if (type === "FISH_SMALL") {
      const boomScale = 4.5;
      item.renderWidth = Math.round(item.width * boomScale);
      item.renderHeight = Math.round(item.height * boomScale);
      item.image = this.fishSmallImage;
      return;
    }

    if (type === "DIAMOND") {
      item.image = this.diamondImage;
      return;
    }

    if (type.includes("GOLD")) {
      let goldScale = 2.4;
      if (type === "GOLD_SMALL") {
        goldScale = 1.3;
      }
      item.renderWidth = Math.round(item.width * goldScale);
      item.renderHeight = Math.round(item.height * goldScale);
      if (type === "GOLD_MEDIUM") {
        item.image = this.goldMediumImage;
      } else if (type === "GOLD_LARGE") {
        item.image = this.goldLargeImage;
      } else {
        item.image = this.goldImage;
      }
      return;
    }

    if (type.includes("ROCK")) {
      if (type === "ROCK_MEDIUM") {
        item.image = this.stoneMediumImage;
      } else if (type === "ROCK_LARGE") {
        item.renderWidth = Math.round(item.width * 0.6);
        item.image = this.stoneLargeImage;
      } else {
        const boomScale = 4.5;
        item.renderWidth = Math.round(item.width * boomScale);
        item.renderHeight = Math.round(item.height * boomScale);
        item.image = this.stoneImage;
      }
    }
  }

  getItemBounds(item) {
    const left = item.x + (item.width - item.renderWidth) / 2;
    const top = item.y + (item.height - item.renderHeight) / 2;
    return {
      left,
      top,
      right: left + item.renderWidth,
      bottom: top + item.renderHeight,
    };
  }

  willOverlapExistingItems(candidate) {
    const a = this.getItemBounds(candidate);
    return this.items.some((existing) => {
      const b = this.getItemBounds(existing);
      return !(
        a.right + this.spawnPadding <= b.left ||
        a.left >= b.right + this.spawnPadding ||
        a.bottom + this.spawnPadding <= b.top ||
        a.top >= b.bottom + this.spawnPadding
      );
    });
  }

  update(deltaTime) {
    this.items.forEach((item) => item.update(deltaTime));
    this.items = this.items.filter((item) => !item.collected);
  }

  render(ctx) {
    this.items.forEach((item) => item.render(ctx));
  }

  checkCollisions(hook) {
    for (let item of this.items) {
      if (item.collected || item.hooked) continue;

      if (hook.checkCollision(item)) {
        const caught = hook.catchItem(item);
        if (caught) {
          item.hooked = true; // 设置为被钩住状态，而不是立即收集
        }
        return item;
      }
    }
    return null;
  }

  // 新增：完成道具收集的方法
  completeItemCollection(item) {
    if (item && item.hooked) {
      item.collected = true;
      item.hooked = false;
    }
  }
}

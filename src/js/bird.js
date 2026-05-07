// 鸟的状态枚举
const BirdState = {
  IDLE: "idle",
  FISHING: "fishing",
};

// 鸟类
class Bird {
  constructor() {
    this.state = BirdState.IDLE;
    this.images = {};
    this.fishingFrames = [];
    this.currentFrame = 0;
    this.animationTime = 0;
    this.frameRate = 0.2; // 每秒5帧
    this.imageLoadErrors = new Set();

    // 鸟的位置（在画面中间的海平面上方）
    this.x = 400 - 70; // 画面中心(400) - 当前宽度的一半(70)
    // 这里调整 junepan
    this.y = 0;
    this.width = 140; // bird 渲染宽度（进一步放大）
    this.height = 132; // bird 渲染高度（进一步放大）

    this.loadImages();
  }

  // 加载图片资源
  loadImages() {
    // 加载待机图片
    this.images.idle = this.createImageWithFallback([
      "assets/images/characters/bird/idle/bird_idle.png",
      "assets/images/characters/bird/idle/bird_idle.png",
    ]);

    // 钓鱼动画当前复用待机图，避免加载额外大图资源
    for (let i = 0; i < 4; i++) {
      this.fishingFrames.push(this.images.idle);
    }

    console.log("🐦 鸟的图片资源开始加载");
  }

  createImageWithFallback(srcList) {
    const img = new Image();
    let index = 0;

    const tryLoad = () => {
      if (index >= srcList.length) {
        const key = srcList[0];
        if (!this.imageLoadErrors.has(key)) {
          this.imageLoadErrors.add(key);
          console.error("🐦 鸟图片加载失败，已尝试:", srcList);
        }
        return;
      }

      const src = srcList[index++];
      img.src = src;
    };

    img.onerror = tryLoad;
    tryLoad();

    return img;
  }

  isImageRenderable(image) {
    return (
      !!image &&
      image.complete &&
      image.naturalWidth > 0 &&
      image.naturalHeight > 0
    );
  }

  // 更新鸟的状态
  update(deltaTime, hookState) {
    // 根据钩子状态切换鸟的状态 (下落和收回时都算钓鱼)
    if (hookState === "firing" || hookState === "retracting") {
      this.state = BirdState.FISHING;
    } else {
      this.state = BirdState.IDLE;
    }

    // 更新钓鱼动画
    if (this.state === BirdState.FISHING) {
      this.animationTime += deltaTime;
      if (this.animationTime >= this.frameRate) {
        this.currentFrame = (this.currentFrame + 1) % this.fishingFrames.length;
        this.animationTime = 0;
      }
    } else {
      this.currentFrame = 0;
      this.animationTime = 0;
    }
  }

  // 渲染鸟
  render(ctx) {
    let imageToDraw = null;

    if (this.state === BirdState.FISHING && this.fishingFrames.length > 0) {
      const frameImage = this.fishingFrames[this.currentFrame];
      if (this.isImageRenderable(frameImage)) {
        imageToDraw = frameImage;
      }
    }

    if (!imageToDraw && this.isImageRenderable(this.images.idle)) {
      imageToDraw = this.images.idle;
    }

    if (this.isImageRenderable(imageToDraw)) {
      ctx.save();

      // 关闭图像平滑（抗锯齿），保持像素画效果
      ctx.imageSmoothingEnabled = false;
      ctx.msImageSmoothingEnabled = false;
      ctx.webkitImageSmoothingEnabled = false;

      // 绘制鸟
      try {
        ctx.drawImage(imageToDraw, this.x, this.y, this.width, this.height);
      } catch (error) {
        // 某些浏览器在图片状态异常时会在 drawImage 抛错，兜底避免打断主循环
        const src = imageToDraw?.src || "unknown";
        if (!this.imageLoadErrors.has(src)) {
          this.imageLoadErrors.add(src);
          console.error("🐦 鸟图片绘制失败:", src, error);
        }
      }

      ctx.restore();
    }
  }

  // 设置鸟的位置
  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  // 获取鸟的状态（用于调试）
  getState() {
    return this.state;
  }

  // 获取鱼竿位置（钩子起始点）
  getFishingRodPosition() {
    // 鱼竿位置在鸟的中心偏右上方，对应画面中心
    return {
      x: 400 - 46, // 左移7px，和HOOK.START_X保持一致
      y: this.y + 60, // 下移约30px，和HOOK.START_Y保持一致
    };
  }
}

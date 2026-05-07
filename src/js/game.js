// 游戏状态枚举
const GameState = {
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  GAME_OVER: "game_over",
  LEVEL_COMPLETE: "level_complete",
};

// 游戏主类
class Game {
  constructor() {
    console.log("初始化Game对象...");

    this.canvas = null;
    this.ctx = null;
    this.state = GameState.MENU;
    this.lastTime = 0;
    this.deltaTime = 0;

    // 游戏对象
    console.log("创建Hook对象...");
    this.hook = new Hook();

    console.log("创建ItemManager对象...");
    this.itemManager = new ItemManager();

    console.log("创建LevelManager对象...");
    this.levelManager = new LevelManager();

    console.log("创建Bird对象...");
    this.bird = new Bird();

    // 游戏数据
    this.score = 0;
    this.timeRemaining = 0;
    this.targetScore = 0;
    this.currentLevel = 1;
    this.levelStartScore = 0; // 记录进入当前关卡时的分数

    // 绑定方法上下文
    this.gameLoop = this.gameLoop.bind(this);
    this.handleInput = this.handleInput.bind(this);
  }

  // 初始化游戏
  init() {
    this.canvas = document.getElementById("game-canvas");
    this.ctx = this.canvas.getContext("2d");

    // 初始化数据存储
    GameData.init();

    // 设置钩子回调
    this.hook.setScoreCallback((item) => {
      this.addScore(item.score);
    });

    // 设置钩子起始位置为的鱼竿位置
    this.updateHookPosition();

    console.log("🎮 游戏初始化完成，钩子回调已设置");

    // 添加事件监听器
    this.setupEventListeners();

    // 开始游戏循环
    this.gameLoop(0);
  }

  // 设置事件监听器
  setupEventListeners() {
    // 鼠标/触摸事件
    this.canvas.addEventListener("click", this.handleInput);
    this.canvas.addEventListener("touchstart", this.handleInput);

    // 键盘事件
    document.addEventListener("keydown", (e) => {
      if (e.code === "Space" || e.code === "ArrowDown") {
        e.preventDefault();
        this.handleInput();
      }
    });

    const officialLink = document.getElementById("official-game-link");
    if (officialLink) {
      officialLink.addEventListener("click", () => {
        window.open("https://loveweiback.weibirdofficial.com", "_blank");
      });
    }
  }

  // 处理输入
  handleInput() {
    if (this.state === GameState.PLAYING) {
      this.hook.fire();
    }
  }

  // 开始新游戏
  startGame(levelId = 1, resetScore = true) {
    this.currentLevel = levelId;
    // 只有在resetScore为true时才重置分数（新游戏时）
    if (resetScore) {
      this.score = 0;
    }
    // 记录进入当前关卡时的分数
    this.levelStartScore = this.score;
    this.loadLevel(levelId);
    this.state = GameState.PLAYING;
    this.updateUI();
  }

  // 加载关卡
  loadLevel(levelId) {
    const levelData = this.levelManager.loadLevel(levelId);
    this.timeRemaining = levelData.timeLimit;
    this.targetScore = levelData.targetScore;
    this.itemManager.generateItems(levelData);
    this.hook.reset();

    // 重置鸟的状态
    this.bird.state = BirdState.IDLE;
    this.bird.currentFrame = 0;
    this.bird.animationTime = 0;

    // 更新钩子位置
    this.updateHookPosition();
  }

  /** 本关内得分（与配置里的 targetScore「本关配额」对比） */
  getLevelScore() {
    return Math.max(0, this.score - this.levelStartScore);
  }

  // 游戏循环
  gameLoop(currentTime) {
    // 计算deltaTime
    this.deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // 限制deltaTime避免跳跃
    this.deltaTime = Math.min(this.deltaTime, 1 / 30);

    // 更新游戏状态
    this.update(this.deltaTime);

    // 渲染游戏
    this.render();

    // 继续循环
    requestAnimationFrame(this.gameLoop);
  }

  // 更新游戏状态
  update(deltaTime) {
    if (this.state !== GameState.PLAYING) return;

    // 更新时间
    this.timeRemaining -= deltaTime;

    // 更新游戏对象
    this.hook.update(deltaTime);
    this.itemManager.update(deltaTime);
    this.bird.update(deltaTime, this.hook.state);

    // 检查碰撞
    this.itemManager.checkCollisions(this.hook);

    // 检查游戏结束条件
    this.checkGameEndConditions();

    // 更新UI
    this.updateUI();
  }

  // 渲染游戏
  render() {
    // 清空画布
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 渲染（在背景之后，其他对象之前）
    this.bird.render(this.ctx);

    if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
      // 渲染游戏对象
      this.hook.render(this.ctx);
      this.itemManager.render(this.ctx);

      // 渲染UI元素
      this.renderGameUI();
    }
  }

  // 渲染游戏UI
  renderGameUI() {
    this.ctx.save();
    this.ctx.fillStyle = "#FFFFFF";
    this.ctx.font = "16px Orbitron";
    this.ctx.textAlign = "left";

    // 显示分数和目标
    this.ctx.fillText(`分数: ${this.getLevelScore()}`, 10, 30);
    this.ctx.fillText(`目标: ${this.targetScore}`, 10, 50);
    this.ctx.fillText(`时间: ${Math.ceil(this.timeRemaining)}s`, 10, 70);

    this.ctx.restore();
  }

  // 添加分数
  addScore(points) {
    const oldScore = this.score;
    this.score += points;
    this.updateUI(); // 立即更新UI显示

    // 显示得分动画提示
    this.showScorePopup(points);

    console.log(`💰 得分更新: +${points} (总分: ${oldScore} → ${this.score})`);
  }

  // 显示得分弹出动画
  showScorePopup(points) {
    const popup = document.createElement("div");
    popup.className = "score-popup";
    popup.textContent = `+${points}`;
    popup.style.cssText = `
            position: absolute;
            left: 50%;
            top: 20%;
            transform: translateX(-50%);
            color: #FFD700;
            font-size: 24px;
            font-weight: bold;
            pointer-events: none;
            z-index: 1000;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
        `;

    document.body.appendChild(popup);

    // 动画效果
    let opacity = 1;
    let yOffset = 0;
    const animate = () => {
      opacity -= 0.02;
      yOffset += 1;
      popup.style.opacity = opacity;
      popup.style.transform = `translateX(-50%) translateY(-${yOffset}px)`;

      if (opacity > 0) {
        requestAnimationFrame(animate);
      } else {
        document.body.removeChild(popup);
      }
    };

    requestAnimationFrame(animate);
  }

  // 检查游戏结束条件（本关得分 ≥ 本关目标；this.score 仍为本局累计）
  checkGameEndConditions() {
    const levelScore = this.getLevelScore();
    if (this.timeRemaining <= 0) {
      if (levelScore >= this.targetScore) {
        console.log(`🎉 时间耗尽但达到目标: ${levelScore}/${this.targetScore}`);
        this.levelComplete();
      } else {
        console.log(`💀 时间耗尽且未达目标: ${levelScore}/${this.targetScore}`);
        this.gameOver();
      }
      return;
    }

    if (levelScore >= this.targetScore) {
      console.log(
        `🎉 达到目标分数，自动过关: ${levelScore}/${this.targetScore}`
      );
      this.levelComplete();
    }
  }

  // 关卡完成
  levelComplete() {
    this.state = GameState.LEVEL_COMPLETE;

    const levelScore = this.getLevelScore();
    const stars = this.levelManager.calculateStars(
      levelScore,
      this.targetScore
    );

    GameData.saveLevelCompletion(this.currentLevel, levelScore, stars);
    GameData.saveHighScore(this.score);

    GameData.addToTotalScore(levelScore);

    // 显示完成界面
    this.showLevelComplete(stars);
  }

  // 游戏结束
  gameOver() {
    this.state = GameState.GAME_OVER;

    // 保存最高分
    GameData.saveHighScore(this.score);

    // 显示游戏结束界面
    this.showGameOver();
  }

  // 暂停游戏
  pauseGame() {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
    }
  }

  // 继续游戏
  resumeGame() {
    if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
    }
  }

  // 重新开始当前关卡
  restartLevel() {
    // 重试时恢复到进入当前关卡时的分数
    this.score = this.levelStartScore;
    this.loadLevel(this.currentLevel);
    this.state = GameState.PLAYING;
    this.updateUI();
  }

  // 返回主菜单
  returnToMenu() {
    this.state = GameState.MENU;
  }

  // 更新UI显示
  updateUI() {
    // 更新分数显示
    const scoreElement = document.getElementById("current-score");
    if (scoreElement) scoreElement.textContent = this.getLevelScore();

    // 更新目标分数显示
    const targetElement = document.getElementById("target-score");
    if (targetElement) targetElement.textContent = this.targetScore;

    // 更新时间显示
    const timeElement = document.getElementById("remaining-time");
    if (timeElement)
      timeElement.textContent = Math.ceil(Math.max(0, this.timeRemaining));

    // 更新关卡显示
    const levelElement = document.getElementById("current-level");
    if (levelElement) levelElement.textContent = this.currentLevel;
  }

  // 显示关卡完成界面
  showLevelComplete(stars) {
    console.log("🎉 显示关卡完成界面");
    const isFinalLevel = this.currentLevel >= GameConfig.MAX_LEVEL;
    if (isFinalLevel) {
      this.showVictoryScreen();
      return;
    }

    document.getElementById("game-over-title").textContent = "关卡完成";
    document.getElementById("final-score").textContent = this.getLevelScore();
    document.getElementById("final-total-score").textContent =
      GameData.getTotalScore();
    document.getElementById("final-target").textContent = this.targetScore;
    document.getElementById("final-time").textContent = Math.ceil(
      this.timeRemaining
    );

    const finalScoreRow = document.getElementById("final-score-row");
    const finalTargetRow = document.getElementById("final-target-row");
    const finalTimeRow = document.getElementById("final-time-row");
    const finalBalloons = document.getElementById("final-balloons");
    if (finalScoreRow) finalScoreRow.classList.toggle("hidden", isFinalLevel);
    if (finalTargetRow) finalTargetRow.classList.toggle("hidden", isFinalLevel);
    if (finalTimeRow) finalTimeRow.classList.toggle("hidden", isFinalLevel);
    if (finalBalloons) finalBalloons.classList.toggle("hidden", !isFinalLevel);

    // 显示星级
    const starRating = document.getElementById("star-rating");
    starRating.innerHTML = "";
    for (let i = 0; i < 3; i++) {
      const star = document.createElement("span");
      star.className = "star" + (i < stars ? "" : " empty");
      star.textContent = "★";
      starRating.appendChild(star);
    }

    // 显示下一关按钮（关卡完成时）
    const nextButton = document.getElementById("next-level-btn");
    if (nextButton) {
      nextButton.classList.remove("hidden");
      console.log("✅ 下一关按钮已显示");
    }

    // 显示游戏结束界面
    document.getElementById("victory-screen")?.classList.add("hidden");
    document.getElementById("game-over-screen").classList.remove("hidden");
  }

  // 显示通关完成界面（最终关通过）
  showVictoryScreen() {
    document.getElementById("victory-total-score").textContent =
      GameData.getTotalScore();
    document.getElementById("game-over-screen").classList.add("hidden");
    document.getElementById("victory-screen").classList.remove("hidden");
  }

  // 显示游戏结束界面
  showGameOver() {
    console.log("💀 显示游戏失败界面");
    document.getElementById("game-over-title").textContent = "游戏结束";
    document.getElementById("final-score").textContent = this.getLevelScore();
    document.getElementById("final-total-score").textContent =
      GameData.getTotalScore();
    document.getElementById("final-target").textContent = this.targetScore;
    document.getElementById("final-time").textContent = 0;
    document.getElementById("final-score-row")?.classList.remove("hidden");
    document.getElementById("final-target-row")?.classList.remove("hidden");
    document.getElementById("final-time-row")?.classList.remove("hidden");
    document.getElementById("final-balloons")?.classList.add("hidden");

    // 隐藏星级和下一关按钮（游戏失败时）
    document.getElementById("star-rating").innerHTML = "";
    const nextButton = document.getElementById("next-level-btn");
    if (nextButton) {
      nextButton.classList.add("hidden");
      console.log("❌ 下一关按钮已隐藏");
    }

    // 显示游戏结束界面
    document.getElementById("victory-screen")?.classList.add("hidden");
    document.getElementById("game-over-screen").classList.remove("hidden");
  }

  // 更新钩子位置到鸟的鱼竿
  updateHookPosition() {
    const rodPosition = this.bird.getFishingRodPosition();
    this.hook.x = rodPosition.x;
    this.hook.y = rodPosition.y;
    this.hook.endX = rodPosition.x;
    this.hook.endY = rodPosition.y;
  }
}

// 全局游戏实例
let game = null;

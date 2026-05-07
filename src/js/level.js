// 关卡管理器
class LevelManager {
    constructor() {
        this.currentLevel = 1;
        this.currentLevelData = null;
    }

    // 加载关卡
    loadLevel(levelId) {
        this.currentLevel = levelId;

        // 从配置中获取关卡数据
        if (levelId <= GameConfig.LEVELS.length) {
            this.currentLevelData = GameConfig.LEVELS[levelId - 1];
        } else {
            // 程序生成关卡
            this.currentLevelData = this.generateLevel(levelId);
        }

        return this.currentLevelData;
    }

    // 程序生成关卡
    generateLevel(levelId) {
        const baseTime = 120;
        const timeDecrement = Math.floor((levelId - 1) / 5) * 5;
        const items = this.generateRandomItems(levelId);

        return {
            id: levelId,
            name: `黄金矿鸟 ${levelId}`,
            timeLimit: Math.max(baseTime - timeDecrement, 90),
            targetScore: this.calculateTargetScore(levelId, items),
            items
        };
    }

    // 基于道具数量和关卡难度动态计算目标分数
    calculateTargetScore(levelId, items = []) {
        const totalPotential = items.reduce((sum, item) => {
            const itemConfig = GameConfig.ITEMS[item.type];
            if (!itemConfig) return sum;
            return sum + itemConfig.score * item.count;
        }, 0);

        if (totalPotential <= 0) {
            return 300;
        }

        // 难度越高，要求拿到的潜在分值比例越高（与手写关 ~6% 加成一致，整体再难一点点）
        const captureRate = Math.min(0.66 + Math.max(levelId - 10, 0) * 0.012, 0.8);
        const rawTarget = Math.max(300, Math.floor(totalPotential * captureRate));
        return Math.max(300, Math.floor(rawTarget * 1.06));
    }

    // 生成随机道具配置
    generateRandomItems(levelId) {
        const items = [];
        const difficulty = Math.min(levelId / 10, 2);

        // 基础道具 - 每关都有
        items.push({ type: 'GOLD_SMALL', count: Math.max(3, 6 - Math.floor(difficulty * 2)) });
        items.push({ type: 'GOLD_MEDIUM', count: Math.max(1, Math.floor(1 + difficulty * 1.5)) });
        items.push({ type: 'GOLD_LARGE', count: Math.max(1, Math.floor(difficulty + 0.5)) });
        items.push({ type: 'ROCK_TINY', count: Math.floor(2 + difficulty) });
        items.push({ type: 'ROCK_SMALL', count: Math.floor(2 + difficulty * 1.5) });

        // 中级道具 - 2关后出现
        if (levelId >= 2) {
            items.push({ type: 'ROCK_MEDIUM', count: Math.floor(1 + difficulty) });
        }

        // 高级道具 - 4关后出现
        if (levelId >= 4) {
            items.push({ type: 'ROCK_LARGE', count: Math.floor(difficulty * 0.8) });
        }

        // 移动道具 - 3关后出现
        if (levelId >= 3) {
            items.push({ type: 'FISH_SMALL', count: Math.floor(1 + difficulty * 2) });
        }

        // 特殊道具 - 5关后出现
        if (levelId >= 5) {
            items.push({ type: 'DIAMOND', count: Math.floor(1 + difficulty / 2) });
        }

        return items;
    }

    // 获取当前关卡数据
    getCurrentLevelData() {
        return this.currentLevelData;
    }

    // 获取当前关卡ID
    getCurrentLevel() {
        return this.currentLevel;
    }

    // 检查关卡是否完成
    checkLevelComplete(score) {
        return score >= this.currentLevelData.targetScore;
    }

    // 计算星级评价
    calculateStars(score, targetScore) {
        const ratio = score / targetScore;
        if (ratio >= 1.6) return 3;
        if (ratio >= 1.3) return 2;
        if (ratio >= 1.0) return 1;
        return 0;
    }

    // 获取下一关ID
    getNextLevel() {
        return Math.min(this.currentLevel + 1, GameConfig.MAX_LEVEL);
    }

    // 检查是否有下一关
    hasNextLevel() {
        return this.currentLevel < GameConfig.MAX_LEVEL;
    }
}

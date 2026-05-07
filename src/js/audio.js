// 简化的音频管理器
class AudioManager {
    constructor() {
        this.sounds = new Map();
        this.musicVolume = 0.5;
        this.sfxVolume = 0.7;
        this.enabled = true;
        this.backgroundMusic = null;
        this.hasBoundMusicResume = false;
        this.isInitialized = false;
        this.isMusicStarting = false;
    }

    // 初始化音频系统
    init() {
        if (this.isInitialized) return;
        // 由于是原型版本，暂时使用Web Audio API创建简单音效
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSounds();
            this.initBackgroundMusic();
            this.isInitialized = true;
        } catch (e) {
            console.log('音频系统初始化失败，将静音运行');
            this.enabled = false;
        }
    }

    // 初始化背景音乐
    initBackgroundMusic() {
        if (this.backgroundMusic) {
            this.backgroundMusic.pause();
            this.backgroundMusic.src = '';
            this.backgroundMusic = null;
        }

        this.backgroundMusic = new Audio('assets/musics/game.mp3');
        this.backgroundMusic.loop = true;
        this.backgroundMusic.preload = 'auto';
        this.backgroundMusic.volume = this.musicVolume;
        this.playBackgroundMusic();
    }

    // 播放背景音乐
    playBackgroundMusic() {
        if (!this.enabled || !this.backgroundMusic) return;
        if (!this.backgroundMusic.paused || this.isMusicStarting) return;

        this.isMusicStarting = true;

        const playPromise = this.backgroundMusic.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise
            .then(() => {
                this.isMusicStarting = false;
            })
            .catch(() => {
                this.isMusicStarting = false;
                // 浏览器可能阻止自动播放，等待用户首次交互后再播放
                this.bindMusicResumeOnInteraction();
            });
        } else {
            this.isMusicStarting = false;
        }
    }

    // 首次交互后恢复背景音乐
    bindMusicResumeOnInteraction() {
        if (this.hasBoundMusicResume) return;
        this.hasBoundMusicResume = true;

        const resumeMusic = () => {
            this.playBackgroundMusic();
            document.removeEventListener('click', resumeMusic);
            document.removeEventListener('touchstart', resumeMusic);
            document.removeEventListener('keydown', resumeMusic);
            this.hasBoundMusicResume = false;
        };

        document.addEventListener('click', resumeMusic, { once: true });
        document.addEventListener('touchstart', resumeMusic, { once: true });
        document.addEventListener('keydown', resumeMusic, { once: true });
    }

    // 创建音效
    createSounds() {
        // 这里用代码生成简单的音效，避免需要音频文件
        this.sounds.set('hook_fire', this.createFireSound());
        this.sounds.set('hook_catch', this.createCatchSound());
        this.sounds.set('score_gain', this.createScoreSound());
        this.sounds.set('button_click', this.createClickSound());
    }

    // 创建钩子发射音效
    createFireSound() {
        return () => {
            if (!this.enabled) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        };
    }

    // 创建抓取音效
    createCatchSound() {
        return () => {
            if (!this.enabled) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.05);
            oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.15);
            
            gainNode.gain.setValueAtTime(this.sfxVolume * 0.4, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.15);
        };
    }

    // 创建得分音效
    createScoreSound() {
        return () => {
            if (!this.enabled) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(500, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.1);
            oscillator.frequency.exponentialRampToValueAtTime(1000, this.audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.2);
        };
    }

    // 创建按钮点击音效
    createClickSound() {
        return () => {
            if (!this.enabled) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.05);
            
            gainNode.gain.setValueAtTime(this.sfxVolume * 0.2, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.05);
        };
    }

    // 播放音效
    playSound(soundName) {
        const sound = this.sounds.get(soundName);
        if (sound) {
            try {
                sound();
            } catch (e) {
                console.log('播放音效失败:', e);
            }
        }
    }

    // 设置音效音量
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }

    // 设置音乐音量
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.backgroundMusic) {
            this.backgroundMusic.volume = this.musicVolume;
        }
    }

    // 启用/禁用音频
    setEnabled(enabled) {
        this.enabled = enabled;
        if (!this.backgroundMusic) return;

        if (enabled) {
            this.playBackgroundMusic();
        } else {
            this.backgroundMusic.pause();
            this.isMusicStarting = false;
        }
    }
}

// 全局音频管理器实例
let audioManager = null;

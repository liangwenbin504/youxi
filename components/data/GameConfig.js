// 游戏配置管理
class GameConfig {
  constructor(config) {
    // 依赖注入
    this.config = config || window.config || {
      game: {
        subjects: ['chinese', 'math', 'morality', 'english', 'science'],
        grades: [1, 2, 3, 4, 5, 6],
        defaultSubject: 'chinese',
        defaultGrade: 1
      },
      storage: {
        gameConfigKey: 'gameConfig'
      }
    };
    
    // 存储键名
    this.gameConfigKey = this.config.storage.gameConfigKey;
    
    // 游戏配置数据
    this.gameConfig = this.loadGameConfig();
  }
  
  // 检查localStorage是否可用
  isLocalStorageAvailable() {
    try {
      const testKey = '__game_config_test__';
      localStorage.setItem(testKey, testKey);
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      console.warn('localStorage不可用:', e);
      return false;
    }
  }

  // 从本地存储加载游戏配置
  loadGameConfig() {
    try {
      // 总是使用默认游戏配置，确保最新的游戏配置被加载
      return this.getDefaultGameConfig();
    } catch (error) {
      console.error('从本地存储加载游戏配置失败:', error);
      return this.getDefaultGameConfig();
    }
  }
  
  // 获取默认游戏配置
  getDefaultGameConfig() {
    // 默认游戏配置
    return {
      chinese: {
        1: [
          {
            id: '1',
            name: '语文游戏1',
            description: '一年级语文游戏',
            path: 'games/chinese/grade1/game1.html'
          }
        ],
        2: [],
        3: [],
        4: [],
        5: [],
        6: [
          {
            id: 'chinese6_game1',
            name: '只有一个地球',
            description: '《只有一个地球》互动学习游戏',
            path: 'games/chinese/grade6/第一版（只有一个地球）.html'
          },
          {
            id: 'chinese6_game2',
            name: '青山不老',
            description: '《青山不老》闯关练习游戏',
            path: 'games/chinese/grade6/青山不老（最终版）.html'
          },
          {
            id: 'chinese6_game3',
            name: '三黑和土地',
            description: '《三黑和土地》互动学习游戏',
            path: 'games/chinese/grade6/三黑和土地.html'
          },
          {
            id: 'chinese6_game4',
            name: '学写倡议书',
            description: '倡议书写作闯关游戏',
            path: 'games/chinese/grade6/习作：学写倡议书.html'
          },
          {
            id: 'chinese6_game5',
            name: '文言文二则',
            description: '《文言文二则》国学闯关大挑战',
            path: 'games/chinese/grade6/22.文言文二则.html'
          }
        ]
      },
      math: {
        1: [
          {
            id: '1',
            name: '数学游戏1',
            description: '一年级数学游戏',
            path: 'games/math/grade1/game1.html'
          }
        ],
        2: [
          {
            id: 'math2_game1',
            name: '测量小能手',
            description: '长度单位学习游戏',
            path: 'games/math/grade2/测量小能手.html'
          },
          {
            id: 'math2_game2',
            name: '加减闯关王',
            description: '100以内加减法学习游戏',
            path: 'games/math/grade2/加减闯关王.html'
          },
          {
            id: 'math2_game3',
            name: '角的探索家',
            description: '角的初步认识学习游戏',
            path: 'games/math/grade2/角的探索家.html'
          },
          {
            id: 'math2_game4',
            name: '乘法口诀大闯关',
            description: '表内乘法（一）学习游戏',
            path: 'games/math/grade2/乘法口诀大闯关.html'
          },
          {
            id: 'math2_game5',
            name: '观察小达人',
            description: '观察物体学习游戏',
            path: 'games/math/grade2/观察小达人.html'
          },
          {
            id: 'math2_game6',
            name: '乘法应用小能手',
            description: '表内乘法（二）学习游戏',
            path: 'games/math/grade2/乘法应用小能手.html'
          },
          {
            id: 'math2_game7',
            name: '时间小管家',
            description: '认识时间学习游戏',
            path: 'games/math/grade2/时间小管家.html'
          },
          {
            id: 'math2_game8',
            name: '搭配小达人',
            description: '数学广角（搭配一）学习游戏',
            path: 'games/math/grade2/搭配小达人.html'
          },
          {
            id: 'math2_game9',
            name: '数学大闯关',
            description: '总复习学习游戏',
            path: 'games/math/grade2/数学大闯关.html'
          }
        ],
        3: [],
        4: [],
        5: [],
        6: []
      },
      morality: {
        1: [],
        2: [],
        3: [],
        4: [],
        5: [],
        6: []
      },
      english: {
        1: [
          {
            id: '1',
            name: '英语游戏1',
            description: '一年级英语游戏',
            path: 'games/english/grade1/game1.html'
          }
        ],
        2: [],
        3: [],
        4: [],
        5: [],
        6: []
      },
      science: {
        1: [],
        2: [],
        3: [],
        4: [],
        5: [],
        6: []
      }
    };
  }
  
  // 保存游戏配置到本地存储
  saveGameConfig() {
    try {
      // 检查localStorage是否可用
      if (!this.isLocalStorageAvailable()) {
        console.warn('localStorage不可用，无法保存游戏配置');
        return false;
      }
      localStorage.setItem(this.gameConfigKey, JSON.stringify(this.gameConfig));
      return true;
    } catch (error) {
      console.error('保存游戏配置到本地存储失败:', error);
      return false;
    }
  }
  
  // 根据学科和年级获取游戏列表
  getGamesBySubjectAndGrade(subject, grade) {
    try {
      // 确保subject和grade有效
      if (!subject || !grade) {
        console.error('学科或年级参数无效:', { subject, grade });
        return [];
      }
      
      // 确保游戏配置存在
      if (!this.gameConfig) {
        console.error('游戏配置未初始化');
        this.gameConfig = this.getDefaultGameConfig();
      }
      
      // 确保学科配置存在
      if (!this.gameConfig[subject]) {
        console.error('学科配置不存在:', subject);
        return [];
      }
      
      // 将grade转换为数字类型，确保能正确访问游戏配置
      const gradeNum = parseInt(grade);
      if (isNaN(gradeNum)) {
        console.error('年级转换失败:', grade);
        return [];
      }
      
      // 确保年级配置存在，不存在则返回空数组
      // 注意：不能使用!this.gameConfig[subject][gradeNum]，因为空数组是falsy的
      if (this.gameConfig[subject][gradeNum] == null) {
        console.log('年级配置不存在，返回空数组:', { subject, gradeNum });
        return [];
      }
      
      // 返回游戏列表，确保是数组
      const games = this.gameConfig[subject][gradeNum];
      return Array.isArray(games) ? games : [];
    } catch (error) {
      console.error('根据学科和年级获取游戏列表失败:', error);
      return [];
    }
  }
  
  // 根据游戏ID获取游戏信息
  getGameById(subject, grade, gameId) {
    try {
      const games = this.getGamesBySubjectAndGrade(subject, grade);
      return games.find(game => game.id === gameId) || null;
    } catch (error) {
      console.error('根据游戏ID获取游戏信息失败:', error);
      return null;
    }
  }
  
  // 添加游戏
  addGame(subject, grade, game) {
    try {
      if (!this.gameConfig[subject]) {
        this.gameConfig[subject] = {};
      }
      if (!this.gameConfig[subject][grade]) {
        this.gameConfig[subject][grade] = [];
      }
      
      // 检查游戏是否已存在
      const existingGame = this.gameConfig[subject][grade].find(g => g.id === game.id);
      if (existingGame) {
        return false;
      }
      
      this.gameConfig[subject][grade].push(game);
      return this.saveGameConfig();
    } catch (error) {
      console.error('添加游戏失败:', error);
      return false;
    }
  }
  
  // 更新游戏信息
  updateGame(subject, grade, game) {
    try {
      if (!this.gameConfig[subject] || !this.gameConfig[subject][grade]) {
        return false;
      }
      
      const gameIndex = this.gameConfig[subject][grade].findIndex(g => g.id === game.id);
      if (gameIndex === -1) {
        return false;
      }
      
      this.gameConfig[subject][grade][gameIndex] = game;
      return this.saveGameConfig();
    } catch (error) {
      console.error('更新游戏信息失败:', error);
      return false;
    }
  }
  
  // 删除游戏
  deleteGame(subject, grade, gameId) {
    try {
      if (!this.gameConfig[subject] || !this.gameConfig[subject][grade]) {
        return false;
      }
      
      const initialLength = this.gameConfig[subject][grade].length;
      this.gameConfig[subject][grade] = this.gameConfig[subject][grade].filter(g => g.id !== gameId);
      
      if (this.gameConfig[subject][grade].length < initialLength) {
        return this.saveGameConfig();
      }
      return false;
    } catch (error) {
      console.error('删除游戏失败:', error);
      return false;
    }
  }
  
  // 获取所有学科
  getSubjects() {
    return this.config.game.subjects;
  }
  
  // 获取所有年级
  getGrades() {
    return this.config.game.grades;
  }
  
  // 获取默认学科
  getDefaultSubject() {
    return this.config.game.defaultSubject;
  }
  
  // 获取默认年级
  getDefaultGrade() {
    return this.config.game.defaultGrade;
  }
  
  // 获取学科中文名称
  getSubjectName(subject) {
    const subjectNames = {
      chinese: '语文',
      math: '数学',
      morality: '品德',
      english: '英语',
      science: '科学'
    };
    return subjectNames[subject] || subject;
  }
  
  // 导入游戏配置
  importGameConfig(config) {
    try {
      // 验证游戏配置格式
      if (!config || typeof config !== 'object') {
        throw new Error('无效的游戏配置格式');
      }
      
      this.gameConfig = config;
      return this.saveGameConfig();
    } catch (error) {
      console.error('导入游戏配置失败:', error);
      return false;
    }
  }
  
  // 导出游戏配置
  exportGameConfig() {
    try {
      const data = {
        gameConfig: this.gameConfig,
        exportDate: new Date().toISOString(),
        version: '1.0'
      };
      
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `game_config_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      return { success: true };
    } catch (error) {
      throw new Error('导出游戏配置失败：' + error.message);
    }
  }
  
  // 重置游戏配置
  resetGameConfig() {
    try {
      this.gameConfig = this.getDefaultGameConfig();
      return this.saveGameConfig();
    } catch (error) {
      console.error('重置游戏配置失败:', error);
      return false;
    }
  }
}

// 创建游戏配置管理器实例
const gameConfigManager = new GameConfig();

// 导出游戏配置管理器实例
if (typeof module !== 'undefined' && module.exports) {
  module.exports = gameConfigManager;
} else if (typeof window !== 'undefined') {
  window.gameConfigManager = gameConfigManager;
  // 兼容旧的gameConfig全局变量
  window.gameConfig = gameConfigManager.gameConfig;
}
// 应用入口文件
class App {
  constructor() {
    // 初始化应用
    this.init();
  }
  
  // 初始化应用
  init() {
    console.log('应用初始化开始...');
    
    // 确保配置文件已加载
    this.waitForConfig().then(() => {
      // 初始化核心组件
      this.initCoreComponents();
      
      // 初始化路由
      this.initRouter();
      
      // 根据当前页面加载对应的组件
      this.loadComponents();
      
      console.log('应用初始化完成');
    }).catch(error => {
      console.error('应用初始化失败:', error);
    });
  }
  
  // 等待配置文件加载
  waitForConfig() {
    return new Promise((resolve) => {
      if (window.config) {
        resolve();
      } else {
        // 配置文件未加载，使用默认配置
        window.config = {
          storage: {
            userKey: 'currentUser'
          }
        };
        resolve();
      }
    });
  }
  
  // 初始化路由
  initRouter() {
    if (window.router) {
      window.router.init();
    } else {
      console.warn('路由未初始化，创建默认路由实例');
      // 如果路由未初始化，创建一个简单的路由检查
      this.simpleLoginCheck();
    }
  }
  
  // 简单的登录检查
  simpleLoginCheck() {
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage === 'index.html') {
      const currentUser = localStorage.getItem('currentUser');
      if (!currentUser) {
        window.location.href = 'login.html';
      }
    }
  }
  
  // 初始化核心组件
  initCoreComponents() {
    console.log('初始化核心组件...');
    
    // 获取配置
    const config = window.config;
    
    // 初始化验证器
    if (typeof Validator !== 'undefined') {
      window.validator = new Validator(config);
      console.log('验证器初始化完成');
    } else {
      console.warn('Validator类未找到，使用基本验证逻辑');
      // 创建一个简单的验证器，提供基本的验证功能
      window.validator = {
        validateIdCard: (idCard) => /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(idCard),
        validateName: (name) => /^[\u4e00-\u9fa5]{2,20}$/.test(name),
        validateLoginData: (data) => {
          if (!data.idCard || !data.name) {
            return { valid: false, errors: ['请输入完整的身份证号和姓名'] };
          }
          if (!/(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(data.idCard)) {
            return { valid: false, errors: ['身份证号格式不正确'] };
          }
          if (!/^[\u4e00-\u9fa5]{2,20}$/.test(data.name)) {
            return { valid: false, errors: ['姓名格式不正确'] };
          }
          return { valid: true };
        }
      };
    }
    
    // 初始化存储管理器
    if (typeof Storage !== 'undefined') {
      window.storageManager = new Storage(config);
      console.log('存储管理器初始化完成');
    } else {
      console.warn('Storage类未找到，使用localStorage直接操作');
    }
    
    // 初始化评分系统
    if (typeof Scoring !== 'undefined') {
      window.scoringSystem = new Scoring(config);
      console.log('评分系统初始化完成');
    } else {
      console.warn('Scoring类未找到，跳过评分系统初始化');
    }
    
    // 初始化学生数据管理器
    if (typeof StudentManager !== 'undefined') {
      // 确保只初始化一次
      if (!window.studentManager) {
        window.studentManager = new StudentManager(config, window.validator);
        // 兼容旧的studentDB实例
        window.studentDB = window.studentManager;
        console.log('学生数据管理器初始化完成');
      }
    } else {
      console.error('StudentManager类未找到，无法初始化学生数据管理器');
      // 创建一个简单的学生管理器，提供基本功能
      window.studentManager = {
        students: [],
        getStudentCount: () => 0,
        findStudent: (idCard, name) => null
      };
      window.studentDB = window.studentManager;
    }
    
    // 初始化游戏配置管理器
    if (typeof GameConfig !== 'undefined') {
      window.gameConfigManager = new GameConfig(config);
      // 兼容旧的gameConfig全局变量
      window.gameConfig = window.gameConfigManager.gameConfig;
      console.log('游戏配置管理器初始化完成');
    } else {
      console.warn('GameConfig类未找到，跳过游戏配置管理器初始化');
    }
    
    // 初始化数据导入器
    if (typeof DataImporter !== 'undefined') {
      window.dataImporter = new DataImporter(config, window.studentManager, window.gameConfigManager);
      console.log('数据导入器初始化完成');
    } else {
      console.warn('DataImporter类未找到，跳过数据导入器初始化');
    }
    
    console.log('核心组件初始化完成');
  }
  
  // 根据当前页面加载对应的组件
  loadComponents() {
    const currentPage = window.location.pathname.split('/').pop();
    
    console.log('当前页面:', currentPage);
    
    switch (currentPage) {
      case 'login.html':
        // 加载登录组件
        this.loadLoginComponents();
        break;
      case 'control.html':
        // 加载控制页面组件
        this.loadControlComponents();
        break;
      case 'index.html':
        // 加载主页面组件
        this.loadMainComponents();
        break;
      default:
        console.warn('未知页面:', currentPage);
        // 如果是游戏页面，无需特殊加载
        break;
    }
  }
  
  // 加载登录组件
  loadLoginComponents() {
    console.log('加载登录组件...');
    
    // 检查是否已加载登录组件
    if (typeof LoginManager !== 'undefined') {
      // 准备依赖项
      const config = window.config;
      const validator = window.validator;
      const studentManager = window.studentManager || window.studentDB;
      const dataImporter = window.dataImporter;
      
      // 初始化登录管理器并注入依赖
      new LoginManager(config, validator, studentManager, dataImporter);
    } else {
      console.warn('LoginManager未定义，使用默认登录逻辑');
      this.defaultLoginLogic();
    }
  }
  
  // 默认登录逻辑
  defaultLoginLogic() {
    // 这里可以添加一些简单的登录逻辑，以便在组件未加载时使用
    console.log('使用默认登录逻辑');
  }
  
  // 加载主页面组件
  loadMainComponents() {
    console.log('加载主页面组件...');
    
    // 检查是否已加载游戏选择组件
    if (typeof GameSelector !== 'undefined') {
      // 准备依赖项
      const config = window.config;
      const loginManager = window.LoginManager;
      const gameConfigManager = window.gameConfigManager;
      const storageManager = window.storageManager;
      const scoringSystem = window.scoringSystem;
      
      // 初始化游戏选择器并注入依赖
      new GameSelector(config, loginManager, gameConfigManager, storageManager, scoringSystem);
    } else {
      console.warn('GameSelector未定义，使用默认主页面逻辑');
      this.defaultMainLogic();
    }
  }
  
  // 默认主页面逻辑
  defaultMainLogic() {
    // 这里可以添加一些简单的主页面逻辑，以便在组件未加载时使用
    console.log('使用默认主页面逻辑');
  }
  
  // 加载控制页面组件
  loadControlComponents() {
    console.log('加载控制页面组件...');
    
    // 检查是否已加载登录组件
    if (typeof LoginManager !== 'undefined') {
      // 准备依赖项
      const config = window.config;
      const validator = window.validator;
      const studentManager = window.studentManager || window.studentDB;
      const dataImporter = window.dataImporter;
      
      // 初始化登录管理器并注入依赖
      new LoginManager(config, validator, studentManager, dataImporter);
    } else {
      console.warn('LoginManager未定义，使用默认控制页面逻辑');
      this.defaultControlLogic();
    }
  }
  
  // 默认控制页面逻辑
  defaultControlLogic() {
    // 这里可以添加一些简单的控制页面逻辑，以便在组件未加载时使用
    console.log('使用默认控制页面逻辑');
  }
}

// 页面加载完成后初始化应用
window.addEventListener('DOMContentLoaded', () => {
  new App();
});

// 导出App类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = App;
} else if (typeof window !== 'undefined') {
  window.App = App;
}
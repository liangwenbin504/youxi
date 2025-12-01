// 路由管理文件
class Router {
  constructor() {
    // 路由配置
    this.routes = {
      'login.html': 'login',
      'control.html': 'control',
      'index.html': 'main'
    };
    
    // 配置文件
    this.config = window.config || {
      storage: {
        userKey: 'currentUser'
      }
    };
  }
  
  // 初始化路由
  init() {
    // 监听页面跳转事件
    window.addEventListener('popstate', () => {
      this.handleRouteChange();
    });
    
    // 初始化当前路由
    this.handleRouteChange();
  }
  
  // 处理路由变化
  handleRouteChange() {
    const currentPage = window.location.pathname.split('/').pop();
    const route = this.routes[currentPage];
    
    console.log('当前路由:', currentPage, '路由类型:', route);
    
    if (route === 'main') {
      // 检查登录状态
      this.checkLogin();
    } else if (route === 'control') {
      // 控制页面可以直接访问
      console.log('访问控制页面');
    }
  }
  
  // 检查登录状态
  checkLogin() {
    const currentUser = localStorage.getItem(this.config.storage.userKey);
    if (!currentUser) {
      // 未登录，跳转到登录页面
      this.navigate('login.html');
    }
  }
  
  // 页面导航
  navigate(path) {
    window.location.href = path;
  }
  
  // 检查是否已登录
  isLoggedIn() {
    const currentUser = localStorage.getItem(this.config.storage.userKey);
    return !!currentUser;
  }
  
  // 获取当前用户
  getCurrentUser() {
    const currentUser = localStorage.getItem(this.config.storage.userKey);
    return currentUser ? JSON.parse(currentUser) : null;
  }
  
  // 退出登录
  logout() {
    localStorage.removeItem(this.config.storage.userKey);
    this.navigate('login.html');
  }
}

// 创建路由实例
const router = new Router();

// 导出路由实例
if (typeof module !== 'undefined' && module.exports) {
  module.exports = router;
} else if (typeof window !== 'undefined') {
  window.router = router;
}
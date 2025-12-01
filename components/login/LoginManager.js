// 登录逻辑管理
class LoginManager {
  constructor(config, validator, studentManager, dataImporter) {
    // 依赖注入
    this.config = config || window.config || {
      admin: {
        username: 'liangwenbin504',
        password: '@Liangwenbin123'
      },
      storage: {
        userKey: 'currentUser'
      }
    };
    this.validator = validator || window.validator;
    this.studentManager = studentManager || window.studentManager || window.studentDB;
    this.dataImporter = dataImporter || window.dataImporter;
    
    // 用户登录表单元素
    this.userLoginForm = document.getElementById('userLoginForm');
    this.userIdCardInput = document.getElementById('userIdCard');
    this.userNameInput = document.getElementById('userName');
    
    // 控制登录表单元素
    this.controlLoginForm = document.getElementById('controlLoginForm');
    this.adminUsernameInput = document.getElementById('adminUsername');
    this.adminPasswordInput = document.getElementById('adminPassword');
    
    // 数据导入相关元素
    this.excelFileInput = document.getElementById('excelFile');
    this.importBtn = document.getElementById('importBtn');
    
    // 初始化错误消息元素
    this.initErrorMessage();
    
    // 固定的管理员账号信息
    this.adminCredentials = this.config.admin;
    
    // 初始化事件监听器
    this.initEventListeners();
    
    // 初始化导入状态标志
    this.importInProgress = false;
    
    // 初始化加载状态标志
    this.loading = false;
  }
  
  // 初始化错误消息元素
  initErrorMessage() {
    // 尝试获取现有的错误消息元素
    this.errorMessage = document.getElementById('errorMessage');
    
    // 如果不存在，则创建并添加到DOM中
    if (!this.errorMessage) {
      this.errorMessage = document.createElement('div');
      this.errorMessage.id = 'errorMessage';
      this.errorMessage.className = 'error-message';
      
      // 尝试将错误消息元素添加到表单容器中
      const loginContainer = document.querySelector('.login-container');
      if (loginContainer) {
        loginContainer.appendChild(this.errorMessage);
      } else {
        // 如果找不到登录容器，则添加到body末尾
        document.body.appendChild(this.errorMessage);
      }
    }
  }
  
  // 显示加载状态
  showLoading() {
    this.loading = true;
    this.errorMessage.textContent = '正在查询...';
    this.errorMessage.className = 'success-message';
    
    // 禁用登录按钮，防止重复提交
    const loginButton = this.userLoginForm ? this.userLoginForm.querySelector('button[type="submit"]') : null;
    if (loginButton) {
      loginButton.disabled = true;
      loginButton.textContent = '登录中...';
    }
  }
  
  // 隐藏加载状态
  hideLoading() {
    this.loading = false;
    
    // 启用登录按钮
    const loginButton = this.userLoginForm ? this.userLoginForm.querySelector('button[type="submit"]') : null;
    if (loginButton) {
      loginButton.disabled = false;
      loginButton.textContent = '登录';
    }
  }
  
  // 初始化事件监听器
  initEventListeners() {
    // 确保DOM元素加载完成后再绑定事件
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.bindEvents());
    } else {
      this.bindEvents();
    }
  }
  
  // 将事件绑定逻辑提取到单独的方法
  bindEvents() {
    // 重新获取DOM元素，确保元素已加载
    this.userLoginForm = document.getElementById('userLoginForm');
    this.userIdCardInput = document.getElementById('userIdCard');
    this.userNameInput = document.getElementById('userName');
    this.controlLoginForm = document.getElementById('controlLoginForm');
    this.adminUsernameInput = document.getElementById('adminUsername');
    this.adminPasswordInput = document.getElementById('adminPassword');
    this.excelFileInput = document.getElementById('excelFile');
    this.importBtn = document.getElementById('importBtn');
    
    // 用户登录表单提交事件
    if (this.userLoginForm) {
      this.userLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleUserLogin();
      });
    } else {
      console.warn('用户登录表单未找到');
    }
    
    // 控制登录表单提交事件
    if (this.controlLoginForm) {
      this.controlLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleControlLogin();
      });
    }
    
    // 导入Excel按钮点击事件
    if (this.importBtn) {
      this.importBtn.addEventListener('click', async (e) => {
        // 防止事件冒泡和默认行为
        e.preventDefault();
        e.stopPropagation();
        
        // 禁用按钮，防止重复点击
        this.importBtn.disabled = true;
        this.importBtn.textContent = '导入中...';
        
        try {
            await this.importExcel();
        } finally {
            // 无论成功失败都恢复按钮状态
            setTimeout(() => {
                this.importBtn.disabled = false;
                this.importBtn.textContent = '导入Excel';
            }, 500);
        }
      });
    }
    
    // 添加输入验证监听器
    this.addInputValidationListeners();
  }
  
  // 处理用户登录
  handleUserLogin() {
    try {
      // 检查必要的DOM元素是否存在
      if (!this.userIdCardInput || !this.userNameInput) {
        this.userIdCardInput = document.getElementById('userIdCard');
        this.userNameInput = document.getElementById('userName');
        if (!this.userIdCardInput || !this.userNameInput) {
          console.error('登录表单元素未找到');
          this.showError('登录表单初始化失败，请刷新页面重试');
          return;
        }
      }
      
      // 检查studentManager是否存在
      if (!this.studentManager) {
        this.studentManager = window.studentManager || window.studentDB;
        if (!this.studentManager) {
          console.error('学生管理器未初始化');
          this.showError('系统初始化失败，请刷新页面重试');
          return;
        }
      }
      
      // 检查学生数据数量
      const studentCount = this.studentManager.getStudentCount();
      if (studentCount === 0) {
        console.error('学生数据为空，无法进行登录验证');
        this.showError('学生数据未导入，请先导入mingdan.xlsx文件');
        return;
      }
      
      const idCard = this.userIdCardInput.value.trim();
      const name = this.userNameInput.value.trim();
      
      // 清除可能存在的错误状态
      this.clearErrorStates();
      
      // 验证登录数据
      if (!idCard || !name) {
        this.showError('请输入完整的身份证号和姓名');
        return;
      }
      
      // 进行格式验证
      let validationError = null;
      if (this.validator) {
        // 使用validator进行完整验证
        const loginData = { idCard, name };
        const validationResult = this.validator.validateLoginData(loginData);
        if (!validationResult.valid) {
          validationError = validationResult.errors[0];
        }
      } else {
        // 基本验证：身份证号格式（15位或18位数字）
        const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
        if (!idCardRegex.test(idCard)) {
          validationError = '身份证号格式不正确';
        }
        
        // 基本验证：姓名格式（2-20个中文字符）
        const nameRegex = /^[\u4e00-\u9fa5]{2,20}$/;
        if (!nameRegex.test(name)) {
          validationError = '姓名格式不正确';
        }
      }
      
      if (validationError) {
        this.showError(validationError);
        return;
      }
      
      // 显示加载状态
      this.showLoading();
      
      // 使用异步方式处理查询，避免阻塞UI
      setTimeout(() => {
        try {
          // 验证用户是否存在
          const student = this.findStudent(idCard, name);
          
          // 隐藏加载状态
          this.hideLoading();
          
          if (student) {
            try {
              // 创建完整的登录状态对象
              const userData = { ...student, type: 'user' };
              
              // 保存用户信息到本地存储
              localStorage.setItem(this.config.storage.userKey, JSON.stringify(userData));
              localStorage.setItem('lastLoginTime', new Date().toISOString());
              localStorage.setItem('loginStatus', JSON.stringify({
                isAuthenticated: true,
                authType: 'user',
                timestamp: new Date().toISOString()
              }));
              
              // 显示成功消息
              this.showSuccess('登录成功，正在跳转...');
              
              // 安全跳转 - 使用定时器确保所有存储操作完成
              setTimeout(() => {
                  // 清除可能存在的表单自动提交事件
                  if (this.userLoginForm) {
                    this.userLoginForm.removeEventListener('submit', () => {});
                  }
                  // 执行页面跳转
                  window.location.href = 'index.html';
              }, 500); // 缩短跳转延迟，提升用户体验
            } catch (storageError) {
              console.error('保存登录状态失败:', storageError);
              this.showError('登录状态保存失败，请刷新页面后重试');
            }
          } else {
            this.showError('身份证号或姓名不匹配，请确认输入');
          }
        } catch (error) {
          // 隐藏加载状态
          this.hideLoading();
          console.error('用户登录过程发生错误:', error);
          this.showError('登录过程中发生错误，请重试');
        }
      }, 300); // 缩短处理延迟，提升响应速度
    } catch (error) {
      // 隐藏加载状态
      this.hideLoading();
      console.error('用户登录过程发生错误:', error);
      this.showError('登录过程中发生错误，请重试');
    }
  }
  
  // 处理控制登录
  handleControlLogin() {
    try {
      const username = this.adminUsernameInput.value;
      const password = this.adminPasswordInput.value;
      
      // 清除可能存在的错误状态
      this.clearErrorStates();
      
      // 验证登录数据
      const loginData = { username, password };
      const validationResult = this.validator ? this.validator.validateAdminLoginData(loginData) : { valid: true };
      
      if (!validationResult.valid) {
        this.showError(validationResult.errors[0]);
        return;
      }
      
      // 验证固定的管理员账号密码
      if (username === this.adminCredentials.username && 
          password === this.adminCredentials.password) {
          
        // 确保导入操作已完成
        if (this.importInProgress) {
          this.showError('数据导入操作正在进行，请等待完成后再登录');
          return;
        }
        
        // 验证studentManager是否可用（确保数据导入正常）
        if (!this.studentManager) {
          this.showError('学生数据库未初始化，请刷新页面后重试');
          return;
        }
        
        // 创建登录状态对象
        const loginState = {
          username: username,
          type: 'admin',
          loginTime: new Date().toISOString(),
          importStatus: 'completed' // 明确标记导入状态
        };
        
        // 保存管理员信息到本地存储
        localStorage.setItem(this.config.storage.userKey, JSON.stringify(loginState));
        localStorage.setItem('lastLoginTime', new Date().toISOString());
        localStorage.setItem('loginStatus', JSON.stringify({
          isAuthenticated: true,
          authType: 'admin',
          timestamp: new Date().toISOString()
        }));
        
        // 安全跳转 - 使用定时器延迟跳转，确保所有存储操作完成
        setTimeout(() => {
            // 清除可能存在的表单自动提交事件
            if (this.controlLoginForm) {
              this.controlLoginForm.removeEventListener('submit', () => {});
            }
            // 执行页面跳转
            window.location.href = 'index.html';
        }, 300);
      } else {
        this.showError('用户名或密码不正确');
      }
    } catch (error) {
      console.error('登录过程中发生错误:', error);
      this.showError('登录过程中发生错误，请重试');
    }
  }
  
  // 根据身份证号和姓名查找学生
  findStudent(idCard, name) {
    try {
      // 检查studentManager是否可用
      if (!this.studentManager) {
        this.studentManager = window.studentManager || window.studentDB;
        if (!this.studentManager) {
          console.error('学生管理器未初始化');
          throw new Error('学生管理器未初始化');
        }
      }
      
      // 检查studentManager是否有findStudent方法
      if (typeof this.studentManager.findStudent !== 'function') {
        console.error('学生管理器缺少findStudent方法');
        throw new Error('学生管理器功能异常');
      }
      
      // 调用studentManager的findStudent方法
      const student = this.studentManager.findStudent(idCard, name);
      
      // 记录查找结果
      if (student) {
        console.log('找到匹配的学生:', student);
      } else {
        console.log('未找到匹配的学生:', { idCard, name });
      }
      
      return student;
    } catch (error) {
      console.error('查找学生失败:', error);
      throw error; // 抛出错误，让调用者处理
    }
  }
  
  // 导入Excel数据
  async importExcel() {
    // 防止重复导入
    if (this.importInProgress) {
        return;
    }
    
    const file = this.excelFileInput.files[0];
    
    if (!file) {
        this.showError('请选择要导入的Excel文件');
        return;
    }
    
    // 检查文件类型
    const fileType = file.name.split('.').pop().toLowerCase();
    if (fileType !== 'xlsx' && fileType !== 'xls') {
        this.showError('请选择有效的Excel文件(.xlsx或.xls格式)');
        return;
    }
    
    this.importInProgress = true;
    
    try {
        let result;
        if (this.dataImporter) {
            // 使用依赖注入的dataImporter
            result = await this.dataImporter.importExcel(file, 'students');
        } else if (this.studentManager && this.studentManager.importFromExcel) {
            // 回退到studentManager的导入方法
            result = await this.studentManager.importFromExcel(file);
        } else {
            throw new Error('数据导入组件未初始化');
        }
        
        console.log('导入结果:', result);
        if (result && result.success) {
            this.showSuccess(`导入成功！新增: ${result.addedCount || 0}, 更新: ${result.updatedCount || 0}, 总计: ${result.totalCount || 0}`);
        } else {
            this.showError(`导入失败：${result?.message || '未知错误'}`);
        }
    } catch (error) {
        console.error('导入Excel时出错：', error);
        this.showError('导入失败: ' + (error.message || '未知错误'));
    } finally {
        // 清空文件选择
        this.excelFileInput.value = '';
        this.importInProgress = false;
    }
  }
  
  // 添加输入验证监听器
  addInputValidationListeners() {
    // 用户登录表单验证
    if (this.userIdCardInput) {
      this.userIdCardInput.addEventListener('input', () => {
        const value = this.userIdCardInput.value.trim();
        if (value && this.validator && !this.validator.validateIdCard(value)) {
          this.showInputError(this.userIdCardInput, '身份证号格式不正确');
        } else {
          this.clearInputError(this.userIdCardInput);
        }
      });
    }
    
    if (this.userNameInput) {
      this.userNameInput.addEventListener('input', () => {
        const value = this.userNameInput.value.trim();
        if (value && this.validator && !this.validator.validateName(value)) {
          this.showInputError(this.userNameInput, '姓名格式不正确');
        } else {
          this.clearInputError(this.userNameInput);
        }
      });
    }
  }
  
  // 显示输入框特定的错误信息
  showInputError(inputElement, message) {
    // 清除现有的错误消息
    this.clearInputError(inputElement);
    
    // 创建错误消息元素
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message small';
    errorElement.textContent = message;
    errorElement.style.marginTop = '5px';
    
    // 在输入框后插入错误消息
    inputElement.parentNode.appendChild(errorElement);
    
    // 添加输入框错误样式
    inputElement.classList.add('error');
  }
  
  // 清除输入框错误信息
  clearInputError(inputElement) {
    // 查找并移除错误消息元素
    const existingError = inputElement.parentNode.querySelector('.error-message');
    if (existingError) {
        inputElement.parentNode.removeChild(existingError);
    }
    
    // 移除输入框错误样式
    inputElement.classList.remove('error');
  }
  
  // 清除错误状态
  clearErrorStates() {
    // 清除错误消息
    if (this.errorMessage) {
        this.errorMessage.textContent = '';
        this.errorMessage.className = 'error-message';
    }
    
    // 清除表单错误消息
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(el => {
        el.textContent = '';
        el.className = 'error-message';
    });
    
    // 清除输入框错误样式
    const errorInputs = document.querySelectorAll('.error');
    errorInputs.forEach(input => {
        input.classList.remove('error');
    });
  }
  
  // 显示错误消息
  showError(message) {
    this.errorMessage.textContent = message;
    this.errorMessage.className = 'error-message';
    
    // 添加更明显的样式
    this.errorMessage.style.padding = '15px';
    this.errorMessage.style.margin = '15px 0';
    this.errorMessage.style.backgroundColor = '#f8d7da';
    this.errorMessage.style.color = '#721c24';
    this.errorMessage.style.border = '1px solid #f5c6cb';
    this.errorMessage.style.borderRadius = '4px';
    this.errorMessage.style.fontWeight = 'bold';
    this.errorMessage.style.fontSize = '16px';
    this.errorMessage.style.textAlign = 'center';
    
    // 添加动画效果
    this.errorMessage.style.opacity = '0';
    this.errorMessage.style.transition = 'opacity 0.3s ease';
    
    setTimeout(() => {
      this.errorMessage.style.opacity = '1';
    }, 10);
  }
  
  // 显示成功消息
  showSuccess(message) {
    this.errorMessage.textContent = message;
    this.errorMessage.className = 'success-message';
    
    // 添加更明显的样式
    this.errorMessage.style.padding = '15px';
    this.errorMessage.style.margin = '15px 0';
    this.errorMessage.style.backgroundColor = '#d4edda';
    this.errorMessage.style.color = '#155724';
    this.errorMessage.style.border = '1px solid #c3e6cb';
    this.errorMessage.style.borderRadius = '4px';
    this.errorMessage.style.fontWeight = 'bold';
    this.errorMessage.style.fontSize = '16px';
    this.errorMessage.style.textAlign = 'center';
    
    // 添加动画效果
    this.errorMessage.style.opacity = '0';
    this.errorMessage.style.transition = 'opacity 0.3s ease';
    
    setTimeout(() => {
        this.errorMessage.style.opacity = '1';
    }, 10);
    
    // 3秒后清除成功消息
    setTimeout(() => {
        this.errorMessage.style.opacity = '0';
        setTimeout(() => {
            this.errorMessage.textContent = '';
            this.errorMessage.className = 'error-message';
        }, 300);
    }, 3000);
  }
  
  // 获取当前用户信息
  static getCurrentUser() {
    const config = window.config || {
      storage: {
        userKey: 'currentUser'
      }
    };
    const user = localStorage.getItem(config.storage.userKey);
    return user ? JSON.parse(user) : null;
  }
  
  // 清除当前用户信息（退出登录）
  static clearCurrentUser() {
    const config = window.config || {
      storage: {
        userKey: 'currentUser'
      }
    };
    localStorage.removeItem(config.storage.userKey);
    localStorage.removeItem('lastLoginTime');
  }
}

// 导出LoginManager类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LoginManager;
} else if (typeof window !== 'undefined') {
  window.LoginManager = LoginManager;
}
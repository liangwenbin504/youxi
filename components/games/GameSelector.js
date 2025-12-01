// 游戏选择组件
class GameSelector {
  constructor(config, loginManager, gameConfigManager, storageManager, scoringSystem) {
    // 依赖注入
    this.config = config || window.config || {};
    this.loginManager = loginManager || window.LoginManager;
    this.gameConfigManager = gameConfigManager || window.gameConfigManager;
    this.storageManager = storageManager || window.storageManager;
    this.scoringSystem = scoringSystem || window.scoringSystem;
    
    // 当前状态
    this.currentUser = null;
    this.currentGame = null;
    this.gameStartTime = null;
    
    // 初始化组件
    this.init();
  }
  
  // 初始化组件
  init() {
    console.log('GameSelector初始化开始...');
    
    // 获取当前用户信息
    this.currentUser = this.loginManager.getCurrentUser();
    
    // 初始化用户信息显示
    this.displayUserInfo();
    
    // 绑定退出登录事件
    this.bindLogoutEvent();
    
    // 绑定学科和年级选择事件
    this.bindSubjectGradeEvents();
    
    // 绑定返回按钮事件
    this.bindBackEvent();
    
    // 绑定查看学习记录事件
    this.bindViewRecordsEvent();
    
    // 监听游戏完成事件
    this.listenGameComplete();
    
    console.log('GameSelector初始化完成');
  }
  
  // 显示当前用户信息
  displayUserInfo() {
    const userInfo = document.getElementById('userInfo');
    if (userInfo && this.currentUser) {
      if (this.currentUser.type === 'admin') {
        userInfo.textContent = `欢迎，${this.currentUser.username} 管理员`;
      } else {
        userInfo.textContent = `欢迎，${this.currentUser.name || '同学'} 同学`;
      }
    }
  }
  
  // 绑定退出登录事件
  bindLogoutEvent() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        if (confirm('确定要退出登录吗？')) {
          this.loginManager.clearCurrentUser();
          window.location.href = 'login.html';
        }
      });
    }
  }
  
  // 绑定学科和年级选择事件
  bindSubjectGradeEvents() {
    console.log('开始绑定学科和年级选择事件');
    
    // 确保gameConfigManager存在
    if (!this.gameConfigManager) {
      console.error('gameConfigManager未初始化，无法获取学科列表');
      return;
    }
    
    // 获取所有学科
    const subjects = this.gameConfigManager.getSubjects();
    if (!Array.isArray(subjects) || subjects.length === 0) {
      console.error('获取学科列表失败或学科列表为空');
      return;
    }
    
    subjects.forEach(subject => {
      console.log(`处理学科: ${subject}`);
      
      const gradeSelect = document.getElementById(`${subject}Grade`);
      if (!gradeSelect) {
        console.warn(`年级选择下拉框 ${subject}Grade 不存在`);
        return;
      }
      
      // 直接清除现有的change事件（避免克隆元素可能带来的问题）
      const newGradeSelect = document.createElement('select');
      newGradeSelect.id = `${subject}Grade`;
      newGradeSelect.className = gradeSelect.className;
      newGradeSelect.innerHTML = gradeSelect.innerHTML;
      
      // 保持当前选中值
      newGradeSelect.value = gradeSelect.value;
      
      // 替换旧元素
      gradeSelect.parentNode.replaceChild(newGradeSelect, gradeSelect);
      
      // 重新绑定事件监听器
      newGradeSelect.addEventListener('change', (e) => {
        const grade = e.target.value;
        console.log(`年级选择变化: 学科=${subject}, 年级=${grade}`);
        
        // 触发显示游戏列表
        this.displayGames(subject, grade);
      });
      
      // 确保页面加载时就显示游戏列表，无论是否有默认值
      // 这是修复初始加载时不显示游戏的关键
      setTimeout(() => {
        const selectedGrade = newGradeSelect.value;
        console.log(`初始加载游戏列表: 学科=${subject}, 年级=${selectedGrade}`);
        this.displayGames(subject, selectedGrade);
      }, 100);
      
      console.log(`成功为${subject}学科年级选择绑定事件`);
    });
  }
  
  // 显示游戏列表
  displayGames(subject, grade) {
    console.log(`[GameSelector] 显示游戏列表: 学科=${subject}, 年级=${grade}`);
    
    // 检查参数有效性
    if (!subject || !grade) {
      console.error('[GameSelector] 学科或年级参数无效:', { subject, grade });
      return;
    }
    
    // 获取游戏列表元素
    const gameList = document.getElementById(`${subject}Games`);
    
    // 检查游戏列表元素是否存在
    if (!gameList) {
      console.error(`[GameSelector] 游戏列表元素 ${subject}Games 不存在`);
      return;
    }
    
    // 清除并显示加载状态
    gameList.innerHTML = '<div style="text-align: center; padding: 10px; color: #666;">加载中...</div>';
    
    // 检查年级是否有效
    if (!grade || grade === '') {
      gameList.innerHTML = '<div style="text-align: center; padding: 10px; color: #666;">请选择年级</div>';
      return;
    }
    
    // 确保gameConfigManager存在
    if (!this.gameConfigManager) {
      console.error('[GameSelector] gameConfigManager未初始化');
      gameList.innerHTML = '<div style="text-align: center; padding: 10px; color: #999;">游戏配置管理器未初始化</div>';
      return;
    }
    
    try {
      // 获取该学科该年级的游戏列表
      const games = this.gameConfigManager.getGamesBySubjectAndGrade(subject, grade);
      
      console.log(`[GameSelector] 获取到的游戏列表:`, games);
      
      // 检查游戏列表是否有效
      if (!Array.isArray(games)) {
        console.error('[GameSelector] 获取到的游戏列表不是数组:', games);
        gameList.innerHTML = '<div style="text-align: center; padding: 10px; color: #999;">获取游戏列表失败</div>';
        return;
      }
      
      console.log(`[GameSelector] 游戏列表长度: ${games.length}`);
      
      if (games.length === 0) {
        console.log('[GameSelector] 游戏列表为空，显示暂无游戏提示');
        gameList.innerHTML = '<div style="text-align: center; padding: 10px; color: #999;">该年级暂无游戏</div>';
        return;
      }
      
      // 清空加载状态
      gameList.innerHTML = '';
      
      console.log(`[GameSelector] 开始渲染 ${games.length} 个游戏`);
      
      // 使用传统for循环代替forEach，提高兼容性
      for (let i = 0; i < games.length; i++) {
        const game = games[i];
        console.log(`[GameSelector] 渲染游戏 ${i + 1}:`, game);
        
        if (!game || typeof game !== 'object') {
          console.warn('[GameSelector] 无效的游戏数据:', game);
          continue;
        }
        
        const gameItem = document.createElement('div');
        gameItem.className = 'game-item';
        
        // 使用字符串拼接代替模板字符串，提高兼容性
        gameItem.innerHTML = '<div class="game-item-title">' + (game.name || '未命名游戏') + '</div>' +
                            '<div class="game-item-desc">' + (game.description || '暂无描述') + '</div>';
        
        // 添加样式使游戏项看起来更可点击
        gameItem.style.cursor = 'pointer';
        gameItem.style.transition = 'all 0.2s ease';
        
        // 使用传统函数代替箭头函数，提高兼容性
        gameItem.onmouseover = function() {
          this.style.backgroundColor = '#f5f5f5';
          this.style.transform = 'translateY(-2px)';
        };
        
        gameItem.onmouseout = function() {
          this.style.backgroundColor = '';
          this.style.transform = 'translateY(0)';
        };
        
        // 绑定游戏点击事件，使用闭包保存当前游戏数据
        (function(gameData, subjectData, gradeData) {
          gameItem.addEventListener('click', function() {
            console.log('[GameSelector] 点击游戏: ' + gameData.name + ', ID: ' + gameData.id);
            // 使用call方法确保this指向正确
            this.playGame.call(this, subjectData, gradeData, gameData);
          }.bind(this));
        }.bind(this))(game, subject, grade);
        
        gameList.appendChild(gameItem);
      }
      
      console.log('[GameSelector] 游戏列表渲染完成');
    } catch (error) {
      console.error('[GameSelector] 显示游戏列表失败:', error);
      gameList.innerHTML = '<div style="text-align: center; padding: 10px; color: #999;">显示游戏列表失败</div>';
    }
  }
  
  // 开始游戏
  playGame(subject, grade, game) {
    console.log('开始游戏:', {
      subject: subject,
      grade: grade,
      game: game
    });
    
    this.currentGame = {
      subject: subject,
      grade: grade,
      game: game
    };
    
    this.gameStartTime = Date.now();
    
    // 显示游戏区域
    const gamePlayArea = document.getElementById('gamePlayArea');
    const subjectContainer = document.querySelector('.subject-container');
    const viewRecordsBtn = document.getElementById('viewRecordsBtn');
    
    if (!gamePlayArea || !subjectContainer || !viewRecordsBtn) {
      console.error('游戏区域元素未找到');
      return;
    }
    
    subjectContainer.style.display = 'none';
    viewRecordsBtn.style.display = 'none';
    gamePlayArea.style.display = 'block';
    
    // 隐藏得分区域
    const scoreContainer = document.getElementById('scoreContainer');
    if (scoreContainer) {
      scoreContainer.style.display = 'none';
    }
    
    // 加载游戏
    const gameIframe = document.getElementById('gameIframe');
    if (!gameIframe) {
      console.error('游戏iframe未找到');
      return;
    }
    
    // 验证游戏路径
    if (!game.path) {
      console.error('游戏路径未配置');
      gameIframe.src = 'games/game-template.html';
      return;
    }
    
    // 确保路径格式正确
    let gamePath = game.path;
    if (!gamePath.startsWith('http') && !gamePath.startsWith('/') && !gamePath.startsWith('games/')) {
      gamePath = `games/${gamePath}`;
    }
    
    console.log('加载游戏路径:', gamePath);
    gameIframe.src = gamePath;
  }
  
  // 监听游戏完成事件
  listenGameComplete() {
    window.addEventListener('message', (e) => {
      if (e.data.type === 'gameComplete') {
        this.handleGameComplete(e.data);
      }
    });
  }
  
  // 处理游戏完成
  handleGameComplete(data) {
    const score = data.score;
    const duration = Date.now() - this.gameStartTime;
    
    // 显示得分和评价
    this.displayScore(score);
    
    // 保存学习记录
    this.saveLearningRecord(score, duration);
  }
  
  // 显示得分和评价
  displayScore(score) {
    const scoreValue = document.getElementById('scoreValue');
    const evaluation = document.getElementById('evaluation');
    const scoreContainer = document.getElementById('scoreContainer');
    
    if (scoreValue && evaluation && scoreContainer) {
      scoreValue.textContent = score;
      evaluation.textContent = this.scoringSystem.getEvaluationText(score);
      evaluation.className = `evaluation ${this.scoringSystem.getEvaluationClass(score)}`;
      
      scoreContainer.style.display = 'block';
    }
  }
  
  // 保存学习记录
  saveLearningRecord(score, duration) {
    const record = {
      id: Date.now().toString(),
      studentId: this.currentUser.idCard,
      studentName: this.currentUser.name,
      grade: this.currentUser.grade,
      subject: this.currentGame.subject,
      gameGrade: this.currentGame.grade,
      gameId: this.currentGame.game.id,
      gameName: this.currentGame.game.name,
      score: score,
      duration: Math.round(duration / 1000), // 转换为秒
      timestamp: new Date().toISOString()
    };
    
    this.storageManager.saveRecord(record);
  }
  
  // 绑定返回按钮事件
  bindBackEvent() {
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.returnToSubjectSelection();
      });
    }
  }
  
  // 返回学科选择界面
  returnToSubjectSelection() {
    const gamePlayArea = document.getElementById('gamePlayArea');
    const subjectContainer = document.querySelector('.subject-container');
    const viewRecordsBtn = document.getElementById('viewRecordsBtn');
    
    gamePlayArea.style.display = 'none';
    subjectContainer.style.display = 'grid';
    viewRecordsBtn.style.display = 'block';
    
    // 重置游戏iframe
    const gameIframe = document.getElementById('gameIframe');
    gameIframe.src = '';
    
    this.currentGame = null;
    this.gameStartTime = null;
  }
  
  // 绑定查看学习记录事件
  bindViewRecordsEvent() {
    const viewRecordsBtn = document.getElementById('viewRecordsBtn');
    if (viewRecordsBtn) {
      viewRecordsBtn.addEventListener('click', () => {
        this.viewLearningRecords();
      });
    }
  }
  
  // 查看学习记录
  viewLearningRecords() {
    // 获取学生学习记录
    const records = this.storageManager.getRecordsByStudentId(this.currentUser.idCard);
    const stats = this.storageManager.getStatistics(records);
    
    let statsText = `学习记录统计\n\n`;
    statsText += `总游戏次数：${stats.totalGames}\n`;
    statsText += `总得分：${stats.totalScore.toFixed(1)}\n`;
    statsText += `平均得分：${stats.averageScore.toFixed(1)}\n`;
    statsText += `总学习时长：${Math.round(stats.totalDuration / 60)} 分钟\n\n`;
    
    statsText += `各学科表现：\n`;
    Object.keys(stats.subjectStats).forEach(subject => {
      const subjectStat = stats.subjectStats[subject];
      statsText += `${this.getSubjectName(subject)}：${subjectStat.averageScore.toFixed(1)} 分（${subjectStat.count} 次）\n`;
    });
    
    alert(statsText);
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
}

// 导出GameSelector类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameSelector;
} else if (typeof window !== 'undefined') {
  window.GameSelector = GameSelector;
}
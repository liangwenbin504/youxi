// 应用配置
const config = {
  // 管理员账号配置
  admin: {
    username: 'liangwenbin504',
    password: '@Liangwenbin123'
  },
  
  // 游戏配置
  game: {
    subjects: ['chinese', 'math', 'morality', 'english', 'science'],
    grades: [1, 2, 3, 4, 5, 6],
    defaultSubject: 'chinese',
    defaultGrade: 1
  },
  
  // 数据存储配置
  storage: {
    studentKey: 'students',
    recordKey: 'learningRecords',
    userKey: 'currentUser'
  },
  
  // 评分配置
  scoring: {
    evaluationLevels: {
      excellent: { minScore: 90, text: '优秀', className: 'excellent' },
      good: { minScore: 80, text: '良好', className: 'good' },
      pass: { minScore: 60, text: '及格', className: 'pass' },
      needsImprovement: { minScore: 0, text: '需努力', className: 'needs-improvement' }
    }
  }
};

// 导出配置
if (typeof module !== 'undefined' && module.exports) {
  module.exports = config;
} else if (typeof window !== 'undefined') {
  window.config = config;
}
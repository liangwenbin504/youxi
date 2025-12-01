// 评分系统工具
class Scoring {
  constructor(config) {
    // 配置文件
    this.config = config || window.config || {
      scoring: {
        evaluationLevels: {
          excellent: { minScore: 90, text: '优秀', className: 'excellent' },
          good: { minScore: 80, text: '良好', className: 'good' },
          pass: { minScore: 60, text: '及格', className: 'pass' },
          needsImprovement: { minScore: 0, text: '需努力', className: 'needs-improvement' }
        }
      }
    };
    
    // 评价等级配置
    this.evaluationLevels = this.config.scoring.evaluationLevels;
  }
  
  // 计算得分（精确到小数点后一位）
  calculateScore(correctAnswers, totalQuestions) {
    try {
      if (totalQuestions === 0) return 0;
      const score = (correctAnswers / totalQuestions) * 100;
      return parseFloat(score.toFixed(1));
    } catch (error) {
      console.error('计算得分失败:', error);
      return 0;
    }
  }
  
  // 根据得分获取评价
  getEvaluation(score) {
    try {
      if (score >= this.evaluationLevels.excellent.minScore) {
        return this.evaluationLevels.excellent;
      } else if (score >= this.evaluationLevels.good.minScore) {
        return this.evaluationLevels.good;
      } else if (score >= this.evaluationLevels.pass.minScore) {
        return this.evaluationLevels.pass;
      } else {
        return this.evaluationLevels.needsImprovement;
      }
    } catch (error) {
      console.error('获取评价失败:', error);
      return this.evaluationLevels.needsImprovement;
    }
  }
  
  // 生成评价文本
  getEvaluationText(score) {
    try {
      const evaluation = this.getEvaluation(score);
      return evaluation.text;
    } catch (error) {
      console.error('生成评价文本失败:', error);
      return '需努力';
    }
  }
  
  // 生成评价CSS类名
  getEvaluationClass(score) {
    try {
      const evaluation = this.getEvaluation(score);
      return evaluation.className;
    } catch (error) {
      console.error('生成评价CSS类名失败:', error);
      return 'needs-improvement';
    }
  }
  
  // 计算学科均衡度
  calculateBalance(subjectStats) {
    try {
      if (Object.keys(subjectStats).length === 0) return 100;
      
      const scores = Object.values(subjectStats).map(stat => stat.averageScore);
      const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
      
      // 防止除以零
      if (average === 0) return 100;
      
      // 计算标准差
      const variance = scores.reduce((sum, score) => sum + Math.pow(score - average, 2), 0) / scores.length;
      const stdDev = Math.sqrt(variance);
      
      // 均衡度 = 100 - (标准差 / 平均分 * 100)，确保在0-100之间
      const balance = Math.max(0, Math.min(100, 100 - (stdDev / average * 100)));
      return parseFloat(balance.toFixed(1));
    } catch (error) {
      console.error('计算学科均衡度失败:', error);
      return 0;
    }
  }
  
  // 计算学习频率得分
  calculateFrequencyScore(records, days = 30) {
    try {
      if (records.length === 0) return 0;
      
      // 统计活跃天数
      const activeDays = new Set();
      records.forEach(record => {
        const date = new Date(record.timestamp).toDateString();
        activeDays.add(date);
      });
      
      // 频率得分 = (活跃天数 / 总天数) * 100
      const frequencyScore = (activeDays.size / days) * 100;
      return parseFloat(Math.min(100, frequencyScore).toFixed(1));
    } catch (error) {
      console.error('计算学习频率得分失败:', error);
      return 0;
    }
  }
  
  // 计算综合评分
  calculateCompositeScore(averageScore, balance, frequencyScore) {
    try {
      // 权重分配：平均分60%，均衡度20%，学习频率20%
      const compositeScore = (averageScore * 0.6) + (balance * 0.2) + (frequencyScore * 0.2);
      return parseFloat(compositeScore.toFixed(1));
    } catch (error) {
      console.error('计算综合评分失败:', error);
      return 0;
    }
  }
  
  // 获取综合评价
  getCompositeEvaluation(score) {
    try {
      return this.getEvaluation(score);
    } catch (error) {
      console.error('获取综合评价失败:', error);
      return this.evaluationLevels.needsImprovement;
    }
  }
  
  // 获取综合评价文本
  getCompositeEvaluationText(score) {
    try {
      return this.getEvaluationText(score);
    } catch (error) {
      console.error('获取综合评价文本失败:', error);
      return '需努力';
    }
  }
  
  // 获取综合评价CSS类名
  getCompositeEvaluationClass(score) {
    try {
      return this.getEvaluationClass(score);
    } catch (error) {
      console.error('获取综合评价CSS类名失败:', error);
      return 'needs-improvement';
    }
  }
}

// 创建评分系统实例
const scoringSystem = new Scoring();

// 导出评分系统实例
if (typeof module !== 'undefined' && module.exports) {
  module.exports = scoringSystem;
} else if (typeof window !== 'undefined') {
  window.scoringSystem = scoringSystem;
}
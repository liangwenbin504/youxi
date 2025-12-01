// 存储管理工具
class Storage {
  constructor(config) {
    // 配置文件
    this.config = config || window.config || {
      storage: {
        recordKey: 'learningRecords'
      }
    };
    
    // 存储键名
    this.recordKey = this.config.storage.recordKey;
  }
  
  // 保存学习记录
  saveRecord(record) {
    try {
      const records = this.getRecords();
      records.push(record);
      localStorage.setItem(this.recordKey, JSON.stringify(records));
      return true;
    } catch (error) {
      console.error('保存学习记录失败:', error);
      return false;
    }
  }
  
  // 获取所有学习记录
  getRecords() {
    try {
      const data = localStorage.getItem(this.recordKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('获取学习记录失败:', error);
      return [];
    }
  }
  
  // 根据学生ID获取学习记录
  getRecordsByStudentId(studentId) {
    try {
      const records = this.getRecords();
      return records.filter(record => record.studentId === studentId);
    } catch (error) {
      console.error('根据学生ID获取学习记录失败:', error);
      return [];
    }
  }
  
  // 根据日期范围获取学习记录
  getRecordsByDateRange(studentId, startDate, endDate) {
    try {
      const records = this.getRecordsByStudentId(studentId);
      return records.filter(record => {
        const recordDate = new Date(record.timestamp);
        return recordDate >= startDate && recordDate <= endDate;
      });
    } catch (error) {
      console.error('根据日期范围获取学习记录失败:', error);
      return [];
    }
  }
  
  // 获取本周的学习记录
  getWeeklyRecords(studentId) {
    try {
      const now = new Date();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);
      
      return this.getRecordsByDateRange(studentId, startOfWeek, endOfWeek);
    } catch (error) {
      console.error('获取本周学习记录失败:', error);
      return [];
    }
  }
  
  // 获取本月的学习记录
  getMonthlyRecords(studentId) {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      
      return this.getRecordsByDateRange(studentId, startOfMonth, endOfMonth);
    } catch (error) {
      console.error('获取本月学习记录失败:', error);
      return [];
    }
  }
  
  // 获取本学期的学习记录（假设学期从9月1日到次年1月31日，或3月1日到7月31日）
  getSemesterRecords(studentId) {
    try {
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      let startOfSemester, endOfSemester;
      
      if (currentMonth >= 9 || currentMonth <= 1) {
        // 秋季学期：9月1日到次年1月31日
        startOfSemester = new Date(now.getFullYear() - (currentMonth <= 1 ? 1 : 0), 8, 1);
        endOfSemester = new Date(now.getFullYear() - (currentMonth <= 1 ? 0 : 1), 0, 31, 23, 59, 59, 999);
      } else {
        // 春季学期：3月1日到7月31日
        startOfSemester = new Date(now.getFullYear(), 2, 1);
        endOfSemester = new Date(now.getFullYear(), 6, 31, 23, 59, 59, 999);
      }
      
      return this.getRecordsByDateRange(studentId, startOfSemester, endOfSemester);
    } catch (error) {
      console.error('获取本学期学习记录失败:', error);
      return [];
    }
  }
  
  // 统计学习记录
  getStatistics(records) {
    try {
      if (records.length === 0) {
        return {
          totalGames: 0,
          totalScore: 0,
          averageScore: 0,
          totalDuration: 0,
          subjectStats: {}
        };
      }

      // 计算总分和总时长
      const totalScore = records.reduce((sum, record) => sum + record.score, 0);
      const totalDuration = records.reduce((sum, record) => sum + (record.duration || 0), 0);
      
      // 按学科统计
      const subjectStats = {};
      records.forEach(record => {
        if (!subjectStats[record.subject]) {
          subjectStats[record.subject] = {
            count: 0,
            totalScore: 0,
            averageScore: 0
          };
        }
        subjectStats[record.subject].count++;
        subjectStats[record.subject].totalScore += record.score;
      });
      
      // 计算各学科平均分
      Object.keys(subjectStats).forEach(subject => {
        subjectStats[subject].averageScore = subjectStats[subject].totalScore / subjectStats[subject].count;
      });
      
      return {
        totalGames: records.length,
        totalScore: totalScore,
        averageScore: totalScore / records.length,
        totalDuration: totalDuration,
        subjectStats: subjectStats
      };
    } catch (error) {
      console.error('统计学习记录失败:', error);
      return {
        totalGames: 0,
        totalScore: 0,
        averageScore: 0,
        totalDuration: 0,
        subjectStats: {}
      };
    }
  }
  
  // 清除所有学习记录
  clearRecords() {
    try {
      localStorage.removeItem(this.recordKey);
      return true;
    } catch (error) {
      console.error('清除学习记录失败:', error);
      return false;
    }
  }
  
  // 根据记录ID删除学习记录
  deleteRecord(recordId) {
    try {
      const records = this.getRecords();
      const newRecords = records.filter(record => record.id !== recordId);
      localStorage.setItem(this.recordKey, JSON.stringify(newRecords));
      return true;
    } catch (error) {
      console.error('删除学习记录失败:', error);
      return false;
    }
  }
}

// 创建存储实例
const storageManager = new Storage();

// 导出存储实例
if (typeof module !== 'undefined' && module.exports) {
  module.exports = storageManager;
} else if (typeof window !== 'undefined') {
  window.storageManager = storageManager;
}
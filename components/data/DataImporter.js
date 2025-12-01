// 数据导入组件
class DataImporter {
  constructor(config, studentManager, gameConfigManager) {
    // 依赖注入
    this.config = config || window.config || {};
    this.studentManager = studentManager || window.studentManager || window.studentDB;
    this.gameConfigManager = gameConfigManager || window.gameConfigManager;
  }
  
  // 导入Excel数据
  importFromExcel(file, type = 'students') {
    return new Promise((resolve, reject) => {
      // 检查文件类型
      const fileType = file.name.split('.').pop().toLowerCase();
      if (fileType !== 'xlsx' && fileType !== 'xls') {
        reject({ success: false, message: '请选择有效的Excel文件(.xlsx或.xls格式)' });
        return;
      }
      
      // 检查是否加载了XLSX库
      if (typeof XLSX === 'undefined') {
        reject({ success: false, message: 'Excel处理库未加载，请刷新页面重试' });
        return;
      }
      
      // 根据导入类型选择不同的处理逻辑
      if (type === 'students') {
        // 导入学生数据
        this.importStudentFromExcel(file).then(resolve).catch(reject);
      } else if (type === 'games') {
        // 导入游戏配置
        this.importGameConfigFromExcel(file).then(resolve).catch(reject);
      } else {
        reject({ success: false, message: '不支持的导入类型' });
      }
    });
  }
  
  // 从Excel导入学生数据
  importStudentFromExcel(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          // 检查文件名
          const fileName = file.name.toLowerCase();
          console.log(`正在导入文件: ${fileName}`);
          
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          console.log('解析出的原始数据:', jsonData);

          // 转换数据格式，仅保留姓名和身份证号
          const students = jsonData.map((row, index) => {
              // 尝试多种可能的列名，包括可能的空格和大小写变化
              const idCard = row['身份证号'] || row['idCard'] || row['身份证'] || row['IDCard'] || row['idcard'] || '';
              const name = row['姓名'] || row['name'] || row['名字'] || row['Name'] || row['NAME'] || '';
              const grade = row['年级'] || row['grade'] || row['Grade'] || row['GRADE'] || '';
              const className = row['班级'] || row['class'] || row['Class'] || row['CLASS'] || '';
              
              console.log(`第${index + 1}行数据解析:`, {
                  original: row,
                  parsed: { idCard, name, grade, class: className }
              });
              
              return {
                  idCard: idCard.trim(),
                  name: name.trim(),
                  grade: grade.trim(),
                  class: className.trim()
              };
          }).filter(student => student.idCard && student.name);

          console.log('转换后的学生数据:', students);
          console.log('有效学生数据数量:', students.length);

          // 使用学生数据管理器导入数据
          if (this.studentManager && typeof this.studentManager.addStudents === 'function') {
              const result = this.studentManager.addStudents(students);
              resolve({ success: true, ...result });
          } else {
              reject({ success: false, message: '学生数据管理器未初始化或不支持addStudents方法' });
          }
        } catch (error) {
          console.error('Excel导入失败:', error);
          reject({ success: false, message: 'Excel导入失败：' + error.message });
        }
      };
      reader.onerror = () => {
          console.error('文件读取失败');
          reject({ success: false, message: '文件读取失败' });
      };
      reader.readAsArrayBuffer(file);
    });
  }
  
  // 从Excel导入游戏配置
  importGameConfigFromExcel(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          // 转换数据格式
          const gameConfig = this.transformGameConfigFromExcel(jsonData);

          // 使用游戏配置管理器导入数据
          if (this.gameConfigManager && typeof this.gameConfigManager.importGameConfig === 'function') {
              const result = this.gameConfigManager.importGameConfig(gameConfig);
              resolve({ success: result, count: this.countGames(gameConfig) });
          } else {
              reject({ success: false, message: '游戏配置管理器未初始化或不支持importGameConfig方法' });
          }
        } catch (error) {
          reject({ success: false, message: 'Excel导入失败：' + error.message });
        }
      };
      reader.onerror = () => {
          reject({ success: false, message: '文件读取失败' });
      };
      reader.readAsArrayBuffer(file);
    });
  }
  
  // 从Excel数据转换为游戏配置格式
  transformGameConfigFromExcel(jsonData) {
    const gameConfig = {
      chinese: {},
      math: {},
      morality: {},
      english: {},
      science: {}
    };
    
    // 初始化每个学科的年级
    const grades = [1, 2, 3, 4, 5, 6];
    Object.keys(gameConfig).forEach(subject => {
      grades.forEach(grade => {
        gameConfig[subject][grade] = [];
      });
    });
    
    // 转换数据
    jsonData.forEach(row => {
      const subject = row['学科'] || row['subject'] || 'chinese';
      const grade = parseInt(row['年级'] || row['grade'] || 1);
      const game = {
        id: row['游戏ID'] || row['id'] || Date.now().toString(),
        name: row['游戏名称'] || row['name'] || '未命名游戏',
        description: row['游戏描述'] || row['description'] || '',
        path: row['游戏路径'] || row['path'] || ''
      };
      
      // 确保学科和年级存在
      if (!gameConfig[subject]) {
        gameConfig[subject] = {};
      }
      if (!gameConfig[subject][grade]) {
        gameConfig[subject][grade] = [];
      }
      
      gameConfig[subject][grade].push(game);
    });
    
    return gameConfig;
  }
  
  // 计算游戏数量
  countGames(gameConfig) {
    let count = 0;
    Object.keys(gameConfig).forEach(subject => {
      Object.keys(gameConfig[subject]).forEach(grade => {
        count += gameConfig[subject][grade].length;
      });
    });
    return count;
  }
  
  // 导入JSON数据
  importFromJSON(file, type = 'students') {
    return new Promise((resolve, reject) => {
      // 检查文件类型
      const fileType = file.name.split('.').pop().toLowerCase();
      if (fileType !== 'json') {
        reject({ success: false, message: '请选择有效的JSON文件(.json格式)' });
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const jsonData = JSON.parse(e.target.result);
          
          // 根据导入类型选择不同的处理逻辑
          if (type === 'students') {
            // 导入学生数据
            this.importStudentFromJSON(jsonData).then(resolve).catch(reject);
          } else if (type === 'games') {
            // 导入游戏配置
            this.importGameConfigFromJSON(jsonData).then(resolve).catch(reject);
          } else {
            reject({ success: false, message: '不支持的导入类型' });
          }
        } catch (error) {
          reject({ success: false, message: 'JSON导入失败：' + error.message });
        }
      };
      reader.onerror = () => {
          reject({ success: false, message: '文件读取失败' });
      };
      reader.readAsText(file);
    });
  }
  
  // 从JSON导入学生数据
  importStudentFromJSON(jsonData) {
    return new Promise((resolve, reject) => {
      try {
        // 验证数据格式
        if (!jsonData.students || !Array.isArray(jsonData.students)) {
            throw new Error('无效的数据格式，缺少students数组');
        }
        
        // 使用学生数据管理器导入数据
        if (this.studentManager && typeof this.studentManager.importFromJSON === 'function') {
            const result = this.studentManager.importFromJSON(jsonData);
            resolve(result);
        } else {
            reject({ success: false, message: '学生数据管理器未初始化或不支持importFromJSON方法' });
        }
      } catch (error) {
        reject({ success: false, message: 'JSON导入失败：' + error.message });
      }
    });
  }
  
  // 从JSON导入游戏配置
  importGameConfigFromJSON(jsonData) {
    return new Promise((resolve, reject) => {
      try {
        // 验证数据格式
        if (!jsonData.gameConfig || typeof jsonData.gameConfig !== 'object') {
            throw new Error('无效的数据格式，缺少gameConfig对象');
        }
        
        // 使用游戏配置管理器导入数据
        if (this.gameConfigManager && typeof this.gameConfigManager.importGameConfig === 'function') {
            const result = this.gameConfigManager.importGameConfig(jsonData.gameConfig);
            resolve({ success: result, count: this.countGames(jsonData.gameConfig) });
        } else {
            reject({ success: false, message: '游戏配置管理器未初始化或不支持importGameConfig方法' });
        }
      } catch (error) {
        reject({ success: false, message: 'JSON导入失败：' + error.message });
      }
    });
  }
  
  // 验证导入数据格式
  validateImportData(data, type = 'students') {
    try {
      if (type === 'students') {
        // 验证学生数据格式
        if (!data.students || !Array.isArray(data.students)) {
            return { valid: false, message: '无效的数据格式，缺少students数组' };
        }
        
        // 验证学生数据完整性
        const invalidStudents = data.students.filter(student => !student.idCard || !student.name);
        if (invalidStudents.length > 0) {
            return { valid: false, message: `发现${invalidStudents.length}条无效的学生数据，缺少身份证号或姓名` };
        }
        
        return { valid: true };
      } else if (type === 'games') {
        // 验证游戏配置格式
        if (!data.gameConfig || typeof data.gameConfig !== 'object') {
            return { valid: false, message: '无效的数据格式，缺少gameConfig对象' };
        }
        
        return { valid: true };
      } else {
        return { valid: false, message: '不支持的导入类型' };
      }
    } catch (error) {
      return { valid: false, message: '数据验证失败：' + error.message };
    }
  }
}

// 创建数据导入器实例
const dataImporter = new DataImporter();

// 导出数据导入器实例
if (typeof module !== 'undefined' && module.exports) {
  module.exports = dataImporter;
} else if (typeof window !== 'undefined') {
  window.dataImporter = dataImporter;
}
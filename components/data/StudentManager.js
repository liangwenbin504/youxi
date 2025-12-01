// 学生数据管理
class StudentManager {
  constructor(config, validator) {
    // 依赖注入
    this.config = config || window.config || {
      storage: {
        studentKey: 'students'
      }
    };
    this.validator = validator || window.validator;
    
    // 存储键名
    this.studentKey = this.config.storage.studentKey;
    
    // 学生数据
    this.students = this.loadStudents();
    
    // 自动导入mingdan.xlsx文件
    this.autoImportMingdan();
  }
  
  // 自动导入mingdan.xlsx文件
  autoImportMingdan() {
    // 检查是否已有学生数据
    if (this.students.length > 0) {
      console.log('已有学生数据，跳过自动导入');
      return;
    }
    
    console.log('尝试自动导入mingdan.xlsx文件...');
    
    // 尝试从项目根目录加载mingdan.xlsx文件
    this.loadMingdanFromServer();
  }
  
  // 从服务器加载mingdan.xlsx文件
  loadMingdanFromServer() {
    // 只有在浏览器环境中才能执行此操作
    if (typeof window === 'undefined' || typeof fetch === 'undefined') {
      console.warn('无法自动加载文件，当前环境不支持fetch API');
      this.showImportPrompt();
      return;
    }
    
    // 尝试从项目根目录加载mingdan.xlsx文件
    fetch('mingdan.xlsx')
      .then(response => {
        if (!response.ok) {
          throw new Error('文件加载失败');
        }
        return response.blob();
      })
      .then(blob => {
        // 创建File对象
        const file = new File([blob], 'mingdan.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        console.log('成功加载mingdan.xlsx文件，开始导入...');
        // 调用导入方法
        return this.importFromExcel(file);
      })
      .then(result => {
        console.log('自动导入mingdan.xlsx文件成功:', result);
      })
      .catch(error => {
        console.error('自动导入mingdan.xlsx文件失败:', error);
        // 显示导入提示，引导用户手动导入
        this.showImportPrompt();
      });
  }
  
  // 显示导入提示
  showImportPrompt() {
    if (typeof window !== 'undefined') {
      // 检查是否在登录页面
      const currentPage = window.location.pathname.split('/').pop();
      if (currentPage === 'login.html') {
        const errorMessage = document.getElementById('errorMessage') || document.createElement('div');
        errorMessage.id = 'errorMessage';
        errorMessage.className = 'error-message';
        errorMessage.innerHTML = `
          <div style="padding: 15px; background-color: #fff3cd; color: #856404; border: 1px solid #ffeeba; border-radius: 4px;">
            <strong>提示：</strong>学生数据未导入，请先导入mingdan.xlsx文件。
            <br>
            <small>文件应包含【姓名】和【身份证号】两列数据。</small>
          </div>
        `;
        
        const loginContainer = document.querySelector('.login-container');
        if (loginContainer) {
          loginContainer.appendChild(errorMessage);
        } else {
          document.body.appendChild(errorMessage);
        }
      }
    }
  }
  
  // 从本地存储加载学生数据
  loadStudents() {
    try {
      const data = localStorage.getItem(this.studentKey);
      const students = data ? JSON.parse(data) : [];
      console.log('从本地存储加载的学生数据:', students);
      return students;
    } catch (error) {
      console.error('从本地存储加载学生数据失败:', error);
      return [];
    }
  }
  
  // 保存学生数据到本地存储
  saveStudents() {
    try {
      localStorage.setItem(this.studentKey, JSON.stringify(this.students));
      return true;
    } catch (error) {
      console.error('保存学生数据到本地存储失败:', error);
      return false;
    }
  }
  
  // 添加单个学生
  addStudent(student) {
    try {
      // 验证学生数据
      const validationResult = this.validator ? this.validator.validateStudent(student) : { valid: true };
      
      if (!validationResult.valid) {
        throw new Error(validationResult.errors[0]);
      }
      
      // 检查是否已存在相同身份证号的学生
      const existing = this.students.find(s => s.idCard === student.idCard);
      if (existing) {
        return false;
      }
      
      this.students.push(student);
      return this.saveStudents();
    } catch (error) {
      console.error('添加单个学生失败:', error);
      return false;
    }
  }
  
  // 批量添加学生
  addStudents(students) {
    try {
      let addedCount = 0;
      let updatedCount = 0;
      
      students.forEach(student => {
        // 验证学生数据完整性
        if (!student.idCard || !student.name) {
          console.warn('跳过无效学生数据:', student);
          return;
        }
        
        // 验证学生数据
        const validationResult = this.validator ? this.validator.validateStudent(student) : { valid: true };
        if (!validationResult.valid) {
          console.warn('学生数据验证失败:', student, validationResult.errors);
          // 即使验证失败，也尝试添加，仅使用姓名和身份证号
        }
        
        // 检查是否已存在
        const existingIndex = this.students.findIndex(s => s.idCard === student.idCard);
        if (existingIndex >= 0) {
          // 更新现有学生，仅保留姓名和身份证号
          this.students[existingIndex] = {
            idCard: student.idCard,
            name: student.name,
            grade: student.grade || this.students[existingIndex].grade || '',
            class: student.class || this.students[existingIndex].class || ''
          };
          updatedCount++;
        } else {
          // 添加新学生，仅包含必要字段
          this.students.push({
            idCard: student.idCard,
            name: student.name,
            grade: student.grade || '',
            class: student.class || ''
          });
          addedCount++;
        }
      });
      
      // 保存到本地存储
      if (addedCount > 0 || updatedCount > 0) {
        this.saveStudents();
      }
      
      console.log(`学生数据导入完成：新增 ${addedCount} 条，更新 ${updatedCount} 条，总计 ${students.length} 条`);
      return { addedCount, updatedCount, totalCount: students.length };
    } catch (error) {
      console.error('批量添加学生失败:', error);
      return { addedCount: 0, updatedCount: 0, totalCount: students.length };
    }
  }
  
  // 根据身份证号和姓名查找学生
  findStudent(idCard, name) {
    try {
      // 检查学生数据是否为空
      if (!Array.isArray(this.students) || this.students.length === 0) {
        console.warn('学生数据为空，无法进行登录验证');
        this.showImportPrompt();
        return null;
      }
      
      // 仅使用姓名和身份证号进行匹配
      const student = this.students.find(s => 
        s.idCard === idCard && 
        s.name === name
      );
      
      if (!student) {
        console.log(`未找到匹配的学生: ${idCard} - ${name}`);
      }
      
      return student;
    } catch (error) {
      console.error('根据身份证号和姓名查找学生失败:', error);
      return null;
    }
  }
  
  // 根据身份证号查找学生
  findStudentByIdCard(idCard) {
    try {
      return this.students.find(s => s.idCard === idCard);
    } catch (error) {
      console.error('根据身份证号查找学生失败:', error);
      return null;
    }
  }
  
  // 获取所有学生
  getAllStudents() {
    return this.students;
  }
  
  // 根据年级获取学生
  getStudentsByGrade(grade) {
    try {
      return this.students.filter(s => s.grade === grade);
    } catch (error) {
      console.error('根据年级获取学生失败:', error);
      return [];
    }
  }
  
  // 根据班级获取学生
  getStudentsByClass(grade, className) {
    try {
      return this.students.filter(s => s.grade === grade && s.class === className);
    } catch (error) {
      console.error('根据班级获取学生失败:', error);
      return [];
    }
  }
  
  // 更新学生信息
  updateStudent(student) {
    try {
      // 验证学生数据
      const validationResult = this.validator ? this.validator.validateStudent(student) : { valid: true };
      
      if (!validationResult.valid) {
        throw new Error(validationResult.errors[0]);
      }
      
      // 查找学生
      const existingIndex = this.students.findIndex(s => s.idCard === student.idCard);
      if (existingIndex >= 0) {
        // 更新学生信息
        this.students[existingIndex] = student;
        return this.saveStudents();
      }
      return false;
    } catch (error) {
      console.error('更新学生信息失败:', error);
      return false;
    }
  }
  
  // 删除学生
  deleteStudent(idCard) {
    try {
      const initialLength = this.students.length;
      this.students = this.students.filter(s => s.idCard !== idCard);
      if (this.students.length < initialLength) {
        return this.saveStudents();
      }
      return false;
    } catch (error) {
      console.error('删除学生失败:', error);
      return false;
    }
  }
  
  // 清空所有学生数据
  clearStudents() {
    try {
      this.students = [];
      return this.saveStudents();
    } catch (error) {
      console.error('清空所有学生数据失败:', error);
      return false;
    }
  }
  
  // 获取学生数量
  getStudentCount() {
    return this.students.length;
  }
  
  // 导入Excel数据
  importFromExcel(file) {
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
          const students = jsonData.map(row => ({
              idCard: row['身份证号'] || row['idCard'] || '',
              name: row['姓名'] || row['name'] || '',
              grade: row['年级'] || row['grade'] || '',
              class: row['班级'] || row['class'] || ''
          })).filter(student => student.idCard && student.name);

          const result = this.addStudents(students);
          resolve({ success: true, ...result });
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
  
  // 从JSON文件导入学生数据
  importFromJSON(jsonData) {
    try {
      // 验证数据格式
      if (!jsonData.students || !Array.isArray(jsonData.students)) {
          throw new Error('无效的数据格式，缺少students数组');
      }
      
      const importedStudents = jsonData.students;
      const result = this.addStudents(importedStudents);
      
      return {
          success: true,
          ...result
      };
    } catch (error) {
      throw new Error('JSON导入失败：' + error.message);
    }
  }
  
  // 导出学生数据为JSON文件
  exportToJSON() {
    try {
      const data = {
          students: this.students,
          exportDate: new Date().toISOString(),
          version: '1.0'
      };
      
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `student_data_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      return { success: true, count: this.students.length };
    } catch (error) {
      throw new Error('导出失败：' + error.message);
    }
  }
}

// 导出StudentManager类，不自动创建实例
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StudentManager;
} else if (typeof window !== 'undefined') {
  window.StudentManager = StudentManager;
  // 兼容旧的studentDB实例
  // 实例将由app.js创建
}
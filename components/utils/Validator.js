// 数据验证工具
class Validator {
  constructor(config) {
    // 配置文件
    this.config = config || window.config || {};
    
    // 正则表达式配置
    this.regex = {
      // 身份证号验证（支持15位和18位）
      idCard: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/,
      // 姓名验证（中文姓名，2-20个字符）
      name: /^[\u4e00-\u9fa5]{2,20}$/,
      // 邮箱验证
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      // 密码验证（至少8位，包含字母和数字）
      password: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/,
      // 数字验证
      number: /^\d+$/,
      // 手机号码验证
      phone: /^1[3-9]\d{9}$/
    };
  }
  
  // 验证身份证号
  validateIdCard(idCard) {
    try {
      if (!idCard) return false;
      return this.regex.idCard.test(idCard);
    } catch (error) {
      console.error('验证身份证号失败:', error);
      return false;
    }
  }
  
  // 验证姓名
  validateName(name) {
    try {
      if (!name) return false;
      return this.regex.name.test(name);
    } catch (error) {
      console.error('验证姓名失败:', error);
      return false;
    }
  }
  
  // 验证邮箱
  validateEmail(email) {
    try {
      if (!email) return false;
      return this.regex.email.test(email);
    } catch (error) {
      console.error('验证邮箱失败:', error);
      return false;
    }
  }
  
  // 验证密码
  validatePassword(password) {
    try {
      if (!password) return false;
      return this.regex.password.test(password);
    } catch (error) {
      console.error('验证密码失败:', error);
      return false;
    }
  }
  
  // 验证数字
  validateNumber(number) {
    try {
      if (number === null || number === undefined) return false;
      return this.regex.number.test(number.toString());
    } catch (error) {
      console.error('验证数字失败:', error);
      return false;
    }
  }
  
  // 验证手机号码
  validatePhone(phone) {
    try {
      if (!phone) return false;
      return this.regex.phone.test(phone);
    } catch (error) {
      console.error('验证手机号码失败:', error);
      return false;
    }
  }
  
  // 验证必填项
  validateRequired(value) {
    try {
      if (value === null || value === undefined) return false;
      if (typeof value === 'string') return value.trim() !== '';
      if (Array.isArray(value)) return value.length > 0;
      if (typeof value === 'object') return Object.keys(value).length > 0;
      return true;
    } catch (error) {
      console.error('验证必填项失败:', error);
      return false;
    }
  }
  
  // 验证字符串长度
  validateLength(value, min, max) {
    try {
      if (!value) return false;
      const length = value.toString().length;
      return length >= min && length <= max;
    } catch (error) {
      console.error('验证字符串长度失败:', error);
      return false;
    }
  }
  
  // 验证数值范围
  validateRange(value, min, max) {
    try {
      if (value === null || value === undefined) return false;
      const num = parseFloat(value);
      if (isNaN(num)) return false;
      return num >= min && num <= max;
    } catch (error) {
      console.error('验证数值范围失败:', error);
      return false;
    }
  }
  
  // 验证数组长度
  validateArrayLength(array, min, max) {
    try {
      if (!Array.isArray(array)) return false;
      return array.length >= min && array.length <= max;
    } catch (error) {
      console.error('验证数组长度失败:', error);
      return false;
    }
  }
  
  // 验证对象属性
  validateObject(obj, rules) {
    try {
      if (!obj || typeof obj !== 'object') return { valid: false, errors: ['无效的对象'] };
      
      const errors = [];
      
      for (const [key, rule] of Object.entries(rules)) {
        const value = obj[key];
        
        // 验证必填项
        if (rule.required && !this.validateRequired(value)) {
          errors.push(`${rule.label || key}不能为空`);
          continue;
        }
        
        // 如果值为空且不是必填项，跳过后续验证
        if (!this.validateRequired(value)) continue;
        
        // 验证类型
        if (rule.type && typeof value !== rule.type) {
          errors.push(`${rule.label || key}类型错误`);
          continue;
        }
        
        // 验证长度
        if (rule.minLength || rule.maxLength) {
          const min = rule.minLength || 0;
          const max = rule.maxLength || Infinity;
          if (!this.validateLength(value, min, max)) {
            errors.push(`${rule.label || key}长度必须在${min}到${max}个字符之间`);
            continue;
          }
        }
        
        // 验证数值范围
        if (rule.min || rule.max) {
          const min = rule.min || -Infinity;
          const max = rule.max || Infinity;
          if (!this.validateRange(value, min, max)) {
            errors.push(`${rule.label || key}必须在${min}到${max}之间`);
            continue;
          }
        }
        
        // 验证正则表达式
        if (rule.pattern) {
          const regex = new RegExp(rule.pattern);
          if (!regex.test(value)) {
            errors.push(`${rule.label || key}格式错误`);
            continue;
          }
        }
        
        // 自定义验证函数
        if (rule.validator && typeof rule.validator === 'function') {
          const result = rule.validator(value, obj);
          if (result !== true) {
            errors.push(result || `${rule.label || key}验证失败`);
            continue;
          }
        }
      }
      
      return {
        valid: errors.length === 0,
        errors: errors
      };
    } catch (error) {
      console.error('验证对象属性失败:', error);
      return { valid: false, errors: ['验证失败'] };
    }
  }
  
  // 验证学生数据
  validateStudent(student) {
    try {
      const rules = {
        idCard: {
          required: true,
          label: '身份证号',
          validator: (value) => this.validateIdCard(value) ? true : '无效的身份证号'
        },
        name: {
          required: true,
          label: '姓名',
          validator: (value) => this.validateName(value) ? true : '无效的姓名'
        },
        grade: {
          required: false,
          label: '年级',
          validator: (value) => this.validateNumber(value) ? true : '无效的年级'
        },
        class: {
          required: false,
          label: '班级',
          validator: (value) => this.validateNumber(value) ? true : '无效的班级'
        }
      };
      
      return this.validateObject(student, rules);
    } catch (error) {
      console.error('验证学生数据失败:', error);
      return { valid: false, errors: ['学生数据验证失败'] };
    }
  }
  
  // 验证登录数据
  validateLoginData(loginData) {
    try {
      const rules = {
        idCard: {
          required: true,
          label: '身份证号',
          validator: (value) => this.validateIdCard(value) ? true : '无效的身份证号'
        },
        name: {
          required: true,
          label: '姓名',
          validator: (value) => this.validateName(value) ? true : '无效的姓名'
        }
      };
      
      return this.validateObject(loginData, rules);
    } catch (error) {
      console.error('验证登录数据失败:', error);
      return { valid: false, errors: ['登录数据验证失败'] };
    }
  }
  
  // 验证管理员登录数据
  validateAdminLoginData(loginData) {
    try {
      const rules = {
        username: {
          required: true,
          label: '用户名',
          minLength: 3,
          maxLength: 20
        },
        password: {
          required: true,
          label: '密码',
          minLength: 8
        }
      };
      
      return this.validateObject(loginData, rules);
    } catch (error) {
      console.error('验证管理员登录数据失败:', error);
      return { valid: false, errors: ['管理员登录数据验证失败'] };
    }
  }
}

// 创建验证器实例
const validator = new Validator();

// 导出验证器实例
if (typeof module !== 'undefined' && module.exports) {
  module.exports = validator;
} else if (typeof window !== 'undefined') {
  window.validator = validator;
}
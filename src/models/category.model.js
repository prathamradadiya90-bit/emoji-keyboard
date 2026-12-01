import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Category = sequelize.define('Category', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    set(val) {
      this.setDataValue('name', typeof val === 'string' ? val.trim() : val);
    },
    validate: {
      notEmpty: { msg: 'Category name is required' },
      len: { args: [1, 100], msg: 'Category name cannot exceed 100 characters' },
    },
  },
  description: {
    type: DataTypes.STRING(500),
    allowNull: true,
    defaultValue: '',
  },
  icon: {
    type: DataTypes.STRING(50),
    allowNull: true,
    defaultValue: '',
  },
  order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    field: 'is_active',
  },
}, {
  tableName: 'categories',
  timestamps: true,
  paranoid: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['name'],
      where: { deleted_at: null },
      name: 'categories_active_name_unique',
    },
    {
      fields: ['order', 'name'],
    },
  ],
});

export default Category;

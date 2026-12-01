import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const KeyboardTheme = sequelize.define('KeyboardTheme', {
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
      notEmpty: { msg: 'Theme name is required' },
      len: { args: [1, 100], msg: 'Theme name cannot exceed 100 characters' },
    },
  },
  thumbnailUrl: {
    type: DataTypes.STRING(500),
    allowNull: true,
    defaultValue: '',
    field: 'thumbnail_url',
    set(val) {
      this.setDataValue('thumbnailUrl', typeof val === 'string' ? val.trim() : val);
    },
  },
  backgroundUrl: {
    type: DataTypes.STRING(500),
    allowNull: true,
    defaultValue: '',
    field: 'background_url',
    set(val) {
      this.setDataValue('backgroundUrl', typeof val === 'string' ? val.trim() : val);
    },
  },
  config: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {},
    validate: {
      isPlainObject(value) {
        if (value !== null && (typeof value !== 'object' || Array.isArray(value))) {
          throw new Error('Theme config must be a JSON object');
        }
      },
    },
  },
  categoryId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'category_id',
    references: {
      model: 'categories',
      key: 'id',
    },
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
  tableName: 'keyboard_themes',
  timestamps: true,
  paranoid: true,
  underscored: true,
  indexes: [
    { fields: ['category_id'] },
    { fields: ['is_active'] },
    { fields: ['order', 'name'] },
  ],
});

export default KeyboardTheme;

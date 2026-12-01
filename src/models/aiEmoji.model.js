import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import { config } from '../config/env.js';

const AiEmoji = sequelize.define(
  'AiEmoji',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    uid: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'uid is required' },
      },
    },
    title: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'title is required' },
      },
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    image: {
      type: DataTypes.TEXT,
      allowNull: false,
      get() {
        const value = this.getDataValue('image');
        const categoryName = this.getDataValue('categoryName');
        if (!value) return value;
        if (value.startsWith('http://') || value.startsWith('https://')) {
          return value;
        }
        const baseUrl = config.S3_BUCKET_URL
          ? config.S3_BUCKET_URL.replace(/\/+$/, '') + '/'
          : '';
        return `${baseUrl}${categoryName}/${value}`;
      },
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: 'category_id',
    },
    categoryName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'AI',
      field: 'category_name',
    },
    type: {
      type: DataTypes.ENUM('DefaultImage', 'AIGenerated'),
      allowNull: false,
      defaultValue: 'AIGenerated',
    },
    isPrivate: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_private',
    },
    style: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
  },
  {
    tableName: 'ai_emojis',
    timestamps: true,
    paranoid: true,
    underscored: true,
    indexes: [
      { fields: ['uid'] },
      { fields: ['is_private', 'category_id'] },
    ],
  }
);

export default AiEmoji;

import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const AiEmojiPackage = sequelize.define(
  'AiEmojiPackage',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    uid: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    packageName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'package_name',
    },
  },
  {
    tableName: 'ai_emoji_packages',
    timestamps: true,
    paranoid: true,
    underscored: true,
    indexes: [
      { fields: ['uid'] },
    ],
  }
);

export default AiEmojiPackage;

import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const FavAiEmoji = sequelize.define(
  'FavAiEmoji',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    aiEmojiId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'ai_emoji_id',
      references: {
        model: 'ai_emojis',
        key: 'id',
      },
    },
    uid: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    isFavorite: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_favorite',
    },
  },
  {
    tableName: 'fav_ai_emojis',
    timestamps: true,
    paranoid: true,
    underscored: true,
    indexes: [
      { fields: ['uid', 'ai_emoji_id'] },
    ],
  }
);

export default FavAiEmoji;

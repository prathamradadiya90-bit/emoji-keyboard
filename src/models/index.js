import Category from './category.model.js';
import KeyboardTheme from './keyboardTheme.model.js';
import AiEmoji from './aiEmoji.model.js';
import FavAiEmoji from './favAiEmoji.model.js';
import ApiCallCount from './apiCallCount.model.js';
import AiEmojiPackage from './aiEmojiPackage.model.js';

// Define associations
Category.hasMany(KeyboardTheme, {
  foreignKey: 'categoryId',
  as: 'themes',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

KeyboardTheme.belongsTo(Category, {
  foreignKey: 'categoryId',
  as: 'category',
});

AiEmoji.hasMany(FavAiEmoji, {
  foreignKey: 'aiEmojiId',
  as: 'favorites',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

FavAiEmoji.belongsTo(AiEmoji, {
  foreignKey: 'aiEmojiId',
  as: 'emoji',
});

export {
  Category,
  KeyboardTheme,
  AiEmoji,
  FavAiEmoji,
  ApiCallCount,
  AiEmojiPackage,
};

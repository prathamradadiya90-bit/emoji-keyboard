import { ApiError } from '../utils/apiError.js';

// In-memory initial dataset demonstrating emoji keywords
const INITIAL_EMOJIS = [
  { id: 1, emoji: '🚀', name: 'Rocket', keywords: ['launch', 'fast', 'startup', 'space', 'rocket'] },
  { id: 2, emoji: '🔥', name: 'Fire', keywords: ['lit', 'hot', 'burn', 'fire', 'trending'] },
  { id: 3, emoji: '✨', name: 'Sparkles', keywords: ['magic', 'shine', 'clean', 'new', 'star'] },
  { id: 4, emoji: '🎉', name: 'Party Popper', keywords: ['celebrate', 'party', 'congrats', 'tada'] },
  { id: 5, emoji: '💡', name: 'Light Bulb', keywords: ['idea', 'light', 'bright', 'smart', 'tip'] },
  { id: 6, emoji: '🤖', name: 'Robot', keywords: ['bot', 'ai', 'tech', 'automation', 'robot'] },
  { id: 7, emoji: '❤️', name: 'Red Heart', keywords: ['love', 'heart', 'like', 'favorite'] },
  { id: 8, emoji: '☕', name: 'Hot Beverage', keywords: ['coffee', 'tea', 'cafe', 'morning', 'drink'] },
];

let emojiStore = [...INITIAL_EMOJIS];

export class EmojiService {
  /**
   * Search emojis by keyword or retrieve all
   * @param {string} [query] - Optional search keyword
   */
  static search(query) {
    if (!query) {
      return emojiStore;
    }

    const cleanQuery = query.trim().toLowerCase();
    return emojiStore.filter(
      (item) =>
        item.name.toLowerCase().includes(cleanQuery) ||
        item.keywords.some((k) => k.toLowerCase().includes(cleanQuery))
    );
  }

  /**
   * Get emoji by ID
   * @param {number} id
   */
  static getById(id) {
    const item = emojiStore.find((e) => e.id === id);
    if (!item) {
      throw ApiError.notFound(`Emoji with ID ${id} not found`);
    }
    return item;
  }

  /**
   * Add a new emoji keyword mapping
   * @param {{ emoji: string, name: string, keywords: string[] }} data
   */
  static create({ emoji, name, keywords }) {
    if (!emoji || !name) {
      throw ApiError.badRequest('Both "emoji" and "name" fields are required');
    }

    const newEmoji = {
      id: emojiStore.length > 0 ? Math.max(...emojiStore.map((e) => e.id)) + 1 : 1,
      emoji: emoji.trim(),
      name: name.trim(),
      keywords: Array.isArray(keywords)
        ? keywords.map((k) => String(k).trim().toLowerCase()).filter(Boolean)
        : [],
    };

    emojiStore.push(newEmoji);
    return newEmoji;
  }
}

export default EmojiService;

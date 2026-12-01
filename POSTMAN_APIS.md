# Mobile Keyboard Themes API — Postman Testing Guide

**Base URL:** `http://localhost:3000`

> Start the server before testing:
> ```bash
> npm run dev
> ```

---

## Headers for All Admin APIs

| Key | Value |
|-----|-------|
| `Content-Type` | `application/json` |
| `x-admin-api-key` | `emoji-admin-secret-key-2024` |

*(Public APIs do not require `x-admin-api-key`.)*

---

## 1. Admin — Categories

### 1.1 Create Category
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/v1/admin/categories`
- **Body (raw → JSON):**
```json
{
  "name": "Neon",
  "description": "Glowing neon keyboard themes",
  "icon": "https://cdn.example.com/icons/neon.png",
  "order": 1,
  "isActive": true
}
```
> Required: `name` | Optional: `description`, `icon`, `order`, `isActive`

### 1.2 Get All Categories (Admin)
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/admin/categories?page=1&limit=20&search=`
- **Body:** None

### 1.3 Get Single Category by ID
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/admin/categories/1`
- **Body:** None

### 1.4 Update Category
- **Method:** `PUT`
- **URL:** `http://localhost:3000/api/v1/admin/categories/1`
- **Body (raw → JSON):**
```json
{
  "name": "Neon Glow",
  "description": "Updated neon themes",
  "icon": "https://cdn.example.com/icons/neon-v2.png",
  "order": 2,
  "isActive": true
}
```
> All fields optional — send only what you want to update.

### 1.5 Delete Category (Soft-deletes category + its themes)
- **Method:** `DELETE`
- **URL:** `http://localhost:3000/api/v1/admin/categories/1`
- **Body:** None

---

## 2. Admin — Keyboard Themes

### 2.1 Create Keyboard Theme
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/v1/admin/keyboard-themes`
- **Body (raw → JSON):**
```json
{
  "name": "Cyberpunk Neon",
  "thumbnailUrl": "https://cdn.example.com/themes/cyberpunk-thumb.png",
  "backgroundUrl": "https://cdn.example.com/themes/cyberpunk-bg.png",
  "config": {
    "keyColor": "#1A1A2E",
    "keyTextColor": "#00F5D4",
    "specialKeyColor": "#FF007F",
    "keyRadius": 8,
    "fontFamily": "Orbitron",
    "isPremium": false
  },
  "categoryId": 1,
  "order": 1,
  "isActive": true
}
```
> Required: `name`, `categoryId` | Optional: `thumbnailUrl`, `backgroundUrl`, `config` (JSON object), `order`, `isActive`

### 2.2 Bulk Create Keyboard Themes
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/v1/admin/keyboard-themes/bulk`
- **Body (raw → JSON):**
```json
{
  "themes": [
    {
      "name": "Electric Blue",
      "thumbnailUrl": "https://cdn.example.com/themes/blue-thumb.png",
      "backgroundUrl": "https://cdn.example.com/themes/blue-bg.png",
      "config": {
        "keyColor": "#0F172A",
        "keyTextColor": "#38BDF8",
        "keyRadius": 10
      },
      "categoryId": 1,
      "order": 2,
      "isActive": true
    },
    {
      "name": "Purple Haze",
      "thumbnailUrl": "https://cdn.example.com/themes/purple-thumb.png",
      "backgroundUrl": "https://cdn.example.com/themes/purple-bg.png",
      "config": {
        "keyColor": "#2E1065",
        "keyTextColor": "#E9D5FF",
        "keyRadius": 12
      },
      "categoryId": 1,
      "order": 3,
      "isActive": true
    }
  ]
}
```

### 2.3 Get All Keyboard Themes (Admin)
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/admin/keyboard-themes?page=1&limit=20&categoryId=1&search=neon`
- **Body:** None *(query params `page`, `limit`, `categoryId`, `search` are optional)*

### 2.4 Get Single Keyboard Theme by ID
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/admin/keyboard-themes/1`
- **Body:** None

### 2.5 Update Keyboard Theme
- **Method:** `PUT`
- **URL:** `http://localhost:3000/api/v1/admin/keyboard-themes/1`
- **Body (raw → JSON):**
```json
{
  "name": "Cyberpunk Neon Pro",
  "thumbnailUrl": "https://cdn.example.com/themes/cyberpunk-thumb-v2.png",
  "backgroundUrl": "https://cdn.example.com/themes/cyberpunk-bg-v2.png",
  "config": {
    "keyColor": "#16213E",
    "keyTextColor": "#00F5D4",
    "specialKeyColor": "#FF2E63",
    "keyRadius": 10,
    "isPremium": true
  },
  "categoryId": 1,
  "order": 1,
  "isActive": true
}
```
> All fields optional.

### 2.6 Delete Keyboard Theme (Soft-delete)
- **Method:** `DELETE`
- **URL:** `http://localhost:3000/api/v1/admin/keyboard-themes/1`
- **Body:** None

---

## 3. Public APIs (No Auth Header Needed)

### 3.1 Sync Status Check (Check if admin made changes)
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/public/sync/status?timestamp=2026-11-30T12:00:00.000Z`
- **Body:** None *(`timestamp` is optional; omit on first check)*

### 3.2 Delta Sync (Initial load or only updated/deleted categories & themes since `timestamp`)
- **Method:** `GET`
- **URL (Initial Load):** `http://localhost:3000/api/v1/public/sync`
- **URL (Delta Sync):** `http://localhost:3000/api/v1/public/sync?timestamp=2026-11-30T12:00:00.000Z`
- **Body:** None

### 3.3 Get Active Categories
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/public/categories?page=1&limit=50&search=`
- **Body:** None

### 3.4 Get All Active Categories With Their Themes
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/public/categories/with-themes`
- **Body:** None

### 3.5 Get Single Active Category
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/public/categories/1`
- **Body:** None

### 3.6 Get Themes by Category ID
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/public/categories/1/themes`
- **Body:** None

### 3.7 Search Keyboard Themes
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/public/keyboard-themes/search?q=cyberpunk`
- **Body:** None

---

## 4. Health & Info

### 4.1 API Info
- **Method:** `GET`
- **URL:** `http://localhost:3000/`

### 4.2 Health Check
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/health`

---

## 5. AI Emojis (Replicate AI + AWS S3)

> Note: Generation endpoints (`5.1–5.3`) require `REPLICATE_API_TOKEN`, Replicate model IDs, and AWS S3 credentials in `.env`. Retrieval, packages, and DB management endpoints work with PostgreSQL directly.

### 5.1 Create Text AI Emoji
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/create`
- **Body (raw → JSON):**
```json
{
  "uid": "user_123",
  "message": "happy dancing cat with sunglasses",
  "style": 1,
  "isPrivate": true
}
```
> Required: `uid`, `message` (or `prompt`) | Optional: `style` (`1` = default model, `2` = sticker maker), `isPrivate`

### 5.2 Create Face AI Emoji (Multipart Form-Data)
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/create-face`
- **Body (`form-data`):**
  - `uid`: `user_123` *(Text, required)*
  - `image`: `<select PNG/JPEG/WebP file>` *(File, required, max 10 MB)*
  - `isPrivate`: `true` *(Text, optional)*

### 5.3 Create Flux AI Emoji
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/create-flux`
- **Body (raw → JSON):**
```json
{
  "uid": "user_123",
  "prompt": "cute 3d golden crown emoji",
  "isPrivate": true
}
```
> Required: `uid`, `prompt` (or `message`) | Optional: `isPrivate`

### 5.4 Get Public AI Emojis
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/public?page=1&limit=20`
- **Body:** None

### 5.5 Get User AI Emojis
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/user/user_123?page=1&limit=20`
- **Body:** None

### 5.6 Toggle Favorite
- **Method:** `PATCH`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/favorite`
- **Body (raw → JSON):**
```json
{
  "uid": "user_123",
  "aiEmojiId": 1,
  "isFavorite": true
}
```

### 5.7 Get User Favorite AI Emojis
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/favorites/user_123?page=1&limit=20`
- **Body:** None

### 5.7 Update Privacy
- **Method:** `PATCH`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/privacy`
- **Body (raw → JSON):**
```json
{
  "uid": "user_123",
  "aiEmojiId": 1,
  "isPrivate": false
}
```

### 5.8 Update User UID (Migrate emojis/packages from old UID to new UID)
- **Method:** `PATCH`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/uid`
- **Body (raw → JSON):**
```json
{
  "oldUid": "user_123",
  "newUid": "user_456"
}
```

### 5.9 Delete AI Emoji
- **Method:** `DELETE`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/1?uid=user_123`
- **Body:** None *(or pass `{"uid": "user_123"}` in JSON body)*

### 5.10 Save Installed Emoji Package
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/packages`
- **Body (raw → JSON):**
```json
{
  "uid": "user_123",
  "packageName": "neon-pack-v1"
}
```

### 5.11 Get Saved Emoji Packages for User
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/ai-emojis/packages/user_123`
- **Body:** None

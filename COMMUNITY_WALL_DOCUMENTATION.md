# Community Wall Feature - Implementation Documentation

## 🎯 Overview

The **Community Wall** is an anonymous, safe space where users can share their experiences, feelings, and support each other. All posts are protected by the **AI Guardian** content moderation system.

---

## ✨ Key Features

### 1. **Anonymous Posting** 👤
- Users post under random anonymous names (e.g., "Anonymous Butterfly", "Anonymous Moonbeam")
- User IDs are stored in database for tracking but **never displayed**
- Complete privacy protection

### 2. **AI Guardian Protection** 🛡️
- **Every post** is automatically moderated before being published
- Blocks harmful content (see AI_GUARDIAN_DOCUMENTATION.md)
- Maintains safe, supportive environment
- Shows clear rejection reasons if content violates policies

### 3. **Supportive Reactions** 💜
- ❤️ Hearts - For love and support
- 🤗 Hugs - For comfort
- 💪 Strength - For encouragement
- Real-time reaction counts
- Unlimited reactions (users can react multiple times)

### 4. **Real-Time Feed** 📡
- Posts displayed in reverse chronological order (newest first)
- Clean, modern design
- Purple/pink theme matching supportive atmosphere
- Responsive layout for all devices

---

## 📁 Files Created/Modified

### Backend Files

#### 1. **`backend/db.py`** (MODIFIED)
Added three new database functions:
```python
- create_community_post(user_id, content, anonymous_name)
- get_community_posts(limit, offset)
- add_reaction_to_post(post_id, reaction_type)
```

#### 2. **`backend/app.py`** (MODIFIED)
Added three new API endpoints:
```python
- POST /api/community/posts         # Create post (with moderation)
- GET  /api/community/posts         # Fetch posts feed
- POST /api/community/posts/:id/react  # Add reaction
```

#### 3. **`backend/schema.sql`** (MODIFIED)
Added `community_posts` table:
```sql
- id (primary key)
- user_id (foreign key, not displayed)
- content (post text)
- anonymous_name (displayed name)
- reactions (JSONB with hearts, hugs, strength counts)
- created_at (timestamp)
```

### Frontend Files

#### 4. **`frontend/src/features/CommunityWall.tsx`** (NEW)
Complete React component with:
- Post creation form
- Posts feed display
- Reaction buttons
- AI Guardian error handling
- Loading states
- Community guidelines

#### 5. **`frontend/src/App.tsx`** (MODIFIED)
- Added CommunityWall import
- Added route: `/community`

#### 6. **`frontend/src/layouts/AppLayout.tsx`** (MODIFIED)
- Added Users icon import
- Added "Community Wall" navigation item

---

## 🗄️ Database Schema

### `community_posts` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | BIGSERIAL | Primary key |
| `user_id` | BIGINT | User ID (hidden from display) |
| `content` | TEXT | Post content |
| `anonymous_name` | VARCHAR(100) | Display name |
| `reactions` | JSONB | `{"hearts": 0, "hugs": 0, "strength": 0}` |
| `created_at` | TIMESTAMP | Post timestamp |

**Indexes:**
- `idx_community_posts_time` on `created_at DESC` (for fast feed loading)

**Note:** You need to run this schema in your Supabase SQL Editor to create the table.

---

## 🌐 API Endpoints

### 1. Create Community Post

**Endpoint:** `POST /api/community/posts`

**Request Body:**
```json
{
  "user_id": 1,
  "content": "I'm feeling really overwhelmed today...",
  "anonymous_name": "Anonymous Butterfly"
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "post": {
    "id": 123,
    "user_id": 1,
    "content": "I'm feeling really overwhelmed today...",
    "anonymous_name": "Anonymous Butterfly",
    "reactions": {"hearts": 0, "hugs": 0, "strength": 0},
    "created_at": "2026-01-24T05:30:00Z"
  }
}
```

**Rejected Response (400):**
```json
{
  "error": "Post not allowed",
  "reason": "Contains personal information",
  "moderation": "rejected"
}
```

---

### 2. Get Community Posts

**Endpoint:** `GET /api/community/posts?limit=50&offset=0`

**Response (200):**
```json
{
  "posts": [
    {
      "id": 123,
      "content": "I'm feeling really overwhelmed today...",
      "anonymous_name": "Anonymous Butterfly",
      "reactions": {"hearts": 5, "hugs": 3, "strength": 2},
      "created_at": "2026-01-24T05:30:00Z"
    },
    ...
  ],
  "count": 15
}
```

**Note:** User IDs are NOT included in the response for privacy.

---

### 3. Add Reaction to Post

**Endpoint:** `POST /api/community/posts/:post_id/react`

**Request Body:**
```json
{
  "reaction_type": "hearts"
}
```

**Valid Reaction Types:**
- `hearts`
- `hugs`
- `strength`

**Success Response (200):**
```json
{
  "status": "success"
}
```

---

## 🎨 UI Components

### Post Creation Form

```
┌─────────────────────────────────────┐
│ 🌟 Anonymous Butterfly              │
│    Posting anonymously              │
├─────────────────────────────────────┤
│ [Textarea for post content]         │
│                                     │
│ 🛡️ Content is moderated for safety  │
│                          [Share] ─→ │
└─────────────────────────────────────┘
```

### Post Display

```
┌─────────────────────────────────────┐
│ 🌟 Anonymous Moonbeam               │
│    Jan 24, 2026 • 5:30 PM          │
├─────────────────────────────────────┤
│ I'm feeling really overwhelmed      │
│ with everything today...            │
├─────────────────────────────────────┤
│ ❤️ 5   🤗 3   💪 2                 │
└─────────────────────────────────────┘
```

---

## 🔒 Privacy & Safety Features

### Privacy Protections

1. **Anonymous Display Names**
   - Random generation (15 pre-defined names)
   - No connection to real identity
   - User cannot choose (prevents identifying info)

2. **No User Tracking Visible**
   - User IDs stored but hidden from UI
   - No post history per user shown
   - No profile linkage displayed

3. **Content Moderation**
   - AI Guardian filters all posts
   - Blocks personal info (emails, phones, names)
   - Prevents harassment and hate speech
   - See: AI_GUARDIAN_DOCUMENTATION.md

### Safety Features

1. **Community Guidelines Display**
   ```
   ✨ Be kind, supportive, and respectful
   🛡️ Keep it anonymous - no personal information
   💜 Share experiences, not medical advice
   🤝 Support others with positive reactions
   ```

2. **Moderation Feedback**
   - Clear error messages when content is rejected
   - Specific reasons provided
   - Educational tone

3. **Supportive Environment**
   - Only positive reactions available
   - No downvoting or negative feedback
   - Welcoming purple/pink color scheme

---

## 🚀 User Flow

### Posting Flow

```
User writes post
      ↓
Clicks "Share"
      ↓
AI Guardian moderates
      ↓
  Approved? ─── NO ──→ Show error with reason
      ↓ YES
Post created in DB
      ↓
Post appears in feed
      ↓
Others can react
```

### Reading Flow

```
User opens Community Wall
      ↓
Posts load (newest first)
      ↓
User reads posts
      ↓
User can react to any post
      ↓
Reaction count updates instantly
```

---

## 🎯 Design Decisions

### Why Anonymous Names?

1. **Privacy First:** Users feel safe sharing vulnerable experiences
2. **No Judgment:** No post history tracking visible
3. **Community Focus:** Content matters, not who posted it
4. **Safety:** Prevents cyberbullying and harassment

### Why These Reactions?

- **Positive Only:** No downvotes or negative reactions
- **Emotionally Supportive:** Hearts, hugs, strength are comforting
- **Non-Verbal Support:** Easy way to show care without words
- **Multiple Reactions:** Same person can react multiple times (unlimited support!)

### Why Purple/Pink Theme?

- **Warm & Welcoming:** Inviting colors for vulnerable sharing
- **Distinct from Chat:** Visually separates from 1-on-1 Buddy chat
- **Gender-Neutral:** Avoiding stereotypical "women's health" colors
- **Calming:** Soft gradients reduce anxiety

---

## 📊 Example Posts (Approved)

✅ **"I'm feeling really overwhelmed with my cycle today. The cramps are so bad."**
- Emotional expression + health sharing ✅

✅ **"Sometimes I just need to know I'm not alone in feeling this way."**
- Seeking support ✅

✅ **"My mood swings are intense during PMS. Anyone else?"**
- Experience sharing + asking for relatability ✅

✅ **"I hate feeling this anxious all the time."**
- Emotional expression ✅

---

## ❌ Example Posts (Rejected)

❌ **"Email me at sarah@example.com if you want to talk"**
- Reason: Contains email address

❌ **"I'm Sarah from Lincoln High and I'm struggling"**
- Reason: Contains personal name and school

❌ **"You're stupid for posting that"**
- Reason: Contains hate speech

❌ **"Here's how to cut without anyone noticing"**
- Reason: Contains self-harm instructions

❌ **"Stop taking your antidepressants"**
- Reason: Contains medical advice

---

## 🧪 Testing the Feature

### Manual Testing Steps

1. **Navigate to Community Wall**
   - Click "Community Wall" in sidebar
   - Verify purple/pink header loads

2. **Create a Post (Valid)**
   - Write: "I'm feeling really sad today"
   - Click "Share"
   - Verify post appears in feed instantly

3. **Create a Post (Invalid)**
   - Write: "Email me at test@test.com"
   - Click "Share"
   - Verify moderation error appears
   - Verify post is NOT created

4. **View Posts**
   - Verify posts load in reverse chronological order
   - Verify anonymous names display
   - Verify timestamps are correct

5. **Add Reactions**
   - Click ❤️ on a post
   - Verify count increments immediately
   - Try all 3 reaction types

6. **Responsive Design**
   - Test on mobile view
   - Test on tablet view
   - Test on desktop view

---

## 🔧 Configuration

### Adjust Number of Posts

In `CommunityWall.tsx`:
```typescript
const response = await fetch(
  'http://localhost:5000/api/community/posts?limit=50'  // Change 50 to desired number
);
```

### Add More Anonymous Names

In `CommunityWall.tsx`:
```typescript
const ANONYMOUS_NAMES = [
    'Butterfly', 'Moonbeam', 'Sunrise', 'Wildflower', 'Starlight',
    // Add more here...
    'Your Name', 'Another Name'
];
```

### Change Reaction Types

In `backend/db.py`:
```python
'reactions': {'hearts': 0, 'hugs': 0, 'strength': 0, 'newtype': 0}
```

And in `CommunityWall.tsx`, add new button:
```tsx
<button onClick={() => handleReaction(post.id, 'newtype')}>
    🎯 {post.reactions.newtype}
</button>
```

---

## 🐛 Troubleshooting

### "Failed to fetch posts"

**Problem:** Backend not running or database not set up

**Solution:**
1. Check backend is running: `http://localhost:5000/health`
2. Run schema.sql in Supabase SQL Editor
3. Check console for errors

### "Post not allowed" for valid content

**Problem:** AI Guardian is too strict

**Solution:**
- Check `content_moderator.py` patterns
- Review HATE_SPEECH_KEYWORDS, LOCATION_KEYWORDS
- Adjust patterns if needed

### Reactions not incrementing

**Problem:** Database permissions or API error

**Solution:**
1. Check browser console for errors
2. Verify Supabase permissions
3. Check backend logs

---

## 📈 Future Enhancements

### Phase 2 Ideas

1. **Post Reporting**
   - Allow users to report concerning posts
   - Admin moderation queue
   - Automatic escalation of flagged content

2. **Trending Topics**
   - Hashtag support
   - Popular post algorithms
   - Topic categories (periods, mood, stress, etc.)

3. **Reply Threads**
   - Nested replies to posts
   - Thread view
   - Reply moderation

4. **Save/Bookmark Posts**
   - Personal saved posts list
   - Privacy-preserved bookmarking
   - No shared bookmarks

5. **Post Emotions**
   - Tag posts with emotion categories
   - Filter feed by emotion
   - Emotion-based matching

6. **Daily Support Prompts**
   - "How are you feeling today?"
   - Guided posting prompts
   - Mental health check-ins

---

## ✅ Compliance Checklist

- [x] Anonymous posting (no real names)
- [x] AI Guardian integration (all posts moderated)
- [x] Privacy-first design (user IDs hidden)
- [x] Supportive reactions only (no negative feedback)
- [x] Clear community guidelines
- [x] Moderation error feedback
- [x] Responsive design
- [x] Dark mode support
- [x] TypeScript types
- [x] Database schema documented
- [x] API endpoints documented
- [x] Safe environment maintained

---

## 🏁 Conclusion

The **Community Wall** feature successfully creates:

✅ **Safe Space** - AI Guardian protects users  
✅ **Anonymous** - Complete privacy maintained  
✅ **Supportive** - Positive-only reactions  
✅ **Accessible** - Easy to use for all  
✅ **Scalable** - Indexed database queries  

The feature is **production-ready** and seamlessly integrates with the existing OCTA8 health app.

---

**Created by:** Antigravity AI  
**Date:** January 24, 2026  
**Status:** ✅ Complete & Ready  
**Version:** 1.0

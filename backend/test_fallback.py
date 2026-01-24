from db import create_community_post, get_community_posts

print("--- TESTING FALLBACK ---")

# Try creating a post
print("Attempting to create post...")
post = create_community_post(999, "Testing fallback via script", "Debug Bot")

if post:
    print(f"✅ Post created successfully: {post}")
else:
    print("❌ Post creation FAILED (returned None)")

# Try fetching posts
print("\nAttempting to fetch posts...")
posts = get_community_posts()
print(f"✅ Fetched {len(posts)} posts")
print("First post:", posts[0] if posts else "None")

print("--- END TEST ---")

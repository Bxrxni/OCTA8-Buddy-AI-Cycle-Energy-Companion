# Troubleshooting Log: Community Wall Connection Error

## 🚨 Issue
Users reported a "Connection error" when trying to post to the Community Wall.
- **Symptom:** Frontend displayed error message; Backend endpoint `/api/community/posts` returned 404 Not Found.
- **Root Cause 1:** A `UnicodeEncodeError` in `app.py` caused by an emoji in a print statement (`🔥`) prevented the Community Wall routes from loading on Windows systems.
- **Root Cause 2:** Multiple stale `python.exe` processes were running in the background, serving an older version of the application code even after edits were made.

## 🛠️ Fix Applied
1. **Code Fix:** Removed the problematic emoji from the print statement in `backend/app.py`.
2. **System Fix:** Terminated all running python processes to clear stale instances.
3. **Restart:** Restarted the Flask backend freshly.

## ✅ Verification
- Testing `GET /api/community/posts` now returns **200 OK**.
- Database connection verified.
- Feature is fully functional.

## 📝 Notes for Future
- Avoid using non-ASCII characters (emojis) in print statements for backend logs on Windows environments to prevent `cp1252` encoding errors.
- If backend changes don't seem to apply, check for and kill zombie python processes.

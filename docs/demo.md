# School AI Demo Guide

## Demo Flow
1. Open the frontend in the browser.
2. Select Student, Parent, Teacher, or Principal.
3. Ask a sample question such as:
   - "What is my attendance?"
   - "How much attendance does my child have?"
   - "Mark Rahul absent today."
   - "What is the overall attendance?"
4. Observe the AI response and voice output.
5. Show escalation flow when the user asks to talk to a teacher or management.

## Expected Behavior
- Student sees only their own attendance.
- Parent sees child attendance.
- Teacher can mark attendance for assigned class.
- Principal sees school summary analytics.
- Invalid or suspicious requests are blocked.

## Suggested Demo Script
- Start backend
- Start frontend
- Switch to Parent role
- Ask about child attendance
- Switch to Teacher role
- Mark attendance
- Switch to Principal role
- Ask for overall attendance
- Show security restrictions for unauthorized views

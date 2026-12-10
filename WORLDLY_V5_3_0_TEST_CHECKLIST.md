# V5.3.0 test checklist

## Static checks completed
- TypeScript/TSX transpilation syntax check for changed source and test files.
- Conversation reply-rubric runtime assertions (case/punctuation handling, relevant answer, unrelated answer).
- CSS brace balance check.
- ZIP archive integrity check.

## Manual checks still required on the target Android browser
- Open Practice and select Real-life conversation.
- Complete all three turns in each of the four scenarios.
- Confirm completion count and best score persist after refreshing the page.
- Confirm Back to Practice returns to the Practice hub.
- Confirm Home/Explore/Profile and the existing bottom navigation remain unchanged.

A full Vite production build and Vitest suite were not run in this environment because project dependencies are not installed here. Do not treat the manual checks as completed until tested on the device.

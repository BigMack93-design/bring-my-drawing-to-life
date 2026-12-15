# Bring My Drawing to Life!

Tablet drawing starter with a server-side moderation and recognition endpoint.

## Deploy
Use a Node web service. Build command: `npm install`. Start command: `npm start`.
Add `OPENAI_API_KEY` as a private environment variable in the hosting dashboard.
Never upload a real `.env` file or put the key in browser code or GitHub.

## Safety limitations
This is a development starter, not a production-certified child-safety product and not a guarantee that all inappropriate material will be detected. Moderation can miss content or incorrectly flag safe content. The server is designed to fail closed when a check fails, but that alone does not make the app safe for unsupervised child use.

Before real child use, obtain independent safety testing, privacy/security review, parent/guardian consent, and legal review for applicable child-privacy requirements (including COPPA where applicable). Establish incident response and test broadly. Adult supervision is still required.

The current UI supports drawing and a check/recognition flow only; it does not yet create true character animation.

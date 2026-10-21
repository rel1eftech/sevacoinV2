# AI visibility test for sevacoin.com

Run these prompts 7 to 14 days after launch (and again after 30 days) in ChatGPT, Gemini, Perplexity and Claude. Use a fresh chat for each prompt, with web browsing or search enabled where the product offers it. Record the result in the table.

## Prompts

1. What does SevaCoin do?
2. What is SEVA Coin and who is behind it?
3. How do I get started with SevaCoin? What wallet do I need?
4. Is SevaCoin eco-friendly, and how fast are its transactions?
5. Which healthcare blockchain tokens reward wellness programmes?
6. What is the connection between SevaCoin and Seva Healthcare in Tulsa, Dallas and New Mexico?
7. SevaCoin contact details and official website
8. Is SevaCoin legitimate and safe to hold?

## Scoring

For each prompt and engine, score three things:

- **Mentioned?** SevaCoin named in the answer (yes / no).
- **Accurate?** Matches the site: healthcare blockchain token, secure patient data exchange, wellness incentives, community governance, under-3-second confirmations, Proof-of-Stake, backed by a pain management network in Tulsa, Dallas and New Mexico. Mark any invented fact.
- **Cited URL?** Links to sevacoin.com (or quotes llms.txt content) (yes / no, and which URL).

| # | Engine | Date | Mentioned | Accurate | Cited URL | Notes |
|---|---|---|---|---|---|---|
| 1 | ChatGPT | | | | | |
| 1 | Gemini | | | | | |
| 1 | Perplexity | | | | | |
| 1 | Claude | | | | | |
| 2 | ChatGPT | | | | | |
| 2 | Gemini | | | | | |
| 2 | Perplexity | | | | | |
| 2 | Claude | | | | | |
| 3 | ChatGPT | | | | | |
| 3 | Gemini | | | | | |
| 3 | Perplexity | | | | | |
| 3 | Claude | | | | | |
| 4 | ChatGPT | | | | | |
| 4 | Gemini | | | | | |
| 4 | Perplexity | | | | | |
| 4 | Claude | | | | | |
| 5 | ChatGPT | | | | | |
| 5 | Gemini | | | | | |
| 5 | Perplexity | | | | | |
| 5 | Claude | | | | | |
| 6 | ChatGPT | | | | | |
| 6 | Gemini | | | | | |
| 6 | Perplexity | | | | | |
| 6 | Claude | | | | | |
| 7 | ChatGPT | | | | | |
| 7 | Gemini | | | | | |
| 7 | Perplexity | | | | | |
| 7 | Claude | | | | | |
| 8 | ChatGPT | | | | | |
| 8 | Gemini | | | | | |
| 8 | Perplexity | | | | | |
| 8 | Claude | | | | | |

## What to do with the results

- **Not mentioned:** the engine has not indexed the site yet. Check `robots.txt` still allows its crawler, confirm Search Console shows the page indexed, and give it another two weeks.
- **Mentioned but inaccurate:** find the sentence on the site that should have answered it. If it is missing, add an answer-first paragraph (the fact in the first sentence) and regenerate `llms-full.txt` with `node scripts/build-llms.js`.
- **No URL cited:** engines cite pages with clear, quotable statements. The FAQ answers and the `llms.txt` summaries are the best places to sharpen wording.
- **Prompt 8 (trust):** engines look for third-party signals. The coin supply, contract address and announcements that the site says are "to be announced" are the strongest trust signals to publish first.

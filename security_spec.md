# POLL MONEY Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. A user document `/users/{userId}` can only be read, created, updated, or deleted by the authenticated owner (`request.auth.uid == userId`).
2. Initial account creation MUST start with `coinBalance == 0`, `lifetimeCoins == 0`, `availableSpins == 0`, `dailyBonusDay == 0`, `totalSurveysCompleted == 0`, and `totalRedeemedInr == 0` (no fabricated earnings).
3. Daily Bonus updates MUST only add `+10` coins, advance `dailyBonusDay` by `+1` (or restart from `7` to `1`), and change `lastDailyClaimAt` to a new `YYYY-MM-DD` date string.
4. Free Spin Wheel updates MUST decrement `availableSpins` by `1` (requiring `availableSpins >= 1`) and add strictly one of `[10, 25, 40, 60, 80, 90]` coins (max 90).
5. Redemption updates MUST debit strictly one of `[5000, 10000, 15000, 20000]` coins with `coinBalance >= 0`, and matching redemption records MUST have `isTestMode == true` and `status == 'test_pending'`.
6. Leaderboard entries `/leaderboard/{userId}` MUST NEVER contain email, UPI ID, or other PII.
7. All subcollection writes enforce owner-only Master Gate (`exists(/users/{userId})` and `request.auth.uid == userId`) and server timestamps (`request.time`).
8. Referral code lookups `/referralCodes/{code}` allow single-document `get` only (no `list` scraping).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Profile Create**: Creating `/users/userA` while signed in as `userB`.
2. **Initial Coin Minting**: Creating `/users/userA` with `coinBalance: 50000`.
3. **Shadow Field Injection**: Updating `/users/userA` with `{ displayName: "Test", isAdmin: true }`.
4. **Arbitrary Balance Inflation**: Updating `/users/userA` to set `coinBalance: existing + 9999`.
5. **Double Daily Claim**: Claiming daily bonus with the same `lastDailyClaimAt` date string.
6. **Unauthorized Spin Without Earned Credits**: Using free spin when `availableSpins == 0`.
7. **Over-Limit Spin Reward**: Adding `coinsWon: 500` in `/spinHistory`.
8. **Cross-User PII Read**: Reading `/users/userA` while authenticated as `userB`.
9. **Leaderboard PII Leak**: Writing `email` field into `/leaderboard/userA`.
10. **Invalid Redemption Amount**: Submitting `/redemptions` with `amountInr: 500, coinsUsed: 500`.
11. **Referral Code Scraping**: Calling `list` on `/referralCodes`.
12. **Client-Forged Timestamp**: Creating `/coinHistory` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.

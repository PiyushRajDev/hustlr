# Hustlr

Daily LeetCode accountability for small groups. Everyone in a group has the same daily target. Miss it and you land on the Wall of Shame.

1. Sign in and link your LeetCode username.
2. Create a group with a daily target, or join one with an invite code.
3. A nightly job compares each member's solved counts with yesterday's, then updates points and streaks.

## Scoring

| | Points |
|---|---|
| Easy / medium / hard solved | 10 / 20 / 40 |
| Target missed | −20, and the streak resets |
| Every 7th day of a streak | +20 |

Points and streaks are kept separately for each group. The rules are in [`lib/evaluation/score.ts`](lib/evaluation/score.ts), with tests in [`tests`](tests).

Someone's first day only records a starting point, because there is nothing to compare it with.

## Run it

Next.js, Prisma, Postgres and Clerk. You need Node 22, a Postgres database and a Clerk project.

```bash
npm install
cp .env.example .env      # fill in
npx prisma db push
npm run dev
```

To run the evaluation by hand:

```bash
curl -X POST localhost:3000/api/cron/evaluate -H "Authorization: Bearer $CRON_SECRET"
```

`npm test` covers scoring, Indian-time date handling and access to the cron endpoint.

## Known limits

- The job is scheduled for 23:59 IST. If the host runs it late, after midnight, that day's work is counted towards the next day.
- LeetCode has no official public API. If it changes or blocks its endpoint, evaluation stops.
- The Wall of Shame is public by design.

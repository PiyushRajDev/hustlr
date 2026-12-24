import assert from "node:assert/strict";
import { test } from "node:test";

import { isCronAuthorized } from "../lib/cron-auth";
import { getISTDateString, getPreviousISTDateString } from "../lib/date";
import { scoreDay } from "../lib/evaluation/score";
import { bestCurrentStreak, countStreak } from "../lib/evaluation/streak";

const solved = (easySolved: number, mediumSolved: number, hardSolved = 0) => ({
  easySolved,
  mediumSolved,
  hardSolved,
});
const target = { easyRequired: 1, mediumRequired: 1 };

test("meeting the target extends the streak and scores each difficulty", () => {
  assert.deepEqual(scoreDay(solved(12, 6, 3), solved(10, 5, 2), target, 2), {
    completed: true,
    easyDelta: 2,
    mediumDelta: 1,
    hardDelta: 1,
    streakDay: 3,
    pointsAwarded: 80,
  });
});

test("missing the target resets the streak and costs 20 points", () => {
  const result = scoreDay(solved(11, 5), solved(10, 5), target, 9);
  assert.equal(result.streakDay, 0);
  assert.equal(result.pointsAwarded, -10);
});

test("every seventh day earns a bonus", () => {
  const points = (streak: number) =>
    scoreDay(solved(1, 1), solved(0, 0), target, streak).pointsAwarded;
  assert.equal(points(5), 30);
  assert.equal(points(6), 50);
  assert.equal(points(13), 50);
});

test("a count that goes down is not a negative score", () => {
  assert.equal(scoreDay(solved(9, 5), solved(10, 5), target, 0).pointsAwarded, -20);
});

test("days follow Indian time, across months and leap years", () => {
  assert.equal(getISTDateString(new Date("2026-08-19T18:29:00Z")), "2026-08-19");
  assert.equal(getISTDateString(new Date("2026-08-19T18:30:00Z")), "2026-08-20");
  assert.equal(getPreviousISTDateString("2026-01-01"), "2025-12-31");
  assert.equal(getPreviousISTDateString("2028-03-01"), "2028-02-29");
});

test("the cron endpoint stays closed when no secret is configured", () => {
  assert.equal(isCronAuthorized("Bearer undefined", undefined), false);
  assert.equal(isCronAuthorized("Bearer ", ""), false);
  assert.equal(isCronAuthorized(null, "s3cret"), false);
  assert.equal(isCronAuthorized("Bearer wrong!", "s3cret"), false);
  assert.equal(isCronAuthorized("Bearer s3cret", "s3cret"), true);
});

test("a streak counts completed days back to the last miss", () => {
  const days = (...completed: boolean[]) => completed.map((done) => ({ completed: done }));
  assert.equal(countStreak(days(true, true, false, true)), 2);
  assert.equal(countStreak(days(false, true, true)), 0);
  assert.equal(countStreak(days(true, true, true)), 3);
  assert.equal(countStreak([]), 0);
});

test("the dashboard shows the best group's streak, whichever group was scored last", () => {
  const day = (groupId: string, completed: boolean) => ({ completed, dailyChallenge: { groupId } });
  const results = [
    day("a", false), day("b", true),
    day("a", true), day("b", true),
    day("a", true), day("b", false),
  ];
  assert.equal(bestCurrentStreak(results), 2);
  assert.equal(bestCurrentStreak([...results].reverse().slice(0, 1)), 0);
  assert.equal(bestCurrentStreak([]), 0);
});

export const ROASTS: string[] = [
  "Time complexity: O(1) effort. Space complexity: Maximum disappointment.",
  "Bro treated LeetCode like a binary tree and left us hanging.",
  "Even a Two Sum attempt would have saved you from this Wall of Shame.",
  "Your streak has officially dereferenced a null pointer.",
  "Looks like your DSA dedication TLE'd (Time Limit Exceeded) today.",
  "Stack overflowed with excuses, but 0 problems solved.",
  "Diffing today's code against yesterday's found 404: Effort Not Found.",
  "You spent more time setting up your IDE theme than writing code today.",
  "Base case reached: zero problems completed. Recursion stopped.",
  "Bubble sorted your priorities and put problem-solving at the bottom.",
  "A hard problem a day keeps the shame away. Zero problems keeps you right here.",
  "Dijkstra found the shortest path to your missed target.",
];

export function getRandomRoast(): string {
  const index = Math.floor(Math.random() * ROASTS.length);
  return ROASTS[index];
}

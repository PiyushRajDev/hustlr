import { LeetCodeClient } from "./client/leetcode.client";
import { FullProfileScraper } from "./scraper/fullProfile.scraper";
import { UserService } from "./services/LeetcodeService";
import { InMemoryCache } from "./cache/memory.cache";

const cache = new InMemoryCache();
const client = new LeetCodeClient();
const scraper = new FullProfileScraper(client);
const userService = new UserService(cache, scraper);

export function getLeetcodeService(): UserService {
  return userService;
}

export { LeetCodeClient, FullProfileScraper, UserService, InMemoryCache };

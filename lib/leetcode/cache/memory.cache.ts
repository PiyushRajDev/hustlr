import { ICache, CacheEntry } from "../contracts/cache.contract";

export class InMemoryCache implements ICache {
  private store = new Map<string, CacheEntry<any>>();
  private locks = new Map<string, number>();

  async get<T>(key: string): Promise<CacheEntry<T> | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    return entry as CacheEntry<T>;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    this.store.set(key, {
      data: value,
      updatedAt: Date.now(),
    });
  }

  async acquireLock(key: string, ttlSeconds: number): Promise<boolean> {
    const lockKey = `lock:${key}`;
    const now = Date.now();
    const expiresAt = this.locks.get(lockKey);

    if (expiresAt && now < expiresAt) {
      return false; // lock held
    }

    this.locks.set(lockKey, now + ttlSeconds * 1000);
    return true;
  }

  async releaseLock(key: string): Promise<void> {
    const lockKey = `lock:${key}`;
    this.locks.delete(lockKey);
  }
}

/**
 * Memori percakapan singkat per channel, disimpan di RAM.
 * Hilang saat bot restart, dan itu memang disengaja: ringan dan tanpa database.
 */
export class ChannelMemory {
  constructor(maxMessages = 20) {
    this.maxMessages = maxMessages;
    this.store = new Map();
  }

  get(channelId) {
    return this.store.get(channelId) ?? [];
  }

  push(channelId, role, content) {
    const history = this.get(channelId);
    history.push({ role, content });
    while (history.length > this.maxMessages) history.shift();
    this.store.set(channelId, history);
  }

  clear(channelId) {
    this.store.delete(channelId);
  }
}

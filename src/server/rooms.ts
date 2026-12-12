import type { PublicRoom, Visibility } from '../net/rooms';
import { generateCode } from './cli';
import type { Room } from './lobby';

// Leave time between creating a room and opening its socket, or reloading an unseated tab.
const EMPTY_GRACE_MS = 30_000;
export const MAX_ROOMS = 16;

export class RoomDirectory {
  private entries = new Map<string, { room: Room; visibility: Visibility; emptySince: number | null }>();

  constructor(private make: (code: string) => Room, private now = () => performance.now()) {}

  create(visibility: Visibility) {
    if (this.entries.size >= MAX_ROOMS) return null;
    let code = generateCode();
    while (this.entries.has(code)) code = generateCode();
    this.entries.set(code, { room: this.make(code), visibility, emptySince: this.now() });
    return code;
  }

  find(code: string) {
    return this.entries.get(code)?.room;
  }

  list() {
    const rooms: PublicRoom[] = [];
    for (const { room, visibility } of this.entries.values()) {
      if (visibility !== 'public') continue;
      const listing = room.listing();
      if (listing) rooms.push(listing);
    }
    return rooms;
  }

  advance(step: (room: Room) => void) {
    const now = this.now();
    for (const [code, entry] of this.entries) {
      step(entry.room);
      if (!entry.room.empty) entry.emptySince = null;
      else if (now - (entry.emptySince ??= now) >= EMPTY_GRACE_MS) this.entries.delete(code);
    }
  }
}

import { EventMap } from './events';

type EventName = keyof EventMap;
type Handler<T> = (event: T) => Promise<void> | void;

class EventBus {
  private handlers = new Map<EventName, Set<Handler<unknown>>>();

  on<K extends EventName>(name: K, handler: Handler<EventMap[K]>): void {
    if (!this.handlers.has(name)) {
      this.handlers.set(name, new Set());
    }
    this.handlers.get(name)!.add(handler as Handler<unknown>);
  }

  off<K extends EventName>(name: K, handler: Handler<EventMap[K]>): void {
    this.handlers.get(name)?.delete(handler as Handler<unknown>);
  }

  async emit<K extends EventName>(name: K, event: EventMap[K]): Promise<void> {
    const handlers = this.handlers.get(name);
    if (!handlers || handlers.size === 0) return;

    await Promise.all(
      [...handlers].map((h) =>
        Promise.resolve()
          .then(() => h(event))
          .catch((err) => {
            console.error(`[event-bus] handler for "${name}" failed:`, err);
          }),
      ),
    );
  }
}

export const eventBus = new EventBus();

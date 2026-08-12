import { DomainEvent } from '../types';

type EventCallback = (event: DomainEvent) => void;

class EventBus {
  private listeners: Record<string, EventCallback[]> = {};

  subscribe(eventType: DomainEvent['type'], callback: EventCallback) {
    if (!this.listeners[eventType]) {
      this.listeners[eventType] = [];
    }
    this.listeners[eventType].push(callback);

    return () => {
      this.listeners[eventType] = this.listeners[eventType].filter(cb => cb !== callback);
    };
  }

  publish(event: DomainEvent) {
    console.log(`[EventBus] Publishing ${event.type}`, event);
    const callbacks = this.listeners[event.type] || [];
    callbacks.forEach(cb => cb(event));
  }
}

export const globalEventBus = new EventBus();

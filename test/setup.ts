import { act, cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom has no layout. The virtual list needs a viewport and row sizes to
// decide what to render, so give every element a fixed one.
class ResizeObserverStub {
  constructor(private callback: ResizeObserverCallback) {}
  observe(target: Element) {
    const contentRect = { width: 600, height: target.hasAttribute('role') ? 62 : 600 } as DOMRectReadOnly
    const entry = { target, contentRect } as ResizeObserverEntry
    // Asynchronous, like the real one.
    queueMicrotask(() => act(() => this.callback([entry], this as unknown as ResizeObserver)))
  }
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver
Object.defineProperty(HTMLElement.prototype, 'offsetParent', { get: () => document.body })
Element.prototype.scrollTo = () => {}
globalThis.CSS ??= {} as typeof CSS
CSS.escape ??= value => value

afterEach(cleanup)

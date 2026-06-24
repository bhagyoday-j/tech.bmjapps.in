---
title: "How Node.js Event Loop Actually Works"
description: "Deep dive into Node.js event loop phases, callbacks, microtasks, and asynchronous execution."
category: "nodejs"
date: "2026-06-23"
updated: "2026-06-23"
author: "Bhagyoday Jadhav"
featuredImage: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=1200"
tags:
  - nodejs
  - javascript
  - backend
featured: true
---

The Node.js event loop is the core mechanism that enables asynchronous, non-blocking I/O operations despite JavaScript being single-threaded. Understanding how it operates under the hood is critical for building scalable, high-performance backend systems.

In this deep dive, we will explore the phases of the event loop, look at how microtasks (promises and `process.nextTick`) are prioritized, and analyze real code execution patterns.

## The Event Loop Architecture

When Node.js starts, it initializes the event loop, processes the provided input script, and then begins the event loop. The event loop is implemented via **libuv**, a multi-platform support library written in C that handles asynchronous I/O.

### The Phases of the Event Loop

The event loop consists of six main phases, which execute in a specific order:

```text
   ┌───────────────────────────┐
┌─>│          timers           │
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │     pending callbacks     │
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │       idle, prepare       │
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │           poll            │ <--- [Incoming Connections, Data, etc.]
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │           check           │
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │      close callbacks      │
│  └─────────────┬─────────────┘
└──────────────────────────────┘
```

1. **Timers**: This phase executes callbacks scheduled by `setTimeout()` and `setInterval()`.
2. **Pending Callbacks**: Executes I/O callbacks deferred to the next loop iteration (such as certain TCP errors).
3. **Idle, Prepare**: Used only internally by Node.js.
4. **Poll**: Retrieves new I/O events; executes I/O-related callbacks. Under certain conditions, Node.js will block here.
5. **Check**: Executes `setImmediate()` callbacks.
6. **Close Callbacks**: Executes close event callbacks, e.g., `socket.on('close', ...)`.

## Microtask Queue: The Event Loop's Fast Pass

There are two queues that do not belong to libuv's loop itself, but are part of Node.js:
- **`process.nextTick` Queue**
- **Promise Microtask Queue**

These are executed **immediately after the current operation finishes**, regardless of the current phase of the event loop. The `nextTick` queue is processed first, followed by the promise queue.

### Example: Execution Order Puzzle

Can you guess the output of this code snippet?

```javascript
console.log('1. Start');

setTimeout(() => {
  console.log('2. Timeout 1');
  Promise.resolve().then(() => console.log('3. Promise inside Timeout'));
}, 0);

setImmediate(() => {
  console.log('4. Immediate 1');
});

process.nextTick(() => {
  console.log('5. Next Tick');
});

Promise.resolve().then(() => {
  console.log('6. Promise 1');
});

console.log('7. End');
```

### The Output Explained:

1. **`1. Start`** and **`7. End`** are printed synchronously.
2. The synchronous block finishes, and the runtime checks the microtask queues.
3. The `nextTick` queue has **`5. Next Tick`**, which is printed first.
4. The Promise queue has **`6. Promise 1`**, which is printed second.
5. The Event Loop enters the **Timers** phase. It finds the `setTimeout` and prints **`2. Timeout 1`**.
6. Inside the timeout handler, a Promise is resolved. This microtask runs *immediately* before moving to the next event loop item, outputting **`3. Promise inside Timeout`**.
7. The loop progresses and enters the **Check** phase, executing the `setImmediate` block and printing **`4. Immediate 1`**.

## Summary of Best Practices

- **Never Block the Event Loop**: Avoid expensive CPU-bound algorithms in your primary thread. Use `Worker Threads` or split operations using `setImmediate()`.
- **Prefer `setImmediate` over `process.nextTick`**: `process.nextTick` can cause starvation of the event loop if called recursively.
- **Understand Timers**: A timeout of `0` is not guaranteed to fire exactly at 0ms. It has a minimum clamp of 1ms in Node.js.

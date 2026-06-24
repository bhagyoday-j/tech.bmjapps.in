---
title: "Building Production AI Apps with the New Gemini SDK"
description: "How to use the @google/genai SDK in TypeScript for chat, structured JSON schemas, and multi-modal interactions."
category: "ai"
date: "2026-06-22"
updated: "2026-06-24"
author: "Bhagyoday Jadhav"
featuredImage: "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&q=80&w=1200"
tags:
  - ai
  - gemini
  - typescript
  - nodejs
featured: true
---

Generative AI models are revolutionizing software development. With the release of Google’s modern `@google/genai` TypeScript SDK, integrating powerful multi-modal intelligence into your server-side applications is cleaner and more typed than ever before.

In this guide, we will connect to the Gemini API using the recommended client, request structured JSON outputs, and explore building custom assistants.

## Setting Up the Gen AI Client

First, install the library using npm:

```bash
npm install @google/genai
```

Unlike older experimental libraries, `@google/genai` is unified and supports the newest features like streaming, grounding, and function calling natively.

Initialize the client by providing your `GEMINI_API_KEY`:

```typescript
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});
```

## 1. Generating Text & Multi-Modal Content

The core method for text and asset processing is `ai.models.generateContent`. Let's perform a simple generation using the standard `gemini-2.5-flash` model:

```typescript
async function generateShortBio(programmerName: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Write a short professional profile bio for a developer named ${programmerName}.`,
  });

  console.log(response.text);
}
```

## 2. Enforcing Structured JSON Outlines

When feeding AI responses directly into software workflows, you want strict JSON instead of freeform text. We can enforce this using schemas:

```typescript
import { GoogleGenAI, Type } from '@google/genai';

async function parseResumeSkills(resumeText: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Identify the main technologies and skill levels from this text: "${resumeText}"`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          skills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                level: { type: Type.STRING, enum: ['beginner', 'intermediate', 'expert'] },
              },
              required: ['name', 'level'],
            }
          },
        },
        required: ['skills'],
      }
    }
  });

  const data = JSON.parse(response.text!);
  return data.skills;
}
```

## 3. Creating Multi-Turn Chats

Building interactive chatbots is simple with the session helper, which handles chat history arrays automatically:

```typescript
async function startTechnicalInterview() {
  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: 'You are an advanced React software interviewer. Ask one clear question at a time and grade the candidate.',
    }
  });

  // Turn 1
  let reply = await chat.sendMessage({ message: 'Hello! I am ready for my interview.' });
  console.log('AI:', reply.text);

  // Turn 2
  reply = await chat.sendMessage({ message: 'I have been using React for three years, mainly working with state and hooks.' });
  console.log('AI:', reply.text);
}
```

## Production Tips

- **Handle Rate Limits**: Wrap calls in backoff retries or queue processors.
- **Never expose your API key**: Avoid prefixing variables with `VITE_` or calling AI directly from client browsers.
- **Stream for responsiveness**: For long outputs, use `ai.models.generateContentStream` to stream pieces of text back to the reader immediately.

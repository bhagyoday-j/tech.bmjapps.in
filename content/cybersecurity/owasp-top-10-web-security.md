---
title: "Mastering the OWASP Top 10 Web Application Vulnerabilities"
description: "A comprehensive developer guide to understanding, testing, and preventing the critical security risks of web apps."
category: "cybersecurity"
date: "2026-06-18"
updated: "2026-06-24"
author: "Bhagyoday Jadhav"
featuredImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1200"
tags:
  - cybersecurity
  - owasp
  - backend
  - nodejs
featured: false
---

In modern software development, security is never an afterthought. Every day, thousands of web applications are compromised because of preventable security issues. The Open Web Application Security Project (OWASP) compiles the **OWASP Top 10**, a definitive guide to the ten most critical security vulnerabilities affecting web software.

Let's explore some of the most critical vulnerabilities on this list and look at how to secure our applications.

## 1. Broken Access Control (A01:2021)

Access control ensures that users cannot act outside of their intended permissions. Broken access control allows attackers to view unauthorized records, modify data, or execute administrative functions.

### The Vulnerability: Unchecked User Input

Imagine an endpoint that fetches billing statements:

```javascript
app.get('/api/statements', async (req, res) => {
  const statementId = req.query.id;
  // VULNERABLE: Anyone can pass any statement ID and read it!
  const statement = await db.statements.findOne({ id: statementId });
  res.json(statement);
});
```

### The Fix: Validate User Rights

Ensure that the requesting user's account ID matches the owner of the resource being fetched:

```javascript
app.get('/api/statements', async (req, res) => {
  const statementId = req.query.id;
  const userId = req.user.id; // From session or token validation middleware

  const statement = await db.statements.findOne({ id: statementId });

  if (!statement || statement.ownerId !== userId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  res.json(statement);
});
```

## 2. Cryptographic Failures (A02:2021)

This occurs when sensitive data (passwords, credit card records, API keys, health info) is transmitted in cleartext or encrypted with weak algorithms (like MD5 or SHA1).

### The Fix: Modern Hashing and Encryption

- Always use `bcrypt`, `argon2`, or `scrypt` for hashing passwords before storing them. Never roll your own crypto!
- Ensure all transport is forced over HTTPS using HSTS (HTTP Strict Transport Security).

Here is a secure password-hashing routine in Node.js:

```javascript
import bcrypt from 'bcrypt';

async function registerUser(username, password) {
  const saltRounds = 12;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  await db.users.insert({ username, passwordHash });
}
```

## 3. Injection (A03:2021)

Injection vulnerabilities occur when untrusted user input is directly concatenated into queries, commands, or execution paths, leading to unintended SQL or system command execution.

### Vulnerable Code: SQL Injection

```javascript
// Concatenating query parameters is a major SQL injection risk!
const query = `SELECT * FROM users WHERE email = '${req.body.email}' AND password = '${req.body.password}'`;
const user = await db.query(query);
```

### Secured Code: Parameterized Queries

```javascript
// Parameterized queries separate query structure from parameters
const query = 'SELECT * FROM users WHERE email = ? AND password = ?';
const user = await db.query(query, [req.body.email, req.body.password]);
```

## Summary Checklist

To protect your software:

- Use parameterized APIs or ORMs.
- Implement strict input validation using schemas (`Zod`, `Joi`).
- Set secure HTTP headers with `Helmet`.
- Store secrets safely inside environment variables; never commit them to repository trackers.

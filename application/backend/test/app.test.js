
import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);

  await new Promise((resolve) => {
    server.once('listening', resolve);
  });

  const { port } = server.address();
  baseUrl = `http://localhost:${port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
});

// Test 1: Health check endpoint
test('GET /api/health should return HTTP 200', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.success, true);
  assert.equal(data.message, 'TechStore backend is running!');
});

// Test 2: Unknown API endpoint
test('Unknown API endpoint should return HTTP 404', async () => {
  const response = await fetch(`${baseUrl}/api/invalid-endpoint`);
  const data = await response.json();

  assert.equal(response.status, 404);
  assert.equal(data.success, false);
  assert.equal(data.message, 'API endpoint not found.');
});

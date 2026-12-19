import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

 test('server serves app, health endpoint, and rejects traversal', async (t) => {
  const port = 3400 + Math.floor(Math.random()*500);
  const child = spawn(process.execPath, ['server.js'], { env:{...process.env, PORT:String(port)}, stdio:'ignore' });
  t.after(() => child.kill('SIGTERM'));
  let ready = false;
  for (let i=0; i<40; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/healthz`); if (r.ok) { ready=true; break; } } catch {}
    await delay(100);
  }
  assert.equal(ready, true, 'server should start');
  const health = await (await fetch(`http://127.0.0.1:${port}/healthz`)).json();
  assert.equal(health.ok, true);
  const home = await fetch(`http://127.0.0.1:${port}/`);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /SpeakBuild Studio/);
  const traversal = await fetch(`http://127.0.0.1:${port}/%2e%2e/package.json`);
  assert.notEqual(traversal.status, 200);
});
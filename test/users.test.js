const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

process.env.JWT_SECRET ||= 'test-secret';
const app = require('../src/app');
const db = require('../src/infraestructure/db');

let server;
let base;
const suffix = Date.now();
const user = { username: `ana${suffix}`, email: `ana${suffix}@example.com`, password: 'secreta123' };
const other = { username: `luis${suffix}`, email: `luis${suffix}@example.com`, password: 'secreta123' };

async function call(method, url, body, token) {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

before(async () => {
  await db.query(fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8'));
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await db.query('DELETE FROM users WHERE username = ANY($1)', [[user.username, other.username]]);
  server.close();
  await db.pool.end();
});

test('registro, login, permisos, cambio de contraseña y borrado', async () => {
  const created = await call('POST', '/users', user);
  assert.equal(created.status, 201);
  assert.equal(created.body.password, undefined);
  const { id } = created.body;
  const otherId = (await call('POST', '/users', other)).body.id;

  assert.equal((await call('POST', '/users', user)).status, 409);
  assert.equal((await call('GET', '/users')).status, 401);
  assert.equal((await call('GET', '/users', null, 'falso')).status, 403);
  assert.equal((await call('POST', '/jwt/login', { ...user, password: 'mala' })).status, 401);

  const { token } = (await call('POST', '/jwt/login', user)).body;
  assert.ok(token);
  const list = await call('GET', '/users', null, token);
  assert.ok(list.body.length >= 2 && list.body.every((u) => !('password' in u)));
  assert.equal((await call('DELETE', `/users/${otherId}`, null, token)).status, 403);
  assert.equal((await call('GET', '/users/abc', null, token)).status, 400);

  const changed = { ...user, password: 'nueva12345' };
  assert.equal((await call('PUT', `/users/${id}`, changed, token)).status, 200);
  assert.equal((await call('POST', '/jwt/login', user)).status, 401);
  assert.equal((await call('POST', '/jwt/login', changed)).status, 200);

  assert.equal((await call('DELETE', `/users/${id}`, null, token)).status, 200);
  assert.equal((await call('GET', `/users/${id}`, null, token)).status, 404);
});

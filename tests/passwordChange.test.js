const assert = require('node:assert/strict');
const { test } = require('node:test');
const mongoose = require('mongoose');

process.env.MONGODB_URI ??= 'mongodb://127.0.0.1:27017/ism-test';

test('password change saves the new password when the current password is correct', async (t) => {
  const { default: User } = await import('../models/User.js');
  const { createAccountHandlers } = await import('../lib/accountHandlers.js');

  t.mock.method(mongoose, 'connect', async () => mongoose);

  const user = {
    comparePassword: t.mock.fn(async (password) => password === 'old-password'),
    save: t.mock.fn(async () => {}),
  };

  const select = t.mock.fn(async () => user);
  t.mock.method(User, 'findById', () => ({ select }));

  const authorize = async () => ({
    user: { _id: '507f1f77bcf86cd799439011' },
  });

  const handlers = createAccountHandlers(authorize);

  const request = new Request('http://localhost/api/account/password', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      currentPassword: 'old-password',
      newPassword: 'new-password',
    }),
  });

  const response = await handlers.changePassword(request);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(user.password, 'new-password');
  assert.equal(user.comparePassword.mock.callCount(), 1);
  assert.equal(user.save.mock.callCount(), 1);
  assert.equal(select.mock.calls[0].arguments[0], '+password');
});

test('password change rejects an incorrect current password', async (t) => {
  const { default: User } = await import('../models/User.js');
  const { createAccountHandlers } = await import('../lib/accountHandlers.js');

  t.mock.method(mongoose, 'connect', async () => mongoose);

  const user = {
    comparePassword: t.mock.fn(async () => false),
    save: t.mock.fn(async () => {}),
  };

  t.mock.method(User, 'findById', () => ({
    select: async () => user,
  }));

  const handlers = createAccountHandlers(async () => ({
    user: { _id: '507f1f77bcf86cd799439011' },
  }));

  const request = new Request('http://localhost/api/account/password', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      currentPassword: 'wrong-password',
      newPassword: 'new-password',
    }),
  });

  const response = await handlers.changePassword(request);
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Current password is incorrect.');
  assert.equal(user.save.mock.callCount(), 0);
});

test('password change returns 404 when the account does not exist', async (t) => {
  const { default: User } = await import('../models/User.js');
  const { createAccountHandlers } = await import('../lib/accountHandlers.js');

  t.mock.method(mongoose, 'connect', async () => mongoose);

  t.mock.method(User, 'findById', () => ({
    select: async () => null,
  }));

  const handlers = createAccountHandlers(async () => ({
    user: { _id: '507f1f77bcf86cd799439011' },
  }));

  const request = new Request('http://localhost/api/account/password', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      currentPassword: 'old-password',
      newPassword: 'new-password',
    }),
  });

  const response = await handlers.changePassword(request);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Account not found.');
});

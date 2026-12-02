const assert = require('node:assert/strict');
const { test } = require('node:test');
const mongoose = require('mongoose');

process.env.MONGODB_URI ??= 'mongodb://127.0.0.1:27017/ism-test';

test('registered user count reads all accounts and propagates database errors', async (t) => {
  const { default: User } = await import('../models/User.js');
  const { getRegisteredUserCount } = await import('../lib/userCount.js');
  t.mock.method(mongoose, 'connect', async () => mongoose);
  const count = t.mock.method(User, 'countDocuments', async () => 3);

  assert.equal(await getRegisteredUserCount(), 3);
  assert.deepEqual(count.mock.calls[0].arguments, []);

  count.mock.mockImplementation(async () => 0);
  assert.equal(await getRegisteredUserCount(), 0);

  count.mock.mockImplementation(async () => {
    throw new Error('database unavailable');
  });
  await assert.rejects(getRegisteredUserCount(), /database unavailable/);
});

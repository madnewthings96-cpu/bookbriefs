import assert from 'node:assert/strict';
import test from 'node:test';
import { ADMIN_UID, isAdminIdentity } from '../utils/adminAuth';

test('only the configured UID grants administrator identity', () => {
  assert.equal(isAdminIdentity(null), false);
  assert.equal(isAdminIdentity({ id: 'reader', email: 'belhalyt01@proton.me' }), false);
  assert.equal(isAdminIdentity({ uid: 'reader', email: 'belhalyt01@proton.me' }), false);
  assert.equal(isAdminIdentity({ email: 'belhalyt01@proton.me' }), false);
  assert.equal(isAdminIdentity({ id: ADMIN_UID, email: 'other@example.com' }), true);
  assert.equal(isAdminIdentity({ uid: ADMIN_UID }), true);
});

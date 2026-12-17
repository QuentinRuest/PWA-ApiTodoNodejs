import { randomUUID } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { db } from '../db/connection';
import { users } from '../db/schema';
import { app } from '../server';

describe('Erreurs des routes auth', () => {
  const user = {
    firstName: 'Test',
    lastName: 'Utilisateur',
    email: `auth-${randomUUID()}@example.com`,
    password: 'TestPassword123!',
    role: 'client',
  };

  let userId: string | undefined;

  before(async () => {
    const response = await request(app)
      .post('/auth/register')
      .send(user)
      .expect(201);

    userId = response.body.id;
  });

  after(async () => {
    if (userId) {
      await db.delete(users).where(eq(users.id, userId));
    }
  });

  it('retourne 401 si le mot de passe est incorrect', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({
        email: user.email,
        password: 'MauvaisMotDePasse',
      })
      .expect(401);

    assert.equal(response.body.error, 'Invalid email or password');
  });

  it('retourne 401 si le courriel existe déjà', async () => {
    const response = await request(app)
      .post('/auth/register')
      .send(user)
      .expect(401);

    assert.equal(response.body.error, 'Invalid email or password');
  });
});
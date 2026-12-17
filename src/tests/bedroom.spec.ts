import { randomInt } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { db } from '../db/connection';
import { bedrooms } from '../db/schema';
import { app } from '../server';

describe('Erreurs des routes bedroom', () => {
  const agent = request.agent(app);

  const bedroom = {
    bedroomNumber: randomInt(100_000, 1_000_000),
    sizeM2: 20,
    bed1: 'Single Bed',
    price: 100,
    isAvailable: true,
    dateAvailableStart: '2026-12-01T15:00:00Z',
    dateAvailableEnd: '2026-12-31T11:00:00Z',
  };

  let userId: string;
  let roomId: string | undefined;

  before(async () => {
    const login = await agent
      .post('/auth/login')
      .send({
        email: 'admin@example.com',
        password: 'Test123!',
      })
      .expect(200);

    userId = login.body.user.id;

    const response = await agent
      .post('/bedroom/create')
      .send(bedroom)
      .expect(201);

    roomId = response.body.id;
  });

  after(async () => {
    if (roomId) {
      await db.delete(bedrooms).where(eq(bedrooms.id, roomId));
    }
  });

  it('retourne 401 si le numéro de chambre existe déjà', async () => {
    const response = await agent
      .post('/bedroom/create')
      .send(bedroom)
      .expect(401);

    assert.equal(response.body.error, 'Bedroom number already exists');
  });

  it('retourne 400 si le départ est avant l’arrivée', async () => {
    const response = await agent
      .post('/bedroom/bedroom/book')
      .send({
        roomId,
        userId,
        dateStart: '2026-12-12T15:00:00Z',
        dateEnd: '2026-12-10T11:00:00Z',
      })
      .expect(400);

    assert.equal(response.body.error, 'Invalid date range.');
  });

  it('retourne 409 si le séjour dépasse la période disponible', async () => {
    const response = await agent
      .post('/bedroom/bedroom/book')
      .send({
        roomId,
        userId,
        dateStart: '2026-12-10T15:00:00Z',
        dateEnd: '2027-01-01T11:00:00Z',
      })
      .expect(409);

    assert.equal(response.body.error, 'Date range is out of available period.');
  });
});
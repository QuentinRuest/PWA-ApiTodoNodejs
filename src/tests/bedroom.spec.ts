import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../server';

describe('POST /bedroom/create', () => {
  it('retourne 401 si le bedroom number existe déjà', async () => {
    //CHATGPT pour l'agent,
    const agent = request.agent(app);

    await agent
      .post('/auth/login')
      .send({
        email: 'admin@example.com',
        password: 'Test123!',
      })
      .expect(200);

    // La chambre 101 doit déjà exister dans la base.
    const response = await agent
      .post('/bedroom/create')
      .send({
        bedroomNumber: 101,
        bedroomType: 'Single',
        description: 'Chambre de test',
        nbMaxClients: 1,
        sizeM2: 20,
        bed1: 'Single Bed',
        bed2: '',
        price: 100,
        isAvailable: true,
        dateAvailableStart: '2026-12-01T15:00:00Z',
        dateAvailableEnd: '2026-12-31T11:00:00Z',
        hotelName: 'Hotel Test',
      })
      .expect(401);

    assert.equal(response.body.error, 'Bedroom number already exists');
  });
});
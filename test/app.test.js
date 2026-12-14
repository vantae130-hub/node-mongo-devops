const request = require('supertest');
const { createApp } = require('../src/app');

// Fake model: keeps notes in an array, so no MongoDB is needed in CI.
function fakeNote() {
  const notes = [];
  return {
    find: async () => notes,
    create: async ({ text }) => {
      const note = { _id: String(notes.length + 1).padStart(24, '0'), text };
      notes.push(note);
      return note;
    },
    findByIdAndDelete: async (id) => {
      const i = notes.findIndex((n) => n._id === id);
      return i === -1 ? null : notes.splice(i, 1)[0];
    },
  };
}

let app;
let connected;
beforeEach(() => {
  connected = true;
  app = createApp({ Note: fakeNote(), isDbConnected: () => connected });
});

test('GET /health is 200 when the DB is connected', async () => {
  const res = await request(app).get('/health');
  expect(res.status).toBe(200);
  expect(res.body.db).toBe('connected');
});

test('GET /health is 503 when the DB is down', async () => {
  connected = false;
  expect((await request(app).get('/health')).status).toBe(503);
});

test('POST /notes saves a note and GET /notes returns it', async () => {
  const created = await request(app).post('/notes').send({ text: 'Learn Docker' });
  expect(created.status).toBe(201);
  const list = await request(app).get('/notes');
  expect(list.body.map((n) => n.text)).toEqual(['Learn Docker']);
});

test('POST /notes rejects empty text', async () => {
  expect((await request(app).post('/notes').send({ text: '  ' })).status).toBe(400);
});

test('GET / shows notes and escapes HTML', async () => {
  await request(app).post('/notes').send({ text: '<script>x</script>' });
  const res = await request(app).get('/');
  expect(res.text).toContain('Notes App');
  expect(res.text).not.toContain('<script>x');
});

test('DELETE /notes/:id removes the note', async () => {
  const { body } = await request(app).post('/notes').send({ text: 'Delete me' });
  expect((await request(app).delete(`/notes/${body._id}`)).status).toBe(204);
  expect((await request(app).get('/notes')).body).toEqual([]);
});

test('DELETE /notes/:id handles unknown and invalid ids', async () => {
  expect((await request(app).delete(`/notes/${'f'.repeat(24)}`)).status).toBe(404);
  expect((await request(app).delete('/notes/abc')).status).toBe(400);
});

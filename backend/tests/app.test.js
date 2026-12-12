const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');

test('Backend root endpoint works', async () => {
  const server = app.listen(0);

  try {
    const port = server.address().port;

    const response = await fetch(
      `http://127.0.0.1:${port}/`
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
  } finally {
    server.close();
  }
});
const assert = require("node:assert/strict")
const test = require("node:test")
const { configuredOrigin, parseInvite } = require("../.expo/tests/mobile/invites.js")

const origin = "http://10.0.2.2:3211"
const room = { title: "Tic-Tac-Toe Arena", path: "/games/tic-tac-toe?room=AB12CD" }

test("browser invites can use the host loopback alias and lowercase codes", () => {
  assert.deepEqual(parseInvite(" http://127.0.0.1:3211/games/tic-tac-toe?room=ab12cd ", origin), room)
})

test("both forms of the installed-app scheme open the same room", () => {
  for (const url of ["gament://games/tic-tac-toe", "gament:///games/tic-tac-toe"]) {
    assert.deepEqual(parseInvite(url + "?room=AB12CD", origin), room)
  }
})

test("Expo Go room links are accepted only in development on this machine", () => {
  const url = "exp://127.0.0.1:8087/--/games/tic-tac-toe?room=AB12CD"
  assert.deepEqual(parseInvite(url, origin, true), room)
  assert.equal(parseInvite(url, origin), null)
  assert.equal(parseInvite(url.replace("127.0.0.1", "example.net"), origin, true), null)
  assert.equal(parseInvite("exp://127.0.0.1:8087", origin, true), null)
})

test("invites must name a multiplayer game on the configured server", () => {
  for (const url of [
    "http://localhost:9911/games/tic-tac-toe?room=AB12CD",
    "http://example.net:3211/games/tic-tac-toe?room=AB12CD",
    "gament://other/games/tic-tac-toe?room=AB12CD",
    "gament:///games/wordle?room=AB12CD",
    "gament:///games/unknown?room=AB12CD",
    "gament:///games/tic-tac-toe?room=X",
    "gament:///games/tic-tac-toe",
  ]) assert.equal(parseInvite(url, origin), null, url)
})

test("server configuration must be an HTTPS origin or local development origin", () => {
  assert.equal(configuredOrigin(origin + "/"), origin)
  assert.equal(configuredOrigin("https://games.example"), "https://games.example")
  assert.equal(configuredOrigin("http://games.example"), null)
  assert.equal(configuredOrigin(origin + "/games"), null)
  assert.equal(configuredOrigin(origin + "?room=AB12CD"), null)
  assert.equal(configuredOrigin(origin + "#games"), null)
  assert.equal(configuredOrigin("ftp://localhost:3211"), null)
  assert.equal(parseInvite("gament:///games/tic-tac-toe?room=AB12CD", null), null)
})

test("invalid links explain why they cannot be opened", () => {
  const { validateInvite } = require("../.expo/tests/mobile/invites.js")
  assert.match(validateInvite("", origin).error, /Paste a room/)
  assert.match(validateInvite("gament:///games/wordle?room=AB12CD", origin).error, /solo/)
  assert.match(validateInvite("gament:///games/tic-tac-toe?room=X", origin).error, /six-character/)
})

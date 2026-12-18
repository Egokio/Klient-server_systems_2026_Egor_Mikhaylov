const CLOSE_CODES = { normal:1000, lost:1006, login:4401, busy:4429, restart:4503 }
function createHub() {
  const rooms = new Map()
  function leave(name, socket) {
    const room = rooms.get(name)
    room?.delete(socket)
    if (!room?.size) rooms.delete(name)
  }
  function join(name, socket) {
    if (!rooms.has(name)) rooms.set(name,new Set())
    const room = rooms.get(name)
    if (!room.has(socket)) socket.once('close',()=>leave(name,socket))
    room.add(socket)
  }
  function send(name, text) {
    for (const s of rooms.get(name) || []) {
      if (s.readyState === 1) s.send(text)
      else leave(name,s)
    }
  }
  return {join,leave,send,rooms}
}
function authConnection(socket, session, verify) {
  if (socket.user) return socket.user
  socket.user = verify(session)
  if (!socket.user) socket.close(4401)
  return socket.user
}
function shouldReconnect(code) {
  return [1006,4429,4503].includes(code)
}
function createReconnector(random=Math.random) {
  let attempt = 0
  return {
    success() { attempt = 0 },
    next(code=1006) {
      if (!shouldReconnect(code)) return null
      if (code === 4503 && attempt++ === 0) return 0
      const delay = Math.min(30000,500 * 2 ** attempt)
      if (code !== 4503) attempt++
      return Math.max(code === 4429 ? 5000 : 0,delay) + Math.floor(random()*250)
    }
  }
}
function createHeartbeat(socket) {
  let alive = true
  socket.on('pong',()=>{ alive = true })
  return function tick() {
    if (socket.readyState !== 1) return
    if (!alive) return socket.terminate()
    alive = false
    socket.ping()
  }
}
module.exports = {createHub,authConnection,CLOSE_CODES,shouldReconnect,createReconnector,createHeartbeat}

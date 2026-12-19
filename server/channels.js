const CLOSE_CODES = {
  normal:1000, lost:1006, login:4401, busy:4429, restart:4503,
  healthy:1000, unauthenticated:4401, forbidden:4403, overload:4429, shuttingDown:4503
}
function isOpen(socket) { return socket.open ?? socket.readyState === 1 }

function createHub() {
  const rooms = new Map()
  function leave(first, second) {
    const [name,socket] = typeof first==='string' ? [first,second] : [second,first]
    const room = rooms.get(name)
    room?.delete(socket)
    if (!room?.size) rooms.delete(name)
  }
  function join(first, second) {
    const [name,socket] = typeof first==='string' ? [first,second] : [second,first]
    if (!rooms.has(name)) rooms.set(name,new Set())
    const room = rooms.get(name)
    if (!room.has(socket)) socket.once?.('close',()=>leave(name,socket))
    room.add(socket)
  }
  function send(name, data) {
    let count = 0
    const text=typeof data==='string' ? data : JSON.stringify(data)
    for (const socket of rooms.get(name) || []) {
      if (isOpen(socket)) { socket.send(text); count++ }
      else leave(name,socket)
    }
    return count
  }
  function channelsOf(socket) {
    return [...rooms].filter(([,members])=>members.has(socket)).map(([name])=>name)
  }
  function leaveAll(socket) {
    for (const name of channelsOf(socket)) leave(name,socket)
  }
  return {join,leave,send,rooms,channelsOf,leaveAll,
    members:name=>rooms.get(name)?.size ?? 0,channelCount:()=>rooms.size}
}
function authConnection(socket, session, verify) {
  if (typeof session==='function') {
    for (const [via,token] of [['cookie',socket.cookie],
      ['message',socket.firstMessage?.kind==='auth' ? socket.firstMessage.token : undefined]]) {
      const user = token ? session(token) : null
      if (user) return {ok:true,user,via}
    }
    return {ok:false,code:CLOSE_CODES.unauthenticated}
  }
  if (socket.user) return socket.user
  socket.user = verify(session)
  if (!socket.user) socket.close(CLOSE_CODES.unauthenticated)
  return socket.user
}
function shouldReconnect(code) {
  return [CLOSE_CODES.lost,CLOSE_CODES.overload,CLOSE_CODES.shuttingDown].includes(code)
}
function createReconnector(options={}) {
  const old=typeof options==='function'
  const {base=500,factor=2,cap=30000,jitter=0.2}=old ? {} : options
  const random=old ? options : Math.random
  let attempt = 0
  function succeeded() { attempt=0 }
  function nextDelay() {
    const nominal = Math.min(cap,base*factor**attempt++)
    const spread = old ? Math.floor(random()*250) : Math.round(nominal*jitter*(2*random()-1))
    return Math.max(0,Math.min(cap,nominal+spread))
  }
  return {
    success:succeeded,succeeded,nextDelay,attempts:()=>attempt,
    next(code=CLOSE_CODES.lost) {
      if (!shouldReconnect(code)) return null
      if (code===CLOSE_CODES.shuttingDown && attempt===0) { attempt++; return 0 }
      return Math.max(code===CLOSE_CODES.overload ? 5000 : 0,nextDelay())
    }
  }
}
function createHeartbeat(socket) {
  const peers=new Map()
  function add(peer) { peers.set(peer,true) }
  function pong(peer) { if (peers.has(peer)) peers.set(peer,true) }
  function round() {
    const lost=[]
    for (const [peer,alive] of peers) {
      if (!isOpen(peer)) peers.delete(peer)
      else if (!alive) {
        if (typeof peer.terminate==='function') peer.terminate()
        else peer.close(CLOSE_CODES.lost)
        peers.delete(peer)
        lost.push(peer)
      } else {
        peers.set(peer,false)
        peer.ping()
      }
    }
    return lost
  }
  if (!socket) return {add,pong,round}
  add(socket)
  socket.on('pong',()=>pong(socket))
  return round
}
module.exports = {createHub,authConnection,CLOSE_CODES,shouldReconnect,createReconnector,createHeartbeat}

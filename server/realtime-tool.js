// Kohalik mõõteriist. Igal viisil on oma server ja üks klient.
const http = require('node:http')
const WS = require('ws')
const { once } = require('node:events')
const wait = require('node:timers/promises').setTimeout

async function measure(mode) {
  let requests = 0, current = 0, pending, peer
  const sockets = [], times = [], delays = []
  const server = http.createServer((req,res) => {
    requests++
    if (mode === 'SSE') {
      res.writeHead(200, {'Content-Type':'text/event-stream'})
      res.write('retry: 3000\n\n')
      pending = res
    } else if (mode === 'long') pending = res
    else res.end(String(current))
  })
  server.on('connection', s => sockets.push(s))
  const ws = new WS.WebSocketServer({server})
  ws.on('connection', s => { requests++; peer = s })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const address = '127.0.0.1:' + server.address().port
  let last = 0, client, timer, done = false
  function receive(value) {
    const id = Number(value)
    if (id > last) {
      last = id
      delays.push(performance.now() - times[id])
    }
  }
  function ask() {
    http.get('http://' + address, res => {
      res.setEncoding('utf8')
      res.on('data', text => {
        if (mode !== 'SSE') receive(text)
        else if (text.startsWith('data:')) receive(text.slice(5))
      })
      if (mode === 'long') res.on('end', () => { if (!done) ask() })
    })
  }
  if (mode === 'WS') {
    client = new WS('ws://' + address)
    client.on('message', receive)
    await once(client,'open')
  } else {
    ask()
    if (mode === 'polling') timer = setInterval(ask,250)
  }
  for (let i=1; i<=6; i++) {
    setTimeout(() => {
      current = i
      times[i] = performance.now()
      if (mode === 'long') pending.end(String(i))
      if (mode === 'SSE') pending.write('data: '+i+'\n\n')
      if (peer) peer.send(String(i))
    }, 100 + (i-1)*500)
  }
  await wait(3000)
  done = true
  clearInterval(timer)
  const bytes = sockets.reduce((sum,s) => sum+s.bytesRead+s.bytesWritten,0)
  const mean = delays.reduce((sum,n) => sum+n,0)/delays.length
  console.log(mode, requests, bytes, delays.length, mean.toFixed(3), 'ms')
  pending?.end()
  client?.close()
  ws.close()
  server.close()
}
async function main() {
  for (const mode of ['polling','long','SSE','WS']) await measure(mode)
}
main()

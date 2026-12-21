const {chromium,webkit}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict')
const root=path.resolve(process.env.APP||'.'),out=path.resolve(process.env.OUT||'Nachweise')
fs.mkdirSync(out,{recursive:true})
const local=require('node:url').pathToFileURL(root+'/index.html').href
const server=http.createServer((req,res)=>{
 if(!['/','/index.html','/sw.js'].includes(req.url)){res.writeHead(404);res.end();return}
 res.setHeader('content-type',req.url==='/sw.js'?'text/javascript':'text/html; charset=utf-8')
 res.end(fs.readFileSync(root+(req.url==='/'?'/index.html':req.url)))
})
let url,browser,errors=[],pages=[],turn,relayURL,relayId,relayPassword
const act=(p,a,i='')=>p.locator(`button[data-act="${a}"]${i?'[data-id="'+i+'"]':''}:visible`).first()
const click=(p,a,i)=>act(p,a,i).click()
const txt=(p,s)=>p.locator(s).innerText()
const input=(p,k,t)=>p.fill('#'+k,t)
const sleep=n=>new Promise(r=>setTimeout(r,n))
async function setup(p){
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('file:')&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))errors.push('external request')})
 pages.push(p)
}
async function page(src=url,ctx){
 let p=await (ctx||await browser.newContext({viewport:{width:1360,height:840}})).newPage()
 await setup(p);await p.goto(src);await p.waitForSelector('#message');return p
}
async function snap(p,name){await p.screenshot({path:out+'/'+name+'.png',animations:'disabled'})}
async function post(p,s,thread=false){
 let t=p.locator(thread?'#answerText':'#message')
 await t.fill(s);await t.press('Enter');await p.waitForFunction(id=>!document.querySelector(id)?.value,thread?'#answerText':'#message')
}
async function dl(p,a,i){
 const [d]=await Promise.all([p.waitForEvent('download'),click(p,a,i)])
 return fs.readFileSync(await d.path())
}
async function matrix(engine,src){
 let p=await page(src),tag=engine+(src===local?'-lokal':'-http')
 await snap(p,tag+'-Start')
 await click(p,'example');await p.waitForSelector('#feed .msg')
 await p.locator('[data-act=thread]').filter({hasText:'2 Antworten'}).first().click()
 for(let [width,height] of [[1360,840],[320,640],[390,844],[720,340]]){
  await p.setViewportSize({width,height});await sleep(100)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth&&document.querySelector('#answerText').getBoundingClientRect().bottom<=innerHeight+1))
  await snap(p,tag+'-Thread-'+width)
 }
 await click(p,'back')
 for(let [width,height] of [[320,640],[390,844],[720,340]]){
  await p.setViewportSize({width,height});await snap(p,tag+'-Chat-'+width)
  await click(p,'show');await click(p,'hide')
 }
 await p.setViewportSize({width:1360,height:840})
 await click(p,'settings');await p.selectOption('#theme','dark');await click(p,'close')
 await snap(p,tag+'-Dunkel')
 await click(p,'settings');await p.check('#contrast');await p.selectOption('#theme','light');await click(p,'close')
 await snap(p,tag+'-Kontrast')
 await click(p,'dm');await p.locator('dialog [data-act=direct]').first().click();await p.waitForSelector('h1:text("Koralle")')
 await click(p,'reset');await p.waitForSelector('[data-act=reset]')
 await p.locator('#notice [data-act=connections]').click()
 await p.waitForSelector('[data-act=example]')
 await post(p,'Hallo <img src=x onerror=alert()>')
 let mid=await p.locator('.msg').first().getAttribute('data-msg')
 await click(p,'more',mid);await click(p,'edit');await input(p,'edit','Planung @Ich');await click(p,'saveEdit')
 await click(p,'more',mid);await click(p,'pin');await p.waitForSelector('#pin:visible')
 await click(p,'more',mid);await click(p,'star');await click(p,'stars');await click(p,'jump')
 await click(p,'mentions');await click(p,'jump')
 await click(p,'more',mid);await click(p,'react');await p.waitForSelector('.reaction')
 await click(p,'thread',mid);await post(p,'Antwort 1',true);await click(p,'back')
 await click(p,'search');await input(p,'query','Antwort 1');await click(p,'jump');await p.waitForSelector('#answerText');await click(p,'back')
 await click(p,'more',mid);await click(p,'task');await input(p,'due','2027-01-19')
 let task=JSON.parse(await dl(p,'export'));assert.equal(task.format,'arbeitsschritte/1');assert.equal(task.tasks[0].due,'2027-01-19');assert.equal(task.tasks[0].id,'teamhafen-'+mid)
 await input(p,'message','Entwurf')
 await p.reload();await p.waitForSelector('#message');assert.equal(await p.inputValue('#message'),'Entwurf')
 await click(p,'settings')
 const data=await dl(p,'backup')
 await click(p,'close')
 await click(p,'more',mid);await click(p,'delete');await click(p,'remove')
 await p.getByText('Nachricht gelöscht').waitFor()
 const q=await page(src)
 await click(q,'settings')
 await q.setInputFiles('#restore',{name:'backup.json',mimeType:'application/json',buffer:data})
 await q.waitForSelector('.msg')
 assert.equal(await q.inputValue('#message'),'Entwurf')
 let bad=JSON.parse(data);bad.state.msgs[0].id='invalid'
 await click(q,'settings')
 await q.setInputFiles('#restore',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))})
 await q.waitForSelector('#err:not(:empty)');assert((await txt(q,'#feed')).includes('Planung @Ich'))
 await click(q,'close')
 await click(q,'new');await input(q,'title','Neu');await click(q,'createRoom');await q.waitForSelector('h1:text("Neu")')
 await post(q,'Raumprobe')
 if(src!==local){
  await q.evaluate(async()=>{await navigator.serviceWorker.ready})
  await q.context().setOffline(true);await q.reload();await q.waitForSelector('#message')
  await q.locator('#rail [data-act=room]').filter({hasText:'Neu'}).click()
  assert((await txt(q,'#feed')).includes('Raumprobe'))
  await q.context().setOffline(false)
 }
 await click(q,'help');assert((await txt(q,'dialog')).includes('WebMCP'));await click(q,'close')
 await click(q,'spaces');await click(q,'space');await input(q,'title','Küste');await input(q,'who','Sand');await click(q,'make')
 await q.waitForSelector('#rail:has-text("Küste")')
 await click(q,'settings');await input(q,'who','Sandbank');await click(q,'profile')
 await q.waitForSelector('#rail:has-text("Sandbank")');await click(q,'mention');await click(q,'insert');await click(q,'emoji');await click(q,'insert')
 assert((await q.inputValue('#message')).includes('@Sandbank 👍'))
 await click(q,'post');await q.waitForSelector('.msg')
 await click(q,'info');await q.locator('dialog [data-act=pins]').click();await click(q,'close')
 await click(q,'files');await click(q,'close')
 await click(q,'settings');await click(q,'undo');await q.waitForSelector('dialog',{state:'hidden'})
 await q.waitForSelector('[data-act=example]')
 await click(q,'join');await input(q,'remote','{}');await click(q,'checkOffer');await q.waitForSelector('#err:not(:empty)');await click(q,'close')
 console.log('PASS',tag,'4 sizes, UI, download, restore, invalid, restart',src!==local?'offline':'')
 await p.context().close();await q.context().close()
}
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+server.address().port+'/'
 try{
  if(process.env.RELAY)await turnStart()
  for(const [name,engine] of Object.entries({chromium,webkit})){
   if(process.argv[2]&&process.argv[2]!==name&&!(name==='chromium'&&['rtc','crash','mcp','normal','cross'].includes(process.argv[2])))continue
   browser=await engine.launch(name==='chromium'?{args:[...(process.argv[2]==='mcp'?['--enable-blink-features=WebMCP']:[]),'--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--auto-select-tab-capture-source-by-title=Teamhafen','--disable-background-networking']}:{})
   console.log(name,browser.version())
   if(process.argv[2]==='cross')await cross()
   else if(['mcp','normal'].includes(process.argv[2]))await webmcp(process.argv[2]==='mcp')
   else if(process.argv[2]==='rtc')await rtc()
   else if(process.argv[2]==='crash')await crash()
   else for(const src of [local,url])await matrix(name,src)
   assert.deepEqual(errors,[]);await browser.close()
  }
 }catch(e){
  for(const p of pages.filter(p=>!p.isClosed())){console.log((await txt(p,'#err').catch(()=>'')),await p.locator('#toast').textContent().catch(()=>''));if(!['rtc','cross'].includes(process.argv[2]))await snap(p,'Fehler'+pages.indexOf(p)).catch(()=>{})}
  throw e
 }finally{await browser?.close();server.close();if(turn){turn.kill('SIGTERM');await Promise.race([new Promise(r=>turn.once('exit',r)),sleep(1000)]);if(turn.exitCode===null&&!turn.signalCode){turn.kill('SIGKILL');await new Promise(r=>turn.once('exit',r))}console.log('TURN stopped',turn.exitCode,turn.signalCode)}}
}
main().catch(e=>{console.error(e);process.exitCode=1})
async function pair(a,b,name,role,renew=false){
 await click(a,'connections')
 if(!renew){
  await click(a,'newPeer');await input(a,'person',name);await a.selectOption('#role',role)
  await click(a,'makeInvite')
 }else await click(a,'invite',await a.evaluate(n=>w.people.find(p=>p.name===n).id,name))
 await a.waitForSelector('#code',{timeout:10000})
 const offer=await a.inputValue('#code')
 await click(b,'join');await input(b,'remote',offer);await click(b,'checkOffer');await click(b,'accept')
 await b.waitForSelector('#code',{timeout:10000})
 const answer=await b.inputValue('#code')
 if(turn)assert(![relayPassword,relayId].some(s=>offer.includes(s)||answer.includes(s)))
 await input(a,'remote',answer);await click(a,'apply')
 await sleep(1800)
 for(let z of [a,b])console.log('ICE',await z.evaluate(()=>{let pc=(pending||online()[0])?.pc;return [pc?.connectionState,pc?.iceConnectionState,pc?.localDescription?.sdp.includes('.local'),pc?.remoteDescription?.sdp.includes('.local')]}))
 await b.waitForFunction(()=>online().length===1,null,{timeout:15000})
 await b.waitForSelector('dialog',{state:'hidden'})
 console.log('PASS pair',role,renew?'reconnect':'new')
}
async function roomClick(p,n){await p.locator('#rail [data-act=room]').filter({hasText:n}).first().click()}
async function upload(p,name,buffer){await click(p,'attach');await p.setInputFiles('#file',{name,mimeType:'application/octet-stream',buffer})}
async function conf(p){
 await click(p,'meeting');await click(p,'preview','audio');await p.waitForSelector('[data-id=audio][aria-pressed=true]')
 await click(p,'preview','video');await p.waitForSelector('[data-id=video][aria-pressed=true]')
 await click(p,'start');await p.waitForSelector('#call:visible')
}
async function rtc(){
 const src=process.env.FILE?local:url,a=await page(src),b=await page(src),g=await page(src)
 if(!process.env.PROBE&&!turn)for(const p of [a,b,g])await p.context().grantPermissions(['microphone','camera'])
 for(const p of [a,b,g])await p.evaluate(()=>{
  window.tracks=[];window.report=[];window.rxBytes=[]
  for(let key of ['getUserMedia','getDisplayMedia']){
   const fn=navigator.mediaDevices[key].bind(navigator.mediaDevices)
   navigator.mediaDevices[key]=async o=>{const s=await fn(o);tracks.push(...s.getTracks());return s}
  }
  const receivePacket=receive
  receive=async(p,d)=>{if(!p.server)report.push(JSON.stringify(d));return receivePacket(p,d)}
 })
 if(process.env.PROBE){
  for(const p of [a,b,g]){
   await click(p,'connections');await p.locator('summary').click();await click(p,'probe');await p.waitForSelector('#err:text("gestoppt")');await click(p,'close')
   assert(await p.evaluate(()=>tracks.every(t=>t.readyState==='ended')))
  }
 }
 if(turn){
  for(const p of [a,b,g]){
   await click(p,'connections');await click(p,'relay')
   await input(p,'turnURL',relayURL);await input(p,'turnUser',relayId);await input(p,'turnPass',relayPassword);await click(p,'setRelay')
   await p.waitForSelector('dialog',{state:'hidden'})
  }
 }
 await post(a,'Vor der Einladung')
 await pair(a,b,'Koralle','Mitglied')
 await b.getByText('Vor der Einladung').waitFor()
 await post(b,'Teamnachricht')
 await a.getByText('Teamnachricht').waitFor()
 await click(a,'thread');await post(a,'Antwort im Thread',true);await click(a,'back')
 await b.locator('[data-act=thread]').filter({hasText:'1 Antwort'}).click();await b.getByText('Antwort im Thread').waitFor();await click(b,'back')
 await roomClick(a,'Koralle');await post(a,'DM-NUR-INTERN')
 await click(a,'new');await input(a,'title','Privatprojekt');await a.check('#private');await a.check('#choice input');await click(a,'createRoom')
 await a.waitForSelector('h1:text("Privatprojekt")');await post(a,'PRIVATNACHRICHT')
 await upload(a,'geheim.txt',Buffer.from('Vertraulich'))
 await a.getByText('geheim.txt').waitFor()
 let secret=await a.evaluate(()=>w.msgs.find(m=>m.file).id)
 await click(a,'new');await input(a,'title','Zweiter Kanal');await click(a,'createRoom')
 await a.waitForSelector('h1:text("Zweiter Kanal")');await post(a,'ZWEITE NACHRICHT')
 await roomClick(a,'Allgemein')
 await pair(a,g,'Düne','Gast')
 await g.getByText('Teamnachricht').waitFor()
 await click(g,'more');await click(g,'react');await b.waitForSelector('.reaction')
 await roomClick(b,'Ich');await b.getByText('DM-NUR-INTERN').waitFor()
 await roomClick(b,'Privatprojekt');await b.getByText('PRIVATNACHRICHT').waitFor()
 await roomClick(b,'Allgemein')
 await post(g,'Gastnachricht');await b.getByText('Gastnachricht').waitFor()
 const bytes=Buffer.from(Array.from({length:300011},(_,n)=>n%251))
 await upload(b,'Segel.bin',bytes)
 await a.getByText('Segel.bin').waitFor()
 await b.waitForFunction(()=>online().every(p=>!p.trans))
 await b.waitForSelector('#toast:text("Dateiempfang bestätigt")')
 await g.getByText('Segel.bin').waitFor();await click(g,'download')
 await g.waitForFunction(()=>Object.keys(w.data).length===1)
 assert.deepEqual(await dl(g,'download'),bytes)
 assert.deepEqual(await dl(a,'download'),bytes)
 await click(a,'settings')
 const backupWithFile=await dl(a,'backup')
 await click(a,'close')
 let check=await page(src)
 await click(check,'settings')
 await check.setInputFiles('#restore',{name:'backup.json',mimeType:'application/json',buffer:backupWithFile})
 await check.waitForSelector('.file');assert.deepEqual(await dl(check,'download'),bytes)
 const damaged=JSON.parse(backupWithFile);let k=Object.keys(damaged.state.data)[0];damaged.state.data[k]='XXXX'+damaged.state.data[k].slice(4)
 await click(check,'settings');await check.setInputFiles('#restore',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(damaged))})
 await check.waitForSelector('#err:not(:empty)');await check.context().close()
 console.log('PASS file',bytes.length,'two byte comparisons')
 await upload(b,'stopp.bin',Buffer.alloc(5000000,5));await click(b,'cancelFile')
 await a.waitForFunction(()=>online().every(p=>!p.trans))
 assert(!(await txt(a,'#feed')).includes('stopp.bin'))
 await upload(b,'limit.bin',Buffer.alloc(8388609,3));await b.waitForSelector('#toast:text("8 MB")')
 console.log('PASS cancel + limit')
 await conf(a);await b.waitForSelector('#notice [data-act=meeting]');await conf(b);await conf(g)
 for(let p of [a,b,g]){
  await p.waitForFunction(()=>document.querySelectorAll('.tile').length===3)
  await p.waitForFunction(()=>[...document.querySelectorAll('.tile video')].every(v=>v.videoWidth>0),null,{timeout:12000})
  const stats=await p.evaluate(async()=>{
   let totals={video:[],audio:[]}
   for(let p of online())(await p.pc.getStats()).forEach(r=>{if(r.type==='inbound-rtp'&&r.bytesReceived)totals[r.kind].push(r.bytesReceived)})
   return totals
  })
  if(turn){
   const types=await p.evaluate(async()=>{
    let arr=[]
    for(let p of online()){
     let st=await p.pc.getStats()
     st.forEach(r=>{if(r.type==='transport'&&r.selectedCandidatePairId){
      let pair=st.get(r.selectedCandidatePairId)
      arr.push([st.get(pair.localCandidateId).candidateType,st.get(pair.remoteCandidateId).candidateType])
     }})
    }
    return arr
   })
   console.log('selected ICE',types);assert(types.length>0&&types.flat().every(t=>t==='relay'))
  }
  console.log('RTP bytes received',stats)
  assert(stats.audio.length>=2&&stats.video.length>=2)
 }
 await a.waitForSelector('#toast',{state:'hidden',timeout:7000});await snap(a,'Konferenz')
 await click(b,'toggle','audio');await b.waitForSelector('[data-id=audio][aria-pressed=false]');await click(b,'toggle','audio')
 await click(b,'toggle','video');await b.waitForSelector('[data-id=video][aria-pressed=false]');await click(b,'toggle','video')
 await click(a,'share');await a.waitForSelector('button:text("Freigabe beenden")',{timeout:10000})
 await a.waitForFunction(()=>online().every(p=>p.pc.getTransceivers()[1].sender.track===screenTrack))
 await click(a,'share');await a.waitForFunction(()=>!screenTrack&&tracks.at(-1).readyState==='ended')
 await click(a,'end')
 for(let p of [a,b,g])await p.waitForFunction(()=>!call&&tracks.every(t=>t.readyState==='ended'))
 console.log('PASS 3 participants + screen stop + local tracks ended')
 await roomClick(b,'Privatprojekt');await roomClick(a,'Privatprojekt');await conf(a);await b.waitForSelector('#notice [data-act=meeting]')
 assert(await g.evaluate(()=>!available&&!call));await click(a,'end');await roomClick(a,'Allgemein')
 const forged=await a.evaluate(()=>({id:uid(),room:w.rooms.find(c=>c.kind==='private').id,parent:'',text:'Fremdzugriff'}))
 await g.evaluate(q=>send(online()[0],{t:'post',q}),forged)
 await g.waitForSelector('#toast:text("nicht übernehmen")')
 assert(await a.evaluate(()=>!w.msgs.some(m=>m.text==='Fremdzugriff')))
 await g.evaluate(id=>send(online()[0],{t:'fetch',id}),secret)
 await g.waitForFunction(()=>online().length===0)
 await post(g,'Ausstehend');await g.getByText('Ausstehend',{exact:true}).first().waitFor()
 await post(a,'Während Trennung')
 await pair(a,g,'Düne','Gast',true)
 await a.getByText('Ausstehend',{exact:true}).first().waitFor()
 await g.getByText('Während Trennung').waitFor();await g.waitForFunction(()=>!w.queue.length)
 assert(await g.evaluate(()=>w.rooms.length===1&&new Set(w.msgs.map(m=>m.id)).size===w.msgs.length&&w.msgs.filter(m=>m.text==='Ausstehend').length===1))
 await click(g,'search');await input(g,'query','PRIVAT');assert((await txt(g,'#results')).includes('0 Treffer'));await click(g,'close')
 await click(g,'settings');const backup=(await dl(g,'backup')).toString()
 const wire=await g.evaluate(()=>report.join(''))
 if(turn)assert(![relayId,relayPassword].some(s=>backup.includes(s)||wire.includes(s)))
 for(let s of ['DM-NUR-INTERN','Privatprojekt','PRIVATNACHRICHT','geheim.txt','Zweiter Kanal','ZWEITE NACHRICHT',secret])assert(!backup.includes(s)&&!wire.includes(s))
 await click(g,'close')
 await click(g,'connections');await click(g,'drop');await g.waitForFunction(()=>online().length===0)
 await click(g,'close')
 await click(a,'connections');await click(a,'invite');await a.waitForSelector('#code');await click(a,'abort');assert(await a.evaluate(()=>!pending))
 console.log('PASS guest, private room, DM, raw packets, denied fetch, backup and reconnect')
}
async function crash(){
 let p=await page(),b=await page(url,p.context())
 await input(b,'message','Fremder Entwurf')
 await post(p,'Synchron')
 await b.getByText('Synchron',{exact:true}).waitFor();assert.equal(await b.inputValue('#message'),'Fremder Entwurf')
 await post(b,'Zurück');await p.getByText('Zurück',{exact:true}).waitFor()
 await input(b,'message','Entwurf nach Absturz')
 let ctx=b.context()
 const cd=await ctx.newCDPSession(b)
 await Promise.race([cd.send('Page.crash').catch(()=>{}),b.waitForEvent('crash')])
 let c=await page(url,ctx)
 assert.equal(await c.inputValue('#message'),'Entwurf nach Absturz')
 await c.getByText('Synchron',{exact:true}).waitFor()
 console.log('PASS Tab B synchronization and crash recovery')
}
async function webmcp(enabled){
 for(const src of [url,local]){
  const p=await page(src)
  await click(p,'example');await p.waitForSelector('#feed .msg');await click(p,'help')
  const tools=()=>p.evaluate(async()=>Array.from(await document.modelContext.getTools(),t=>t.name))
  if(!enabled){
   console.log('Normal browser',await p.evaluate(()=>typeof document.modelContext))
   assert.equal(await act(p,'agent').count(),0)
   await p.context().close();continue
  }
  assert.deepEqual(await tools(),[])
  await click(p,'agent');await p.waitForSelector('[data-act=agent]:text("Zugriff beenden")')
  assert.deepEqual(await tools(),['teamhafen_unread'])
  for(const yes of [false,true]){
   p.once('dialog',d=>yes?d.accept():d.dismiss())
   const result=await p.evaluate(async()=>{
    let mc=document.modelContext,tool=(await mc.getTools())[0]
    return await mc.executeTool(tool,{})
   })
   console.log('teamhafen_unread',src===local?'file':'http',{},yes,result)
   assert.equal(result,yes?'1':'Keine Freigabe')
  }
  await click(p,'agent');await p.waitForSelector('[data-act=agent]:text("Werkzeug anbieten")')
  assert.deepEqual(await tools(),[])
  await p.context().close()
 }
}
async function turnStart(){
 const udp=require('node:dgram'),crypto=require('node:crypto')
 const free=[]
 let lo
 for(let attempts=0;attempts<20;attempts++){
  lo=crypto.randomInt(24000,42000)
  try{
   for(let port=lo;port<=lo+24;port++){
    let socket=udp.createSocket('udp4');free.push(socket)
    await new Promise((ok,no)=>{socket.on('error',no);socket.bind(port,'127.0.0.1',ok)})
   }
   break
  }catch{free.splice(0).forEach(s=>s.close())}
 }
 assert.equal(free.length,25)
 free.forEach(s=>s.close())
 const dir=fs.mkdtempSync(path.resolve(process.env.TMPDIR||'.work','turn-'))
 relayId=crypto.randomBytes(12).toString('hex');relayPassword=crypto.randomBytes(32).toString('hex')
 relayURL='turn:127.0.0.1:'+lo+'?transport=udp'
 const config=dir+'/turn.conf'
 fs.writeFileSync(config,[
  'no-cli','no-tls','no-dtls','no-tcp','no-tcp-relay','no-multicast-peers','no-rfc5780',
  'listening-ip=127.0.0.1','relay-ip=127.0.0.1','listening-port='+lo,'min-port='+(lo+1),'max-port='+(lo+24),
  'userdb='+dir+'/users.sqlite','log-file=stdout','pidfile='+dir+'/turn.pid','allow-loopback-peers',
  'realm=teamhafen.local','lt-cred-mech','relay-threads=1','user='+relayId+':'+relayPassword
 ].join('\n')+'\n',{mode:0o600})
 try{
  turn=require('node:child_process').spawn(path.resolve(process.env.RELAY),['-c',config],{cwd:dir,stdio:'ignore'})
  await sleep(900)
  assert(turn.exitCode===null)
 }finally{fs.unlinkSync(config)}
}
async function cross(){
 assert(turn)
 let wk=await webkit.launch()
 try{
  let a=await page(),b=await page(url,await wk.newContext())
  for(let p of [a,b]){
   await click(p,'connections');await click(p,'relay')
   await input(p,'turnURL',relayURL);await input(p,'turnUser',relayId);await input(p,'turnPass',relayPassword);await click(p,'setRelay')
   await p.waitForSelector('dialog',{state:'hidden'})
  }
  await post(a,'Richtung WebKit')
  await pair(a,b,'Koralle','Mitglied')
  await b.getByText('Richtung WebKit').waitFor()
  await post(b,'Richtung Chromium')
  await a.getByText('Richtung Chromium').waitFor()
  const data=Buffer.alloc(95001,7)
  await upload(b,'Test.bin',data)
  await a.getByText('Test.bin').waitFor()
  assert.deepEqual(await dl(a,'download'),data)
  await click(a,'meeting');await click(a,'preview','video');await a.waitForSelector('[data-id=video][aria-pressed=true]');await click(a,'start')
  await b.waitForSelector('#notice [data-act=meeting]');await click(b,'meeting');await click(b,'start')
  await b.waitForFunction(()=>document.querySelectorAll('.tile video')[1]?.videoWidth>0,null,{timeout:10000})
  await click(a,'end')
  await b.waitForFunction(()=>!call)
  console.log('PASS cross engine Chromium WebKit TURN message and file + video receive')
 }finally{await wk.close()}
}

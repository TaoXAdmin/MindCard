const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
let total=0;
for(const repo of ['MindCard']){
 for(const p of ['index','en','sp','it','de']){
  const nodes={},urls=[];
  const block=()=>({children:[],append(child){this.children.push(child)}});
  const span=tag=>({tag,textContent:''});
  const el=id=>nodes[id]??={classList:{toggle(){},remove(){}},replaceChildren(f){this.children=f?.children||[];this.textContent=this.children.map(x=>x.textContent).join('')},setAttribute(){},setCustomValidity(){},prepend(){},options:[],add(opt){this.options.push(opt);this.value??=opt.value},append(){}};
  const ctx=vm.createContext({window:{addEventListener(){},SpeechRecognition:class {
   start(){ctx.engine=this;this.onstart()}
   abort(){this.onend()}
  }},location:{assign(url){urls.push(url)}},Option:class{constructor(text,value){Object.assign(this,{text,value})}},
  document:{body:{},querySelectorAll:()=>[],title:repo,addEventListener(){},getElementById:el,createDocumentFragment:block,createElement:t=>["mark","span"].includes(t)?span(t):el(t),querySelector:s=>el(s==='details p'?'p':s)},URL,clearTimeout,setTimeout});
  const run=s=>vm.runInContext(s,ctx);
  const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
  for(const [,file,code] of read(p+'.html').matchAll(/<script(?: src="([^"]+)")?>(.*?)<\/script>/g))run(file?read(file.split("?")[0]):code);
  const results=run('('+function(){
    let count=0,errors=[];
    function check(input,expected){
      const actual=decodeSpeech(clean(input));
      if (expected) {
        const rendered=displaySpeech({history:input});
        const markup=document.getElementById('transcript');
        if (rendered!==expected || markup.textContent!==input ||
            !markup.children.some(node=>node.tag==='mark')) errors.push(['markup',input]);
      }
      if(actual!==expected)errors.push([input,expected,actual]);
      count++;
    }
      const sel=document.querySelector('select');
      for(const opt of sel.options){
        sel.value=opt.value;sel.onchange();
        check(document.querySelector('details p').textContent,images(opt.text));
      }
      check('ça dans le jeu une carte truc');
      check('au final tu as choisi');
      check('au départ tu as retenu cette malchance');
      if(language==='de')check('Am Ende hast du dir eine Karte ausgesucht. Bist du deiner Intuition gefolgt?', images('Herz-Neun'));
      if(language==='it')check('All’inizio hai ricordato una carta. Vediamo se hai fortuna.', images('Quattro di Fiori'));
    return {count,errors};
  }.toString()+')()');
  console.log(repo,p,results.count,results.errors.length,results.errors.slice(0,2));total+=results.count;
  if(results.errors.length)process.exitCode=1;
  run("render('processing',ui[5])");
  assert.equal(ctx.document.body.className,'processing');
  run('endListening()');
  assert.equal(ctx.document.body.className,'idle');
  el('listen').onclick();
  assert.equal(ctx.document.body.className,'active listening');
  assert.equal(ctx.engine.lang, {index:'fr-FR',en:'en-US',sp:'es-ES',it:'it-IT',de:'de-DE'}[p]);
  ctx.engine.onerror({error:'not-allowed'});
  assert.equal(ctx.document.body.className,'error');
  assert.equal(run('session'),null);
  if (p === 'index') {
    const [phrase, expected, answer] = {
      MindCard:['Au final, tu as choisi une carte par intuition.', ['Au final','choisi','intuition'], 'Neuf de Cœur'],
      Passport:['Tu avais le huit de CŒUR !', ['huit de CŒUR'], 'drapeau de la France'],
      MasterPiece:['Parmi les deux chanteurs, la 2ème chanson.', ['deux chanteurs','2ème'], 'New York, New York (chanson)']
    }[repo];
    el('rehearsal').checked=true;
    el('listen').onclick();
    const speak=(...tokens)=>ctx.engine.onresult({results:tokens.map(([transcript,isFinal])=>Object.assign([{transcript}],{isFinal}))});
    const prefix='bonjour '.repeat(60)+'<test>';
    speak([prefix,true],[phrase,false]);
    const marks=()=>el('transcript').children.filter(x=>x.tag==='mark');
    assert.deepEqual(marks().map(x=>x.textContent),expected);
    assert.ok(marks().every(x=>x.className==='draft'));
    assert.equal(el('transcript').textContent,prefix+' '+phrase);
    speak([prefix,true],['correction',false]);
    assert.equal(marks().length,0);
    speak([prefix,true],[phrase,true]);
    assert.equal(el('transcript').textContent,prefix+' '+phrase);
    assert.deepEqual(marks().map(x=>x.textContent),expected);
    assert.equal(el('answer').textContent,answer);
    assert.equal(urls.length,0);
    assert.equal(run('session'),null);
    el('clear').onclick();
    assert.equal(el('transcript').textContent,'');
    el('rehearsal').checked=false;
  }

  if(p==='index'&&repo==='MindCard'){
    el('listen').onclick();
    const emit=(...strings)=>ctx.engine.onresult({results:strings.map(str=>Object.assign([{transcript:str.slice(1)}],{isFinal:str.startsWith('+')}))});
    emit('-Au départ tu as choisi par chance');
    emit('+Au final','-tu as imaginé par chance');
    assert.equal(urls.length,0);
    emit('+Au final','+tu as choisi une carte par intuition');
    emit('+Au final','+tu as choisi une carte par intuition');
    assert.equal(urls.length,1);assert.equal(new URL(urls[0]).searchParams.get('q'),'Neuf de Cœur');
  }
 }
}
console.log(total);

// Exercise the audio worklet with synthetic microphone blocks.
for (const sampleRate of [44100, 48000]) {
  let capture;
  const clips = [];
  vm.runInNewContext(fs.readFileSync(__dirname + '/capture.js', 'utf8'), {
    sampleRate,
    AudioWorkletProcessor: class { port = {postMessage: x => clips.push(x)} },
    registerProcessor: (name, Processor) => { capture = new Processor(); }
  });
  function play(seconds, level) {
    for (let i = 0; i < sampleRate * seconds; i += 128) {
      capture.process([[new Float32Array(128).fill(level)]]);
    }
  }
  capture.port.onmessage();
  play(4, 0);
  assert.equal(clips.length, 0);
  play(1, 0.04);
  play(0.85, 0);
  assert.equal(clips.length, 1);
  // No second command. A pause can contain background noise.
  play(1, 0.12);
  play(0.85, 0.012);
  assert.equal(clips.length, 2);
  play(8.2, 0.06);
  assert.equal(clips.length, 3);
  assert.ok(Math.abs(clips[2].length / sampleRate - 8) < 0.01);
}

// One actual button handler, real worklet and decoder. Simulate the OS,
// resampling and Whisper replies, including a partial first phrase.
async function handsFree() {
  const read = f => fs.readFileSync(__dirname + '/' + f, 'utf8');
  const repo = read('index.html').match(/<title>(.*?)<\/title>/)[1];
  const [first, second, result] = {
    MindCard:['au final', 'tu as choisi par intuition', 'Neuf de Cœur'],
    MasterPiece:['deux chanteurs', 'la deuxième chanson', 'New_York,_New_York'],
    Passport:['huit de', 'cœur', 'drapeau de la France']
  }[repo];
  let capture, stopped = 0, released = 0, requests = 0, samples = 0;
  const nodes = {}, urls = [], track = {stop(){ stopped++; }};
  const el = key => nodes[key] ??= {
    setAttribute(){},setCustomValidity(){},append(){},prepend(){},replaceChildren(){},
    classList:{toggle(){},remove(){}},add(){this.value ??= 0;}
  };
  const ctx = vm.createContext({
    URL, window:{addEventListener(){},navigator:{wakeLock:{async request(){
      requests++;
      return {async release(){released++;}};
    }}}},
    document:{body:{},getElementById:el,createElement:el,createDocumentFragment:()=>el('frag'),
      addEventListener(){},querySelectorAll:()=>[]},
    navigator:{mediaDevices:{async getUserMedia(){
      return {getTracks:()=>[track],getAudioTracks:()=>[track]};
    }}},
    location:{assign(url){urls.push(url)}},Option:class {},
    AudioContext:class {
      sampleRate=48000;
      audioWorklet={async addModule(){}};
      async resume(){} async close(){}
      createMediaStreamSource(){return {connect:node=>node}}
    },
    OfflineAudioContext:class {
      createBufferSource(){return {connect(){},start(){}}}
      createBuffer(){return {copyToChannel(){}}}
      async startRendering(){return {getChannelData:()=>new Float32Array(10)}}
    },
    AudioWorkletNode:class {
      constructor(){
        const node=this;
        vm.runInNewContext(read('capture.js'),{
          sampleRate:48000,
          AudioWorkletProcessor:class{port={postMessage:data=>node.port.onmessage({data})}},
          registerProcessor:(_,Processor)=>{capture=new Processor()}
        });
        this.port={postMessage:()=>capture.port.onmessage()};
      }
      connect(){} disconnect(){}
    },
    Worker:class {
      postMessage({audio}){
        const data = audio ? {text: samples++ ? second : first} : {ready:true};
        queueMicrotask(()=>this.onmessage?.({data}));
      }
      terminate(){}
    }
  });
  for (const [,file,code] of read('index.html').matchAll(/<script(?: src="([^"]+)")?>(.*?)<\/script>/g)) {
    vm.runInContext(file ? read(file.split('?')[0]) : code,ctx);
  }
  const tick = () => new Promise(resolve=>setImmediate(resolve));
  el('local').checked=true;
  el('rehearsal').checked=false;
  el('listen').onclick();
  await tick();
  assert.equal(ctx.document.body.className,'active listening');
  for(let n=0;n<2;n++){
    assert.equal(urls.length,0);
    for(let i=0;i<750;i++) capture.process([[new Float32Array(128).fill(i<375?0.08:0)]]);
    await tick();
  }
  assert.equal(urls.length,1);
  const target=new URL(urls[0]);
  assert.ok((target.searchParams.get('q') || target.pathname).includes(result));
  assert.deepEqual([requests,released,stopped,samples],[1,1,1,2]);
  console.log(repo, 'hands-free OK');
}
handsFree().catch(error=>{console.error(error);process.exitCode=1;});

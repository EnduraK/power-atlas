/* Reads the page aloud. Every line was recorded once with Kokoro, an open voice model, and packed into w0.bin and on.
   The lookup is by the exact words on screen, so the voice can never say something the page does not. */
const Voice=(()=>{let ac=null,idx=null,now=null,run=0,off=()=>false;const got={};
const key=t=>{let h=2166136261;for(const c of t.normalize('NFC').replace(/\s+/g,' ').trim()){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
/* the lines with 'live' and 'lives' were recorded again on 24 December 2026; they sit in the code repository */
const REPO='EnduraK/power-atlas',REV='3bd643224178ed021df04465447520148aeee823',FROM=[`https://raw.githubusercontent.com/${REPO}/${REV}/`,`https://cdn.jsdelivr.net/gh/${REPO}@${REV}/`];
const fix=async f=>{for(const u of FROM)try{const r=await fetch(u+f);if(r.ok)return r}catch(e){}return null};
let nidx=null,nbin=null;
const redo=async k=>{nidx=nidx||fix('voice-fix.json').then(r=>r?r.json():{}).catch(()=>({}));const x=(await nidx)[k];if(!x)return null;nbin=nbin||fix('w4.bin').then(r=>r&&r.arrayBuffer()).catch(()=>null);const b=await nbin;return b&&b.slice(x[1],x[1]+x[2])};
const load=()=>idx||(idx=fetch('./voice2.json').then(r=>r.json()).catch(()=>({})));
const wake=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}load()};
addEventListener('pointerdown',wake,{capture:true});addEventListener('keydown',wake,{capture:true});
const stop=()=>{run++;if(now){try{now.stop()}catch(e){}now=null}if(window.speechSynthesis)speechSynthesis.cancel()};
const clip=async t=>{const k=key(t),x=(await load())[k];if(!x)return null;if(got[k])return got[k];const y=/\blives?\b/i.test(t)&&await redo(k);if(y)return got[k]=await ac.decodeAudioData(y);const[f,a,n]=x,r=await fetch(`./w${f}.bin`,{headers:{Range:`bytes=${a}-${a+n-1}`}});let b=await r.arrayBuffer();if(r.status===200&&b.byteLength>n)b=b.slice(a,a+n);return got[k]=await ac.decodeAudioData(b)};
const play=(b,id)=>new Promise(r=>{if(id!==run)return r();const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=.95;s.buffer=b;s.connect(g).connect(ac.destination);s.onended=r;now=s;s.start()});
/* lines are spoken one after another; a new call cuts the old one off */
const say=async(...L)=>{stop();if(off()||!ac)return;const id=run;try{for(const t of L.filter(Boolean)){const b=await clip(t);if(b&&id===run)await play(b,id)}}catch(e){}};
/* free text, such as an answer from Ask: the browser's own voice */
const read=t=>{const on=window.speechSynthesis&&speechSynthesis.speaking;stop();if(on||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices().filter(v=>/^en/.test(v.lang)).sort((a,b)=>score(b)-score(a))[0];if(v)u.voice=v;u.lang=v?v.lang:'en-GB';speechSynthesis.speak(u)};
const score=v=>(/natural|neural|premium|enhanced/i.test(v.name)?4:0)+(/google/i.test(v.name)?2:0)+(v.lang==='en-GB'?1:0);
return{say,read,stop,set muted(f){off=f},key}})();

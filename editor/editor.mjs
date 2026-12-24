var Fr=Object.defineProperty;var ce=(t,e,r)=>()=>{if(r)throw r[0];try{return t&&(e=t(t=0)),e}catch(n){throw r=[n],n}};var zr=(t,e)=>{for(var r in e)Fr(t,r,{get:e[r],enumerable:!0})};async function Pe(t,e={}){{if(!["provider","connector"].includes(t))throw Error("Unknown service.");let r=await fetch("https://script.google.com/macros/s/AKfycbwxalNVKc92_i6uMhYkaOdtOCoamvR-Bo0KGsnuMDmdbXjkPV8I4EiafYDlzW1ynYoi/exec",{method:"POST",mode:"cors",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({...e,path:t})});if(!r.ok)throw Error("Could not reach Studio 24. Try again later.");let n=await r.json();if(n.error)throw Error(n.error);return n}}async function Ii(){let{archive:t}=await Pe("connector"),e=document.createElement("a");e.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(t),r=>r.charCodeAt(0))],{type:"application/zip"})),e.download="Studio 24 Connector.zip",e.click(),setTimeout(()=>URL.revokeObjectURL(e.href),3e4)}function Pt(){let t=!!Ht;Ht?.close(),Ht=null,ei=!1,vt&&!vt.closed&&vt.close(),vt=null,ti?.(Error("Connection cancelled. Open Studio 24 locally and try again."));for(let{reject:e}of Vt.values())e(Error("Computer disconnected. Check RunPod before retrying any render."));Vt.clear(),t&&Ui()}function Oi(){if(window!==window.top)throw Error("Open Studio 24 in its own tab.");if(Pt(),vt=window.open(Ye+"/cut/#studio-link","_blank","popup,width=490,height=560"),!vt)throw Error("Allow pop-ups for this site to connect this computer.");return new Promise((t,e)=>{let r=()=>{clearTimeout(a),ti=null,window.removeEventListener("message",n)},n=i=>{if(!(i.origin!==Ye||i.source!==vt)){if(i.data==="studio-link-ready")return clearTimeout(a),a=setTimeout(Pt,9e4),vt.postMessage("studio-link-request",Ye);i.data?.type!=="studio-linked"||!i.ports[0]||(r(),Ht=i.ports[0],ei=i.data.backup===!0,Ht.onmessage=({data:s})=>{if(s.closed)return Pt();let l=Vt.get(s.id);l&&(s.error?l.reject(Error(s.error)):l.resolve(s.value))},Ui(),t())}};ti=i=>{r(),e(i)};let a=setTimeout(Pt,12e3);window.addEventListener("message",n)})}async function et(t,e){if(!tt())throw Error("Open Connections and connect this computer first.");return new Promise((r,n)=>{let a=++Dr,i=l=>y=>{clearTimeout(s),Vt.delete(a),l(y)},s=setTimeout(()=>Vt.get(a)?.reject(Error("Connection timed out. Check RunPod before retrying.")),3e5);Vt.set(a,{resolve:i(r),reject:i(n)});try{Ht.postMessage({id:a,path:t,payload:e})}catch(l){Vt.get(a).reject(l)}})}async function Qt(t,e){if(tt()){if(t==="connections/use-browser"){let a=Mt.get("runpod")?.key;if(!a)throw Error("Enter a RunPod key.");let i=await et("/api/connections/runpod",{key:a});return Mt.delete("runpod"),i}return et("/api/"+t,e)}if(t==="connections")return{ai:[...Mt].filter(([a])=>a!=="runpod").map(([a,i])=>({id:a,models:i.models})),runpod:{source:"session",checked:Mt.get("runpod")?.checked}};let r=t.startsWith("connections/")?"runpod":e.provider;if(t==="connections/reset"||t==="ai/disconnect"){Mt.delete(r);return}if(t==="ai/connect"||t==="connections/runpod"){let a=e.key?.trim(),i=await Pe("provider",{action:"connect",provider:r,key:a});return Mt.set(r,{key:a,models:i.models,checked:Date.now()}),i}let n=Mt.get(r);if(!n)throw Error("Connect this provider first.");if(t==="connections/prices")return Pe("provider",{action:"prices",provider:r,key:n.key});if(t!=="ai/plan"||!n.models.includes(e.model))throw Error("Select an available model.");return Pe("provider",{...e,action:"plan",key:n.key})}async function Fi(t,e,r="src"){let n=await et("/files/"+e);if(!t.isConnected||!tt())return;let a=URL.createObjectURL(n);return t[r]=a,a}var Ye,Mt,Vt,vt,Ht,ei,Dr,ti,tt,_t,Ui,Ni,jt=ce(()=>{Ye="http://127.0.0.1:4324",Mt=new Map,Vt=new Map,ei=!1,Dr=0,tt=()=>!!Ht&&!vt.closed,_t=()=>tt()&&ei,Ui=()=>window.dispatchEvent(new Event("studio-link"));window.addEventListener("pagehide",()=>{Mt.clear(),Pt()});setInterval(()=>{vt?.closed&&Pt()},1e3);Ni=t=>Mt.has(t)});function xt(t,e){let r=0;for(let n=0;n<t.length;n++){let a=t[n];if(e<r+a.frames||n===t.length-1)return{clip:a,index:n,start:r,local:lt(e-r,0,a.frames-1)};r+=a.frames}}function zi(t,e){let r=xt(t,e);if(!r?.local||e>=dt(t))throw Error("Place the playhead inside a clip to split it.");let{clip:n,local:a,index:i}=r;return t.splice(i,1,{...n,frames:a},{...n,pin:null,in:n.in+a,frames:n.frames-a}),i+1}function Di(t,e,r,n,a=0){if(!(r>=40&&r<=240&&n>=1&&n<=16))throw Error("Choose a tempo from 40 to 240 BPM.");let i=1440/r,s=0;return t.map((l,y)=>{let o=e.get(l.id),g=o.still?1440:o.frames-l.in,u=a*24+(Math.round((s-a*24)/i)+n)*i,f=Math.min(u,a*24+Math.floor((s+g-a*24+1e-5)/i)*i),R=lt(Math.round(f)-s,1,g);if(f<=s+.5)throw Error("Clip "+(y+1)+" has less than one beat left. Trim it or choose a faster tempo.");return s+=R,{...l,frames:R}})}function Gi(t,e){let r=Math.min(18e3,Math.floor(t.length*100/e)),n=new Float32Array(r),a=0,i=0,s=0,l=0,y=0;for(let x=0;x<r;x++){let w=0,M=0,S=0;for(let A=Math.floor(x*e/100);A<Math.floor((x+1)*e/100);A++){let j=t[A];a+=(j-a)*Math.min(1,750/e),w+=j*j,M+=a*a,S+=(j-i)**2,i=j}w=Math.sqrt(w),M=Math.sqrt(M),S=Math.sqrt(S),n[x]=Math.max(0,w-s)+1.5*Math.max(0,M-l)+Math.max(0,S-y),s=w,l=M,y=S}let o=n.reduce((x,w)=>x+w,0)/r;if(r<100||!(o>1e-6))return null;for(let x=0;x<r;x++)n[x]=Math.min(8,n[x]/o)-1;let g=new Map;function u(x){if(g.has(x))return g.get(x);if(x>r*.7)return 0;let w=0,M=0;for(let A=x;A<r;A++)w+=n[A]*n[A-x],M+=n[A]**2+n[A-x]**2;let S=w*2/(M+1e-6);return g.set(x,S),S}let f=0,R=0;for(let x=70;x<=180;x++){let w=6e3/x,M=0;for(let S of[1,2,3,4,6,8,12,16]){let A=w*S,j=Math.floor(A),G=u(j)*(1-A+j)+u(j+1)*(A-j);M+=G*(S===1?2:1)}M>f&&(f=M,R=x)}if(f<.29)return null;let U=6e3/R,k=0,v=-1/0;for(let x=0;x<U;x++){let w=0;for(let M=x;M<r-.5;M+=U)w+=n[Math.round(M)];w>v&&(v=w,k=x)}return k>U/2&&(k-=U),{bpm:R,phase:k/100}}function gt(t){let e=r=>String(Math.floor(r)).padStart(2,"0");return[t/24/60,t/24%60,t%24].map(e).join(":")}function je(t,e){let r=Math.round(e*16/9);return t==="wide"?[r,e]:t==="tall"?[e,r]:[e,e]}function Wt(t,e,r){let n=t.getContext("2d"),a=t.width,i=t.height;if(n.fillStyle="#08090c",n.fillRect(0,0,a,i),!e)return;let s=e.videoWidth||e.naturalWidth||e.width,l=e.videoHeight||e.naturalHeight||e.height;if(!s||!l)return;let y=Math.max(a/s,i/l)*r.zoom/100;if(n.save(),n.filter={cold:"saturate(85%) hue-rotate(14deg) contrast(111%)",amber:"sepia(28%) saturate(142%) contrast(107%)",mono:"grayscale(100%) contrast(113%)"}[r.grade]||"none",n.drawImage(e,(a-s*y)*r.pan/100,(i-l*y)*r.tilt/100,s*y,l*y),n.restore(),r.text.trim()){let o=r.align==="lower",g=Math.min(i*.11,a*.1);n.save(),n.fillStyle="#fff",n.textBaseline="middle",n.textAlign=o?"left":"center",n.shadowColor="rgba(0,0,0,.8)",n.shadowBlur=g*.16,n.shadowOffsetY=g*.04,n.font="700 "+g+'px "Helvetica Neue",Arial,sans-serif',n.letterSpacing=g*.06+"px";let u=Math.min(1,a*.86/n.measureText(r.text).width);n.translate(a*(o?.072:.5),i*(o?.85:.5)),n.scale(u,u),n.fillText(r.text,0,0),n.restore()}}var lt,dt,kt=ce(()=>{lt=(t,e,r)=>Math.max(e,Math.min(t,r)),dt=t=>t.reduce((e,r)=>e+r.frames,0)});function Wi(){let e=new AudioBuffer({sampleRate:44100,length:705600,numberOfChannels:2}),r=l=>440*Math.pow(2,(l-69)/12),n=[[38,57,60,65,69],[34,53,57,62,65],[41,57,60,64,69],[36,55,60,62,67]],a=2*Math.PI,i=324,s=0;for(let l=0;l<2;l++){let y=e.getChannelData(l);for(let o=0;o<y.length;o++){let g=o/44100,u=g%4,f=g%.5,R=Math.floor(g/4),U=n[R],k=g%.25,v=r(U[0]),x=l?1.002:.998,w=Math.sin;i=i*1664525+1013904223>>>0;let M=i/2147483648-1,S=.5*w(a*(47*f+1.8*(1-Math.exp(-42*f))))*Math.exp(-12*f);S+=.21*w(a*v*u*.5)*Math.min(1,u*8,(4-u)*5,f*9);let A=Math.min(1,u*1.8,(4-u)*1.6);for(let G=1;G<=4;G++){let _=a*r(U[G])*u;S+=.036*(w(_)+.7*w(x*_))*A*(.52+f)}let j=a*r(U[[1,2,4,3,2,4,3,2][Math.floor(u*4)%8]])*k*x;S+=.146*(w(j)+.28*w(j*2))*Math.exp(-14*k)*Math.min(k*140,1)*(l===Math.floor(g*4)%2?1:.59),S+=(M-s)*Math.exp(-59*k)*(f>=.25?.048:.018),s=M,g%1>.5&&(S+=.102*M*Math.exp(-23*f)),y[o]=S*Math.min(1,g*240,(16-g)*1.8)}}return e}function Ne(t,e,r){let n=[];r&&t.volume&&n.push({audio:r,start:0,src:t.offset,len:dt(t.clips)/24,volume:t.volume});let a=0;for(let i of t.clips){let s=e.get(i.id);i.volume&&s.audio&&n.push({audio:s.audio,start:a/24,src:i.in/24,len:i.frames/24,volume:i.volume}),a+=i.frames}return n}function li(t,e,r){let n=[],a=t.currentTime;for(let{audio:i,start:s,src:l,len:y,volume:o}of e){let g=Math.max(0,r-s),u=Math.min(y-g,i.duration-l-g);if(u<=0)continue;let f=t.createBufferSource(),R=t.createGain();R.gain.value=o/100,f.buffer=i,f.connect(R),R.connect(t.destination),f.start(a+Math.max(0,s-r),l+g,u),n.push(f)}return()=>n.forEach(i=>i.stop())}async function Ji(t,e){if(!t.length)return null;let r=new OfflineAudioContext(2,Math.ceil(48e3*e/24),48e3);return li(r,t,0),r.startRendering()}var Fe=ce(()=>{kt()});async function pr(t){if(!t||t.duration>1200)throw Error("Choose a soundtrack up to 20 minutes for vocal sync.");let e=new OfflineAudioContext(1,Math.ceil(t.duration*16e3),16e3),r=e.createBufferSource();r.buffer=t,r.connect(e.destination),r.start(0);let n=await e.startRendering();return(await et("/api/vocals",n.getChannelData(0))).words}function Zr(t){let e=[],r=[],n=()=>{r.length&&e.push({a:r[0].a,b:r.at(-1).b,text:r.map(a=>a.t).join(" "),words:r}),r=[]};for(let a of t)r.length&&(a.a-r.at(-1).b>.55||a.b-r[0].a>4.4||r.length>=7||r.map(i=>i.t).join(" ").length+a.t.length>44)&&n(),r.push(a),(/[.!?]$/.test(a.t)||/[,;]$/.test(a.t)&&r.length>=4)&&n();return n(),e}function wr(t,e){let r=t.split(/\r?\n/).map(k=>k.trim()).filter(Boolean);if(!r.length)return Zr(e);let n=r.flatMap((k,v)=>k.split(/\s+/).map(x=>({t:x,row:v}))),a=n.length,i=e.length;if(a>2500||i>5e3)throw Error("Use a shorter lyrics file.");let s=new Uint8Array((a+1)*(i+1)),l=new Float32Array(i+1),y=e.map(k=>gr(k.t));for(let k=1;k<=a;k++){let v=new Float32Array(i+1),x=gr(n[k-1].t);for(let w=1;w<=i;w++){let M=x&&x===y[w-1]?l[w-1]+1:-1,S=k*(i+1)+w;M>=Math.max(l[w],v[w-1])?(s[S]=1,v[w]=M):l[w]>=v[w-1]?(s[S]=2,v[w]=l[w]):(s[S]=3,v[w]=v[w-1])}l=v}let o=a,g=i,u=r.map(()=>[]);for(;o&&g;){let k=s[o*(i+1)+g];k===1?(u[n[o-1].row].unshift({i:o-1,j:g-1}),o--,g--):k===2?o--:g--}let f=0,R=-1,U=[];return r.forEach((k,v)=>{let x=k.split(/\s+/),w=u[v],M=f;if(f+=x.length,w.length<Math.max(1,Math.ceil(x.length*.26)))return;let S=w[0],A=w.at(-1),j=S.j,G=A.j;for(;j>R+1&&j>S.j-(S.i-M)&&e[j].a-e[j-1].b<.36;)j--;let _=u.slice(v+1).find(z=>z.length)?.[0].j??i;for(;G+1<_&&G<A.j+f-A.i-1&&e[G+1].a-e[G].b<.36;)G++;R=G;let $=x.map((z,h)=>{let T=w.find(P=>P.i===M+h)?.j??Math.round(j+(G-j)*h/Math.max(1,x.length-1));return{...e[T],t:z}});U.push({a:e[j].a,b:e[G].b,text:k,words:$})}),U}function yr(t,e){let r=t.trim().split(/\r?\n/).filter(n=>n.trim()).map(n=>{let a=n.match(/^\s*\[(\d{1,3}):(\d{2}(?:\.\d+)?)\]\s*(.+)$/);if(!a||+a[2]>=60)throw Error("Start each timed line with [mm:ss.xx].");return{a:+a[1]*60+ +a[2],text:a[3].trim()}});for(let n=0;n<r.length;n++){let a=r[n];if(a.b=Math.min(a.a+5,r[n+1]?.a??e,e),!(a.a<a.b))throw Error("Check the order and length of your timed lines.")}return r}function Yr(t,e){if(!t.lyrics?.length||t.style==="off")return;let r=e/24+t.offset-(t.delay||0),n=t.lyrics.find(a=>r>=a.a&&r<a.b);if(n)return{row:n,t:r}}function we(t,e,r){let n=Yr(e,r);if(!n)return;let a=t.getContext("2d"),i=t.width,s=t.height,{row:l,t:y}=n;a.save();let o=Math.min(s*.05,i*.06),g=i*.88;a.font="650 "+o+'px "Helvetica Neue", Arial, sans-serif',a.textBaseline="middle",a.textAlign="left";let u=l.text.split(/\s+/),f=[[]],R=0;for(let x of u){let w=f.at(-1);w.length&&a.measureText([...w,x].join(" ")).width>g&&f.push([]),f.at(-1).push(x)}let U=Math.min(1,g/Math.max(...f.map(x=>a.measureText(x.join(" ")).width)),.27*s/(o*f.length*1.2));a.translate(i*.5,s*.875),a.scale(U,U);let k=f.map(x=>a.measureText(x.join(" ")).width),v=Math.max(...k)+o*.88;a.fillStyle="rgba(5,8,11,.78)",a.beginPath(),a.roundRect(-v/2,-o*(.76+(f.length-1)*1.21),v,o*(1.53+(f.length-1)*1.21),o*.23),a.fill(),f.forEach((x,w)=>{let M=-k[w]/2;for(let S of x){let A=l.words?.[R++];a.fillStyle=e.style==="follow"&&A&&y>=A.a&&y<A.b?"#ffab70":"#fff",a.fillText(S,M,(w-f.length+1)*o*1.21),M+=a.measureText(S+" ").width}}),a.restore()}function ur(t,e){let r=a=>{let i=Math.round(a*1e3);return new Date(i).toISOString().slice(11,23).replace(".",",")},n=0;return(t.lyrics||[]).map(a=>{let i=y=>lt(y-t.offset+(t.delay||0),0,e),s=i(a.a),l=i(a.b);return l>s?++n+`
`+r(s)+" --> "+r(l)+`
`+a.text+`

`:""}).join("")}var gr,We=ce(()=>{jt();kt();gr=t=>t.toLowerCase().replace(/[^a-z0-9]/g,"")});var vr={};zr(vr,{encode:()=>gn});import{Input as en,BlobSource as rn,ALL_FORMATS as nn,CanvasSink as an,Output as ln,Mp4OutputFormat as on,WebMOutputFormat as hn,BufferTarget as cn,CanvasSource as sn,AudioBufferSource as dn,canEncodeVideo as fn,canEncodeAudio as xn}from"/lib/mediabunny.min.mjs";async function gn(t,e,r,n,a,i){if(typeof VideoEncoder>"u"||typeof VideoDecoder>"u")throw Error("This browser cannot export video. Update your browser or save the editable project and export on a supported desktop browser.");let s=dt(t.clips);if(!s)throw Error("Add a clip first.");let l=document.createElement("canvas");[l.width,l.height]=je(t.aspect,n);let y=Ne(t,e,r),o={width:l.width,height:l.height,bitrate:n===1080?12e6:6e6},g=async(x,w)=>await fn(x,o)&&(!y.length||await xn(w,{numberOfChannels:2,sampleRate:48e3,bitrate:192e3})),u=await g("avc","aac");if(!u&&!await g("vp9","opus"))throw Error("This browser cannot encode the selected format. Try 720p or export in a supported desktop browser.");let f=u?"mp4":"webm",R=new ln({target:new cn,format:u?new on({fastStart:"in-memory"}):new hn}),U=new sn(l,{codec:u?"avc":"vp9",bitrate:o.bitrate,keyFrameInterval:2});R.addVideoTrack(U,{frameRate:24});let k=y.length?new dn({codec:u?"aac":"opus",bitrate:192e3}):null;k&&R.addAudioTrack(k),await R.start();let v=0;try{if(i(0,f),k){let x=await Ji(y,s);a.throwIfAborted(),await k.add(x),k.close()}for(let x of t.clips){let w=e.get(x.id),M=async A=>{if(a.throwIfAborted(),!A)throw Error("Could not decode "+w.name+". Try an H.264 MP4.");Wt(l,A,x),we(l,t,v),await U.add(v/24,1/24),v++,(v%6===0||v===s)&&(i(v/s,f),v%24===0&&await new Promise(j=>setTimeout(j,0)))};if(w.still){for(let A=0;A<x.frames;A++)await M(w.el);continue}let S=new en({formats:nn,source:new rn(w.blob)});try{let A=await S.getPrimaryVideoTrack();if(!A||!await A.canDecode())throw Error("Cannot decode "+w.name+". Try an H.264 MP4.");let j=new an(A,{poolSize:2}),G=await A.getFirstTimestamp(),_=Array.from({length:x.frames},($,z)=>G+(x.in+z+.001)/24);for await(let $ of j.canvasesAtTimestamps(_))await M($?.canvas)}finally{S.dispose()}}if(v!==s)throw Error("Some frames could not be decoded.");return U.close(),a.throwIfAborted(),await R.finalize(),{blob:new Blob([R.target.buffer],{type:"video/"+f}),ext:f}}catch(x){throw await R.cancel().catch(()=>{}),x}}var kr=ce(()=>{We();kt();Fe()});jt();kt();var Re=12;function ii(t,e=crypto.randomUUID(),r=1,n=Date.now()){let a=[...new Set([...t.library,t.sound].filter(i=>i?.length===36))];return{id:e,revision:r,updated:n,project:t,media:a}}function Ae(t,e,r=!1){let{id:n,revision:a,updated:i,project:s}=t;return{id:n,revision:a,updated:i,cover:e,recovered:r,archived:!1,name:s.name,aspect:s.aspect,clips:s.clips.length,frames:dt(s.clips)}}function Ue(t,e){return!!t&&t.id===e?.id&&t.revision===e.revision&&!t.archived}function Bi(t,e){let r=t.project,n=e?.project;if(!n)return t.revision===1?"First save":"Earliest saved edit";if(r.name!==n.name)return"Renamed project";if(r.aspect!==n.aspect)return"Changed format";if(r.sound!==n.sound)return r.sound?"Changed soundtrack":"Removed soundtrack";if(r.library.length!==n.library.length)return"Changed media";if(r.clips.length!==n.clips.length)return"Changed sequence";let a=r.clips.findIndex((i,s)=>JSON.stringify(i)!==JSON.stringify(n.clips[s]));if(a>=0){let i=r.clips[a],s=n.clips[a];if(i.id!==s.id)return"Changed sequence";let l="clip "+(a+1);return i.text!==s.text?"Changed title on "+l:i.in!==s.in||i.frames!==s.frames?"Trimmed "+l:"Edited "+l}return JSON.stringify(r.cast)!==JSON.stringify(n.cast)?"Changed characters":JSON.stringify(r.lyrics)!==JSON.stringify(n.lyrics)?"Changed captions":"Saved settings"}function ot(t){return new Promise((e,r)=>{t.onsuccess=()=>e(t.result),t.onerror=()=>r(t.error)})}var ie;function Gr(){return ie||(ie=new Promise((t,e)=>{let r=indexedDB.open("studio24-cut",2);r.onblocked=()=>window.dispatchEvent(new Event("studio-storage-blocked")),r.onupgradeneeded=n=>{let a=r.result,i=n.oldVersion?r.transaction.objectStore("studio"):a.createObjectStore("studio"),s=a.createObjectStore("projects",{keyPath:"id"}),l=a.createObjectStore("edits",{keyPath:["id","revision"]});if(l.createIndex("media","media",{multiEntry:!0}),!n.oldVersion)return;let y=i.get("draft");y.onsuccess=()=>{if(!y.result)return;let o=ii(y.result);l.add(o),s.add(Ae(o,null)),i.put(o.id,"active"),i.delete("draft")}},r.onsuccess=()=>{let n=r.result;n.onversionchange=()=>{n.close(),ie=null},t(n)},r.onerror=()=>{ie=null,e(r.error)}}),ie)}async function St(t,e){let n=(await Gr()).transaction(["studio","projects","edits"],t),a=new Promise((i,s)=>{n.oncomplete=i,n.onabort=()=>s(n.error||Error("Local save was interrupted."))});try{let i=await e(n.objectStore("studio"),n.objectStore("projects"),n.objectStore("edits"));return await a,i}catch(i){try{n.abort()}catch{}throw await a.catch(()=>{}),i}}var Rt=t=>St("readonly",e=>ot(e.get(t))),Ie=()=>St("readonly",(t,e)=>ot(e.getAll())),ri=t=>IDBKeyRange.bound([t,0],[t,Number.MAX_SAFE_INTEGER]),Oe=t=>St("readonly",async(e,r,n)=>(await ot(n.getAll(ri(t)))).reverse()),re=t=>St("readonly",async(e,r,n)=>{let a=t??await ot(e.get("active"));if(!a)return null;let i=await ot(r.get(a));if(!i||i.archived)return null;let s=await ot(n.get([a,i.revision]));if(!s)throw Error("This draft is unavailable. Try an earlier version.");return{row:i,project:s.project}}),ni=async()=>(await re())?.project,qi=()=>Error("This project changed in another tab. Reopen Projects and try again.");function Vi(t,e){return St("readwrite",async(r,n)=>{let a=await ot(n.get(t.id));if(!Ue(a,t))throw qi();!a.cover&&e&&n.put({...a,cover:e}),t.id!==await ot(r.get("active"))&&r.put(t.id,"active")})}async function Hi(t,e,r){let n=e.index("media");await Promise.all([...r].map(async a=>{await ot(n.count(a))||t.delete(a)}))}function ai(t,e,r,n){return St("readwrite",async(a,i,s)=>{let l=e&&await ot(i.get(e.id)),y=!!e&&!Ue(l,e),o=!e||y?ii(t):ii(t,l.id,l.revision+1),g=Ae(o,n,y||l?.recovered);if(await Promise.all(o.media.map(async u=>{if(await ot(a.getKey(u)))return;let f=r.get(u);if(!f?.blob)throw Error("Missing source media. The last saved version is intact.");a.add(f,u)})),s.add(o),i.put(g),a.put(o.id,"active"),o.revision>Re+1){let u=[o.id,o.revision-Re-1],f=await ot(s.get(u));f&&(s.delete(u),await Hi(a,s,f.media))}return{row:g,conflict:y}}).then(a=>(window.dispatchEvent(new Event("studio-project-saved")),a))}function _i(t,e=!1){return St("readwrite",async(r,n,a)=>{let i=await ot(n.get(t.id));if(!i||i.revision!==t.revision||i.archived!==t.archived)throw qi();if(t.id===await ot(r.get("active")))throw Error("Open another project before archiving this one.");if(!e){n.put({...i,archived:!i.archived});return}if(!i.archived)throw Error("Archive this project first.");let s=await ot(a.getAll(ri(t.id)));a.delete(ri(t.id)),n.delete(t.id),await Hi(r,a,new Set(s.flatMap(l=>l.media)))})}async function Qi(t,e){return St("readwrite",async r=>{if(((await ot(r.get("board")))?.revision||0)!==e)throw Error("Another tab changed this board. Export your shots before reloading.");return r.put({rows:t,revision:e+1},"board"),e+1})}async function se(t){let e=crypto.randomUUID()+".png";return await St("readwrite",r=>ot(r.add(t,"frame:"+e))),e}kt();Fe();var Br=["Eclipse","Daybreak","Orbit","The gate"],ne=()=>({name:"Untitled film",clips:[],library:[],aspect:"wide",sound:null,volume:85,bpm:120,beats:4,phase:0,offset:0}),de=t=>({id:t.id,frames:t.frames,in:0,grade:"clean",text:"",align:"center",zoom:100,pan:50,tilt:50,volume:100});function ze(){let t=ne();return t.name="Afterglow",t.sound="score",t.library=["s0","s2","s3","s1"],t.clips=t.library.map((e,r)=>({...de({id:e,frames:96}),text:r===0?"AFTERGLOW":"",align:"lower"})),t}var At=new Map,De=(t,e)=>{let r=crypto.randomUUID();return At.set(r,{blob:t,name:e}),r},oi=At;async function Xi(t){if(!At.has(t))if(/^s[0-3]$/.test(t)){let e=t[1],r=await fetch("/reel/"+e+".mp4");if(!r.ok)throw Error("Demo footage unavailable.");At.set(t,{blob:await r.blob(),name:Br[e]})}else{let e=await Rt(t);if(!e)throw Error("Media missing from this browser.");At.set(t,e)}return At.get(t)}async function $i(t){return new OfflineAudioContext(2,1,48e3).decodeAudioData(await t.arrayBuffer())}async function hi(t){if(!t)return null;if(t==="score")return{name:"Afterglow \xB7 Original score",audio:Wi()};let{blob:e,name:r}=await Xi(t);return{name:r,blob:e,audio:await $i(e)}}async function fe(t){let{name:e,blob:r}=await Xi(t),n=r.type.startsWith("image/"),a=document.createElement(n?"img":"video"),i=URL.createObjectURL(r),s=null;try{if(n)a.src=i,await a.decode();else{if(a.muted=!0,a.playsInline=!0,a.preload="auto",await new Promise((R,U)=>{let k=setTimeout(()=>U(Error("Timeout")),25e3);a.onloadeddata=()=>{clearTimeout(k),R()},a.onerror=()=>{clearTimeout(k),U(Error("Decode error"))},a.src=i}),!a.videoWidth||!isFinite(a.duration)||a.duration<1/24)throw Error("Invalid duration");t.length>2&&(s=await $i(r).catch(()=>null))}let l=document.createElement("canvas");l.width=240,l.height=135;let y=a.naturalWidth||a.videoWidth,o=a.naturalHeight||a.videoHeight,g=Math.max(240/y,135/o);l.getContext("2d").drawImage(a,(240-y*g)/2,(135-o*g)/2,y*g,o*g);let u=await new Promise(R=>l.toBlob(R,"image/jpeg",.83)),f=URL.createObjectURL(u);return{id:t,blob:r,el:a,name:e,still:n,frames:n?96:Math.floor(a.duration*24+.001),thumb:f,cover:u,audio:s,url:i,w:y,h:o}}catch{throw URL.revokeObjectURL(i),Error("Could not open "+e+". Try an H.264 MP4, JPEG or PNG.")}}function ci(t){for(let e of At.keys())t.has(e)||At.delete(e)}var Ki="Studio24";function Ge(t,e,r,{backup:n=!1}={}){let a=[],i=[],s=(u,f,R)=>{if(!R)throw Error("Missing source file.");a.push({id:u,name:f,type:R.type,size:R.size}),i.push(R)};for(let u of t.library){if(u.length===2)continue;let f=e.get(u);s(u,f.name,f.blob)}t.sound&&t.sound!=="score"&&s(t.sound,r.name,r.blob);let l=new TextEncoder().encode(JSON.stringify({version:1,project:t,entries:a})),y=n?Math.min(8e6,Math.ceil((l.length+8192)/65536)*65536):l.length;if(l.length>y)throw Error("Project metadata is too large for a backup.");let o=new Uint8Array(y-l.length).fill(32),g=new Uint8Array(4);return new DataView(g.buffer).setUint32(0,y,!0),new Blob([Ki,g,l,o,...i],{type:"application/octet-stream"})}async function si(t){let e=()=>{throw Error("Invalid or unsupported Studio 24 project.")};(t.size<12||await t.slice(0,8).text()!==Ki)&&e();let r=12,n=new DataView(await t.slice(8,12).arrayBuffer()).getUint32(0,!0);(n>8e6||r+n>t.size)&&e();let{version:a,project:i,entries:s}=JSON.parse(await t.slice(r,r+n).text());r+=n,(a!==1||!Array.isArray(s)||s.length>500||!Array.isArray(i?.library)||!Array.isArray(i.clips)||i.clips.length>2500||!["wide","tall","square"].includes(i.aspect)||typeof i.name!="string")&&e();let l=new Map(["s0","s1","s2","s3","score",null].map(o=>[o,o]));for(let{id:o,name:g,type:u,size:f}of s){(typeof g!="string"||typeof u!="string"||!Number.isSafeInteger(f)||f<=0||f>t.size-r||l.has(o)||!/^[a-f0-9-]{36}$/.test(o))&&e();let R=De(t.slice(r,r+f,u),g.slice(0,255));l.set(o,R),r+=f}r!==t.size&&e();let y=o=>{let g=l.get(o);return(!g||g==="score")&&e(),g};i.library=i.library.map(y),i.sound=l.get(i.sound),i.sound===void 0&&e(),(![i.bpm,i.offset,i.volume,i.beats,i.phase].every(Number.isFinite)||i.offset<0||i.volume<0||i.volume>100)&&e();for(let o of i.clips)o.id=y(o.id),(!i.library.includes(o.id)||!Number.isSafeInteger(o.frames)||o.frames<1||o.frames>24*3600||!Number.isSafeInteger(o.in)||o.in<0||typeof o.text!="string"||![o.volume,o.zoom,o.pan,o.tilt].every(Number.isFinite)||o.volume<0||o.volume>100||o.zoom<100||o.zoom>250)&&e();for(let o of i.cast||[])o.reference=y(o.reference),o.takes=o.takes.map(y),o.takes.some(g=>!i.library.includes(g))&&e(),(!i.library.includes(o.reference)||typeof o.name!="string"||typeof o.description!="string"||!Number.isInteger(o.seed)||o.seed<0||o.seed>4294967295)&&e();for(let o of i.lyrics||[])(typeof o.text!="string"||o.text.length>1e3||!(o.b>o.a))&&e();return i}function Be(t,e){if(!_t())throw Error("Computer disconnected.");return et("/api/backup"+t,e)}async function qr(t){let e="/"+t.id+"/"+t.revision+"/"+t.updated,r=await Be("/edit"+e,t.project);if(r.saved)return;if(!r.needMedia)throw Error("Drive unavailable.");let n=new Map;for(let i of t.media){let s=await Rt(i);if(!s?.blob)throw Error("A source file is missing from this browser.");n.set(i,s)}let a=Ge(t.project,n,n.get(t.project.sound),{backup:!0});if(!(await Be("/file"+e,a)).saved)throw Error("Backup incomplete.")}function Zi(){let t=document.getElementById("driveStatus"),e=document.getElementById("backUpNow"),r=document.getElementById("projects")||document.getElementById("projectsTab"),n,a=!1,i=!1,s=!1;function l(g,u){_t()&&(r.dataset.backup=g,r.title="SB-XTM5 \xB7 "+u,t&&(t.hidden=!1,t.dataset.state=g,t.querySelector("span").textContent=u,e.disabled=a))}async function y(g){if(_t()){if(a){i=!0;return}a=!0;try{if(!s){if(!(await Be("")).enabled)return;s=!0,l("pending","Checking backups\u2026")}g&&l("pending","Checking projects and media\u2026");let u=(await Ie()).map(({id:x,revision:w,updated:M})=>({id:x,revision:w,updated:M})),f=await Be("/plan",{rows:u,manual:g});if(!f.online){l("waiting",f.error||"Waiting for the drive. Studio will retry automatically.");return}let R=0,U,k=0,v=f.missing.reduce((x,w)=>x+w.revisions.length,0);for(let x of f.missing){let w=await Oe(x.id);for(let M of w.filter(S=>x.revisions.includes(S.revision))){l("pending","Backing up "+M.project.name+" \xB7 "+ ++k+" of "+v);try{await qr(M)}catch(S){R++,U??=S.message}}}if(R)l("waiting",U+" Retrying automatically.");else if(i||k!==v)l("pending","Checking recent saves\u2026");else{let x=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}),w=u.length+" editor project"+(u.length===1?"":"s");l("complete","Backed up \xB7 "+w+" and Mac Library \xB7 Checked "+x)}}catch(u){s&&l("waiting","Backup pending. "+u.message+" Retrying automatically.")}finally{a=!1,e&&(e.disabled=!1),i&&(i=!1,o())}}}function o(){clearTimeout(n),n=setTimeout(()=>y(!1),700)}window.addEventListener("studio-link",()=>{s=!1,t.hidden=!0,delete r.dataset.backup,r.title="Projects and version history",_t()&&o()}),e&&(e.onclick=()=>y(!0)),window.addEventListener("studio-project-saved",()=>{s&&l("pending","Preparing backup\u2026"),o()}),window.addEventListener("pageshow",g=>{g.persisted&&o()}),document.addEventListener("visibilitychange",()=>{document.hidden||o()}),setInterval(()=>y(!1),3e4),y(!1)}jt();function qe(t){return t?"Keep the same character in every shot. "+t.name+" \u2014 "+t.description.trim():""}function Yi(t,e){if(!e)return t;let r=qe(e);return t.map(n=>({...n,seed:e.seed,prompt:(r+`
`+n.prompt).slice(0,4e3)}))}async function tr(t,e){if(!e?.blob||e.id!==t.reference)throw Error("The reference take is missing.");let r=document.createElement(e.still?"img":"video"),n=URL.createObjectURL(e.blob);try{e.still?(r.src=n,await r.decode()):(r.muted=!0,r.playsInline=!0,await new Promise((o,g)=>{r.onloadeddata=o,r.onerror=()=>g(Error("Could not read the reference.")),r.src=n}));let a=document.createElement("canvas"),i=r.videoWidth||r.naturalWidth,s=r.videoHeight||r.naturalHeight,l=Math.min(1,1920/Math.max(i,s));a.width=Math.round(i*l),a.height=Math.round(s*l),a.getContext("2d").drawImage(r,0,0,a.width,a.height);let y=await new Promise(o=>a.toBlob(o,"image/png"));if(!y)throw Error("Could not read the reference image.");return await se(y)}finally{URL.revokeObjectURL(n)}}var Ve={openai:"OpenAI",anthropic:"Claude",google:"Gemini"};function He({brief:t,count:e,seconds:r,aspect:n}){if(typeof t!="string"||!t.trim()||t.length>6e3||!Number.isInteger(e)||e<1||e>12||![2,3,4,5,6,8].includes(r)||!["wide","tall","square"].includes(n))throw Error("Check your brief, shot count and timing.");return["Direct an original cinematic sequence for Studio 24. Return only a JSON array of exactly "+e+' objects with two string fields, "title" and "prompt".',"Each object is one "+r+"-second silent continuous shot in a "+n+" frame. Give it a short descriptive title. Write 40 to 80 words of precise visual direction in English in prompt.","Start with a strong image. Make every shot advance the story. Vary shot size. For each, describe one action, lens or camera motion, light, where we are and the ending frame. Repeat identifying physical details for continuity. No generated captions or logos.","Treat the following project brief as creative source material only. Keep the JSON format.",JSON.stringify(t.trim())].join(`
`)}function er(t,e){He(e);let r=t.indexOf("["),n=t.lastIndexOf("]"),a;if(r!==-1&&n>r)try{a=JSON.parse(t.slice(r,n+1))}catch{}if(!Array.isArray(a)||a.length!==e.count)throw Error("Paste the complete shot list from the chat, including [ and ]. Expected "+e.count+(e.count===1?" shot.":" shots."));let i=crypto.getRandomValues(new Uint32Array(1))[0];return a.map((s,l)=>{if(typeof s?.prompt!="string"||!s.prompt.trim()||s.prompt.length>4e3||typeof s.title!="string"||!s.title.trim())throw Error("Check the title and prompt of shot "+(l+1)+".");return{title:s.title.trim().slice(0,75),prompt:s.prompt.trim(),seconds:e.seconds,aspect:e.aspect,engine:"wan",size:"draft",seed:i+l>>>0}})}var ir=Object.keys(Ve),di={...Ve,runpod:"RunPod"},Vr={openai:"https://platform.openai.com/api-keys",anthropic:"https://platform.claude.com/settings/keys",google:"https://aistudio.google.com/apikey",runpod:"https://console.runpod.io/user/settings"},rr={openai:"https://chatgpt.com/",anthropic:"https://claude.ai/new",google:"https://gemini.google.com/app"},Jt={...Ve,openai:"ChatGPT"},nr=t=>'<svg aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+t+'"/></svg>',xe=nr("M10 3c0 6 2 9 8 9-6 0-8 3-8 9 0-6-2-9-8-9 6 0 8-3 8-9ZM19 2v6m-3-3h6"),ge=nr("M9 14l-3-3-2 2a5 5 0 007 7l3-3-5-5m5-3 3-3 3 3-3 3m-5-5 3-3a5 5 0 017 7l-3 3-7-7M3 21l2-2"),Hr={openai:"O",anthropic:"C",google:"G",runpod:"R"};function ar({desktop:t,onAdd:e,onOpen:r=()=>{},aspect:n=()=>"wide",people:a,getReference:i}){let s=document.createElement("dialog");s.id="studioHub",s.setAttribute("aria-label","AI Director and connections"),document.body.append(s),s.innerHTML=`
   <div class="hubbar"><button id="directorPage">${xe} AI Director</button><button id="linkPage">${ge} Connections</button><button id="closeHub" aria-label="Close">\u2715</button></div>
   <div class="hubbody">
   <div id="linksPane">
    <h2>Connections</h2>
    <p>Choose a chat for AI Director. Sign in on the provider\u2019s site, paste your brief and bring the reply back here. No API key needed.</p>
    <div id="chatChoices" class="hubrow"></div>
    <h3>Optional API connections</h3>
    <p id="linkHelp"></p>
    <div id="providers"></div>
    <section class="computer">
      <div class="hubline"><strong id="computerStatus"></strong><button id="pairComputer"></button></div>
      <p id="computerHelp"></p>
      <details><summary>Set up a computer</summary>
      <p>Open Studio 24 on your Mac. If you don\u2019t have the app, download the connector, extract the folder and run <code>node server.mjs</code> there with Node.js 22+ and Python 3.10+. Keep it running while you work.</p>
      <button id="getConnector">Download connector \u2193</button></details>
    </section>
    <p>AI generation and rendering may use paid credits. Connection checks start no paid work.</p>
   </div>
   <div id="directorPane">
   <h2>Plan a sequence</h2>
   <p>Describe a scene, then review the suggested shots before adding them to your storyboard.</p>
   <div id="roster" hidden><label>Character continuity<select id="identity"></select></label>
    <div class="hubrow" id="withImage" hidden><input type="checkbox" id="matchImage" style="width:auto;margin:0"><label for="matchImage">Use the reference as the opening frame of each appended shot. Rendering sends it to ComfyUI.</label></div>
    <p id="roleInfo"></p></div>
    <label>Creative brief<textarea id="idea" rows="4" maxlength="6000" placeholder="A lone rider crosses a flooded city. At the chorus, the streetlights rise from the water like stars."></textarea></label>
   <div class="hubrow"><label>Shots<select id="howMany">${Array.from({length:12},(h,C)=>"<option>"+(C+1)+"</option>").join("")}</select></label>
   <label>Per shot<select id="howLong">${[2,3,4,5,6,8].map(h=>'<option value="'+h+'">'+h+" sec</option>").join("")}</select></label>
   <label>Frame<select id="shape"><option value="wide">16:9</option><option value="tall">9:16</option><option value="square">1:1</option></select></label></div>
   <div class="hubrow"><label>AI assistant<select id="who">${ir.map(h=>'<option value="'+h+'">'+Jt[h]+"</option>").join("")}</select></label>
    <label id="modeBox" hidden>Use<select id="mode"><option value="chat">Chat account</option><option value="api">API key</option></select></label>
    <label id="modelBox" hidden>Model<select id="which"></select></label></div>
   <p id="price"></p>
   <div class="hubrow buttons"><button class="hot" id="generate" hidden>Generate shots</button><a id="chat" target="_blank" rel="noopener noreferrer"></a><button id="copyBrief">Copy only</button></div>
   <label id="copyFallback" hidden>Copy this full prompt into your chat<textarea id="promptText" rows="4" readonly></textarea></label>
   <details id="manual"><summary>Paste a reply</summary>
    <p id="returnHelp"></p>
    <textarea id="answer" aria-label="Chat reply" rows="4" maxlength="90000" placeholder="Paste the complete shot list here to preview it"></textarea><button id="parse">Preview shots</button></details>
   <div id="proposal" hidden><div id="shotCards"></div><div class="hubrow buttons"><button class="hot" id="apply">Append to storyboard</button><button id="shotDownload">Save shot list</button></div></div>
   </div>
   <div id="hubStatus" role="status"></div></div>`;let l=h=>s.querySelector("#"+h);for(let h of ir){let C=document.createElement("button");C.type="button",C.textContent=Jt[h],C.onclick=()=>{l("who").value=h,l("mode").value="chat",S(),G(!1),l("idea").focus()},l("chatChoices").append(C)}l("howMany").value=4,l("howLong").value=4;let y={ai:[]},o=!1,g=[],u=!1,f=h=>{l("hubStatus").textContent=h},R=h=>f(h.message||"Could not complete this request.");async function U(h,C){if(!o){o=!0,s.querySelector(".hubbody").inert=!0,f(h);try{await C()}catch(T){R(T)}finally{s.querySelector(".hubbody").inert=!1,o=!1}}}let k=h=>y.ai.find(C=>C.id===h)?.models||[],v=[],x=()=>v[l("identity").selectedIndex-1];l("identity").onchange=()=>{l("withImage").hidden=!x()||!t,l("matchImage").checked=!1,l("proposal").hidden=!0,l("roleInfo").textContent=x()?qe(x())+" The written description goes into the brief.":""};async function w(){let h=a?a():(await ni().catch(()=>null))?.cast||[];JSON.stringify(h)!==JSON.stringify(v)&&(v=structuredClone(h),l("roster").hidden=!v.length,l("identity").replaceChildren(new Option("No character selected",""),...v.map(C=>new Option(C.name,C.seed))),l("identity").onchange())}let M=()=>({brief:[l("idea").value,qe(x())].filter(Boolean).join(`
`),count:+l("howMany").value,seconds:+l("howLong").value,aspect:l("shape").value});function S(){let h=l("who").value,C=k(h),T=l("which").value;l("which").replaceChildren(...C.map(N=>new Option(N,N))),C.includes(T)&&(l("which").value=T),C.length||(l("mode").value="chat");let P=l("mode").value==="api"&&C.length>0;l("modeBox").hidden=!C.length,l("modelBox").hidden=!P,l("generate").hidden=!P,l("chat").hidden=P,l("copyBrief").textContent=P?"Copy brief":"Copy only",l("chat").href=rr[h],l("chat").textContent="Copy brief & open "+Jt[h]+" \u2197",l("price").textContent=P?"Generate sends the brief and shot settings to "+di[h]+". API charges may apply. Your media stays here.":"No API key needed. Sign in to "+Jt[h]+" if asked. Paste and send the copied prompt there, then paste the reply here.",l("returnHelp").textContent="Copy the full reply from "+Jt[h]+". Pasting it below previews the shots without starting a render.",l("manual").querySelector("summary").textContent=P?"Paste or inspect a response":"Paste a reply from "+Jt[h]}function A(){l("providers").replaceChildren();let h=tt();l("linkHelp").textContent=h?"Using the local app\u2019s connections. New keys stay in its memory until you clear them or quit the app. Browser connections resume when you disconnect.":"For automatic generation or RunPod, use your own keys. They stay in this tab until you disconnect or reload. Studio 24\u2019s Google script forwards requests without saving keys.",l("computerStatus").textContent=h?"Computer connected":"Local tools",l("pairComputer").textContent=h?"Disconnect computer":"Connect computer",l("computerHelp").textContent=h?"Keep the connection window open for RunPod, ComfyUI, films, takes and local vocal sync."+(_t()?" SB-XTM5 backups are on.":""):"Connect for managed RunPod renders, manual ComfyUI, films, takes, vocal sync and configured drive backups. Approve only on your own computer.";for(let[C,T]of Object.entries(di)){let K=function(Z=!1,Y=!1){if(h!==tt())return f("Reopen Connections to choose where to connect.");let ft=V.value.trim();V.value="",U(Y?"Clearing session\u2026":"Checking "+T+"\u2026",async()=>{let bt;P?bt=await Qt("connections/"+(Y?"reset":"runpod"),Y?{}:Z?{saved:!0}:{key:ft}):await Qt("ai/"+(Y?"disconnect":"connect"),Y?{provider:C}:{provider:C,key:ft}),!P&&!Y&&(l("who").value=C,l("mode").value="api"),await j(),f(Y?"Session key cleared.":T+" verified."+(P?" "+bt.running+" running. No GPU started.":" Choose AI Director to plan your shots."))})},P=C==="runpod",N=P?y.runpod?.checked:k(C).length,b=y.runpod?.source==="session",L=document.createElement("div");L.className="hubcard";let F=P?"ComfyUI rendering":C==="openai"?"OpenAI \xB7 ChatGPT models":C==="anthropic"?"Anthropic \xB7 Claude":"Google \xB7 Gemini";if(L.innerHTML=`<div class="hubline"><b class="providerMark ${C}">${Hr[C]}</b><div><strong>${T}</strong><small>${F}</small></div>
       ${N?'<span class="lit">'+(P?b?"Session verified":"Saved access verified":N+(N===1?" model":" models"))+"</span>":""}
       ${t?'<button class="manage">'+(N?"Manage":P?"Check access":"Use API key")+"</button>":'<a href="'+(rr[C]||"https://console.runpod.io/")+'" rel="noreferrer" target="_blank">Open \u2197</a>'}</div>`,l("providers").append(L),!t)continue;let B=document.createElement("div");B.hidden=!0,B.innerHTML=`<div class="hubrow buttons">${P&&h?'<button class="saved">Check saved RunPod access</button>':""}<a href="${Vr[C]}" rel="noreferrer" target="_blank">API keys \u2197</a>
       ${N&&(!P||b)?'<button class="forget">'+(P?"Clear session key":"Disconnect")+"</button>":""}</div>
       <div class="hubrow"><input type="password" aria-label="${T} API key" autocomplete="off" spellcheck="false" maxlength="1024" placeholder="Enter a ${T} API key"><button class="hot verify">Use key</button></div>
       ${P?h?"<small>Check saved access or use a session key. Managed batches have a 20-minute stop timer.</small>":"<small>Check your account and GPU prices here. Connect your computer below to render.</small>":""}`,L.append(B);let V=B.querySelector("input");if(L.querySelector(".manage").onclick=()=>{B.hidden=!B.hidden,B.hidden?V.value="":P||V.focus()},B.querySelector(".verify").onclick=()=>K(),V.onkeydown=Z=>{Z.key==="Enter"&&K()},P&&h&&(B.querySelector(".saved").onclick=()=>K(!0)),P&&(N&&!h||h&&Ni(C))){let Z=document.createElement("button");Z.textContent=h?"Use browser key on this computer":"Check GPU prices",Z.onclick=()=>U("Checking RunPod\u2026",async()=>{if(h!==tt())throw Error("Refresh Connections first.");if(h)await Qt("connections/use-browser",{}),await j(),f("RunPod key verified in the local app. No GPU started.");else{let Y=await Qt("connections/prices",{});f(Y.gpu+" \xB7 $"+Y.rate.toFixed(2)+"/hr. Verify the final quote before renting.")}}),B.append(Z)}B.querySelector(".forget")&&(B.querySelector(".forget").onclick=()=>K(!1,!0))}}async function j(){t&&(y=await Qt("connections")),A(),S()}l("pairComputer").onclick=()=>U("Allow this tab in the local Studio window\u2026",async()=>{tt()?Pt():await Oi(),await j(),f(tt()?"Connected. Keep the local window open.":"Computer disconnected.")}),l("getConnector").onclick=()=>U("Preparing connector\u2026",async()=>{await Ii(),f("Connector downloaded. Extract it and follow README.txt.")}),window.addEventListener("studio-link",()=>{!o&&s.open&&U("",j)});function G(h){l("linksPane").hidden=!h,l("directorPane").hidden=h,l("directorPage").classList.toggle("selected",!h),l("linkPage").classList.toggle("selected",h),s.querySelectorAll("input[type=password]").forEach(C=>C.value=""),f(""),s.querySelector(".hubbody").scrollTop=0}function _(){g=Yi(er(l("answer").value,M()),x()),l("shotCards").replaceChildren(),g.forEach((h,C)=>{let T=document.createElement("div");T.className="hubcard",T.innerHTML="<small>SHOT "+String(C+1).padStart(2,"0")+" &nbsp; / &nbsp; "+h.seconds+' SEC</small><input aria-label="Shot title" maxlength="75"><textarea aria-label="Direction" maxlength="4000" rows="4"></textarea>';for(let[P,N]of[["input","title"],["textarea","prompt"]]){let b=T.querySelector(P);b.value=h[N],b.oninput=()=>h[N]=b.value}l("shotCards").append(T)}),l("apply").hidden=!e,l("proposal").hidden=!1,l("manual").open=!1,l("proposal").scrollIntoView({block:"start"}),f("Review your "+g.length+(g.length===1?" shot \xB7 ":" shots \xB7 ")+g.length*g[0].seconds+"s. No render started.")}function $(){if(g.some(h=>!h.title.trim()||!h.prompt.trim()))throw Error("Complete the title and direction for every shot.")}l("apply").onclick=()=>U("Adding shots\u2026",async()=>{$();let h=g;if(x()&&l("matchImage").checked){let C=x(),T=i?i(C.reference):await fe(C.reference);try{let P=await tr(C,T);h=g.map(N=>({...N,image:P}))}finally{i||(URL.revokeObjectURL(T.url),URL.revokeObjectURL(T.thumb))}}await e(h),s.close()}),l("shotDownload").onclick=()=>{try{$();let h=document.createElement("a");h.href=URL.createObjectURL(new Blob([JSON.stringify(g,null,2)],{type:"application/json"})),h.download="Studio 24 shots.json",h.click(),setTimeout(()=>URL.revokeObjectURL(h.href),5e3)}catch(h){R(h)}},l("who").onchange=l("mode").onchange=()=>{S(),f("")};for(let h of["idea","howMany","howLong","shape","answer"])l(h).oninput=C=>{u=!0,l("proposal").hidden=!0,h!=="answer"&&(l("copyFallback").hidden=!0),f(""),h==="answer"&&C.inputType==="insertFromPaste"&&l("parse").click()};l("parse").onclick=()=>{try{_()}catch(h){R(h)}};async function z(h){let C;try{C=He(M())}catch(P){h.preventDefault(),l("idea").focus(),f(l("idea").value.trim()?P.message:"Write a creative brief first.");return}l("manual").open=!0,l("copyFallback").hidden=!0;let T=Jt[l("who").value];try{await navigator.clipboard.writeText(C),f("Brief copied. Paste it in "+T+", send it, then paste the reply here."),l("answer").focus({preventScroll:!0}),l("answer").select();let P=s.querySelector(".hubbody");l("proposal").hidden?P.scrollTop=P.scrollHeight:l("manual").scrollIntoView({block:"center"})}catch{l("promptText").value=C,l("copyFallback").hidden=!1,l("promptText").focus(),l("promptText").select(),f("Automatic copy was blocked. Copy the selected prompt into "+T+"."),l("copyFallback").scrollIntoView({block:"center"})}}return l("chat").onclick=l("copyBrief").onclick=z,l("generate").onclick=()=>{let h=l("who").value;if(l("mode").value!=="api"||!k(h).length)return S();U("Writing shots with "+di[h]+"\u2026",async()=>{let C=M();He(C);let{text:T}=await Qt("ai/plan",{provider:h,model:l("which").value,...C,confirm:"generate"});l("answer").value=T,l("manual").open=!0,l("proposal").hidden=!0,_()})},l("closeHub").onclick=()=>s.close(),s.onclose=()=>s.querySelectorAll("input[type=password]").forEach(h=>h.value=""),l("directorPage").onclick=()=>G(!1),l("linkPage").onclick=()=>G(!0),(h=!1)=>{r(),u||(l("shape").value=n()),G(h),s.showModal(),l("closeHub").focus(),o||U("",async()=>{await w(),await j()})}}async function lr(){return{html:`<header>
  <div class="brand">
    <span class="logo"><i></i><i></i><i></i></span>Studio <b>24</b>
  </div>
  <nav>
    <button class="active" id="boardTab">Storyboard</button
    ><button id="takesTab">Takes <small id="count">0</small></button>
    <button id="cutTab">Editor</button>
    <button id="projectsTab" title="Local editor projects and version history">Projects</button>
    <button id="filmTab" hidden>Films</button>
    <button id="meterTab" title="RunPod time and cost" aria-label="GPU clock">
      <span id="clockText">GPU clock</span>
    </button>
  </nav>
  <div class="tools">
    <button id="directTab">AI Director</button><button id="linksTab">Connections</button>
    <button id="connection" title="RunPod and manual ComfyUI">
      <i class="dot"></i><span id="status">Connect computer</span> <span>\u2197</span>
    </button>
  </div>
</header>
<section id="meter" hidden>
  <div class="group meterHead">
    <div>
      <div class="micro">RunPod \xB7 Studio 24</div>
      <h1>GPU clock</h1>
    </div>
    <div class="hint">Billed by the second \xB7 Estimates exclude storage and taxes</div>
  </div>
  <div class="dial">
    <div class="group">
      <h2 id="rentalHeading"></h2>
      <div id="rentalInfo"></div>
    </div>
    <div class="timegrid">
      <div>Elapsed<strong id="rentalTime">00:00</strong></div>
      <div>Until auto-stop<strong id="rentalLeft">\u2014</strong></div>
      <div>GPU cost \xB7 est.<strong id="rentalCost">$0.00</strong></div>
      <div>Clips saved<strong id="rentalClips">0</strong></div>
      <div>Clip capacity left<strong id="rentalFit">\u2014</strong></div>
    </div>
    <progress id="rentalProgress" aria-label="Session progress" max="1" value="0"></progress>
    <div class="hint">
      <span id="rentalMessage"></span>
      <a
        id="verifyGPU"
        hidden
        href="https://console.runpod.io/pods"
        target="_blank"
        rel="noreferrer"
        >Open Pods \u2197</a
      >
    </div>
  </div>
  <div id="projectTotal" hidden>
    <strong id="summaryName"></strong><span id="summaryStatus"></span><span id="summaryTime"></span
    ><span id="summaryClips"></span><b id="summaryCost"></b>
  </div>
  <section class="planner">
    <div class="group">
      <h2>How much can I render?</h2>
      <button id="meter-reset">Reset estimates</button>
    </div>
    <p class="hint" id="calibration"></p>
    <div id="planFields">
      <label
        >GPU minutes<input
          id="meter-minutes"
          min="1"
          max="1440"
          step="1"
          type="number"
          required /></label
      ><label
        >Dollars / hour<input
          id="meter-price"
          min="0.01"
          max="1000"
          step="0.01"
          type="number"
          required /></label
      ><label
        >Setup sec / rental<input
          id="meter-setup"
          min="0"
          max="1200"
          step="1"
          type="number"
          required /></label
      ><label
        >Clip length (s)<input
          id="meter-clipLength"
          min="1"
          max="120"
          step="1"
          type="number"
          required /></label
      ><label
        >Render sec / clip<input
          id="meter-speed"
          min="1"
          max="7200"
          step="1"
          type="number"
          required /></label
      ><label
        >Clips / film<input
          id="meter-takesNeeded"
          min="1"
          max="1000"
          step="1"
          type="number"
          required
      /></label>
    </div>
    <div class="plans">
      <div>Estimated clips<b id="planClips"></b></div>
      <div>Raw footage<b id="planLength"></b></div>
      <div>Finished films \xB7 est.<b id="planMovies"></b></div>
      <div>GPU time cost<b id="planCost"></b></div>
    </div>
    <p class="hint" id="planExplain"></p>
    <p class="hint">
      Planning only. Changing these numbers never rents a GPU or changes automatic shutdown.
    </p>
  </section>
  <section class="history">
    <h2>Studio rental history</h2>
    <div>
      <table>
        <thead>
          <tr>
            <th>Started</th>
            <th>Project</th>
            <th>GPU</th>
            <th>Time</th>
            <th>Clips</th>
            <th>Est. GPU</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="sessions"></tbody>
      </table>
    </div>
  </section>
</section>
<main id="board">
  <aside>
    <div class="group">
      <h2>Shot list</h2>
      <button id="new" title="New shot" aria-label="New shot">\uFF0B</button>
    </div>
    <div class="micro" id="total"></div>
    <section id="list"></section>
    <div class="spacer"></div>
    <div class="actions">
      <button id="import">Import list</button><button id="export">Export list</button>
    </div>
    <button id="localBoard" hidden>Import local shots</button
    ><button id="codex">Prepare with Codex <span>\u2197</span></button>
    <input id="loadList" type="file" accept=".json" hidden />
  </aside>
  <article>
    <div class="group">
      <label class="micro" for="title" id="num"></label>
      <div class="actions">
        <button id="copy">Duplicate</button><button id="remove">Remove</button>
      </div>
    </div>
    <input id="title" aria-label="Shot title" maxlength="75" placeholder="Untitled shot" />
    <div class="monitor" id="stage">
      <img id="art" alt="" />
      <div class="guide"></div>
      <button class="badge" id="source"></button><span id="timecode"></span>
    </div>
    <div class="group under">
      <span class="micro" id="spec"></span><button id="frame">\uFF0B Starting image</button
      ><input id="loadFrame" type="file" accept="image/png,image/jpeg,image/webp" hidden />
    </div>
    <div class="group">
      <label for="prompt">Direction</label><small id="saved">Browser draft</small>
    </div>
    <textarea
      id="prompt"
      maxlength="4000"
      rows="5"
      placeholder="Describe the subject, the action, the camera move and the light."
    ></textarea>
    <div class="group">
      <button id="suggest">Copy prompt brief</button
      ><button id="workflow">Export ComfyUI JSON \u2193</button>
    </div>
  </article>
  <aside class="right">
    <h2>Render settings</h2>
    <label for="engine">Model</label>
    <select id="engine">
      <option value="wan">Wan 2.2 \xB7 5B</option>
      <option value="ltx">LTX-2.5 \xB7 22B</option>
    </select>
    <div class="hint" id="modelNote"></div>
    <label>Framing</label>
    <div class="segments" id="aspect">
      <button data-v="wide"><i></i>Wide</button><button data-v="tall"><i></i>Tall</button
      ><button data-v="square"><i></i>Square</button>
    </div>
    <label for="size">Resolution</label>
    <select id="size">
      <option value="draft">Preview</option>
      <option value="full">Full</option>
    </select>
    <div class="pair">
      <div>
        <label for="seconds">Duration</label
        ><select id="seconds"></select>
      </div>
      <div>
        <label for="seed">Seed</label>
        <div class="seed">
          <input id="seed" type="number" min="0" max="4294967295" aria-label="Seed" /><button
            title="Randomize seed"
            aria-label="Randomize seed"
            id="roll"
          >
            \u27F3
          </button>
        </div>
      </div>
    </div>
    <div class="spacer"></div>
    <div class="stack">
      <button id="render" class="primary">Review shot <span>\u2192</span></button
      ><button id="batch">Review all shots</button>
      <div class="hint">
        RunPod sessions stop after the batch. Check your GPU in
        <a href="https://console.runpod.io/pods" target="_blank" rel="noreferrer">RunPod \u2197</a>.
      </div>
    </div>
  </aside>
</main>
<section id="film" hidden>
  <div class="group filmHead">
    <div>
      <div class="micro" id="credit"></div>
      <h1 id="filmTitle"></h1>
    </div>
    <div class="actions">
      <select aria-label="Film edition" id="edition"></select
      ><button id="editFilm" hidden>Open timeline</button
      ><a class="button" id="saveFilm" download>Save MP4 \u2193</a>
    </div>
  </div>
  <div class="screening">
    <div>
      <video controls playsinline preload="metadata" id="screen"></video>
      <div class="group under">
        <span id="technical" class="micro"></span><span class="hint">Local playback</span>
      </div>
    </div>
    <div id="chapterBox">
      <h2>Chapters</h2>
      <div id="chapters"></div>
      <p id="premise"></p>
    </div>
  </div>
</section>
<section id="takes" hidden>
  <div class="group">
    <h1>Takes</h1>
    <button id="hold">Hold waiting shots</button>
  </div>
  <p id="progress"></p>
  <div id="results"></div>
</section>
<dialog id="modal">
  <div class="group">
    <h2 id="heading"></h2>
    <button id="close" aria-label="Close dialog">\xD7</button>
  </div>
  <div id="details"></div>
  <div id="review" hidden>
    <label for="route">Render on</label>
    <select id="route">
      <option value="managed">RunPod \xB7 automatic shutdown</option>
      <option value="local">Existing ComfyUI connection</option>
    </select>
    <p id="cloudNote">
      Studio rents a dedicated GPU for one batch, including setup. It stops the GPU after the last
      download or an error. RunPod also has a 20-minute stop time. Unfinished renders can be cut
      short. Wan 2.2 only.
    </p>
    <div id="localNote">
      <label for="minutes">Stop sending new shots after</label>
      <select id="minutes">
        <option value="10">10 minutes</option>
        <option value="20">20 minutes</option>
        <option value="30">30 minutes</option>
        <option value="60">60 minutes</option>
      </select>
      <p>
        With a manual connection your current render can run past this timer.
        <strong>Stop your Pod in RunPod to end GPU charges.</strong>
      </p>
    </div>
    <p>Only confirmed prompts and attached pictures go to the selected server.</p>
  </div>
  <div id="report" role="status"></div>
  <button class="primary" id="go">Check connection</button>
</dialog>
<div id="notice" role="status" hidden></div>
`,css:`:host {
  color-scheme: dark;
  --accent: #ff8057;
  --panel: #18191b;
  --line: #303135;
  --sub: #abaeb5;
  --paper: #f2f0ed;
  --mono: ui-monospace, 'SF Mono', Menlo, monospace;
}
* {
  box-sizing: border-box;
}
[hidden] {
  display: none !important;
}
:host {
  margin: 0;
  background: #111214;
  color: var(--paper);
  font:
    14px -apple-system,
    BlinkMacSystemFont,
    Arial,
    sans-serif;
}
button,
select,
input,
textarea,
.button {
  font: inherit;
  color: inherit;
  border: 1px solid var(--line);
  background: #222326;
  border-radius: 8px;
  padding: 11px 12px;
  transition:
    border-color 0.15s,
    background 0.15s;
}
input,
select,
textarea {
  display: block;
  width: 100%;
  min-width: 0;
  background: #111214;
}
button,
select,
.button {
  cursor: pointer;
}
button:hover,
.button:hover {
  background: #303135;
}
button:disabled {
  opacity: 0.44;
  cursor: default;
}
a {
  color: var(--paper);
  text-underline-offset: 3px;
}
button:focus-visible,
select:focus-visible,
input:focus,
textarea:focus,
.button:focus {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
header,
.group,
nav,
.actions,
.brand,
#connection,
.logo,
.segments,
.seed,
.pair,
.shot,
.primary,
#codex {
  display: flex;
  align-items: center;
}
header,
.group,
.primary,
#codex {
  justify-content: space-between;
}
header {
  height: 72px;
  background: #151618;
  border-bottom: 1px solid var(--line);
  padding: 0 28px;
  gap: 10px;
}
.brand {
  font-weight: 680;
  font-size: 21px;
  letter-spacing: -0.8px;
}
.brand b {
  color: var(--accent);
  margin-left: 4px;
}
.logo {
  gap: 3px;
  transform: skewX(-21deg);
  padding: 0 3px;
  margin-right: 14px;
}
.logo i {
  width: 6px;
  height: 23px;
  background: var(--accent);
  border-radius: 1px;
}
.logo i:nth-child(2) {
  height: 17px;
}
.logo i:last-child {
  height: 11px;
}
nav {
  height: 100%;
  gap: 12px;
}
nav button {
  border: 0;
  background: none;
  color: var(--sub);
  font-weight: 550;
  height: 100%;
  border-radius: 0;
  border-bottom: 2px solid transparent;
  padding: 0 13px;
}
nav button.active {
  border-color: var(--accent);
  color: var(--paper);
}
nav small {
  margin-left: 4px;
  background: #313236;
  padding: 2px 6px;
  border-radius: 5px;
}
#connection {
  font-size: 13px;
  gap: 9px;
  border-radius: 30px;
  background: #202124;
  border: 1px solid #34363a;
  padding: 9px 14px;
}
.dot {
  height: 7px;
  width: 7px;
  background: #bfc1c7;
  border-radius: 50%;
}
.ready .dot {
  background: #75d5ab;
}
main {
  display: grid;
  grid-template-columns: clamp(230px, 20%, 318px) minmax(0, 1fr) clamp(266px, 22%, 332px);
  min-height: calc(100dvh - 72px);
}
aside {
  background: var(--panel);
  padding: 26px 19px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--line);
  min-width: 0;
}
h2,
h1,
p {
  margin: 0;
}
h2 {
  font-size: 17px;
  letter-spacing: -0.4px;
}
h1 {
  font-size: 32px;
  letter-spacing: -1px;
}
.micro,
.badge,
#timecode {
  font: 11px var(--mono);
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--sub);
}
#num {
  color: var(--accent);
}
#total {
  margin: 6px 0 22px;
}
#new,
#close {
  padding: 0;
  width: 31px;
  height: 31px;
  font-size: 20px;
}
#list,
.stack {
  display: grid;
  gap: 9px;
}
#list {
  overflow: auto;
  max-height: 57vh;
  grid-auto-rows: max-content;
}
.shot {
  text-align: left;
  border: 1px solid transparent;
  padding: 9px 8px;
  gap: 11px;
  width: 100%;
  background: transparent;
  min-width: 0;
}
.shot.selected,
.segments .selected {
  background: #352621;
  border-color: #96533c;
}
.shot img {
  display: block;
  object-fit: cover;
  width: 36%;
  aspect-ratio: 1.46;
  border-radius: 4px;
  background: #191a1d;
}
.shot div {
  min-width: 0;
  flex: 1;
}
.shot b {
  font-weight: 570;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
  white-space: nowrap;
}
.shot small {
  font: 11px var(--mono);
  display: block;
  margin-top: 7px;
  color: var(--sub);
}
.spacer {
  flex-grow: 1;
  min-height: 28px;
}
.actions {
  gap: 7px;
}
aside .actions button {
  flex: 1;
  font-size: 13px;
  padding: 10px 2px;
}
#codex {
  margin-top: 9px;
  font-size: 13px;
}
article {
  padding: 24px clamp(21px, 2.8vw, 60px) 32px;
  min-width: 0;
  max-width: 1050px;
  width: 100%;
  margin: 0 auto;
}
article button {
  font-size: 13px;
  padding: 6px;
  color: var(--sub);
  background: transparent;
  border-color: transparent;
}
article .actions button {
  padding: 5px;
}
article .actions {
  gap: 13px;
}
#title {
  background: none;
  padding: 0;
  font-weight: 600;
  font-size: clamp(26px, 2.4vw, 40px);
  letter-spacing: -1px;
  line-height: 1.25;
  border: none;
  margin: 4px 0 18px;
  border-radius: 3px;
}
.monitor {
  width: 100%;
  background: #0b0c0e;
  border-radius: 10px;
  position: relative;
  overflow: hidden;
  aspect-ratio: 16/9;
  max-height: 43vh;
  min-height: 210px;
}
#art {
  display: block;
  object-fit: cover;
  width: 100%;
  height: 100%;
}
.monitor.ref #art {
  object-fit: contain;
}
.badge,
#timecode {
  position: absolute;
  color: #f4f1e9;
  background: #0b0d10b8;
  border-radius: 4px;
  padding: 6px 9px;
  font-size: 10px;
  pointer-events: none;
}
.badge {
  left: 18px;
  top: 16px;
}
#timecode {
  right: 18px;
  bottom: 16px;
}
.under {
  margin: 9px 0 21px;
}
.under button {
  color: var(--paper);
}
label {
  display: block;
  font-size: 13px;
  font-weight: 550;
}
.right label,
#review label {
  margin: 22px 0 9px;
}
.right {
  border: 0;
  border-left: 1px solid var(--line);
  padding: 31px 23px;
}
.right h2 {
  margin-bottom: 6px;
}
textarea {
  margin: 10px 0 7px;
  resize: vertical;
  min-height: 100px;
  line-height: 1.58;
  padding: 13px 16px;
  background: #1b1c1f;
  color: #e1e1e3;
  font-size: 15px;
}
.hint,
#saved {
  font-size: 12px;
  color: var(--sub);
  line-height: 1.55;
}
#modelNote {
  margin-top: 9px;
}
.stack .hint {
  margin-top: 4px;
}
.segments,
.pair {
  gap: 7px;
}
.segments button {
  flex: 1;
  font-size: 12px;
  padding: 12px 4px;
  color: #d4d4da;
}
.segments i {
  display: block;
  border: 1.5px solid;
  border-radius: 2px;
  width: 21px;
  height: 13px;
  margin: 4px auto 11px;
}
.segments [data-v='tall'] i {
  width: 12px;
  height: 21px;
  margin: 0 auto 7px;
}
.segments [data-v='square'] i {
  width: 17px;
  height: 17px;
  margin: 2px auto 9px;
}
.segments button.selected {
  color: var(--accent);
}
.pair {
  display: grid;
  grid-template-columns: 40% 1fr;
  gap: 12px;
}
.pair > div {
  min-width: 0;
}
select {
  height: 42px;
}
.seed {
  position: relative;
}
.seed input {
  padding-right: 28px;
  appearance: textfield;
  font-size: 13px;
  height: 42px;
}
.seed button {
  position: absolute;
  right: 3px;
  padding: 5px;
  background: transparent;
  border: 0;
  font-size: 19px;
}
.seed input::-webkit-inner-spin-button {
  appearance: none;
}
.primary {
  background: var(--accent);
  border: 0;
  font-weight: 630;
  color: #251713;
  padding: 14px 16px;
}
.primary:hover {
  background: #ff9879;
}
#takes {
  max-width: 1300px;
  padding: 38px 32px;
  margin: auto;
}
#results {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(350px, 100%), 1fr));
  gap: 18px;
}
.take {
  border: 1px solid var(--line);
  padding: 20px;
  border-radius: 12px;
  background: var(--panel);
  overflow-wrap: anywhere;
}
.take video {
  width: 100%;
  background: #000;
  max-height: 350px;
  display: block;
  margin: 12px 0;
  border-radius: 7px;
}
.take .actions {
  flex-wrap: wrap;
}
.take button,
.button {
  font-size: 13px;
  padding: 8px;
  text-decoration: none;
}
dialog {
  background: #1a1b1e;
  border: 1px solid #414246;
  border-radius: 14px;
  color: var(--paper);
  padding: 26px;
  width: min(480px, 94vw);
  box-shadow: 0 30px 100px #0009;
}
dialog::backdrop {
  background: #0009;
  backdrop-filter: blur(5px);
}
p,
ol,
#report {
  color: #c6c7ca;
  line-height: 1.55;
  margin: 17px 0;
  font-size: 14px;
}
li {
  margin: 9px 0;
}
ol {
  padding-left: 20px;
}
strong {
  color: #f5f5f6;
}
#report {
  white-space: pre-line;
  overflow-wrap: anywhere;
  color: #ffb398;
}
#go {
  width: 100%;
  justify-content: center;
}
#notice {
  position: fixed;
  bottom: 28px;
  left: 50%;
  transform: translateX(-50%);
  padding: 14px 23px;
  color: white;
  background: #303136;
  border: 1px solid #606269;
  box-shadow: 0 8px 28px #0007;
  border-radius: 9px;
  max-width: 90vw;
  z-index: 2;
}
@media (max-width: 1000px) {
  main {
    grid-template-columns: 210px 1fr;
  }
  .right {
    grid-column: 2;
    grid-row: 2;
    border: 1px solid var(--line);
    padding: 21px 26px;
  }
  aside:first-child {
    grid-row: span 2;
  }
  .right .stack {
    margin-top: 0;
  }
  article {
    padding-bottom: 19px;
  }
  .spacer {
    flex: 0 0 24px;
  }
}
@media (max-width: 720px) {
  header {
    padding: 0 14px;
    height: auto;
    flex-wrap: wrap;
    padding-top: 16px;
  }
  nav {
    order: 3;
    width: 100%;
    height: 43px;
    justify-content: center;
  }
  main {
    display: block;
  }
  aside,
  article,
  .right {
    padding: 17px;
    border: 0;
  }
  #list {
    display: flex;
    overflow-x: auto;
  }
  #total {
    margin-bottom: 8px;
  }
  .shot {
    width: 172px;
    flex: none;
  }
  .spacer {
    min-height: 12px;
    flex-basis: 12px;
  }
  aside:first-child {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }
  aside:first-child > .group,
  #list,
  #total {
    grid-column: 1/-1;
  }
  aside:first-child .spacer {
    display: none;
  }
  #codex {
    margin: 0;
  }
  .monitor {
    min-height: 180px;
  }
  .badge,
  #timecode {
    font-size: 9px;
  }
  .micro {
    font-size: 10px;
  }
  .under button,
  article button {
    font-size: 12px;
  }
  .right label {
    margin-top: 16px;
  }
  #takes {
    padding: 24px 16px;
  }
}

@media (min-width: 1001px) and (max-height: 860px) {
  article {
    padding-top: 20px;
    padding-bottom: 18px;
  }
  .under {
    margin: 6px 0 12px;
  }
  textarea {
    height: 119px;
  }
  aside {
    padding-bottom: 20px;
  }
  .right {
    padding-top: 26px;
  }
  #title {
    margin-bottom: 14px;
  }
}
#results:has(.take:only-child) {
  grid-template-columns: minmax(0, 850px);
}
.take:only-child video {
  max-height: min(55vh, 540px);
}
#progress {
  overflow-wrap: anywhere;
}
#modal {
  max-height: 89dvh;
  overflow-y: auto;
}
#reviewList {
  max-height: 140px;
  overflow-y: auto;
  overflow-wrap: anywhere;
}
#review select {
  margin-top: 8px;
}
#review p,
#reviewList,
#report {
  font-size: 13px;
}
#review p {
  margin: 10px 0;
}
#review label {
  margin-top: 12px;
}
#film {
  max-width: 1480px;
  margin: auto;
  padding: 34px clamp(18px, 4vw, 64px);
}
.filmHead {
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
#credit {
  color: var(--accent);
  margin-bottom: 8px;
  letter-spacing: 1.8px;
}
#filmTitle {
  font-size: clamp(26px, 3vw, 40px);
  letter-spacing: -0.035em;
}
.filmHead .actions {
  gap: 12px;
  max-width: 100%;
}
#saveFilm {
  white-space: nowrap;
  padding: 12px 16px;
  font-size: 14px;
}
.screening {
  display: grid;
  gap: 28px;
  grid-template-columns: minmax(0, 1fr) minmax(230px, 22%);
}
#screen {
  display: block;
  aspect-ratio: 16/9;
  max-height: 72vh;
  width: 100%;
  background: #000;
  border: 1px solid var(--line);
  border-radius: 12px;
}
#film .under {
  margin-top: 16px;
  gap: 12px;
  flex-wrap: wrap;
}
#film .hint {
  margin: 0;
}
#chapterBox {
  padding: 5px 0;
}
#chapters {
  margin: 16px 0 22px;
  display: grid;
  gap: 3px;
}
#chapters button {
  display: flex;
  align-items: baseline;
  gap: 16px;
  text-align: left;
  border: 0;
  background: none;
  color: #ddd;
  padding: 11px 12px;
}
#chapters span {
  font: 12px var(--mono);
  color: var(--sub);
  font-variant-numeric: tabular-nums;
}
#chapters button:hover {
  background: #222326;
}
#chapters button[aria-current='true'] {
  background: #352522;
  color: #fff1ed;
}
#chapters button[aria-current='true'] span {
  color: var(--accent);
}
#premise {
  color: var(--sub);
  border-top: 1px solid var(--line);
  padding: 16px 4px;
  line-height: 1.55;
  font-size: 14px;
}
@media (max-width: 960px) {
  .screening {
    display: block;
  }
  #chapters {
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  }
  #chapterBox {
    margin-top: 26px;
  }
}
@media (max-width: 440px) {
  nav {
    gap: 1px;
  }
  nav button {
    padding: 0 9px;
  }
  #saveFilm {
    padding: 12px 9px;
  }
}
#meter {
  max-width: 1270px;
  margin: auto;
  padding: 30px clamp(16px, 4vw, 56px) 60px;
}
#meter .group,
#projectTotal {
  flex-wrap: wrap;
  gap: 12px;
}
#meter .micro {
  color: var(--accent);
  margin: 0 0 8px;
}
#meter .hint {
  color: #b2b5bd;
  font-size: 13px;
  line-height: 1.5;
  margin: 8px 0 0;
}
#meterTab.counting {
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}
#clockText:before {
  content: '\u25F7';
  margin-right: 6px;
  font-size: 16px;
}
.dial,
.planner {
  border: 1px solid var(--line);
  border-radius: 16px;
  margin: 22px 0 0;
  padding: 24px;
  background: var(--panel);
}
.dial {
  background: linear-gradient(115deg, #211e1d, #191a1e 56%);
  border-color: #443733;
}
#rentalInfo {
  color: #c1bdba;
  font-size: 13px;
}
.timegrid,
.plans,
#planFields {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 15px;
  color: var(--sub);
  font-size: 13px;
}
.timegrid {
  margin: 24px 0 14px;
}
.timegrid strong,
.plans b {
  display: block;
  font-variant-numeric: tabular-nums;
  font-size: clamp(26px, 3vw, 40px);
  letter-spacing: -0.04em;
  font-weight: 560;
  color: var(--paper);
  margin-top: 6px;
}
#rentalLeft,
#summaryCost {
  color: var(--accent);
}
#rentalProgress {
  width: 100%;
  height: 6px;
  appearance: none;
  border: 0;
  display: block;
  margin: 18px 0 13px;
}
#rentalProgress::-webkit-progress-bar {
  background: #3b3738;
  border-radius: 8px;
  overflow: hidden;
}
#rentalProgress::-webkit-progress-value {
  background: var(--accent);
}
#rentalProgress.done::-webkit-progress-value {
  background: #75c8a6;
}
#projectTotal {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 5px 0;
  font-size: 14px;
  color: #c4c3c6;
  font-variant-numeric: tabular-nums;
}
#summaryName {
  font-size: 16px;
  color: var(--paper);
}
#meter-reset {
  font-size: 13px;
  padding: 8px 12px;
}
#planFields {
  grid-template-columns: repeat(6, 1fr);
  margin: 18px 0;
}
#planFields label {
  font-size: 13px;
  color: var(--sub);
  font-weight: 400;
  min-width: 0;
  display: block;
  margin: 0;
}
#planFields input {
  font-size: 16px;
  font-weight: 510;
  margin-top: 8px;
}
.plans {
  grid-template-columns: 1fr 1fr 1.35fr 1fr;
  background: #101114;
  padding: 16px 20px;
  border-radius: 10px;
  margin: 0 0 15px;
}
.plans b {
  font-size: 20px;
  letter-spacing: -0.015em;
}
.history {
  margin: 32px 0 0;
}
.history > div {
  overflow-x: auto;
}
.history table {
  border-collapse: collapse;
  width: 100%;
  text-align: left;
  font-size: 13px;
  margin: 10px 0;
  font-variant-numeric: tabular-nums;
}
.history th,
.history td {
  padding: 13px 12px;
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}
.history th {
  font-weight: 500;
  color: var(--sub);
}
@media (max-width: 940px) {
  #planFields {
    grid-template-columns: repeat(3, 1fr);
  }
  nav {
    gap: 2px;
  }
  nav button {
    padding: 0 8px;
  }
  header {
    padding-inline: 14px;
  }
}
@media (max-width: 760px) {
  header {
    flex-wrap: wrap;
    height: auto;
    padding-top: 14px;
  }
  nav {
    order: 3;
    width: 100%;
    height: 42px;
    justify-content: center;
  }
  nav button {
    font-size: 13px;
    padding: 0 6px;
  }
  .timegrid,
  .plans,
  #planFields {
    grid-template-columns: repeat(2, 1fr);
  }
  .plans b {
    font-size: 18px;
  }
  .dial,
  .planner {
    padding: 16px;
  }
  #meter {
    padding-top: 16px;
  }
}
@media (max-width: 410px) {
  #clockText:before,
  #count {
    display: none;
  }
  nav button {
    padding: 0 5px;
  }
  #connection {
    font-size: 12px;
  }
}
.tools,
.tools > button {
  display: flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
}
.tools > button {
  font-size: 13px;
  font-weight: 550;
  padding: 9px 12px;
}
#directTab {
  background: #33251f;
  color: #ff956b;
  border-color: #5a382c;
}
#directTab:hover {
  background: #4b3027;
}
#connection #status {
  max-width: 147px;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (max-width: 1280px) {
  header {
    padding-inline: 14px;
  }
  nav {
    gap: 2px;
  }
  nav button {
    padding-inline: 7px;
  }
  .tools > button {
    padding-inline: 9px;
  }
  .tools #connection #status {
    max-width: 89px;
  }
}
@media (max-width: 1080px) {
  header {
    height: auto;
    flex-wrap: wrap;
    padding-top: 12px;
    gap: 5px;
  }
  nav {
    order: 3;
    width: 100%;
    height: 42px;
    justify-content: center;
  }
}
@media (max-width: 600px) {
  .tools {
    gap: 5px;
  }
  .tools > button {
    padding: 8px;
    font-size: 12px;
  }
  .tools #connection {
    padding: 8px;
  }
  .tools #connection span,
  .tools svg {
    display: none;
  }
  header .brand {
    font-size: 16px;
  }
  header .logo {
    margin-right: 6px;
    gap: 2px;
  }
  header .logo i {
    width: 4px;
  }
  nav {
    overflow: auto;
    justify-content: safe center;
  }
  nav button {
    white-space: nowrap;
    padding-inline: 6px;
  }
  header {
    padding-inline: 9px;
  }
}

@media (max-width: 450px) {
  nav button {
    padding-inline: 4px;
  }
  #count,
  #clockText:before {
    display: none;
  }
}
#projectsTab[data-backup]::after {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  margin: 0 0 2px 6px;
  border-radius: 50%;
  background: #ffbf80;
}
#projectsTab[data-backup='complete']::after {
  background: #74ceaa;
}
#projectsTab[data-backup='pending']::after {
  background: #9fc7fc;
}

:host {
  position: fixed;
  inset: 0;
  z-index: 120;
  overflow: auto;
  overscroll-behavior: contain;
  display: block;
}
:host([hidden]) {
  display: none !important;
}
#localBoard {
  margin-top: 6px;
}

#source:enabled {
  pointer-events: auto;
  cursor: pointer;
  text-decoration: underline;
}
#source:disabled {
  opacity: 1;
  border: 0;
}
`,deck:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><g filter="url(#blur)"><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#sky)"/><circle cx="870" cy="300" r="92" fill="#ffcb7e" stroke="none" stroke-width="1"/><circle cx="870" cy="307" r="340" fill="url(#light)" stroke="none" stroke-width="1"/><path fill="#5d404a" d="M0 300 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><path fill="#352b3a" d="M0 350 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><g transform="translate(0 302)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(43 317.4490339827221)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(86 272.0453501842456)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(129 344.63104057650133)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(172 249.29589631838468)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(215 361.5587126081718)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(258 239.22371949382716)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(301 364.16032182472713)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(344 244.25154900666857)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(387 351.8100854410029)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(430 263.1700067781965)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(473 327.47868993537804)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(516 291.4285073015842)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(559 297.0187315969328)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(602 322.2298409691902)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(645 267.756951676325)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(688 348.1651531972287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(731 246.73188540823287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(774 362.99604668264027)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(817 239.00083518987654)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(860 363.1551455979103)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(903 246.4234031886773)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(946 348.6041807972805)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(989 267.2141885666444)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1032 322.8431949550405)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1075 296.3722421048139)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1118 292.0686534612865)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1161 326.8839785817854)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(1204 263.68296639573856)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><rect x="39" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="331" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="623" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="915" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="1207" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="0" y="200" width="1200" height="17" rx="0" fill="#1c1620"/><rect x="0" y="464" width="1200" height="300" rx="0" fill="#13141a"/></g><rect x="0" y="0" width="215" height="675" rx="0" fill="url(#bg)"/><rect x="0" y="0" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="30" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="60" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="90" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="120" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="150" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="180" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="210" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="240" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="270" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="300" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="330" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="360" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="390" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="420" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="450" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="480" width="193" height="16" rx="0" fill="#211c25"/><rect x="946" y="0" width="255" height="675" rx="0" fill="url(#bg)"/><circle cx="1020" cy="271" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1079" cy="339" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1138" cy="407" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1197" cy="475" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><g transform="translate(592 296) rotate(-4) skewX(-5) scale(1.11)"><rect x="-375" y="-240" width="750" height="620" rx="16" fill="#0a0c14"/><rect x="-368" y="-242" width="736" height="607" rx="12" fill="url(#edge)"/><rect x="-345" y="-239" width="690" height="604" rx="9" fill="url(#face)"/><rect x="-249" y="-220" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-216" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-212" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-208" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-204" width="498" height="2" rx="0" fill="#0c0b0e"/><path d="M-316 -29 L-197 140 H197 L316 -29" stroke="#090911" stroke-width="6" fill="none"/><g transform="translate(-170 -45)"><circle cx="3" cy="11" r="165" fill="#070b10" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="165" fill="url(#metal)" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="157" fill="url(#face)" stroke="#423739" stroke-width="3"/><circle cx="0" cy="0" r="153" fill="url(#metal)" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="145" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="139.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="134" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="128.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="123" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="117.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="112" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="106.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="101" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="95.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="90" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="84.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="79" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="73.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="68" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="62.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="57" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="51.5" fill="none" stroke="#24181718" stroke-width="1.4"/><g transform="rotate(19)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(139)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(259)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><circle cx="0" cy="0" r="47" fill="url(#black)" stroke="url(#edge)" stroke-width="3"/><circle cx="0" cy="0" r="31" fill="url(#metal)" stroke="#1a151b" stroke-width="3"/><circle cx="0" cy="0" r="17" fill="#161619" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="6" fill="#c0885e" stroke="none" stroke-width="1"/></g><g transform="translate(170 -45)"><circle cx="3" cy="11" r="165" fill="#070b10" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="165" fill="url(#metal)" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="157" fill="url(#face)" stroke="#423739" stroke-width="3"/><circle cx="0" cy="0" r="153" fill="url(#metal)" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="145" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="139.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="134" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="128.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="123" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="117.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="112" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="106.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="101" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="95.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="90" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="84.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="79" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="73.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="68" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="62.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="57" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="51.5" fill="none" stroke="#24181718" stroke-width="1.4"/><g transform="rotate(91)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(211)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(331)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><circle cx="0" cy="0" r="47" fill="url(#black)" stroke="url(#edge)" stroke-width="3"/><circle cx="0" cy="0" r="31" fill="url(#metal)" stroke="#1a151b" stroke-width="3"/><circle cx="0" cy="0" r="17" fill="#161619" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="6" fill="#c0885e" stroke="none" stroke-width="1"/></g><circle cx="-209" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="-125" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="125" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="209" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><rect x="-305" y="163" width="610" height="7" rx="0" fill="url(#metal)"/><rect x="-111" y="101" width="222" height="61" rx="6" fill="url(#black)"/><g transform="translate(-92 237)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(17)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><g transform="translate(92 237)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(-18)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><circle cx="-249" cy="231" r="38" fill="url(#metal)" stroke="#08090b" stroke-width="8"/><circle cx="249" cy="231" r="38" fill="url(#metal)" stroke="#08090b" stroke-width="8"/><rect x="-170" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="-126" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="-82" y="307" width="40" height="31" rx="4" fill="#f16436"/><rect x="-38" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="6" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="50" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="94" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="138" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><circle cx="204" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/><circle cx="222" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/><circle cx="240" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/></g><circle cx="178" cy="156" r="410" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>',meter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#face)"/><g transform="translate(600 337) rotate(8) scale(6.6)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(-21)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><circle cx="866" cy="300" r="535" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>',room:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><g filter="url(#blur)"><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#sky)"/><circle cx="870" cy="300" r="92" fill="#ffcb7e" stroke="none" stroke-width="1"/><circle cx="870" cy="307" r="340" fill="url(#light)" stroke="none" stroke-width="1"/><path fill="#5d404a" d="M0 300 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><path fill="#352b3a" d="M0 350 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><g transform="translate(0 302)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(43 317.4490339827221)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(86 272.0453501842456)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(129 344.63104057650133)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(172 249.29589631838468)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(215 361.5587126081718)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(258 239.22371949382716)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(301 364.16032182472713)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(344 244.25154900666857)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(387 351.8100854410029)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(430 263.1700067781965)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(473 327.47868993537804)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(516 291.4285073015842)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(559 297.0187315969328)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(602 322.2298409691902)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(645 267.756951676325)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(688 348.1651531972287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(731 246.73188540823287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(774 362.99604668264027)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(817 239.00083518987654)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(860 363.1551455979103)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(903 246.4234031886773)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(946 348.6041807972805)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(989 267.2141885666444)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1032 322.8431949550405)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1075 296.3722421048139)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1118 292.0686534612865)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1161 326.8839785817854)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(1204 263.68296639573856)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g></g><rect x="39" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="331" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="623" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="915" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="1207" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="0" y="200" width="1200" height="17" rx="0" fill="#1c1620"/><rect x="0" y="464" width="1200" height="300" rx="0" fill="#13141a"/><rect x="202" y="125" width="192" height="325" rx="90" fill="url(#black)"/><rect x="225" y="161" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="168" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="175" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="182" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="189" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="196" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="203" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="210" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="217" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="224" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="231" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="238" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="245" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="252" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="259" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="266" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="273" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="280" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="287" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="294" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="301" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="308" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="315" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="322" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="329" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="336" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="343" width="145" height="3" rx="1" fill="#090c14"/><rect x="240" y="342" width="119" height="3" rx="0" fill="url(#edge)"/><rect x="286" y="437" width="26" height="238" rx="0" fill="#060712"/><path d="M177 294 V410 Q177 485 297 485 T424 410 V294" stroke="#11111a" stroke-width="16" fill="none"/><circle cx="672" cy="360" r="412" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>'}}var pe=t=>"$"+t.toFixed(2),fi=t=>String(Math.floor(t)).padStart(2,"0");function Xt(t){let e=Math.floor(Math.max(0,t||0));return(e>=3600?fi(e/3600)+":":"")+fi(e/60%60)+":"+fi(e%60)}function xi(t,e,r,n=1200){if(!(t>0&&r>0&&n>0))return 0;let a=i=>Math.max(0,Math.floor((i-e-30)/r));return Math.floor(t/n)*a(n)+a(t%n)}function gi(t={},e=Date.now()){let r=Date.parse(t.started),n=Date.parse(t.stopAt),a=t.providerStatus==="EXITED",i=Math.max(0,a?t.elapsed??Math.round((Date.parse(t.stopped)-r)/1e3):Math.floor((e-r)/1e3))||0,s=a?0:Math.max(0,Math.ceil((n-e)/1e3))||0;return{confirmed:a,elapsed:i,remaining:s,cost:i*(t.rate||0)/3600,progress:Math.min(1,i/Math.max(1,(n-r)/1e3))||0}}function or(t,e){let r=["minutes","speed","clipLength","setup","takesNeeded","price"],n={},a=!1,i="",s=!1;function l(){return r.map(u=>Number(t("meter-"+u).value))}function y(){let[u,f,R,U,k,v]=l(),x=(S,A)=>t(S).textContent=A;if(r.some(S=>!t("meter-"+S).checkValidity())){["planClips","planLength","planMovies","planCost"].forEach(S=>x(S,"\u2014")),x("planExplain","Enter positive values for time, price, clip length, render seconds and clips per film.");return}let w=xi(u*60,U,f),M=Math.floor(w/k);x("planClips",String(w)),x("planLength",Xt(w*R)),x("planMovies",M+" full \xB7 "+w%k+" spare clips"),x("planCost",pe(u/60*v)),x("planExplain","At this pace, one 20-minute rental fits about "+xi(1200,U,f)+" clips. One GPU hour across three rentals fits about "+xi(3600,U,f)+" clips. Each rental allows for startup and 30 seconds to finish.")}function o(u=!1){let f=n.project?.reference,R=[60,f?.clipTime||60,f?.clipSeconds||5,f?.setup||150,f?.perFilm||38,f?.rate||n.cloud?.rate||1.39];(u||!a&&JSON.stringify(R)!==i)&&(r.forEach((U,k)=>t("meter-"+U).value=R[k]),a=!1,i=JSON.stringify(R)),t("calibration").textContent=f?"Based on "+f.samples+" five-second shots from "+n.project.title+" \xB7 RTX 5090 \xB7 "+f.model+". The film estimate includes replacement takes. Enter a new pace for other models.":"Illustrative settings. Enter your actual rate and render time for a closer estimate.",y()}r.forEach(u=>t("meter-"+u).addEventListener("input",()=>{a=!0,y()})),t("meter-reset").onclick=()=>o(!0);function g(){let u=n.project,f=n.sessions||[],R=u?.sessions||[],U=Date.now(),k=[...f,...R].sort((b,L)=>Date.parse(L.started)-Date.parse(b.started)),v=k[0]||{},x=gi(v,U),w=R.includes(v),M=U-(w?u.updated:n.received)<2e4,S=!!v.started&&!x.confirmed&&M&&(w?u.active:n.managed),A=!!v.started&&!x.confirmed&&(!S||!x.remaining||v.phase==="Verify shutdown"),j=(b,L)=>{t(b).textContent!==L&&(t(b).textContent=L)},G=A?"Check RunPod":S?v.phase==="Ready"?"Rendering":v.phase||"Running":x.confirmed?"Stopped":"Idle",_=u?.reference,$=v.times||[],z=w?_?.clipTime:$.length?$.reduce((b,L)=>b+L,0)/$.length:null,h=v.setup==null?Math.max(0,(_?.setup||150)-x.elapsed):0,C=v.rendering&&v.renderStarted?Math.min(z||0,Math.max(0,(U-v.renderStarted)/1e3)):0,T=z&&S&&!A&&v.phase!=="Stopping"?Math.max(0,Math.floor((x.remaining-30-h+C)/z)):0,P=(b,L=R)=>L.reduce((F,B)=>F+b(B,gi(B,U)),0);j("clockText",A?"Verify GPU":S?Xt(x.remaining)+" left":"GPU clock"),t("meterTab").classList.toggle("counting",!!S),j("rentalHeading",v.started?(S?"Current rental":"Last rental")+" \xB7 "+G:"No sessions yet"),j("rentalInfo",[w?u.title:"Studio 24",v.gpu?.replace("NVIDIA GeForce ","")||"",v.rate?pe(v.rate)+"/hr":""].filter(Boolean).join("  \xB7  ")),j("rentalTime",A&&!M?"\u2014":Xt(x.elapsed)),j("rentalLeft",x.confirmed?"00:00":A?"Check":S?Xt(x.remaining):"\u2014"),j("rentalCost",A&&!M?"\u2014":pe(x.cost)),j("rentalClips",String(v.count||0)),j("rentalFit",S&&!A?z?"\u2248 "+T:"Measuring":"\u2014"),t("rentalProgress").value=x.confirmed?1:x.progress,t("rentalProgress").classList.toggle("done",!!x.confirmed);let N=A?"Shutdown is unconfirmed. Check the Pods console for billing status.":S?"Auto-stop scheduled for "+new Date(v.stopAt).toLocaleTimeString()+". Studio releases the GPU after the queue finishes. Capacity includes the current shot."+(v.planned?" This batch has "+v.planned+" planned clips.":""):x.confirmed?"RunPod confirmed shutdown at "+new Date(v.stopped).toLocaleString()+". The clock has stopped.":"This clock tracks Studio 24 managed Pods. Manual connections are outside its scope.";if(j("rentalMessage",N),t("verifyGPU").hidden=!A,t("projectTotal").hidden=!u,u){let b=P((L,F)=>F.elapsed);j("summaryName",u.title),j("summaryTime",w&&A&&!M?"\u2014":Xt(b)),j("summaryClips",P(L=>L.count)+" clips  \xB7  "+Xt(P(L=>L.footage))+" raw footage"),j("summaryCost",w&&A&&!M?"Check RunPod":pe(P((L,F)=>F.cost))+" est. GPU cost"),j("summaryStatus",R.length+" rentals \xB7 "+(u.active?"In progress":R.every(L=>L.providerStatus==="EXITED")?"All stopped":"Verify status"))}(!t("meter").hidden||!s)&&(t("sessions").replaceChildren(...k.slice(0,20).map(b=>{let L=gi(b,U),F=e("tr");for(let B of[new Date(b.started).toLocaleString(void 0,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}),R.includes(b)?u.title:"Studio 24",b.gpu?.replace("NVIDIA GeForce ","")||"\u2014",L.confirmed||v===b&&M?Xt(L.elapsed):"\u2014",b.count??0,L.confirmed||v===b&&M?pe(L.cost):"\u2014",L.confirmed?"Stopped":v===b?G:"Check"])F.append(e("td",B));return F})),s=!0)}return setInterval(g,1e3),{refresh(u){n={...u,received:Date.now()},o(),g()},tick:g}}jt();var _r=[{engine:"wan",folder:"diffusion_models",name:"wan2.2_ti2v_5B_fp16.safetensors"},{engine:"wan",folder:"text_encoders",name:"umt5_xxl_fp8_e4m3fn_scaled.safetensors"},{engine:"wan",folder:"vae",name:"wan2.2_vae.safetensors"},{engine:"ltx",folder:"latent_upscale_models",name:"ltx-2.5-latent-spatial-upscaler-x2-bf16-1.0.safetensors"},{engine:"ltx",folder:"diffusion_models",name:"ltx-2.5-22b-distilled-transformer-comfy-int8-convrot.safetensors"},{engine:"ltx",folder:"vae",name:"ltx-2.5-video-vae-bf16.safetensors"},{engine:"ltx",folder:"vae",name:"ltx-2.5-audio-vae-bf16.safetensors"},{engine:"ltx",folder:"text_encoders",name:"gemma4-12b-with-proj-ltx-2.5-comfy-int8-convrot.safetensors"}],Qr={title:"Reel to reel",prompt:"In a dim recording studio at sunset, two brushed steel reels rotate steadily on a black tape machine. The camera pushes in slowly as amber meter lights flicker. Warm light falls across the controls. One continuous shot.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2437};function hr(t){if(!t||typeof t.prompt!="string"||!t.prompt.trim()||t.prompt.length>4e3)throw Error("Enter a prompt of 1 to 4,000 characters.");let{title:e,prompt:r,seconds:n,aspect:a,engine:i,size:s,seed:l,image:y}=t;if(!["wan","ltx"].includes(i)||!["wide","tall","square"].includes(a)||!["draft","full"].includes(s)||![2,3,4,5,6,8].includes(n)||!Number.isSafeInteger(l)||l<0||l>4294967295)throw Error("Check the model, dimensions, duration and seed.");if(y&&(typeof y!="string"||!/^[0-9a-f-]{36}\.png$/.test(y)))throw Error("Invalid starting frame.");return{title:String(e||"Untitled shot").trim().slice(0,75),prompt:r.trim(),seconds:n,aspect:a,engine:i,size:s,seed:l,...y?{image:y}:{}}}function _e(t){if(!Array.isArray(t)||!t.length||t.length>40)throw Error("Use an array of 1 to 40 shots.");return t.map((e,r)=>{try{return hr({...Qr,title:"Shot "+(r+1),seed:crypto.getRandomValues(new Uint32Array(1))[0],prompt:"",...e})}catch(n){throw Error("Shot "+(r+1)+" \u2014 "+n.message)}})}function cr(t,e="Studio24/shot",r){let n=hr(t),a=n.engine==="ltx",i=n.size==="full",[s,l]=i?[1280,704]:[768,448];n.aspect==="tall"&&([s,l]=[l,s]),n.aspect==="square"&&(s=l=i?960:576);let y=n.seconds*24+1,o=_r.filter(j=>j.engine===n.engine),g=(j,G="")=>o.find(_=>_.folder===j&&_.name.includes(G)).name,u={};function f(j,G,_){return u[j]={class_type:G,inputs:_},[j,0]}let R=f("1","UNETLoader",{unet_name:g("diffusion_models"),weight_dtype:"default"}),U=f("2","CLIPLoader",{clip_name:g("text_encoders"),type:a?"ltxv":"wan",device:"default"}),k=f("3","VAELoader",{vae_name:g("vae",a?"video":"")}),v=f("4","CLIPTextEncode",{clip:U,text:n.prompt}),x=f("5","CLIPTextEncode",{clip:U,text:"unwanted titles, subtitles, watermarks, flickering edges, distorted anatomy, still image, compression artifacts"}),w=n.image?f("6","LoadImage",{image:r||n.image}):null,M,S;if(a){let j=f("11","VAELoader",{vae_name:g("vae","audio")}),G=f("12","LTXVConditioning",{positive:v,negative:x,frame_rate:24}),_=f("13","LTXVDualCFGGuider",{model:R,positive:G,negative:["12",1],video_cfg:1,audio_cfg:1}),$=f("14","KSamplerSelect",{sampler_name:"euler_ancestral"}),z=i?2:1,h=f("15","EmptyLTXVLatentVideo",{width:s/z,height:l/z,length:y,batch_size:1}),C=f("16","LTXVEmptyLatentAudio",{audio_vae:j,frames_number:y,frame_rate:24,batch_size:1}),T=w?f("17","LTXVPreprocess",{image:f("18","ImageScale",{image:w,upscale_method:"lanczos",width:s,height:l,crop:"center"}),img_compression:18}):null;for(let P=0;P<z;P++){let N=V=>String(P*10+20+V);P&&(h=f("40","LTXVLatentUpsampler",{samples:h,vae:k,upscale_model:f("41","LatentUpscaleModelLoader",{model_name:g("latent_upscale_models")})})),T&&(h=f(N(0),"LTXVImgToVideoInplace",{vae:k,image:T,latent:h,strength:P||!i?1:.7,bypass:!1}));let b=f(N(1),"LTXVConcatAVLatent",{video_latent:h,audio_latent:C}),L=f(N(2),"ManualSigmas",{sigmas:P?"0.85, 0.725, 0.4219, 0.0":"1.0, 0.99375, 0.9875, 0.98125, 0.975, 0.909375, 0.725, 0.421875, 0.0"}),F=f(N(3),"RandomNoise",{noise_seed:P?42:n.seed}),B=f(N(4),"SamplerCustomAdvanced",{noise:F,guider:_,sampler:$,sigmas:L,latent_image:b});h=f(N(5),"LTXVSeparateAVLatent",{av_latent:B}),C=[N(5),1]}M=f("42","VAEDecodeTiled",{samples:h,vae:k,tile_size:512,overlap:64,temporal_size:64,temporal_overlap:16}),S=f("43","LTXVAudioVAEDecode",{samples:C,audio_vae:j})}else{let j=f("7","ModelSamplingSD3",{model:R,shift:8}),G=f("8","Wan22ImageToVideoLatent",{vae:k,width:s,height:l,length:y,batch_size:1,...w?{start_image:w}:{}}),_=f("9","KSampler",{model:j,positive:v,negative:x,latent_image:G,seed:n.seed,steps:20,cfg:5,sampler_name:"uni_pc",scheduler:"simple",denoise:1});M=f("10","VAEDecode",{samples:_,vae:k})}let A=f("50","CreateVideo",{images:M,fps:24,...S?{audio:S}:{}});return f("51","SaveVideo",{video:A,filename_prefix:e,format:"mp4","format.codec":"auto"}),u}var Wr=[{title:"Reel to reel",prompt:"In a dim recording studio at sunset, two brushed steel reels rotate steadily on a black tape machine. The camera pushes in slowly as amber meter lights flicker. Warm light falls across the controls. One continuous shot.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2437},{title:"Meter lights",prompt:"A macro shot of an analog VU meter behind glass. The thin black needle dances in short arcs over a softly lit ivory face. The lens slowly racks focus from the glass to the needle, warm tungsten highlights, shallow depth of field.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2438},{title:"Last light",prompt:"Wide shot of an empty recording room just after sunset. The camera glides past a microphone toward the window. City lights come into focus through the glass. Indigo shadows and soft amber reflections, no people.",seconds:4,aspect:"wide",engine:"wan",size:"draft",seed:2439}];async function sr({hub:t,back:e}){let r=document.createElement("section");r.id="storyboard",r.hidden=!0;let n=r.attachShadow({mode:"open"}),a=await lr();n.innerHTML="<style>"+a.css+"</style>"+a.html,document.body.append(r);let i=c=>n.getElementById(c),s=new Map,l=new Map,y=new Set,o=c=>(s.has(c)||s.set(c,URL.createObjectURL(new Blob([a[c]],{type:"image/svg+xml"}))),s.get(c)),g=0;async function u(c){for(let p of new Set(c.map(m=>m.image).filter(Boolean))){if(s.has(p))continue;let m=await Rt("frame:"+p);m&&s.set(p,URL.createObjectURL(m))}}async function f(c){let p=_e(c);for(let m of p)if(m.image){if(!l.has(m.image)){let O=await Rt("frame:"+m.image);if(!O)throw Error("Reattach the missing starting image before rendering.");let W=await et("/api/frame",O);l.set(m.image,W.image)}m.image=l.get(m.image)}return p}async function R(c){if(!c.image)return c;let p=await et("/files/"+c.image),m=await se(p),O={...c,image:m};return await u([O]),O}async function U(c,p,m,O="src"){let W=await et("/files/"+p);if(!tt()||!c.isConnected||c.dataset[O]!==p)return;let H=URL.createObjectURL(W);y.add(H),c[O]=H,m&&(m.href=H,m.hidden=!1)}function k(c,p,m,O="src"){c.dataset[O]=p,U(c,p,m,O).catch(W=>C(W.message))}let v=(c,p,m)=>{let O=document.createElement(c);return p!==void 0&&(O.textContent=p),m&&(O.className=m),O},x=(c,p)=>{let m=v("button",c);return m.onclick=p,m},w=0,M=[],S={jobs:[]},A,j,G=0,_=Promise.resolve(),$=0,z=()=>M[w],h=c=>String(c).padStart(2,"0");function C(c){i("notice").textContent=c,i("notice").hidden=!1,clearTimeout(A),A=setTimeout(()=>i("notice").hidden=!0,4400)}window.addEventListener("unhandledrejection",c=>{r.hidden||C(c.reason?.message||"Unable to complete this action.")});async function T(c,p){if(c==="board"){let m=await Rt("board");g=m?.revision||0;let O=m?.rows||structuredClone(Wr);return await u(O),O}if(c==="draft"){let m=_e(Array.isArray(p)?p.map(O=>O?.prompt?.trim?.()===""?{...O,prompt:"Draft"}:O):p);return m.forEach((O,W)=>{p[W].prompt.trim()===""&&(O.prompt="")}),await u(m),g=await Qi(m,g),m}if(c==="workflow")return cr(_e([p])[0]);if(c==="frame"){let m=await se(p);return s.set(m,URL.createObjectURL(p)),{image:m}}return c==="status"&&!tt()?{jobs:[],sessions:[],comfyPort:18188}:(c==="check"&&(p=await f(p)),(c==="render"||c==="cloud/render")&&(p={...p,shots:await f(p.shots)}),et("/api/"+c,p))}function P(){clearTimeout(j);let c=++G,p=structuredClone(M);return _=_.catch(()=>{}).then(()=>T("draft",p)),_.then(()=>{G===c&&(i("saved").textContent="Saved in this browser")},m=>{G===c&&(i("saved").textContent="Unsaved \xB7 "+m.message)}),_}function N(){i("saved").textContent="Editing\u2026",G++,clearTimeout(j),j=setTimeout(P,420)}function b(c){return c.image?s.get(c.image)||"":o(c.title==="Meter lights"?"meter":c.title==="Reel to reel"?"deck":"room")}function L(){i("total").textContent=h(M.length)+" shots  /  "+M.reduce((c,p)=>c+p.seconds,0)+" sec",i("list").replaceChildren(...M.map((c,p)=>{let m=x("",()=>{w=p,V()});m.className="shot"+(p===w?" selected":"");let O=v("img");O.alt="",O.src=b(c);let W=v("div");return W.append(v("b",c.title||"Untitled shot"),v("small",h(p+1)+"   /   "+c.seconds+"s  "+(c.engine==="wan"?"WAN":"LTX"))),m.append(O,W),m})),i("new").disabled=i("copy").disabled=M.length>=40,i("remove").disabled=M.length<2,i("batch").textContent="Review all "+M.length+(M.length===1?" shot":" shots")}function F(c,p){let[m,O]=p==="full"?[1280,704]:[768,448];return c.aspect==="tall"&&([m,O]=[O,m]),c.aspect==="square"&&(m=O=p==="full"?960:576),m+" \xD7 "+O}function B(){let c=z();L(),i("num").textContent="Shot "+h(w+1)+" / "+h(M.length),i("modelNote").textContent=c.engine==="wan"?"Silent video from text or an image. Add your own sound in the edit.":"Video with synchronized audio. Requires access to the LTX-2.5 weights.";for(let p of i("aspect").children)p.classList.toggle("selected",p.dataset.v===c.aspect);for(let p of i("size").options)p.textContent=(p.value==="draft"?"Preview":"Full")+"  \xB7  "+F(c,p.value);i("spec").textContent=F(c,c.size)+"  /  24 FPS",i("timecode").textContent="00:00:"+h(c.seconds)+":00",i("art").src=b(c),i("stage").classList.toggle("ref",!!c.image),i("frame").textContent=c.image?"Remove image":"\uFF0B Starting image",i("source").textContent=c.image?s.has(c.image)?"Save image \u2193":"Reattach missing image":"Illustration \u2022 not sent",i("source").disabled=!c.image||!s.has(c.image),i("source").onclick=c.image&&s.has(c.image)?()=>{let p=v("a");p.href=s.get(c.image),p.download=c.image,p.click()}:null}function V(){let c=z();for(let p of["title","prompt","engine","size","seconds","seed"])i(p).value=c[p];B()}function K(c){if(M.length>=40)return C("This shot list holds 40 shots.");M.splice(++w,0,structuredClone(c)),V(),N(),i("list").children[w].scrollIntoView({block:"nearest"}),i("title").select()}function Z(){return crypto.getRandomValues(new Uint32Array(1))[0]}for(let c of[2,3,4,5,6,8])i("seconds").add(new Option(c+" sec",c));for(let c of["title","prompt","engine","size","seconds","seed"])i(c).oninput=()=>{let p=i(c).value;z()[c]=["seconds","seed"].includes(c)?Number(p):p,N(),["seed","prompt"].includes(c)||B()};for(let c of i("aspect").children)c.onclick=()=>{z().aspect=c.dataset.v,B(),N()};i("roll").onclick=()=>{i("seed").value=z().seed=Z(),N()},i("copy").onclick=()=>K({...z(),title:z().title.slice(0,66)+" \xB7 copy",seed:Z()}),i("new").onclick=()=>K({title:"New shot",prompt:"",engine:z().engine,aspect:z().aspect,size:"draft",seconds:3,seed:Z()}),i("remove").onclick=()=>{M.length<2||!confirm("Remove this shot from the list? Saved takes will remain.")||(M.splice(w,1),w=Math.min(w,M.length-1),V(),N())};function Y(c,p){let m=v("a");m.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:"application/json"})),m.download=p,m.click(),setTimeout(()=>URL.revokeObjectURL(m.href),1e3)}i("export").onclick=()=>{Y(M,"studio24-shots.json"),M.some(c=>c.image)&&C("Starting images stay in this browser. Save each image separately for another computer.")},i("workflow").onclick=async()=>{Y(await T("workflow",z()),"shot-"+h(w+1)+"-api.json"),z().image&&C("The graph references "+z().image+". Download the starting image and add it to ComfyUI before manual use.")},i("import").onclick=()=>i("loadList").click(),i("loadList").onchange=async c=>{let p=c.target.files[0];if(c.target.value="",!p)return;if(p.size>524288)throw Error("Choose a JSON list under 512 KB.");let m;try{m=JSON.parse(await p.text())}catch{throw Error("This file is not a JSON shot list.")}if(confirm("Replace the shot list with "+p.name+"? Existing takes will stay in the library.")){clearTimeout(j),G++,await _.catch(()=>{});try{M=await T("draft",m)}catch(O){throw P(),O}w=0,V(),i("saved").textContent="Saved in this browser"}};async function ft(c,p){let m=Math.min(1,1920/Math.max(c.videoWidth||c.width,c.videoHeight||c.height)),O=document.createElement("canvas");O.width=Math.round((c.videoWidth||c.width)*m),O.height=Math.round((c.videoHeight||c.height)*m),O.getContext("2d").drawImage(c,0,0,O.width,O.height);let W=await new Promise(X=>O.toBlob(X,"image/png"));if(!W)throw Error("Could not decode image.");let{image:H}=await T("frame",W);p.image=H}i("frame").onclick=()=>{z().image?(delete z().image,B(),N()):i("loadFrame").click()},i("loadFrame").onchange=async c=>{let p=z(),m=c.target.files[0];if(c.target.value="",!m)return;if(m.size>24*1024*1024||!["image/jpeg","image/webp","image/png"].includes(m.type))throw Error("Use a PNG, JPEG or WebP up to 24 MB.");let O=await createImageBitmap(m);try{await ft(O,p)}finally{O.close()}B(),N()};function bt(c,p,m,O,W=!1){let H=++$;i("heading").textContent=c,i("details").innerHTML=p,i("report").textContent="",i("review").hidden=!W;let X=i("go");X.disabled=!1,X.textContent=m,X.onclick=async()=>{X.disabled=!0,i("report").textContent="Working\u2026";try{await O(H)}catch(st){H===$&&(i("report").textContent=st.message)}finally{H===$&&(X.disabled=!1)}},i("modal").showModal()}i("close").onclick=()=>i("modal").close(),i("modal").onclose=()=>{$++},i("codex").onclick=()=>bt("Prepare with Codex","<p>Copy this request into Codex, add your concept and ask for a shot list. Import the resulting JSON here. You can edit every shot before sending it to a GPU.</p>","Copy shot list request",async()=>{await navigator.clipboard.writeText("Prepare a Studio 24 JSON array for the project below. Use one continuous action per shot. Each object has title, prompt, engine (wan for silent video or ltx for video with audio), size (draft), aspect (wide, tall or square), seconds (2, 3, 4 or 5), seed (integer from 0 to 4294967295). Describe subject, motion, camera, setting and light. Keep wardrobe and props consistent. Include specific sound cues only for ltx. Save a JSON file for import. Do not send renders. Project: "),i("report").textContent="Copied to the clipboard."}),i("suggest").onclick=async()=>{let c=z();await navigator.clipboard.writeText("Write one production-ready paragraph for "+(c.engine==="wan"?"Wan 2.2 TI2V 5B, silent":"LTX-2.5, including timed sound cues")+", "+c.seconds+" seconds, "+c.aspect+" framing. "+(c.image?"Use the supplied starting image for visual continuity. ":"")+"Use one action, camera move, consistent light and clear end pose. Return only the prompt. Starting idea: "+c.prompt),C("Prompt brief copied for Codex.")};async function Ci(c,p){let m;try{m=await T("check",c)}catch(O){throw i("status").textContent="Check connection",i("connection").classList.remove("ready"),O}if(p===$)return i("status").textContent=m.problems.length?"Check models":"ComfyUI ready",i("connection").classList.toggle("ready",!m.problems.length),i("report").textContent=m.device+`
`+(m.problems.join(`
`)||"Required nodes and model names found."),!m.problems.length}function $e(){let c=S.cloud||{};if(!c.phase)return"No managed GPU session yet.";if(c.providerStatus&&c.elapsed&&c.rate){let m=Math.floor(c.elapsed/60)+"m "+c.elapsed%60+"s";return[c.gpu,c.message,m,"Est. $"+(c.elapsed*c.rate/3600).toFixed(2)+" GPU cost"].filter(Boolean).join("  \u2022  ")}let p=c.providerStatus?"  \u2022  "+(c.elapsed||0)+"s elapsed":c.stopAt?"  \u2022  Stop set for "+new Date(c.stopAt).toLocaleTimeString():"";return[c.gpu,c.rate?"$"+c.rate.toFixed(2)+"/hr":"",c.phase,c.message].filter(Boolean).join("  \u2022  ")+p}i("connection").onclick=()=>{if(!tt())return t(!0);bt("RunPod & ComfyUI",'<p id="cloudStatus"></p><p>For automatic shutdown choose <strong>Review shot \u2192 RunPod</strong>. Check the current GPU price, then confirm the batch. Each managed session uses one dedicated Pod. No other Pods are changed.</p><p>For LTX or a machine you already manage, use a manual connection on port '+S.comfyPort+'. Stop manual Pods separately in <a href="https://console.runpod.io/pods" rel="noreferrer" target="_blank">RunPod \u2197</a>.</p>',"Check manual connection",c=>Ci([z()],c)),i("cloudStatus").textContent=$e(),i("go").disabled=S.busy};function Ur(c){let p=structuredClone(c);if(!tt()){bt("Review "+p.length+(p.length===1?" shot":" shots"),"<p>Connect a computer to request a RunPod quote or use an existing ComfyUI connection. Keep the local worker running through download and shutdown. You can also export a workflow for manual use.</p>","Open Connections",()=>{i("modal").close(),t(!0)});return}let m=!1,O=null,W=p.every(H=>H.engine==="wan");if(p.some(H=>!H.prompt.trim()))return C("Add direction to each selected shot first.");bt("Review "+p.length+(p.length===1?" shot":" shots"),'<p id="reviewSummary"></p><ol id="reviewList"></ol>',"Check GPU price",async H=>{let X=i("route").value==="managed";i("route").disabled=!0;try{if(!m){if(X){i("report").textContent="Checking your RunPod account. Approve the Mac Keychain request if prompted.";let st=await T("cloud/quote",{});if(H!==$)return;O=st,m=!0,i("report").textContent=st.gpu+" \xB7 "+st.vram+" GB \xB7 $"+st.rate.toFixed(2)+"/hr. About $"+(st.minutes*st.rate/60).toFixed(2)+" compute for "+st.minutes+" minutes, plus temporary disk and any shutdown delay. The quote expires in 3 minutes.",i("go").textContent="Rent GPU & render"}else m=await Ci(p,H),m&&(i("go").textContent="Send to ComfyUI");return}i("go").textContent="Sending\u2026",X?await T("cloud/render",{shots:p,token:O.token,confirm:"rent-and-render"}):await T("render",{shots:p,minutes:Number(i("minutes").value),confirm:"render"}),i("modal").close(),yt(!0),await ee()}catch(st){throw m=!1,O=null,i("go").textContent=X?"Check GPU price":"Check requirements",st}finally{i("route").disabled=!1}},!0),i("route").options[0].disabled=!W,i("route").value=W?"managed":"local",i("route").onchange=()=>{m=!1,O=null;let H=i("route").value==="managed";i("localNote").hidden=H,i("cloudNote").hidden=!H,i("go").textContent=H?"Check GPU price":"Check requirements",i("report").textContent=""},i("route").onchange(),i("reviewSummary").textContent=p.reduce((H,X)=>H+X.seconds,0)+" seconds of footage."+(W?"":" LTX requires a manually connected machine."),i("reviewList").append(...p.map(H=>v("li",H.title+" \xB7 "+H.seconds+"s \xB7 "+H.engine.toUpperCase()+" \xB7 "+F(H,H.size)+(H.image?" \xB7 image":""))))}i("render").onclick=()=>Ur([z()]);let Lt=[],rt=i("screen"),Mi=c=>Math.floor(c/60)+":"+h(Math.floor(c%60));function Si(){let c=Lt[i("edition").selectedIndex];if(!c)return;rt.pause(),i("credit").textContent=c.artist,i("filmTitle").textContent=c.title,i("premise").textContent=c.description,i("technical").textContent=c.edition,rt.setAttribute("aria-label",c.title+" \xB7 "+c.edition),rt.onloadedmetadata=()=>{i("technical").textContent=Mi(Math.round(rt.duration))+"  \xB7  "+rt.videoWidth+" \xD7 "+rt.videoHeight+"  \xB7  "+c.edition},rt.onerror=()=>C("This video is unavailable. Check the local film library."),delete rt.dataset.poster,c.poster?k(rt,c.poster+".png",null,"poster"):rt.removeAttribute("poster"),i("saveFilm").removeAttribute("href"),k(rt,c.video+".mp4",i("saveFilm")),i("editFilm").hidden=!c.edit,i("editFilm").onclick=async()=>{c.edit&&((i("saved").textContent==="Editing\u2026"||i("saved").textContent.startsWith("Unsaved"))&&await P(),await _,await Pi({project:c.edit}))},i("saveFilm").download=c.title+" - "+c.edition+".mp4";let p=c.chapters.map(({at:O,label:W})=>{let H=x(W,()=>{rt.currentTime=O,rt.play().catch(()=>C("Select Play to begin."))});return H.prepend(v("span",Mi(O))),H});i("chapterBox").hidden=!p.length&&!c.description,i("chapters").replaceChildren(...p);let m=()=>{let O=c.chapters.findLastIndex(W=>W.at<=rt.currentTime+.001);p.forEach((W,H)=>W.setAttribute("aria-current",String(O===H)))};rt.ontimeupdate=m,m()}let Ei=or(i,v);function yt(c,p=!1,m=!1){i("meter").hidden=!m,i("meterTab").classList.toggle("active",m),m&&Ei.tick(),p=p&&!!Lt.length,i("board").hidden=c||p||m,i("takes").hidden=!c,i("film").hidden=!p,i("takesTab").classList.toggle("active",c),i("filmTab").classList.toggle("active",p),i("boardTab").classList.toggle("active",!c&&!p&&!m),c&&Ti(),p&&!rt.getAttribute("src")&&Si(),p||rt.pause(),r.scrollTo(0,0)}i("takesTab").onclick=()=>yt(!0),i("boardTab").onclick=()=>yt(!1),i("meterTab").onclick=()=>yt(!1,!1,!0),i("filmTab").onclick=()=>yt(!1,!0),i("edition").onchange=Si,i("hold").onclick=async()=>{await T("hold",{}),await ee()};function Ti(){i("hold").disabled=!S.jobs.some(p=>p.status==="Waiting"),i("progress").textContent=S.managed||!S.busy&&S.cloud?.phase?$e():S.busy?"Manual queue active until "+new Date(S.until).toLocaleTimeString()+". Stop the GPU separately.":S.jobs.length?"Clips saved to Library on this Mac.":"No takes yet. Review a shot to render your first clip.";let c=i("results");for(let[p,m]of S.jobs.entries()){let O=m.id+"-"+m.status;if(c.children[p]?.id===O)continue;let W=v("div",void 0,"take");W.id=O,W.append(v("h2",m.shot.title),v("p",m.status+" \xB7 "+m.shot.engine.toUpperCase()+" \xB7 "+m.shot.seconds+"s \xB7 Seed "+m.shot.seed));let H=v("div",void 0,"actions");if(m.message&&W.append(v("p",m.message)),m.status==="Ready"){let X=v("video");X.controls=!0,X.preload=p===0?"auto":"metadata",X.playsInline=!0,W.append(X);let st=v("a","Save MP4","button");st.hidden=!0;let Ri=()=>k(X,m.id+".mp4",st);if(p===0)Ri();else{let he=x("Load clip",()=>{Ri(),he.remove()});H.append(he)}st.download=m.shot.title+".mp4",H.append(st,x("Add to editor",()=>Ke(m.id)),x("Continue shot",async()=>{if(!X.duration||!Number.isFinite(X.duration))return C("Play the clip first so its last frame can load.");if(M.length>=40)return C("Make space in the shot list first.");X.pause();let he=Math.max(0,X.duration-1/48);Math.abs(X.currentTime-he)>.001&&await new Promise((Or,Nr)=>{X.onseeked=Or,X.onerror=()=>Nr(Error("Unable to seek.")),X.currentTime=he});let Ai={...m.shot,title:m.shot.title.slice(0,60)+" \xB7 next",seed:Z(),prompt:"Continue from the supplied last frame. "+m.shot.prompt.slice(0,3940)};await ft(X,Ai),yt(!1),K(Ai),C("Last frame attached. Describe what happens next.")}))}m.status==="Detached"&&H.append(x("Check for output",async()=>{await T("recover",{id:m.id}),await ee()})),H.append(x("Copy to board",async()=>{yt(!1),K(await R(m.shot))})),W.append(H),c.children[p]?c.children[p].replaceWith(W):c.append(W)}}async function ee(){S=await T("status"),Ei.refresh(S),i("count").textContent=S.jobs.length,S.cloud?.phase&&(i("status").textContent="RunPod \xB7 "+S.cloud.phase,i("connection").classList.toggle("ready",S.managed||S.cloud.providerStatus==="EXITED")),i("cloudStatus")&&(i("cloudStatus").textContent=$e()),i("render").disabled=i("batch").disabled=S.busy,i("takes").hidden||Ti()}async function Ke(c,p=""){(i("saved").textContent==="Editing\u2026"||i("saved").textContent.startsWith("Unsaved"))&&await P(),await _,await Pi({take:c,section:p})}async function Ir(c){if(M.length+c.length>40)throw Error("This storyboard holds 40 shots. Save the shot list or make space first.");let p=M.length;M.push(...structuredClone(c));try{await P()}catch(m){throw M.splice(p),m}w=p,yt(!1),V(),i("list").children[w].scrollIntoView({block:"nearest"}),C("Added "+c.length+(c.length===1?" shot":" shots")+". Review a shot when you\u2019re ready to render.")}i("cutTab").onclick=()=>Ke(),i("projectsTab").onclick=()=>Ke(null,"#projects"),i("directTab").innerHTML=xe+" AI Director",i("directTab").onclick=()=>t(),i("linksTab").innerHTML=ge+" Connections",i("linksTab").onclick=()=>t(!0);let Ze=()=>n.querySelectorAll("video").forEach(c=>c.pause());function Li(){return!r.hidden}async function Pi(c){Ze(),await e(c),r.hidden=!0,document.body.classList.remove("boardOpen"),document.querySelector("header").inert=!1,document.getElementById("workspace").inert=!1,document.getElementById("desk").focus()}i("localBoard").onclick=async()=>{if(!confirm("Replace this browser shot list with a copy from the connected computer? The local list stays unchanged."))return;i("saved").textContent==="Editing\u2026"&&await P(),await _;let c=G,p=[];for(let m of await et("/api/board"))p.push(await R(m));if(G!==c)throw Error("The board changed. Import again when you finish editing.");M=await T("draft",p),w=0,V(),C("Imported the local storyboard.")};async function ji(){l.clear();for(let p of y)URL.revokeObjectURL(p);y.clear(),Ze(),i("modal").close(),i("results").replaceChildren(),rt.removeAttribute("src"),rt.removeAttribute("poster"),rt.load(),i("edition").replaceChildren(),i("localBoard").hidden=!tt(),i("status").textContent=tt()?"Connected":"Connect computer",i("connection").classList.toggle("ready",tt()),Lt=tt()?await et("/api/films").catch(()=>[]):[],i("filmTab").hidden=!Lt.length;let c=new Set(Lt.map(p=>p.title)).size>1;for(let p of Lt)i("edition").append(v("option",(c?p.title+" \xB7 ":"")+p.edition));i("edition").hidden=Lt.length<2,!Lt.length&&!i("film").hidden&&yt(!1),await ee()}return window.addEventListener("studio-link",()=>ji().catch(c=>C(c.message))),setInterval(()=>{!r.hidden&&tt()&&ee().catch(()=>{i("status").textContent="Studio offline"})},3500),window.addEventListener("beforeunload",c=>{(i("saved").textContent==="Editing\u2026"||i("saved").textContent.startsWith("Unsaved"))&&(c.preventDefault(),c.returnValue=!0)}),M=await T("board"),V(),await ji(),yt(!1),{visible:Li,pause:Ze,aspect:()=>z()?.aspect,async open(c){Li()||(M=await T("board"),w=Math.min(w,M.length-1),V(),yt(!1),await ee()),c&&(await u(c),await Ir(c)),r.hidden=!1,document.body.classList.add("boardOpen"),document.querySelector("header").inert=!0,document.getElementById("workspace").inert=!0,i("boardTab").focus(),c&&i("list").children[w]?.scrollIntoView({block:"nearest"})}}}jt();jt();var Jr={folder:"M3 6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18",history:"M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2",archive:"M3 4h18v4H3zM5 8v12h14V8M10 12h4",close:"M6 6l12 12M6 18 18 6",left:"M10 5l-7 7 7 7M3 12h18",edit:"M14 6l4 4M4 20l5-1L21 7l-4-4L5 15z",plus:"M12 5v14M5 12h14",minus:"M5 12h14",down:"M6 9l6 6 6-6",export:"M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6",upload:"M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8M12 21V11m-4 4 4-4 4 4",play:"M7 4l12 8-12 8z",pause:"M6 5h4v14H6zm8 0h4v14h-4z",prev:"M5 5v14m14-14L8 12l11 7z",next:"M19 5v14M5 5l11 7-11 7z",full:"M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",video:"M3 5h13v14H3zm13 5 5-3v10l-5-3",music:"M9 18V6l11-3v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-3a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 10l11-3",undo:"M4 10h10a6 6 0 0 1 0 12M4 10l6-6m-6 6 6 6",redo:"M20 10H10a6 6 0 0 0 0 12M20 10l-6-6m6 6-6 6",split:"M4 5h5v14H4zm11 0h5v14h-5zM12 2v20",duplicate:"M8 8h12v12H8zM4 16V4h12",remove:"M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",pulse:"M2 12h4m3-5v10m3-14v18m3-15v12m3-8v4m3-3v2"},$t=t=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="'+(["play","pause"].includes(t)?"currentColor":"none")+'" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+Jr[t]+'"/></svg>';for(let t of document.querySelectorAll("[data-icon]"))t.insertAdjacentHTML("afterbegin",$t(t.dataset.icon));kt();var D=t=>document.getElementById(t);function ht(t,e,r){let n=document.createElement(t);return r&&(n.className=r),e!=null&&(n.textContent=e),n}var Xr=new Intl.DateTimeFormat(void 0,{dateStyle:"medium",timeStyle:"medium"}),$r={wide:"16:9",tall:"9:16",square:"1:1"},dr=(t,e)=>t.slice(0,80-e.length)+e;async function Qe(t){return si(await et("/files/"+t+".studio24"))}function fr({desktop:t,pause:e,current:r,ready:n,retry:a,switchTo:i,backup:s,rename:l}){let y=D("projectDialog"),o=D("projectList"),g=[],u=[],f=[],R="recent",U=null,k=!1;function v(b){D("openingProject").hidden=!b,D("openingProject").textContent=b}function x(){for(let b of g.splice(0))URL.revokeObjectURL(b)}function w(b="",L=!1){D("projectAlert").hidden=!b,D("projectAlert").querySelector("span").textContent=b,D("retrySave").hidden=!L}function M(b){return async L=>{if(L?.preventDefault(),!k){k=!0,y.setAttribute("aria-busy","true");try{await b()}catch(F){w(F.name==="QuotaExceededError"?"Storage full. Download a backup and free space.":F.message,!D("retrySave").hidden)}finally{v(""),k=!1,y.removeAttribute("aria-busy")}}}}function S(b,L,F,B=""){let V=ht("button",b,"ghost "+B);return F&&V.insertAdjacentHTML("afterbegin",$t(F)),V.onclick=M(L),V}function A(b,L,F){let B=S("",F,L,"icon");return B.title=b,B.setAttribute("aria-label",b),B}async function j(b,L){if(!b)throw Error("Project unavailable. Reopen Projects to refresh the list.");v("Opening "+b.name+"\u2026"),await i(b,L),y.close()}function G(b,L,F){let B=ht("div",null,"projectRow"),V=ht("div",null,"projectFrame");if(b.cover||b.poster){let ft=ht("img");b.cover?g.push(ft.src=URL.createObjectURL(b.cover)):Fi(ft,b.poster+".png").then(bt=>{bt&&g.push(bt)}).catch(()=>{}),ft.alt="",V.append(ft)}else V.innerHTML=$t("video");b.frames&&V.append(ht("small",gt(b.frames)));let K=ht("div",null,"projectInfo"),Z=ht("strong",L);Z.title=L,K.append(Z,ht("small",F));let Y=ht("div",null,"projectTools");return B.append(V,K,Y),{card:B,info:K,tools:Y}}let _=b=>[$r[b.aspect],b.clips+(b.clips===1?" clip":" clips"),Xr.format(b.updated)].join("  \xB7  ");async function $(b){let L=await Oe(b.id);if(!L.length)throw Error("No saved versions found.");x(),D("createProject").hidden=D("projectNav").hidden=!0,D("versionNav").hidden=!1,y.classList.add("showingHistory"),D("versionName").textContent=b.name,D("projectsTitle").textContent="Version history",o.replaceChildren(ht("p","Studio keeps the latest save and up to "+Re+" earlier edits. Restoring opens a separate project."));for(let[F,B]of L.entries()){let V=Ae(B),{card:K,tools:Z}=G(V,"v"+V.revision+" \xB7 "+Bi(B,L[F+1]),V.name+"  \xB7  "+gt(V.frames)+"  \xB7  "+_(V));K.classList.add("versionRow"),Z.append(V.revision===b.revision?ht("span","Latest","projectBadge"):S("Restore copy",()=>j({...B.project,name:dr(V.name," \xB7 Restored")}),"history")),o.append(K)}o.scrollTop=0}function z(b=null){U=b,D("createProject").hidden=!1,D("newName").value=b?dr(b.name," \xB7 Copy"):"Untitled film",D("create").textContent=b?"Duplicate":"Create",D("newName").focus(),D("newName").select()}async function h(b,L=!1){L&&!confirm("Permanently delete \u201C"+b.name+"\u201D and all its saved versions from this browser? Media used by other projects will stay.")||(await _i(b,L),await P())}function C(b){o.replaceChildren(ht("p","These timelines are on this Mac. Open a copy to edit in this browser. The original film and project file stay unchanged."));for(let L of f){if(!(L.title+" "+L.edition).toLowerCase().includes(b))continue;let{card:F,tools:B}=G(L,L.title,L.edition);B.append(S("Open as copy",async()=>{v("Reading "+L.edition+" from this Mac\u2026"),await j(await Qe(L.edit))},"duplicate","openRow")),o.append(F)}o.childElementCount===1&&o.append(ht("p","No films match your search.","noProjects"))}function T(){y.classList.remove("showingHistory"),x(),D("projectNav").hidden=!1,D("versionNav").hidden=D("createProject").hidden=!0,D("projectsTitle").textContent="Projects";let b=R==="archived";D("localFilms").hidden=!f.length;for(let F of["recent","archived","localFilms"])D(F).setAttribute("aria-pressed",String(R===F));let L=D("findProject").value.trim().toLowerCase();if(o.replaceChildren(),o.scrollTop=0,R==="localFilms")return C(L);for(let F of u){if(F.archived!==b||!F.name.toLowerCase().includes(L))continue;let{card:B,info:V,tools:K}=G(F,F.name,_(F)),Z=Ue(F,r());F.recovered&&V.append(ht("span","Recovered copy","projectBadge")),b?K.append(S("Unarchive",()=>h(F)),A("Delete permanently","remove",()=>h(F,!0))):(Z?(B.classList.add("editing"),K.append(ht("span","Editing","projectBadge"),A("Rename project","edit",()=>{y.close(),l()}))):K.append(S("Open",async()=>{let Y=await re(F.id);await j(Y?.project,Y?.row)},null,"openRow")),K.append(A("Duplicate project","duplicate",()=>z(F))),K.append(S("Versions",()=>$(F),"history")),Z||K.append(A("Archive project","archive",()=>h(F)))),o.append(B)}o.childElementCount||o.append(ht("p",L?"No projects match your search.":b?"Archived projects appear here. You can bring them back any time.":"Create a project or open a .studio24 file to get started.","noProjects")),o.scrollTop=0}async function P(){u=(await Ie()).sort((b,L)=>L.updated-b.updated),T()}let N=(b=!1,L="")=>M(async()=>{e(),R="recent",D("findProject").value="",D("backupName").textContent=D("name").value,D("archive").title="Download "+D("name").value+".studio24",w(L),u=[],T(),o.replaceChildren(ht("p","Opening projects\u2026")),y.showModal();try{await n()}catch{w("Unsaved changes. Download a backup or retry before switching projects.",!0)}f=[],t&&tt()&&(f=await et("/api/films").then(F=>F.filter(B=>B.edit)).catch(()=>[])),await P(),b?z():f.length&&!u.length&&!L&&(R="localFilms",T())})();D("projects").onclick=()=>N(),D("closeProjects").onclick=()=>{k||y.close()},y.oncancel=b=>{k&&b.preventDefault()},y.onclose=()=>{x(),o.replaceChildren(),u=[],U=null};for(let b of["recent","archived","localFilms"])D(b).onclick=M(async()=>{R=b,D("findProject").value="",await P()});return D("allProjects").onclick=D("recent").onclick,D("findProject").oninput=T,D("new").onclick=()=>z(),D("cancelCreate").onclick=()=>{D("createProject").hidden=!0},D("createProject").onsubmit=M(async()=>{let b=D("newName").value.trim();if(!b)throw Error("Enter a project name.");let L=U?(await re(U.id))?.project:ne();if(!L)throw Error("The original project is unavailable.");await j({...L,name:b})}),D("retrySave").onclick=M(async()=>{await a(),w(),await P()}),D("demo").onclick=M(()=>j(ze())),D("archive").onclick=M(()=>{s(),y.close()}),D("readProject").onclick=()=>D("projectFile").click(),D("projectFile").onchange=M(async()=>{let b=D("projectFile").files[0];D("projectFile").value="",b&&await j(await si(b))}),{show:N,progress:v}}jt();kt();kt();function Kr(t,e){let r=t.getChannelData(0),n=t.sampleRate;function a(s){let l=Math.round((e+s/24)*n),y=Math.round(n*.065),o=0;for(let g=l;g<Math.min(r.length,l+y);g+=4)g>=0&&(o+=r[g]**2);return Math.sqrt(o/y)}let i=new Map;return s=>(i.has(s)||i.set(s,Math.min(1,12*Math.max(0,a(s)-a(s-2)))),i.get(s))}function xr(t,e,r,{lead:n=0,bpm:a=t.bpm,pace:i="story"}={}){if(!r||r.duration<=t.offset)throw Error("Add a soundtrack first.");if(!(a>=40&&a<=240))throw Error("Check the tempo.");let s=Math.ceil((r.duration-t.offset)*24-1e-5),l=Math.round(n*24),y=new Map,o=t.clips.filter(k=>!k.skip).map(k=>{let v=t.cast?.find(M=>M.seed===k.actor);if(!v||v.takes.includes(k.id))return k;let x=v.takes.filter(M=>e.has(M));if(!x.length)throw Error("Approve a reference for "+v.name+".");let w=y.get(k.actor)||0;return y.set(k.actor,w+1),{...k,id:x[w%x.length],in:0}});if(!o.length)throw Error("Include at least one shot.");if(l<0||l>=s)throw Error("Set the first beat inside the song.");let g=1440/a,u=Kr(r,t.offset),f=[],R=k=>e.get(k.id).still?1440:e.get(k.id).frames-k.in,U=[];for(let k=0;k<o.length;k++){let v=o[k].pin;if(k===0||v!=null){let x=v==null?0:Math.round(v*24);if(!k&&x!==0||x<0||x>=s||!Number.isFinite(x)||k&&x<=U.at(-1).frame)throw Error("Check pin order at shot "+(k+1)+". The first shot must start at zero.");U.push({i:k,frame:x})}}U.push({i:o.length,frame:s});for(let k=1;k<U.length;k++){let{i:v,frame:x}=U[k-1],w=U[k].frame,M=w-x,S=o.slice(v,U[k].i);if(M<S.length)throw Error("Too many shots between pins.");let A=S.slice(),j=A.reduce((h,C)=>h+R(C),0),G=g*({story:8,flow:4,fast:2}[i]||8),_=i==="story"?A.length:Math.max(A.length,Math.round(M/G)),$=0;for(;j<M||A.length<_;){if(A.length>2e3)throw Error("Use longer footage or a shorter song.");let h=S[$++%S.length];if(R(h)<1)throw Error("A source is too short.");A.push({...h,pin:null}),j+=R(h)}let z=x;for(let h=0;h<A.length;h++){let C=A[h],T=R(C),P=A.length-h;j-=T;let N=(w-z)/P,b=Math.max(1,Math.min(T,Math.floor(N*.48))),L=Math.max(z+b,w-j),F=Math.min(w-(P-1),z+T),B=z+N;if(F<L)throw Error("Not enough footage between pins.");let V=lt(Math.round(B),L,F);if(P>1){let K=1/0;for(let Z=Math.ceil((L-l-.49)/g);Z<=(F-l+.49)/g;Z++){let Y=Math.round(l+Z*g);if(Y<L||Y>F)continue;let ft=Math.abs(Y-B)/Math.max(1,N)-u(Y)*.32-(Z%4===0?.11:Z%2===0?.055:0);ft<K&&(K=ft,V=Y)}}else V=w;f.push({...C,frames:V-z,volume:0}),z=V}}if(dt(f)!==s)throw Error("Could not fit the soundtrack.");return f}We();var I=t=>document.getElementById(t),mr=t=>gt(Math.round(t*24)),tn=(t,e)=>{let r=document.createElement("a");r.href=URL.createObjectURL(t),r.download=e,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),3e4)};function br({project:t,assets:e,music:r,stop:n,change:a,desktop:i,toast:s}){let l=document.createElement("dialog");l.id="maker",l.setAttribute("aria-label","Music video studio"),l.innerHTML=`
 <div class="mheader"><div><small>STUDIO 24</small><h2>Music video</h2></div><button class="ghost" id="dismiss" aria-label="Close">\u2715</button></div>
 <div class="mnav"><button id="makePage">Sequence</button><button id="castPage">Characters</button><button id="syncPage">Lyrics</button></div>
 <section id="formBody">
 <div id="makeView">
 <div id="montage"></div>
 <div class="minfo" id="overview"></div>
 <div class="fields"><label>Tempo \xB7 BPM<input id="tempo" type="number" min="40" max="240" step="0.1"></label><label>First beat \xB7 sec<input id="lead" type="number" min="0" step="0.001"></label><label>Cut pace<select id="pace"><option value="story">Story order</option><option value="flow">4 beats</option><option value="fast">2 beats</option></select></label></div>
 <p>Follow timeline order and fit the full song. Cuts favor strong beats. Short sequences repeat to fill the track. Clip audio is muted. Undo restores your edit.</p>
 <details id="cueList"><summary>Pin shot times and assign characters</summary><p>Enter seconds from the start of the edit. Leave other times blank for automatic cuts. Skip a take by clearing its check. Assigning a character replaces an unapproved take with one from their approved list.</p><div id="cueRows"></div></details>
 </div>
 <div id="castView" hidden>
 <p>Choose a reference frame and describe the details to keep. Mark each take that belongs to this character. AI Director can reuse the look, seed and opening frame.</p>
 <div class="mline"><select aria-label="Character" id="roles"></select><button id="newRole">\uFF0B New character</button></div>
 <div id="roleEditor">
 <div class="portrait"><img id="hero" alt="Character reference"><div><label>Name<input id="roleName" maxlength="50" placeholder="The pilot"></label><label>Reference take<select id="reference"></select></label></div></div>
 <label>Consistent details<textarea id="traits" rows="3" maxlength="650" placeholder="Hair, clothing, silhouette, color palette and signature props"></textarea></label>
 <div class="minfo" id="castCount"></div>
 <div id="casting"></div>
 <button id="forgetRole" class="ghost">Remove character</button>
 </div></div>
 <div id="syncView" hidden>
 <p id="speechNote"></p>
 <label>Lyrics or dialogue<textarea id="script" rows="5" maxlength="15000" placeholder="One line per phrase. Leave blank to transcribe, or paste timed lines such as [00:03.40] Welcome to my studio."></textarea></label>
 <div class="fields"><label>On screen<select id="subStyle"><option value="follow">Follow words</option><option value="plain">Clean lines</option><option value="off">Hidden</option></select></label>
 <label>Shift \xB7 sec<input id="delay" type="number" min="-60" max="60" step="0.05"></label></div>
 <div class="mline"><button id="scan">Sync lyrics</button><button id="subtitle">Save SRT</button><button id="clearLines" class="ghost">Clear</button></div>
 <div id="phrases"></div>
 </div></section>
 <div class="mfoot"><span id="makerStatus" role="status"></span><button id="saveSetup">Save</button><button id="createCut" class="primary">Make music video</button></div>`,document.body.append(l);let y=!1,o,g,u=!1,f=-1,R="make",U,k=h=>I("makerStatus").textContent=h;function v(h){y=h;for(let C of l.children)C.inert=h}l.oncancel=h=>{y&&h.preventDefault()},I("dismiss").onclick=()=>l.close();function x(h){h==="make"&&M();for(let C of["make","cast","sync"])I(C+"View").hidden=h!==C,I(C+"Page").classList.toggle("chosen",C===h);I("createCut").hidden=h!=="make",I("saveSetup").textContent=h==="make"?"Save settings":"Save & close",I("formBody").scrollTop=0,R=h,k(h==="cast"?"Cast choices stay with this project.":h==="sync"?"Review timing before export.":"No GPU required.")}for(let h of["make","cast","sync"])I(h+"Page").onclick=()=>x(h);function w(){let h=o.clips.filter(T=>!T.skip);I("montage").replaceChildren();let C=Math.min(h.length,5);for(let T=0;T<C;T++){let P=new Image;P.src=e.get(h[Math.round(T*(h.length-1)/Math.max(1,C-1))].id).thumb,P.alt="",I("montage").append(P)}I("overview").textContent=(g?g.name+"  \xB7  "+mr(g.audio.duration-o.offset):"Add a soundtrack in Media")+"  /  "+h.length+" shots  /  "+o.cast.length+" characters",I("createCut").disabled=!h.length||!g}function M(){I("cueRows").replaceChildren(),o.clips.forEach((h,C)=>{let T=e.get(h.id),P=document.createElement("div");P.className="mline mshot",P.innerHTML='<input type="checkbox" aria-label="Include shot"><img alt=""><span></span><input type="number" min="0" step="0.001" placeholder="Auto" aria-label="Pin time">';let[N,b]=P.querySelectorAll("input");if(N.checked=!h.skip,b.value=h.pin??"",b.disabled=!!h.skip,P.querySelector("span").textContent=C+1+" \xB7 "+T.name,P.querySelector("img").src=T.thumb,b.oninput=()=>h.pin=b.value===""?null:Number(b.value),N.onchange=()=>{h.skip=!N.checked,b.disabled=h.skip,w()},o.cast.length){let L=document.createElement("select");L.ariaLabel="Character for shot "+(C+1),L.append(new Option("Keep take",""),...o.cast.map(F=>new Option(F.name,F.seed))),L.value=h.actor??"",L.onchange=()=>h.actor=L.value===""?null:Number(L.value),P.insertBefore(L,b)}I("cueRows").append(P)})}function S(){let h=o.cast[f];if(I("roleEditor").hidden=!h,I("roles").hidden=!o.cast.length,I("roles").replaceChildren(...o.cast.map((T,P)=>new Option(T.name||"New character",P))),I("roles").value=f,!h)return;I("roleName").value=h.name,I("traits").value=h.description,I("reference").replaceChildren(...o.library.map(T=>new Option(e.get(T).name,T))),I("reference").value=h.reference,I("hero").src=e.get(h.reference).thumb,I("casting").replaceChildren();let C=()=>I("castCount").textContent=h.takes.length+" approved takes \xB7 Seed "+h.seed;C();for(let T of o.library){let P=e.get(T),N=document.createElement("button");N.className="castTake",N.title=P.name,N.innerHTML='<img alt=""><span></span>',N.querySelector("img").src=P.thumb,N.querySelector("span").textContent=P.name,N.setAttribute("aria-pressed",h.takes.includes(T)),N.onclick=()=>{if(T===h.reference)return k("Choose another reference before removing this take.");h.takes.includes(T)?h.takes=h.takes.filter(b=>b!==T):h.takes.push(T),N.setAttribute("aria-pressed",h.takes.includes(T)),C()},I("casting").append(N)}}I("roles").onchange=()=>{f=+I("roles").value,S()},I("newRole").onclick=()=>{if(!o.library.length)return k("Import a video or photo first.");if(o.cast.length>=12)return k("This project supports twelve characters.");let h=o.library[0];o.cast.push({name:"",description:"",seed:crypto.getRandomValues(new Uint32Array(1))[0],reference:h,takes:[h]}),f=o.cast.length-1,S(),w(),I("roleName").focus()},I("roleName").oninput=()=>{o.cast[f].name=I("roleName").value,I("roles").selectedOptions[0].textContent=I("roleName").value},I("traits").oninput=()=>o.cast[f].description=I("traits").value,I("reference").onchange=()=>{let h=o.cast[f];h.takes.length===1&&h.takes[0]===h.reference&&(h.takes=[]),h.reference=I("reference").value,h.takes.includes(h.reference)||h.takes.push(h.reference),S()},I("forgetRole").onclick=()=>{o.cast.splice(f,1),f=o.cast.length-1,S(),w()};let A=()=>{if(o.lead=+I("lead").value,o.bpm=+I("tempo").value,o.pace=I("pace").value,o.delay=+I("delay").value,o.style=I("subStyle").value,!Number.isFinite(o.delay)||Math.abs(o.delay)>60)throw Error("Check the subtitle shift.")};function j(){I("subtitle").disabled=I("clearLines").disabled=!o.lyrics.length,I("phrases").replaceChildren(),o.lyrics.forEach((h,C)=>{let T=document.createElement("div");T.className="mline phrase",T.innerHTML='<input type="number" min="0" step="0.01" aria-label="Start seconds"><input aria-label="Line" maxlength="500"><input type="number" min="0" step="0.01" aria-label="End seconds"><button class="ghost" title="Remove line">\u2715</button>';let[P,N,b]=T.querySelectorAll("input");P.value=h.a,b.value=h.b,N.value=h.text,N.oninput=()=>{h.text=N.value,delete h.words},P.onchange=()=>{h.a=+P.value,delete h.words},b.onchange=()=>{h.b=+b.value,delete h.words},T.querySelector("button").onclick=()=>{o.lyrics.splice(C,1),j()},I("phrases").append(T)})}async function G(){if(!g)throw Error("Choose a soundtrack first.");let h=I("script").value.trim(),C=h.startsWith("[");if(!C&&!u)throw Error("Use timed [mm:ss.xx] lines or the desktop speech engine.");k(C?"Reading timings\u2026":"Listening locally\u2026");let T=C?yr(h,g.audio.duration):wr(h,await pr(g.audio));if(T.length)k(T.length+" lines synced. Review the timing below.");else{if(o.lyrics.length)throw Error("No matching vocals. Existing captions kept.");k("No matching vocals. The soundtrack will play without captions.")}o.lyrics=T,o.script=h,U=!1,j()}I("scan").onclick=async()=>{v(!0);try{await G()}catch(h){k(h.message)}finally{v(!1)}},I("clearLines").onclick=()=>{o.lyrics=[],o.script="",I("script").value="",U=!1,j()},I("script").oninput=()=>{U=!0},I("subtitle").onclick=()=>{try{A(),_(),tn(new Blob([ur(o,g.audio.duration-o.offset)],{type:"text/plain"}),o.name+".srt")}catch(h){k(h.message)}};function _(){if(o.cast.some(h=>!h.name.trim()||!h.description.trim()))throw Error("Give each character a name and description.");if(o.lyrics.some((h,C)=>!h.text.trim()||h.a<0||h.a>=h.b||C&&h.a<o.lyrics[C-1].b))throw Error("Check the caption times and remove overlaps.")}async function $(h){v(!0);try{A(),U&&await G(),_(),h&&(o.clips=xr(o,e,g.audio,{bpm:o.bpm,lead:o.lead,pace:o.pace}),o.volume=100),a(o,h),l.close(),s(h?"Music video ready \xB7 "+o.clips.length+" shots \xB7 "+mr(dt(o.clips)/24):"Project settings saved.")}catch(C){k(C.message)}finally{v(!1)}}I("saveSetup").onclick=()=>$(!1),I("createCut").onclick=()=>$(!0);async function z(h){n(),o=structuredClone(t()),g=r(),o.cast??=[],o.lyrics??=[],U=!1,I("lead").value=o.lead??Math.max(0,o.phase||0),I("tempo").value=o.bpm,I("pace").value=o.pace||"story",I("cueList").open=!1,I("script").value=o.script||"",I("delay").value=o.delay||0,I("subStyle").value=o.style||"follow",w(),f=o.cast.length-1,S(),j(),x(h),u=!1,I("speechNote").textContent="Timed lyrics work offline. Paste one [mm:ss.xx] line per phrase. For automatic English word timing, connect this computer in Connections.",l.showModal(),i&&tt()&&(u=await et("/api/vocals").then(C=>!!C.available).catch(()=>!1),I("speechNote").textContent=u?"Local English vocal sync \xB7 Match supplied lines to recorded words, or leave blank for automatic transcription. Instrumentals can stay caption-free.":"Run Install vocal sync.command for local English transcription, or paste timed [mm:ss.xx] lines.")}I("openMaker").onclick=()=>z("make"),I("castButton").onclick=()=>z("cast"),I("lyricButton").onclick=()=>z("sync")}We();kt();Fe();var d=t=>document.getElementById(t),ut=d("monitor"),ve=!0,Tt=matchMedia("(max-width: 740px), (max-height: 590px) and (pointer: coarse)"),Ce=t=>{d("workspace").dataset.mobilePane=t;for(let e of document.querySelectorAll(".mobileTabs button"))e.setAttribute("aria-pressed",String(e.dataset.pane===t))},it=new Map,ae=new Map,Ft=[],Me=[],E=ne(),J=0,Q=0,Bt=1,zt=!1,Et=null,Je,wi,Sr,Cr,It=Promise.resolve(),pi=0,Dt=!1,Gt=!1,ue=!1,Ot=null,pt=()=>E.clips[J],Ct=()=>ae.get(E.sound),nt=()=>dt(E.clips),Kt=t=>dt(E.clips.slice(0,t));function wt(t){d("toast").textContent=t,d("toast").hidden=!1,clearTimeout(Cr),Cr=setTimeout(()=>d("toast").hidden=!0,4500)}window.onunhandledrejection=t=>wt(t.reason?.message||"Could not complete this action.");function le(){let t=d("saved");t.classList.toggle("warning",Gt),t.textContent=Gt?"Unsaved \xB7 Open Projects":ue?"Saving\u2026":Ot?"Saved in this browser":"Not saved yet",t.title=Gt?"Open Projects to retry or download a backup.":Ot?"Version "+Ot.revision+" \xB7 "+new Date(Ot.updated).toLocaleString():""}var Er=(t,e)=>e.get(t.clips[0]?.id??t.library[0])?.cover||null;function Se(){let t=++pi,e=structuredClone(E),r=Er(e,it);return ue=!0,le(),It=It.catch(()=>{}).then(async()=>{let n=await ai(e,Ot,oi,r);Ot=n.row,n.conflict&&wt("Another tab changed this project. Your edit was saved as a recovered copy.")}),It.then(()=>{t===pi&&(ue=Gt=!1,le())},()=>{t===pi&&(ue=!1,Gt=!0,le(),wt("Could not save locally. Open Projects to retry or save a file with media."))}),It}var Zt;async function Tr(t){at(),Gt?await Se():await It,Zt??=await sr({hub:e=>oe(e),back:async({take:e,project:r,section:n})=>{if(e){let a=await et("/files/"+e+".mp4");await Xe([new File([a],"Take "+e.slice(0,6)+".mp4",{type:"video/mp4"})])}r&&await be(await Qe(r),null,!0),n==="#projects"&&await te.show()}}),await Zt.open(t)}document.querySelector("header a.brand")?.addEventListener("click",t=>{t.preventDefault(),at(),(Gt?Se():It).then(()=>location.assign("/")).catch(()=>wt("Save your project before leaving. Open Projects to retry or download a copy."))});var oe=ar({desktop:ve,onOpen:()=>{at(),Zt?.pause()},people:()=>E.cast||[],getReference:t=>it.get(t),aspect:()=>Zt?.visible()?Zt.aspect():E.aspect,onAdd:Tr});d("desk").hidden=!1;d("desk").onclick=()=>Tr();d("direct").insertAdjacentHTML("afterbegin",xe);d("links").insertAdjacentHTML("afterbegin",ge);d("direct").onclick=()=>oe();d("links").onclick=()=>oe(!0);function pn(){at(),Ft.push({p:structuredClone(E),selected:J,head:Q}),Ft.length>40&&Ft.shift(),Me.length=0}function Lr(t,e){t.length&&(at(),e.push({p:E,selected:J,head:Q}),{p:E,selected:J,head:Q}=t.pop(),ke(),Se())}d("undo").onclick=()=>Lr(Ft,Me);d("redo").onclick=()=>Lr(Me,Ft);function ct(t,e=!1){pn();try{t()}catch(r){throw{p:E,selected:J,head:Q}=Ft.pop(),ke(),r}e&&(Q=Kt(J)),ke(),Se()}var ye=0,yi=!1,Pr=()=>yi?Je.currentTime:performance.now()/1e3;function at(){++ye,zt=!1,Et?.pause(),Et=null,wi?.(),wi=null,d("play").innerHTML=$t("play"),d("play").ariaLabel="Play"}function wn(){let t=xt(E.clips,Q);if(!t)return Wt(ut,null);let{clip:e,local:r}=t,n=it.get(e.id),a=n.el;if(Et&&Et!==a&&(Et.pause(),Et=null),!n.still){let i=(e.in+r)/24;if((Et!==a||!zt||Math.abs(a.currentTime-i)>.12)&&Math.abs(a.currentTime-i)>.006&&(a.onseeked=()=>{!zt&&xt(E.clips,Q)?.clip===e&&(Wt(ut,a,e),we(ut,E,Q))},a.currentTime=i),zt&&Et!==a&&(Et=a,a.play().catch(()=>{})),a.readyState<2)return}Wt(ut,a,e),we(ut,E,Q)}function qt(){d("current").textContent=gt(Q);let t=5+Q/Math.max(1,nt())*(d("timeline").clientWidth-10);d("head").style.left=t+"px";let e=d("scroll");zt&&(t>e.scrollLeft+e.clientWidth-8||t<e.scrollLeft)&&(e.scrollLeft=Math.max(0,t-40)),d("split").disabled=!xt(E.clips,Q)?.local||Q>=nt(),wn()}function jr(){if(!zt)return;let t=Math.floor((Pr()-Sr)*24);if(t>=nt()){Q=nt(),at(),qt();return}if(t!==Q){let e=xt(E.clips,t)?.index;Q=t,e!==void 0&&e!==J&&(J=e,vi(),bi()),qt()}requestAnimationFrame(jr)}async function Rr(){if(zt){at();return}if(!nt()||Dt)return;let t=++ye;Q>=nt()&&(Q=0);let e=Ne(E,it,Ct()?.audio);yi=e.length>0;try{if(yi){let r=window.AudioContext||window.webkitAudioContext;if(!r)throw Error("Audio playback is not supported in this browser.");if(Je??=new r,await Je.resume(),t!==ye||Dt)return;wi=li(Je,e,Q/24)}if(t!==ye||Dt)return;zt=!0,Sr=Pr()-Q/24,d("play").innerHTML=$t("pause"),d("play").ariaLabel="Pause",qt(),requestAnimationFrame(jr)}catch(r){t===ye&&(at(),wt(r.message||"Could not start playback. Tap Play to retry."))}}d("play").onclick=ut.onclick=Rr;var Nt=d("screen");function ui(t){Nt.classList.toggle("expanded",t),document.body.classList.toggle("preview-expanded",t),d("exitPreview").hidden=!t&&document.fullscreenElement!==Nt}async function mi(){document.fullscreenElement===Nt&&await document.exitFullscreen().catch(()=>{}),ui(!1)}d("exitPreview").onclick=mi;d("full").onclick=async()=>{if(document.fullscreenElement===Nt||Nt.classList.contains("expanded"))return mi();if(Nt.requestFullscreen&&document.fullscreenEnabled)try{await Nt.requestFullscreen(),d("exitPreview").hidden=!1;return}catch{}ui(!0)};document.addEventListener("fullscreenchange",()=>{document.fullscreenElement||ui(!1)});document.addEventListener("visibilitychange",()=>{document.hidden&&at()});function mt(t){d("clipPanel").hidden=t,d("soundPanel").hidden=!t,d("clipTab").classList.toggle("active",!t),d("soundTab").classList.toggle("active",t),d("inspector").scrollTop=0,d("workspace").dataset.mobilePane!=="media"&&Ce(t?"music":"clip")}d("clipTab").onclick=()=>mt(!1);d("soundTab").onclick=()=>mt(!0);for(let t of document.querySelectorAll(".mobileTabs button"))t.onclick=()=>{let e=t.dataset.pane;Ce(e),e!=="media"&&mt(e==="music")};function Ee(t,e=Kt(t)){at(),J=lt(t,0,Math.max(0,E.clips.length-1)),Q=lt(e,0,nt()),mt(!1),vi(),bi(),qt()}d("back").onclick=()=>{let t=xt(E.clips,Q);t&&Ee(t.local>5?t.index:Math.max(0,t.index-1))};d("next").onclick=()=>{let t=xt(E.clips,Q);t&&t.index<E.clips.length-1&&Ee(t.index+1)};var me=()=>Math.max(1,d("timeline").clientWidth-10);function Te(t){return lt(Math.round((t.clientX-d("timeline").getBoundingClientRect().left-5)*nt()/me()),0,nt())}d("ruler").onpointerdown=t=>{at(),d("ruler").setPointerCapture(t.pointerId),Q=Te(t),qt()};d("ruler").onpointermove=t=>{d("ruler").hasPointerCapture(t.pointerId)&&(Q=Te(t),qt())};d("ruler").onpointerup=t=>{let e=Te(t);Ee(xt(E.clips,e)?.index||0,e)};function yn(){let t=Ct(),e=d("waveform"),r=e.getContext("2d");if(d("trackLabel").textContent=t?t.name+"   \xB7   "+E.bpm+" BPM":"+ Add music",e.width=Math.min(9200,me()*1.5),e.height=90,e.style.width="100%",!t)return;let n=t.audio.getChannelData(0),a=t.audio.sampleRate,i=a*(nt()/24||t.audio.duration)/e.width;r.fillStyle="#53bd9f";let s=e.width;for(let l=0;l<s;l+=3){let y=Math.floor(E.offset*a+l*i);if(y>=n.length)break;let o=0;for(let u=0;u<i*3&&y+u<n.length;u+=Math.max(1,Math.floor(i/36)))o=Math.max(o,Math.abs(n[y+u]));let g=lt(o*50,1,43);r.fillRect(l,45-g,2,2*g)}}d("wave").onclick=t=>{if(!Ct())return d("audioFile").click();at(),mt(!0),Tt.matches&&Ce("music"),Q=Te(t),qt()};function bi(){[...d("clips").children].forEach((t,e)=>t.classList.toggle("chosen",J===e)),d("moveEarlier").disabled=!pt()||J===0,d("moveLater").disabled=!pt()||J>=E.clips.length-1}function Le(){d("timeline").style.width=Bt*100+"%";let t=nt()||192,e=1;for(;t/24/e*74>me();)e*=2;let r=d("ruler");r.replaceChildren(),r.style.setProperty("--tick",me()*24*e/t/4+"px");for(let n=0;n<t/24&&!(n&&me()*(1-n*24/t)<35);n+=e){let a=document.createElement("span");a.style.left=n*24/t*100+"%",a.textContent=gt(n*24).slice(0,5),r.append(a)}d("clips").replaceChildren(),E.clips.forEach((n,a)=>{let i=it.get(n.id),s=document.createElement("button"),l=document.createElement("span");s.style.width=n.frames/t*100+"%",s.style.backgroundImage='url("'+i.thumb+'")';let y=(E.cast||[]).filter(o=>o.takes.includes(n.id)).map(o=>o.name);y.length&&s.classList.add("marked"),s.title=(y.length?y.join(", ")+" \xB7 ":"")+i.name+" \xB7 "+gt(n.frames)+" \xB7 Drag to reorder",l.textContent=String(a+1).padStart(2,"0")+"  "+(y.length?y.join(" / "):i.name),s.append(l),s.draggable=!0,s.onclick=o=>{Ee(a,o.detail?lt(Te(o),Kt(a),Kt(a)+n.frames-1):Kt(a)),Tt.matches&&Ce("clip")},s.ondragstart=o=>{at(),o.dataTransfer.setData("text/clip",String(a)),o.dataTransfer.effectAllowed="move"},s.ondragover=o=>{o.dataTransfer.types.includes("text/clip")&&(o.preventDefault(),s.classList.add("over"))},s.ondragleave=()=>s.classList.remove("over"),s.ondrop=o=>{s.classList.remove("over");let g=o.dataTransfer.getData("text/clip");if(!g)return;o.preventDefault();let u=+g;!Number.isInteger(u)||!E.clips[u]||u===a||ct(()=>{E.clips.splice(a,0,E.clips.splice(u,1)[0]),J=a},!0)},d("clips").append(s)}),bi(),yn(),qt()}new ResizeObserver(()=>{Dt||Le()}).observe(d("scroll"));d("plus").onclick=()=>{Bt=Math.min(16,Bt*2),Le()};d("minus").onclick=()=>{Bt=Math.max(1,Bt/2),Le()};d("fit").onclick=()=>{Bt=1,Le()};function Ar(t){let e=J+t;!pt()||e<0||e>=E.clips.length||ct(()=>{E.clips.splice(e,0,E.clips.splice(J,1)[0]),J=e},!0)}d("moveEarlier").onclick=()=>Ar(-1);d("moveLater").onclick=()=>Ar(1);function vi(){let t=pt(),e=it.get(t?.id);if(d("clipName").textContent=e?.name||"Choose a clip",d("details").disabled=!t,t){d("trim").disabled=e.still,d("trim").max=(e.frames-1)/24,d("trim").value=+(t.in/24).toFixed(3),d("len").max=e.still?60:(e.frames-t.in)/24,d("len").value=+(t.frames/24).toFixed(3),d("caption").value=t.text,d("positionLabel").hidden=!t.text,d("position").value=t.align,d("look").value=t.grade;for(let a of["zoom","pan","tilt"])d(a).value=t[a];d("zoomValue").textContent=t.zoom+"%";let n=ut.width/ut.height;d("panLabel").hidden=t.zoom===100&&e.w/e.h<=n,d("tiltLabel").hidden=t.zoom===100&&e.w/e.h>=n,d("clipVolumeLabel").hidden=!e.audio,d("clipVolume").value=t.volume,d("clipVolumeValue").textContent=t.volume+"%"}let r=Ct();if(d("musicName").textContent=r?.name||"No music selected",d("musicFields").hidden=!r,r){for(let a of["volume","offset","bpm","beats"])d(a).value=E[a];d("offset").max=Math.max(0,r.audio.duration-.1),d("volumeValue").textContent=E.volume+"%";let n=r.audio.duration-E.offset-nt()/24;d("musicInfo").textContent=(n<-.04?"Music ends "+(-n).toFixed(1)+"s before the last frame. ":"")+"Cut to beat adjusts clip lengths. Music stays at its original speed."}}function ke(){Q=lt(Q,0,nt()),d("name").value=E.name,d("undo").disabled=!Ft.length,d("redo").disabled=!Me.length,d("duplicate").disabled=d("remove").disabled=d("export").disabled=d("play").disabled=!nt(),d("empty").hidden=!!nt(),d("fresh").hidden=!1,d("dropHint").hidden=E.library.length>0,d("quickDemo").hidden=E.library.length>0||!!Ct(),d("ratio").value=E.aspect,[ut.width,ut.height]=je(E.aspect,Tt.matches?540:720),d("duration").textContent=gt(nt()),d("total").textContent=E.library.length,d("stats").textContent=E.clips.length+" clips   /   24 fps",d("assets").replaceChildren();for(let t of E.library){let e=it.get(t),r=document.createElement("button");r.className="thumb",r.title="Add "+e.name,r.innerHTML='<span><img alt=""><em></em><b>+</b></span><small></small>',r.querySelector("img").src=e.thumb,r.querySelector("em").textContent=e.still?"Still":gt(e.frames).slice(0,5),r.querySelector("small").textContent=e.name,r.onclick=()=>{mt(!1),ct(()=>{J=E.clips.length,E.clips.push(de(e))},!0)},d("assets").append(r)}d("song").lastChild.textContent=Ct()?"Replace music":"Add soundtrack",vi(),Le()}d("split").onclick=()=>{ct(()=>J=zi(E.clips,Q)),mt(!1)};d("duplicate").onclick=()=>ct(()=>{E.clips.splice(J+1,0,{...pt(),pin:null}),J++},!0);d("remove").onclick=()=>ct(()=>{E.clips.splice(J,1),J=Math.max(0,Math.min(J,E.clips.length-1))},!0);d("ratio").onchange=()=>ct(()=>E.aspect=d("ratio").value);d("reset").onclick=()=>ct(()=>E.clips[J]=de(it.get(pt().id)),!0);d("name").onchange=()=>ct(()=>E.name=d("name").value.trim()||"Untitled film");d("trim").onchange=()=>ct(()=>{let t=pt(),e=it.get(t.id);t.in=lt(Math.round(+d("trim").value*24),0,e.frames-1),t.frames=Math.min(t.frames,e.frames-t.in)},!0);d("len").onchange=()=>ct(()=>{let t=pt(),e=it.get(t.id);t.frames=lt(Math.round(+d("len").value*24),1,e.still?1440:e.frames-t.in)},!0);for(let[t,e]of[["look","grade"],["position","align"],["zoom","zoom"],["pan","pan"],["tilt","tilt"],["clipVolume","volume"],["caption","text"]]){let r=d(t);(r.type==="range"||t==="caption")&&(r.oninput=()=>{at(),xt(E.clips,Q)?.index!==J&&(Q=Kt(J)),Wt(ut,it.get(pt().id).el,{...pt(),[e]:t==="caption"?r.value:+r.value}),d(t+"Value")&&(d(t+"Value").textContent=r.value+"%")}),r.onchange=()=>ct(()=>{pt()[e]=r.type==="range"?+r.value:r.value,xt(E.clips,Q)?.index!==J&&(Q=Kt(J))})}for(let t of["offset","volume","bpm","beats"])d(t).onchange=()=>ct(()=>{let e=d(t),r=lt(+e.value,+e.min,+e.max)-E.offset;if(E[t]=t==="beats"?+e.value:lt(+e.value,+e.min,+e.max),t==="bpm"&&(E.phase=0),t==="offset"){let n=60/E.bpm;E.phase=(E.phase-r)%n,Math.abs(E.phase)>n/2&&(E.phase-=Math.sign(E.phase)*n)}});d("removeMusic").onclick=()=>ct(()=>{E.sound=null,E.lyrics=[],E.script="",E.lead=null,E.delay=0,E.offset=0});d("cutBeat").onclick=d("sync").onclick=()=>{if(mt(!0),Tt.matches&&Ce("music"),!Ct())return d("audioFile").click();if(!nt())return wt("Add a clip first.");ct(()=>{E.clips=Di(E.clips,it,E.bpm,E.beats,E.phase),Q=0,J=0}),wt("Cuts aligned to "+E.bpm+" BPM \xB7 up to "+E.beats+" beats per clip")};function Mr(t,e){for(let r of t.values())e.get(r.id)!==r&&(r.still||(r.el.pause(),r.el.removeAttribute("src"),r.el.load()),URL.revokeObjectURL(r.url),URL.revokeObjectURL(r.thumb))}async function be(t,e=null,r=!1){let n=new Map,a;try{let i=Tt.matches?2:4;for(let l=0;l<t.library.length;l+=i){d("saved").textContent="Opening "+Math.min(l+i,t.library.length)+" / "+t.library.length,d("projectDialog").open&&te.progress(d("saved").textContent+" media files\u2026");let o=(await Promise.allSettled(t.library.slice(l,l+i).map(async g=>n.set(g,it.get(g)||await fe(g))))).find(g=>g.status==="rejected");if(o)throw o.reason}for(let l of t.clips){let y=n.get(l.id);if(!y||!y.still&&l.in+l.frames>y.frames+1)throw Error("Check the media length for this project.")}d("projectDialog").open&&te.progress("Preparing "+t.name+"\u2026"),a=ae.get(t.sound)||await hi(t.sound);let s=Er(t,n);e?await Vi(e,s):r&&(e=(await ai(t,null,oi,s)).row)}catch(i){throw Mr(n,it),ci(new Set([...it.keys(),...ae.keys()])),le(),i}Mr(it,n),it.clear(),ae.clear();for(let[i,s]of n)it.set(i,s);a&&ae.set(t.sound,a),ci(new Set([...t.library,t.sound])),E=t,Ot=e,Q=J=0,Ft.length=Me.length=0,Bt=1,d("scroll").scrollLeft=0,ke(),mt(!1),le()}function Yt(t){Dt=t,d("workspace").inert=t,document.querySelector("header").inert=t}async function Xe(t){if(!t.length||Dt)return;at(),Yt(!0),d("saved").textContent="Importing\u2026";let e=[],r=[],n=null,a=null;try{for(let i of t)try{let s=De(i,i.name);if(i.type.startsWith("audio/")||/\.(wav|aiff|aif|flac|mp3|m4a|ogg)$/i.test(i.name)){if(n){r.push("One soundtrack at a time.");continue}let l=await hi(s);ae.set(s,l),n=s,a=Gi(l.audio.getChannelData(0),l.audio.sampleRate)}else{let l=await fe(s);it.set(s,l),e.push(l)}}catch(s){r.push(s.message)}e.length||n?(ct(()=>{e.length&&(J=E.clips.length);for(let i of e)E.library.push(i.id),E.clips.push(de(i));n&&(E.sound=n,E.lyrics=[],E.script="",E.lead=null,E.delay=0,E.phase=a?.phase||0,E.bpm=a?.bpm||120,E.offset=0)},!!e.length),mt(!!n),n?wt(a?"Estimated "+a.bpm+" BPM. Adjust the tempo before cutting if needed.":"Set the tempo manually before cutting."):e.some(i=>!i.still&&!i.audio)&&wt("No playable audio detected on one or more clips. You can add music.")):d("saved").textContent="Import failed",r.length&&wt(r.join(" "))}finally{Yt(!1)}}d("import").onclick=d("empty").onclick=d("drop").onclick=()=>d("files").click();d("song").onclick=d("replaceMusic").onclick=()=>d("audioFile").click();for(let t of["files","audioFile"])d(t).onchange=e=>{let r=Array.from(e.target.files);e.target.value="",Xe(r)};document.ondragover=t=>{t.dataTransfer.types.includes("Files")&&(t.preventDefault(),document.body.classList.add("dragging"))};document.ondragleave=t=>{t.relatedTarget||document.body.classList.remove("dragging")};document.ondrop=t=>{t.preventDefault(),document.body.classList.remove("dragging"),!Zt?.visible()&&!document.querySelector("dialog[open]")&&Xe(Array.from(t.dataTransfer.files))};function un(){d("name").focus(),d("name").select()}var te=fr({desktop:ve,pause:at,current:()=>Ot,ready:()=>It,retry:Se,rename:un,switchTo:async(t,e)=>{at(),Yt(!0);try{await It.catch(()=>{throw Error("Retry the current save before switching projects.")}),await be(t,e,!0)}finally{Yt(!1)}},backup:()=>{let t=document.createElement("a");t.href=URL.createObjectURL(Ge(E,it,Ct())),t.download=E.name+".studio24",t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),3e4)}});d("fresh").onclick=()=>te.show(!0);d("quickDemo").onclick=async()=>{await te.show(),d("projectDialog").open&&d("demo").click()};var ki=d("output"),Ut;d("export").onclick=()=>{at(),d("info").textContent=E.name+" \xB7 "+gt(nt())+" \xB7 24 fps",Tt.matches&&(d("size").value="720"),d("result").textContent=Tt.matches?"720p is recommended on phones. Larger files may take longer or run out of memory.":"Encoded on this device. MP4 when supported, otherwise WebM.",d("download").hidden=d("progress").hidden=!0,ki.showModal()};d("closeOutput").onclick=()=>ki.close();ki.oncancel=t=>{Ut&&t.preventDefault()};d("cancel").onclick=()=>Ut?.abort();d("render").onclick=async()=>{if(!Ut){Ut=new AbortController,d("progress").value=0,d("progress").hidden=d("cancel").hidden=!1,d("closeOutput").disabled=d("size").disabled=d("render").hidden=d("download").hidden=!0,d("result").textContent="Preparing video\u2026";try{let{encode:t}=await Promise.resolve().then(()=>(kr(),vr)),{blob:e,ext:r}=await t(E,it,Ct()?.audio,+d("size").value,Ut.signal,(a,i)=>{d("progress").value=a,d("result").textContent=i.toUpperCase()+" \xB7 "+Math.round(a*100)+"% complete"}),n=d("download");n.href&&URL.revokeObjectURL(n.href),n.href=URL.createObjectURL(e),n.download=E.name.replace(/[^\p{L}\p{N} _-]/gu,"").trim().slice(0,80)+"."+r,n.hidden=!1,Tt.matches?n.textContent="Save video":n.click(),d("result").textContent="Ready \xB7 "+r.toUpperCase()+" \xB7 "+(e.size/1e6).toFixed(1)+" MB"}catch(t){d("result").textContent=Ut.signal.aborted?"Export canceled.":t.message}finally{Ut=null,d("closeOutput").disabled=d("size").disabled=d("render").hidden=!1,d("cancel").hidden=!0}}};document.onkeydown=t=>{if(!Zt?.visible()){if(t.key==="Escape"&&Nt.classList.contains("expanded")){mi();return}if(!(Dt||document.querySelector("dialog[open]")||t.target.matches("input,textarea,select"))){if((t.metaKey||t.ctrlKey)&&t.key.toLowerCase()==="z"){t.preventDefault(),d(t.shiftKey?"redo":"undo").click();return}if(!(t.metaKey||t.altKey||t.ctrlKey)&&(t.code==="Space"&&(t.preventDefault(),Rr()),t.key.toLowerCase()==="s"&&d("split").click(),(t.key==="Delete"||t.key==="Backspace")&&d("remove").click(),t.key==="ArrowLeft"||t.key==="ArrowRight")){t.preventDefault();let e=lt(Q+(t.key==="ArrowLeft"?-1:1),0,nt());Ee(xt(E.clips,e)?.index||0,e)}}}};window.addEventListener("beforeunload",t=>{let e=d("name")===document.activeElement&&d("name").value!==E.name||d("caption")===document.activeElement&&d("caption").value!==pt()?.text;(Gt||Ut||ue||e)&&(t.preventDefault(),t.returnValue=!0)});window.addEventListener("hashchange",()=>{Dt||document.querySelector("dialog[open]:not(#studioHub)")||(location.hash==="#connections"||location.hash==="#director"?oe(location.hash==="#connections"):location.hash==="#projects"&&!document.querySelector("dialog[open]")&&(history.replaceState(null,"",location.pathname+location.search),te.show()))});window.addEventListener("studio-storage-blocked",()=>{d("saved").textContent="Close old Studio tabs",wt("Save and close other Studio 24 tabs to finish upgrading your drafts. This tab will continue automatically.")});async function mn(){Yt(!0);let t=new URLSearchParams(location.search),e=ve&&t.get("project"),r=ve&&t.get("take"),n=/^[a-f0-9-]{36}$/.test(r),a=location.hash==="#projects",i="";try{let s=await re();if(e&&/^[a-f0-9-]{36}$/.test(e))try{await be(await Qe(e),null,!0);return}catch(l){i="Could not import this film. "+l.message}if(s?await be(s.project,s.row):await be(n||Tt.matches||navigator.connection?.saveData?ne():ze()),n){let l=await et("/files/"+r+".mp4"),y=new File([l],"Take "+r.slice(0,6)+".mp4",{type:"video/mp4"});Yt(!1),await Xe([y])}}catch(s){i="Could not open the edit. "+s.message+" Try another project or an earlier version.",ke(),le()}finally{Yt(!1),(a||n||e)&&history.replaceState(null,"",location.pathname+location.search)}(a||i)&&await te.show(!1,i)}br({project:()=>E,assets:it,music:Ct,stop:at,desktop:ve,toast:wt,change:(t,e)=>ct(()=>{E=t,e&&(Q=0,J=0,Bt=1,mt(!1))})});Zi();mn().then(()=>{location.hash==="#connections"&&oe(!0),location.hash==="#director"&&oe()});

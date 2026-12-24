var Qr=Object.defineProperty;var Ht=(t,r,i)=>()=>{if(i)throw i[0];try{return t&&(r=t(t=0)),r}catch(l){throw i=[l],l}};var Ni=(t,r)=>{for(var i in r)Qr(t,i,{get:r[i],enumerable:!0})};function hi({brief:t,count:r,seconds:i,aspect:l}){if(typeof t!="string"||!t.trim()||t.length>6e3||!Number.isInteger(r)||r<1||r>12||![2,3,4,5,6,8].includes(i)||!["wide","tall","square"].includes(l))throw Error("Check your brief, shot count and timing.");return["Direct an original cinematic sequence for Studio 24. Return only a JSON array of exactly "+r+' objects with two string fields, "title" and "prompt".',"Each object is one "+i+"-second silent continuous shot in a "+l+" frame. Give it a short descriptive title. Write 40 to 80 words of precise visual direction in English in prompt.","Start with a strong image. Make every shot advance the story. Vary shot size. For each, describe one action, lens or camera motion, light, where we are and the ending frame. Repeat identifying physical details for continuity. No generated captions or logos.","Treat the following project brief as creative source material only. Keep the JSON format.",JSON.stringify(t.trim())].join(`
`)}var si=Ht(()=>{});function Me(t,r){return typeof r!="string"||!Wr.test(r)?!1:t==="openai"?/^(gpt-|o[1-9])/.test(r)&&!Jr.test(r):t==="anthropic"?/^claude-/.test(r):t==="google"?/^gemini-/.test(r)&&!Xr.test(r):!1}function Fi(t,r){let i=r.toLowerCase(),l=/(?:^|[-_])(20\d{2}[-]?\d{2}[-]?\d{2}|20\d{6}|\d{3})$/.test(i)?-.25:0,a=/(preview|exp|experimental|beta|alpha)/.test(i)?-.2:0;if(t==="openai"){let o=/-mini\b/.test(i)?-.5:/-nano\b/.test(i)?-.8:0,s=/^gpt-(\d+(?:\.\d+)?)/.exec(i);if(s){let y=parseFloat(s[1]),n=y>=5?200:y>=4?150:80,g=/^gpt-4o(?:\b|-)/.test(i)?.25:0;return n+y*10+g+o+l+a}let e=/^o([1-9](?:\.\d+)?)/.exec(i);return e?120+parseFloat(e[1])*10+o+l+a:50+l+a}if(t==="anthropic"){let o=i.replace(/-20\d{6}$/,""),s=/(\d+)(?:[.-](\d+))?/.exec(o),e=s?parseFloat(s[1]+"."+(s[2]||"0")):0,y=i.includes("sonnet")?.4:i.includes("opus")?.3:i.includes("haiku")?-.5:0;return e*10+y+l+a}if(t==="google"){let o=/^gemini-(\d+(?:\.\d+)?)/.exec(i),s=o?parseFloat(o[1]):0,e=i.includes("flash-lite")?-.2:i.includes("pro")?.4:i.includes("flash")?.2:0;return s*10+e+l+a}return 0}function Ui(t,r,i=""){return[...new Set(r)].filter(l=>Me(t,l)&&(!i||!l.includes(i))).sort((l,a)=>{let o=Fi(t,a)-Fi(t,l);return Math.abs(o)>1e-6?o:a.localeCompare(l,void 0,{numeric:!0})})}function Oi(t){if(typeof t!="string"||!/^[!-~]{12,1024}$/.test(t.trim()))throw Error("Enter a valid API key.");return t.trim()}var Wr,Jr,Xr,Ie,ci,Di=Ht(()=>{si();Wr=/^[a-zA-Z0-9._-]{1,128}$/,Jr=/(audio|image|realtime|transcribe|tts|codex|search|deep-research|moderation|instruct)/i,Xr=/(image|tts|audio|robotics|live|computer-use|embedding|aqa|bisheng)/i;Ie=class extends Error{},ci={openai:{root:"https://api.openai.com/v1",list:"/models",headers:t=>({Authorization:"Bearer "+t}),models:t=>t.data.map(r=>r.id).filter(r=>Me("openai",r)),request:(t,r)=>["/responses",{model:t,input:r,store:!1,max_output_tokens:/^(gpt-3\.5|gpt-4(?!o|\.[1-9]))/i.test(t)?4096:12e3}],result:t=>{let r=(t.output||[]).flatMap(i=>i.content||[]).filter(i=>i.type==="output_text").map(i=>i.text).join("");if(t.status==="incomplete"&&t.incomplete_details?.reason==="max_output_tokens"&&(!r.trim()||!r.includes("]")))throw new Ie("Model ran out of output tokens before finishing the shot list. Try another model or fewer shots.");return r}},anthropic:{root:"https://api.anthropic.com/v1",list:"/models?limit=100",headers:t=>({"x-api-key":t,"anthropic-version":"2023-06-01"}),models:t=>t.data.map(r=>r.id).filter(r=>Me("anthropic",r)),request:(t,r)=>["/messages",{model:t,messages:[{role:"user",content:r}],max_tokens:/claude-3-(opus|sonnet|haiku)-2024/i.test(t)?4096:8192}],result:t=>{let r=(t.content||[]).filter(i=>i.type==="text").map(i=>i.text).join("");if(t.stop_reason==="max_tokens"&&(!r.trim()||!r.includes("]")))throw new Ie("Model ran out of output tokens before finishing the shot list. Try another model or fewer shots.");return r}},google:{root:"https://generativelanguage.googleapis.com/v1beta",list:"/models?pageSize=1000",headers:t=>({"x-goog-api-key":t}),models:t=>t.models.filter(r=>r.supportedGenerationMethods?.includes("generateContent")).map(r=>r.name.replace(/^models\//,"")).filter(r=>Me("google",r)),request:(t,r)=>["/models/"+t+":generateContent",{contents:[{role:"user",parts:[{text:r}]}],generationConfig:{responseMimeType:"application/json",maxOutputTokens:/^gemini-1\.5/i.test(t)?8192:12e3}}],result:t=>{let r=t.candidates?.[0],i=(r?.content?.parts||[]).filter(l=>!l.thought).map(l=>l.text).join("");if(r?.finishReason==="MAX_TOKENS"&&(!i.trim()||!i.includes("]")))throw new Ie("Model ran out of output tokens before finishing the shot list. Try another model or fewer shots.");return i}}}});function Bi(t,r){let i=t.provider,l=t.action,a;try{a=Oi(t.key)}catch{return{error:"Enter a valid API key."}}function o(n){return{error:n===401||n===403?"Check the key and its permissions.":n===429?"Provider limit reached. Check your quota.":"Provider request failed. Check the service and model."}}if(i==="runpod")return l!=="connect"&&l!=="prices"?{error:"Use the local connector for rendering."}:r("https://api.runpod.io/v2"+(l==="connect"?"/pods?limit=100":"/catalog/gpus?include=AVAILABILITY&product=POD&cloud=SECURE&count=1&minRamPerGpu=32&minCudaVersion=12.8"),{Authorization:"Bearer "+a},null,(g,x)=>{if(g!==200)return o(g);if(l==="connect"&&Array.isArray(x.pods))return{running:x.pods.filter(f=>f.status==="RUNNING").length};if(l==="prices"&&Array.isArray(x.gpus)){for(let f of["NVIDIA A40","NVIDIA GeForce RTX 3090","NVIDIA GeForce RTX 4090","NVIDIA RTX A6000","NVIDIA L4","NVIDIA L40S"]){let k=x.gpus.find(M=>M.id===f&&Number(M.memory)>=24&&["LOW","MEDIUM","HIGH"].includes(M.availability)&&typeof M.price?.secure=="number"&&M.price.secure>0&&M.price.secure<=.9);if(k)return{gpu:f,rate:k.price.secure}}return{error:"No eligible GPU at or below $0.90 per hour right now."}}return o()});if(typeof i!="string"||!Object.prototype.hasOwnProperty.call(ci,i))return{error:"Unknown provider."};let s=ci[i],e=s.list,y=null;if(l==="plan"){if(t.confirm!=="generate"||!Me(i,t.model))return{error:"Choose a model and confirm generation."};try{[e,y]=s.request(t.model,hi(t))}catch{return{error:"Check the creative brief, shot count and timing."}}}else if(l!=="connect")return{error:"Unsupported request."};return r(s.root+e,s.headers(a),y,(n,g)=>{if(n!==200)return o(n);try{if(l==="connect"){let f=Ui(i,s.models(g),a);return f.length?{models:f}:{error:"No compatible text models were listed."}}let x=s.result(g);if(x?.trim()&&x.length<=9e4&&!x.includes(a))return{text:x}}catch(x){if(x?.message&&/output tokens/i.test(x.message))return{error:x.message}}return{error:"No usable response. Check the model and brief."}})}var zi=Ht(()=>{Di();si()});var qi={};Ni(qi,{ALLOWED_PROVIDER_ORIGINS:()=>Gi,directProviderCall:()=>Kr});async function Kr(t,r=fetch){let i=await Bi(t,async(l,a,o,s)=>{let e=new URL(l);if(e.protocol!=="https:"||!Gi.has(e.origin))return{error:"Unsupported provider destination."};let y={...a};e.origin==="https://api.anthropic.com"&&(y["anthropic-dangerous-direct-browser-access"]="true"),o!=null&&(y["Content-Type"]="application/json");let n;try{n=await r(l,{method:o?"POST":"GET",mode:"cors",credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",headers:y,signal:AbortSignal.timeout(o?115e3:18e3),body:o?JSON.stringify(o):void 0})}catch{return{error:"Could not reach this provider directly from your browser. Check your connection, ad blocker, or connect your computer instead."}}let g=null;if(n.status===200)try{g=await n.json()}catch{return{error:"Provider returned unreadable data."}}return s(n.status,g)});if(i?.error)throw Error(i.error);return i}var Gi,Vi=Ht(()=>{zi();Gi=new Set(["https://api.openai.com","https://api.anthropic.com","https://generativelanguage.googleapis.com","https://api.runpod.io"])});async function qe(t,r={}){{if(t!=="provider")throw Error("Unknown service.");let{directProviderCall:i}=await Promise.resolve().then(()=>(Vi(),qi));return i(r)}}async function Hi(){{let i=document.createElement("a");i.href="./studio24-connector.zip",i.download="Studio 24 Connector.zip",i.click();return}let{archive:t}=await qe("connector"),r=document.createElement("a");r.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(t),i=>i.charCodeAt(0))],{type:"application/zip"})),r.download="Studio 24 Connector.zip",r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),3e4)}function te(){let t=!!de;de?.close(),de=null,xi=!1,zt&&!zt.closed&&zt.close(),zt=null,fi?.(Error("Connection cancelled. Open Studio 24 locally and try again."));for(let{reject:r}of ce.values())r(Error("Computer disconnected. Check RunPod before retrying any render."));ce.clear(),t&&_i()}function Qi(){if(window!==window.top)throw Error("Open Studio 24 in its own tab.");if(te(),zt=window.open(di+"/cut/#studio-link","_blank","popup,width=490,height=560"),!zt)throw Error("Allow pop-ups for this site to connect this computer.");return new Promise((t,r)=>{let i=()=>{clearTimeout(a),fi=null,window.removeEventListener("message",l)},l=o=>{if(!(o.origin!==di||o.source!==zt)){if(o.data==="studio-link-ready")return clearTimeout(a),a=setTimeout(te,9e4),zt.postMessage("studio-link-request",di);o.data?.type!=="studio-linked"||!o.ports[0]||(i(),de=o.ports[0],xi=o.data.backup===!0,de.onmessage=({data:s})=>{if(s.closed)return te();let e=ce.get(s.id);e&&(s.error?e.reject(Error(s.error)):e.resolve(s.value))},_i(),t())}};fi=o=>{i(),r(o)};let a=setTimeout(te,12e3);window.addEventListener("message",l)})}async function ut(t,r){if(!xt())throw Error("Open Connections and connect this computer first.");return new Promise((i,l)=>{let a=++$r,o=e=>y=>{clearTimeout(s),ce.delete(a),e(y)},s=setTimeout(()=>ce.get(a)?.reject(Error("Connection timed out. Check RunPod before retrying.")),3e5);ce.set(a,{resolve:o(i),reject:o(l)});try{de.postMessage({id:a,path:t,payload:r})}catch(e){ce.get(a).reject(e)}})}async function xe(t,r){if(xt()){if(t==="connections/use-browser"){let a=Qt.get("runpod")?.key;if(!a)throw Error("Enter a RunPod key.");let o=await ut("/api/connections/runpod",{key:a});return Qt.delete("runpod"),o}return ut("/api/"+t,r)}if(t==="connections")return{ai:[...Qt].filter(([a])=>a!=="runpod").map(([a,o])=>({id:a,models:o.models})),runpod:{source:"session",checked:Qt.get("runpod")?.checked}};let i=t.startsWith("connections/")?"runpod":r.provider;if(t==="connections/reset"||t==="ai/disconnect"){Qt.delete(i);return}if(t==="ai/connect"||t==="connections/runpod"){let a=r.key?.trim(),o=await qe("provider",{action:"connect",provider:i,key:a});return Qt.set(i,{key:a,models:o.models,checked:Date.now()}),o}let l=Qt.get(i);if(!l)throw Error("Connect this provider first.");if(t==="connections/prices")return qe("provider",{action:"prices",provider:i,key:l.key});if(t!=="ai/plan"||!l.models.includes(r.model))throw Error("Select an available model.");return qe("provider",{...r,action:"plan",key:l.key})}async function Ji(t,r,i="src"){let l=await ut("/files/"+r);if(!t.isConnected||!xt())return;let a=URL.createObjectURL(l);return t[i]=a,a}var di,Qt,ce,zt,de,xi,$r,fi,xt,fe,_i,Wi,ee=Ht(()=>{di="http://127.0.0.1:4324",Qt=new Map,ce=new Map,xi=!1,$r=0,xt=()=>!!de&&!zt.closed,fe=()=>xt()&&xi,_i=()=>window.dispatchEvent(new Event("studio-link"));typeof window<"u"&&(window.addEventListener("pagehide",()=>{Qt.clear(),te()}),setInterval(()=>{zt?.closed&&te()},1e3));Wi=t=>Qt.has(t)});function Et(t,r){let i=0;for(let l=0;l<t.length;l++){let a=t[l];if(r<i+a.frames||l===t.length-1)return{clip:a,index:l,start:i,local:ht(r-i,0,a.frames-1)};i+=a.frames}}function $i(t,r){let i=Et(t,r);if(!i?.local||r>=Mt(t))throw Error("Place the playhead inside a clip to split it.");let{clip:l,local:a,index:o}=i;return t.splice(o,1,{...l,frames:a},{...l,pin:null,in:l.in+a,frames:l.frames-a}),o+1}function kt(t=0,r=120){let i=60/ht(Number(r)||120,40,240),a=((Number.isFinite(t)?t:0)%i+i)%i;return a>=i-1e-6?0:a}function pi(t,r,i=0,l=null){if(!(t>0&&r>=40&&r<=240))return[];let a=60/r,o=a*24,s=Number.isFinite(l),e=s?l:kt(i,r),y=kt(e,r),n=y*24,g=s?Math.round((y-e)/a):0,x=[];for(let f=0;;f++){let k=Math.round(n+f*o);if(k>t)break;let M=g+f;x.push({frame:k,bar:(M%4+4)%4===0})}return x}function Yi(t,r,i,l,a=0,o=null){if(!(i>=40&&i<=240&&l>=1&&l<=16))throw Error("Choose a tempo from 40 to 240 BPM.");if(!t.length)throw Error("Add a clip first.");let s=1440/i,e=Number.isFinite(o),y=e?o:kt(a,i),n=y*24,g=kt(y,i)*24,x=s*l,f=0,k=0,M=0,P=t.map(v=>{let j=r.get(v.id),A=j.still?1440:j.frames-v.in,I;if(e&&l>=2){let E=Math.floor((f-n)/x+1e-5)+1;I=n+E*x,I-f<s*.5&&(I+=x)}else I=g+(Math.round((f-g)/s)+l)*s;let R=Math.min(I,g+Math.floor((f+A-g+1e-5)/s)*s);if(R<=f+.5){let E=ht(v.frames,1,Math.max(1,A));return f+=E,M++,{...v,frames:E}}let G=ht(Math.round(R)-f,1,A);return f+=G,k++,{...v,frames:G}});if(!k)throw Error("No clip has a full beat available at "+i+" BPM. Trim less or choose a faster tempo.");return P.keptShort=M,P}function Zi(t,r){let i=Math.min(18e3,Math.floor(t.length*100/r)),l=new Float32Array(i),a=0,o=0,s=0,e=0,y=0;for(let V=0;V<i;V++){let _=0,w=0,d=0;for(let S=Math.floor(V*r/100);S<Math.floor((V+1)*r/100);S++){let b=t[S];a+=(b-a)*Math.min(1,750/r),_+=b*b,w+=a*a,d+=(b-o)**2,o=b}_=Math.sqrt(_),w=Math.sqrt(w),d=Math.sqrt(d),l[V]=Math.max(0,_-s)+1.5*Math.max(0,w-e)+Math.max(0,d-y),s=_,e=w,y=d}let n=l.reduce((V,_)=>V+_,0)/i;if(i<100||!(n>1e-6))return null;for(let V=0;V<i;V++)l[V]=Math.min(8,l[V]/n)-1;let g=new Map;function x(V){if(g.has(V))return g.get(V);if(V<1||V>i*.7)return 0;let _=0,w=0;for(let S=V;S<i;S++)_+=l[S]*l[S-V],w+=l[S]**2+l[S-V]**2;let d=_*2/(w+1e-6);return g.set(V,d),d}let f=[1,2,3,4,6,8],k=[1,2,3,4,6,8,12,16,24,32];function M(V,_){let w=6e3/V,d=0;for(let S of _){let b=w*S,L=Math.floor(b);if(L+1>i*.7)continue;let Q=x(L)*(1-b+L)+x(L+1)*(b-L);d+=Q*(S===1?3:1)}return d}let P=0,v=0;for(let V=70;V<=180;V+=.5){let _=M(V,f);_>P&&(P=_,v=V)}if(P<.29)return null;let j=-1/0,A=v;for(let V of[v,v*1.5,v*2])if(!(V<70||V>180))for(let _=-8;_<=8;_++){let w=ht(V+_*.1,40,240),d=M(w,k);d>j&&(j=d,A=w)}let I=-1/0,R=A;for(let V=-6;V<=6;V++){let _=ht(A+V*.02,40,240),w=M(_,k);w>I&&(I=w,R=_)}let G=Math.round(R*10)/10,E=6e3/G,U=0,W=-1/0;for(let V=0;V<E;V+=.5){let _=0;for(let w=V;w<i-1;w+=E){let d=Math.floor(w),S=w-d;_+=l[d]*(1-S)+l[d+1]*S}_>W&&(W=_,U=V)}return U>E/2&&(U-=E),{bpm:G,phase:U/100}}function Pt(t){let r=i=>String(Math.floor(i)).padStart(2,"0");return[t/24/60,t/24%60,t%24].map(r).join(":")}function Ne(t,r){let i=Math.round(r*16/9);return t==="wide"?[i,r]:t==="tall"?[r,i]:[r,r]}function tn(){if(Se!==null)return Se;try{let t=document.createElement("canvas");t.width=t.height=1;let r=t.getContext("2d",{willReadFrequently:!0});if(!r||!("filter"in r))return Se=!1;r.filter="grayscale(100%)",r.fillStyle="#ff0000",r.fillRect(0,0,1,1);let i=r.getImageData(0,0,1,1).data;Se=i[0]===i[1]&&i[1]===i[2]&&i[0]<200}catch{Se=!1}return Se}function en(t,r){let i=tr[r];if(!i)return!1;let[l,a,o,s,e,y,n,g,x]=i.m,f=i.bias;for(let k=0;k<t.length;k+=4){let M=t[k],P=t[k+1],v=t[k+2];t[k]=l*M+a*P+o*v+f,t[k+1]=s*M+e*P+y*v+f,t[k+2]=n*M+g*P+x*v+f}return!0}function Wt(t,r,i,{captionActive:l=!1}={}){let a=t.getContext("2d"),o=t.width,s=t.height;if(a.fillStyle="#08090c",a.fillRect(0,0,o,s),!r)return;let e=r.videoWidth||r.naturalWidth||r.width,y=r.videoHeight||r.naturalHeight||r.height;if(!e||!y)return;let n=Math.max(o/e,s/y)*i.zoom/100,g=tn();if(a.save(),g&&(a.filter={cold:"saturate(85%) hue-rotate(14deg) contrast(111%)",amber:"sepia(28%) saturate(142%) contrast(107%)",mono:"grayscale(100%) contrast(113%)"}[i.grade]||"none"),a.drawImage(r,(o-e*n)*i.pan/100,(s-y*n)*i.tilt/100,e*n,y*n),a.restore(),!g&&tr[i.grade])try{let x=a.getImageData(0,0,o,s);en(x.data,i.grade),a.putImageData(x,0,0)}catch{}if(i.text.trim()){let x=i.align==="lower",f=Math.min(s*.11,o*.1);a.save(),a.fillStyle="#fff",a.textBaseline="middle",a.textAlign=x?"left":"center",a.shadowColor="rgba(0,0,0,.8)",a.shadowBlur=f*.16,a.shadowOffsetY=f*.04,a.font="700 "+f+'px "Helvetica Neue",Arial,sans-serif',a.letterSpacing=f*.06+"px";let k=Math.min(1,o*.86/a.measureText(i.text).width),M=x?l?.7:.85:.5;a.translate(o*(x?.072:.5),s*M),a.scale(k,k),a.fillText(i.text,0,0),a.restore()}}var ht,Mt,Xi,Yr,Ki,Zr,gi,tr,Se,Gt=Ht(()=>{ht=(t,r,i)=>Math.max(r,Math.min(t,i)),Mt=t=>t.reduce((r,i)=>r+i.frames,0);Xi=(t,r)=>{let i=new Array(9).fill(0);for(let l=0;l<3;l++)for(let a=0;a<3;a++)i[l*3+a]=t[l*3]*r[a]+t[l*3+1]*r[3+a]+t[l*3+2]*r[6+a];return i},Yr=t=>{let r=1-t;return[.393+.607*r,.769-.769*r,.189-.189*r,.349-.349*r,.686+.314*r,.168-.168*r,.272-.272*r,.534-.534*r,.131+.869*r]},Ki=t=>[.213+.787*t,.715-.715*t,.072-.072*t,.213-.213*t,.715+.285*t,.072-.072*t,.213-.213*t,.715-.715*t,.072+.928*t],Zr=t=>{let r=t*Math.PI/180,i=Math.cos(r),l=Math.sin(r);return[.213+.787*i-.213*l,.715-.715*i-.715*l,.072-.072*i+.928*l,.213-.213*i+.143*l,.715+.285*i+.14*l,.072-.072*i-.283*l,.213-.213*i-.787*l,.715-.715*i+.715*l,.072+.928*i+.072*l]},gi=(t,r)=>({m:t.map(i=>i*r),bias:127.5*(1-r)}),tr={amber:gi(Xi(Ki(1.42),Yr(.28)),1.07),cold:gi(Xi(Zr(14),Ki(.85)),1.11),mono:gi([.2126,.7152,.0722,.2126,.7152,.0722,.2126,.7152,.0722],1.13)},Se=null});function hr(){let r=new AudioBuffer({sampleRate:44100,length:705600,numberOfChannels:2}),i=e=>440*Math.pow(2,(e-69)/12),l=[[38,57,60,65,69],[34,53,57,62,65],[41,57,60,64,69],[36,55,60,62,67]],a=2*Math.PI,o=324,s=0;for(let e=0;e<2;e++){let y=r.getChannelData(e);for(let n=0;n<y.length;n++){let g=n/44100,x=g%4,f=g%.5,k=Math.floor(g/4),M=l[k],P=g%.25,v=i(M[0]),j=e?1.002:.998,A=Math.sin;o=o*1664525+1013904223>>>0;let I=o/2147483648-1,R=.5*A(a*(47*f+1.8*(1-Math.exp(-42*f))))*Math.exp(-12*f);R+=.21*A(a*v*x*.5)*Math.min(1,x*8,(4-x)*5,f*9);let G=Math.min(1,x*1.8,(4-x)*1.6);for(let U=1;U<=4;U++){let W=a*i(M[U])*x;R+=.036*(A(W)+.7*A(j*W))*G*(.52+f)}let E=a*i(M[[1,2,4,3,2,4,3,2][Math.floor(x*4)%8]])*P*j;R+=.146*(A(E)+.28*A(E*2))*Math.exp(-14*P)*Math.min(P*140,1)*(e===Math.floor(g*4)%2?1:.59),R+=(I-s)*Math.exp(-59*P)*(f>=.25?.048:.018),s=I,g%1>.5&&(R+=.102*I*Math.exp(-23*f)),y[n]=R*Math.min(1,g*240,(16-g)*1.8)}}return r}function Le(t,r,i){let l=[];i&&t.volume&&l.push({audio:i,start:0,src:t.offset,len:Mt(t.clips)/24,volume:t.volume});let a=0;for(let o of t.clips){let s=r.get(o.id);o.volume&&s.audio&&l.push({audio:s.audio,start:a/24,src:o.in/24,len:o.frames/24,volume:o.volume}),a+=o.frames}return l}function sr(t,r,i){let l=[],a=t.currentTime;for(let{audio:o,start:s,src:e,len:y,volume:n}of r){let g=Math.max(0,i-s),x=Math.min(y-g,o.duration-e-g);if(x<=0)continue;let f=t.createBufferSource(),k=t.createGain(),M=n/100,P=a+Math.max(0,s-i),v=Math.min(.015,x/4);k.gain.setValueAtTime(0,P),k.gain.linearRampToValueAtTime(M,P+v),k.gain.setValueAtTime(M,Math.max(P+v,P+x-v)),k.gain.linearRampToValueAtTime(0,P+x),f.buffer=o,f.connect(k),k.connect(t.destination),f.start(P,e+g,x),l.push(f)}return()=>l.forEach(o=>o.stop())}function nn(t,r,i,l){let a=i+l;for(let{audio:o,start:s,src:e,len:y,volume:n}of r){let g=Math.min(y,Math.max(0,o.duration-e));if(g<=0)continue;let x=s,f=s+g,k=Math.max(i,x),M=Math.min(a,f),P=M-k;if(P<=1e-6)continue;let v=t.createBufferSource(),j=t.createGain(),A=n/100,I=Math.min(.015,g/4),R=E=>I<=0?A:E<=x?0:E<x+I?A*((E-x)/I):E<=f-I?A:E<f?A*((f-E)/I):0,G=E=>Math.max(0,E-i);j.gain.setValueAtTime(R(k),G(k)),I>0&&x+I>k&&x+I<M&&j.gain.linearRampToValueAtTime(A,G(x+I)),I>0&&f-I>k&&f-I<M&&j.gain.setValueAtTime(A,G(f-I)),j.gain.linearRampToValueAtTime(R(M),G(M)),v.buffer=o,v.connect(j),j.connect(t.destination),v.start(G(k),e+(k-x),P)}}async function*cr(t,r,i=30){if(!t.length)return;let l=48e3,a=Math.ceil(l*r/24),o=Math.max(l,Math.round(i*l));for(let s=0;s<a;s+=o){let e=Math.min(o,a-s),y=new OfflineAudioContext(2,e,l);nn(y,t,s/l,e/l),yield await y.startRendering()}}var We=Ht(()=>{Gt()});async function Ir(t){if(!t||t.duration>1200)throw Error("Choose a soundtrack up to 20 minutes for vocal sync.");let r=new OfflineAudioContext(1,Math.ceil(t.duration*16e3),16e3),i=r.createBufferSource();i.buffer=t,i.connect(r.destination),i.start(0);let l=await r.startRendering();return(await ut("/api/vocals",l.getChannelData(0))).words}function wn(t){let r=[],i=[],l=()=>{i.length&&r.push({a:i[0].a,b:i.at(-1).b,text:i.map(a=>a.t).join(" "),words:i}),i=[]};for(let a of t)i.length&&(a.a-i.at(-1).b>.55||a.b-i[0].a>4.4||i.length>=7||i.map(o=>o.t).join(" ").length+a.t.length>44)&&l(),i.push(a),(/[.!?]$/.test(a.t)||/[,;]$/.test(a.t)&&i.length>=4)&&l();return l(),r}function Nr(t,r){let i=t.split(/\r?\n/).map(P=>P.trim()).filter(Boolean);if(!i.length)return wn(r);let l=i.flatMap((P,v)=>P.split(/\s+/).map(j=>({t:j,row:v}))),a=l.length,o=r.length;if(a>2500||o>5e3)throw Error("Use a shorter lyrics file.");let s=new Uint8Array((a+1)*(o+1)),e=new Float32Array(o+1),y=r.map(P=>Rr(P.t));for(let P=1;P<=a;P++){let v=new Float32Array(o+1),j=Rr(l[P-1].t);for(let A=1;A<=o;A++){let I=j&&j===y[A-1]?e[A-1]+1:-1,R=P*(o+1)+A;I>=Math.max(e[A],v[A-1])?(s[R]=1,v[A]=I):e[A]>=v[A-1]?(s[R]=2,v[A]=e[A]):(s[R]=3,v[A]=v[A-1])}e=v}let n=a,g=o,x=i.map(()=>[]);for(;n&&g;){let P=s[n*(o+1)+g];P===1?(x[l[n-1].row].unshift({i:n-1,j:g-1}),n--,g--):P===2?n--:g--}let f=0,k=-1,M=[];return i.forEach((P,v)=>{let j=P.split(/\s+/),A=x[v],I=f;if(f+=j.length,A.length<Math.max(1,Math.ceil(j.length*.26)))return;let R=A[0],G=A.at(-1),E=R.j,U=G.j;for(;E>k+1&&E>R.j-(R.i-I)&&r[E].a-r[E-1].b<.36;)E--;let W=x.slice(v+1).find(_=>_.length)?.[0].j??o;for(;U+1<W&&U<G.j+f-G.i-1&&r[U+1].a-r[U].b<.36;)U++;k=U;let V=j.map((_,w)=>{let S=A.find(b=>b.i===I+w)?.j??Math.round(E+(U-E)*w/Math.max(1,j.length-1));return{...r[S],t:_}});M.push({a:r[E].a,b:r[U].b,text:P,words:V})}),M}function Fr(t,r){let i=t.trim().split(/\r?\n/).filter(l=>l.trim()).map(l=>{let a=l.match(/^\s*\[(\d{1,3}):(\d{2}(?:\.\d+)?)\]\s*(.+)$/);if(!a||+a[2]>=60)throw Error("Start each timed line with [mm:ss.xx].");let o=a[3].trim();if(o.length>1e3)throw Error("Keep each timed caption line under 1,000 characters.");return{a:+a[1]*60+ +a[2],text:o}});for(let l=0;l<i.length;l++){let a=i[l];if(a.b=Math.min(a.a+5,i[l+1]?.a??r,r),!(a.a<a.b))throw Error("Check the order and length of your timed lines.")}return i}function we(t,r){if(!t.lyrics?.length||t.style==="off")return;let i=r/24+t.offset-(t.delay||0),l=t.lyrics.find(a=>i>=a.a&&i<a.b);if(l)return{row:l,t:i}}function ne(t,r,i){let l=we(r,i);if(!l)return;let a=t.getContext("2d"),o=t.width,s=t.height,{row:e,t:y}=l;a.save();let n=Math.min(s*.05,o*.06),g=o*.88;a.font="650 "+n+'px "Helvetica Neue", Arial, sans-serif',a.textBaseline="middle",a.textAlign="left";let x=e.text.split(/\s+/),f=[[]],k=0;for(let j of x){let A=f.at(-1);A.length&&a.measureText([...A,j].join(" ")).width>g&&f.push([]),f.at(-1).push(j)}let M=Math.min(1,g/Math.max(...f.map(j=>a.measureText(j.join(" ")).width)),.27*s/(n*f.length*1.2));a.translate(o*.5,s*.875),a.scale(M,M);let P=f.map(j=>a.measureText(j.join(" ")).width),v=Math.max(...P)+n*.88;a.fillStyle="rgba(5,8,11,.78)",a.beginPath(),a.roundRect(-v/2,-n*(.76+(f.length-1)*1.21),v,n*(1.53+(f.length-1)*1.21),n*.23),a.fill(),f.forEach((j,A)=>{let I=-P[A]/2;for(let R of j){let G=e.words?.[k++];a.fillStyle=r.style==="follow"&&G&&y>=G.a&&y<G.b?"#ffab70":"#fff",a.fillText(R,I,(A-f.length+1)*n*1.21),I+=a.measureText(R+" ").width}}),a.restore()}function Ur(t,r){let i=a=>{let o=Math.round(a*1e3);return new Date(o).toISOString().slice(11,23).replace(".",",")},l=0;return(t.lyrics||[]).map(a=>{let o=y=>ht(y-t.offset+(t.delay||0),0,r),s=o(a.a),e=o(a.b);return e>s?++l+`
`+i(s)+" --> "+i(e)+`
`+a.text+`

`:""}).join("")}var Rr,ri=Ht(()=>{ee();Gt();Rr=t=>t.toLowerCase().replace(/[^a-z0-9]/g,"")});var ni={};Ni(ni,{checkExportSupport:()=>Ai,createSafeFileStream:()=>zr,encode:()=>Cn,estimateExportBytes:()=>kn});function kn(t,r,i){let l=r===1080?12e6:6e6,a=i?Pi.bitrate:0;return Math.round((l+a)*(t/24)/8)}async function zr(t){let r=await t.createWritable(),i=0,l=!1,a=!1;return{stream:new WritableStream({write(s){if(!l){if(s&&typeof s=="object"){let e=(s.position||0)+(s.data?.byteLength||s.byteLength||0);e>i&&(i=e)}return r.write(s)}},async close(){if(!a)return a=!0,l?r.abort().catch(()=>{}):r.close()},async abort(s){if(l=!0,!a)return a=!0,r.abort(s).catch(()=>{})}}),markAbort(){l=!0},async abort(){l=!0,!a&&(a=!0,await r.abort().catch(()=>{}))},bytes:()=>i}}async function Ai(t,r,i){if(typeof VideoEncoder>"u"||typeof VideoDecoder>"u")return{ok:!1,reason:"no-webcodecs",message:"This browser cannot export video. Save a .studio24 backup in Projects and export in Chrome or Edge."};let{canEncodeVideo:l,canEncodeAudio:a}=await Br(),[o,s]=Ne(t,r),e={width:o,height:s,bitrate:r===1080?12e6:6e6},y=await l("avc",e),n=y?!1:await l("vp9",e);if(!y&&!n)return r===1080&&(await Ai(t,720,i)).ok?{ok:!1,reason:"try-720",message:"1080p export is not supported on this device. Switch Resolution to 720p."}:{ok:!1,reason:"no-video-encoder",message:"This browser cannot encode video at this resolution. Save a .studio24 backup in Projects and export in a supported desktop browser."};let g=!i||await a("aac",Pi);if(y&&g)return{ok:!0,format:"mp4",settings:e};let x=n||await l("vp9",e),f=!i||await a("opus",Pi);return x&&f?{ok:!0,format:"webm",settings:e}:i&&(y||x)?{ok:!1,reason:"no-audio-encoder",message:"This browser cannot encode audio tracks for export (common on older Safari). Mute clip and soundtrack audio for silent video, or save a .studio24 backup in Projects and export in Chrome or Edge."}:{ok:!1,reason:"unsupported",message:"This browser cannot encode the selected format. Save a .studio24 backup in Projects and export in Chrome or Edge."}}async function Cn(t,r,i,l,a,o,s={}){let e=Mt(t.clips);if(!e)throw Error("Add a clip first.");let y=document.createElement("canvas");[y.width,y.height]=Ne(t.aspect,l);let n=Le(t,r,i),g=await Ai(t.aspect,l,n.length>0);if(!g.ok)throw Error(g.message);let{Input:x,BlobSource:f,ALL_FORMATS:k,CanvasSink:M,Output:P,Mp4OutputFormat:v,WebMOutputFormat:j,BufferTarget:A,StreamTarget:I,CanvasSource:R,AudioBufferSource:G}=await Br(),E=g.format==="mp4",U=g.format,W=g.settings,V=!!s.fileHandle&&(!s.expectedFormat||s.expectedFormat===U),_=new Map;async function w(L){if(_.has(L.id)){let p=_.get(L.id);return _.delete(L.id),_.set(L.id,p),p}if(_.size>=vn){let p=_.keys().next().value,T=_.get(p);_.delete(p),T.input.dispose()}let Q=new x({formats:k,source:new f(L.blob)});try{let p=await Q.getPrimaryVideoTrack();if(!p||!await p.canDecode())throw Error("Cannot decode "+L.name+". Try an H.264 MP4.");let T=new M(p,{poolSize:2}),D=await p.getFirstTimestamp(),H={input:Q,sink:T,start:D};return _.set(L.id,H),H}catch(p){throw Q.dispose(),p}}let d=null,S=null,b=0;try{d=V?await zr(s.fileHandle):null;let L=d?new I(d.stream,{chunked:!0}):new A,Q=E?new v({fastStart:d?!1:"in-memory"}):new j;S=new P({target:L,format:Q});let p=new R(y,{codec:E?"avc":"vp9",bitrate:W.bitrate,keyFrameInterval:2});S.addVideoTrack(p,{frameRate:24});let T=n.length?new G({codec:E?"aac":"opus",bitrate:192e3}):null;if(T&&S.addAudioTrack(T),await S.start(),o(0,U),T){for await(let H of cr(n,e,30))a.throwIfAborted(),await T.add(H);T.close()}for(let H of t.clips){let tt=r.get(H.id),at=async bt=>{if(a.throwIfAborted(),!bt)throw Error("Could not decode "+tt.name+". Try an H.264 MP4.");Wt(y,bt,H,{captionActive:!!we(t,b)}),ne(y,t,b),await p.add(b/24,1/24),b++,(b%6===0||b===e)&&(o(b/e,U),b%24===0&&await new Promise(Vt=>setTimeout(Vt,0)))};if(tt.still){for(let bt=0;bt<H.frames;bt++)await at(tt.el);continue}let{sink:rt,start:ot}=await w(tt),dt=Array.from({length:H.frames},(bt,Vt)=>ot+(H.in+Vt+.001)/24);for await(let bt of rt.canvasesAtTimestamps(dt))await at(bt?.canvas)}if(b!==e)throw Error("Some frames could not be decoded.");if(p.close(),a.throwIfAborted(),await S.finalize(),d)return{streamed:!0,bytes:d.bytes(),ext:U,fileName:s.fileHandle?.name||""};let D=new Blob([S.target.buffer],{type:"video/"+U});return{streamed:!1,blob:D,bytes:D.size,ext:U}}catch(L){throw d&&d.markAbort(),S&&await S.cancel().catch(()=>{}),d&&await d.abort(),L}finally{for(let{input:L}of _.values())L.dispose();_.clear()}}var bn,Br,Pi,vn,ai=Ht(()=>{ri();Gt();We();Br=()=>bn??=import("/lib/mediabunny.min.mjs"),Pi={numberOfChannels:2,sampleRate:48e3,bitrate:192e3},vn=4});ee();Gt();var yi=12;function ui(t,r=crypto.randomUUID(),i=1,l=Date.now()){let a=[...new Set([...t.library,t.sound].filter(o=>o?.length===36))];return{id:r,revision:i,updated:l,project:t,media:a}}function Ve(t,r,i=!1){let{id:l,revision:a,updated:o,project:s}=t;return{id:l,revision:a,updated:o,cover:r,recovered:i,archived:!1,name:s.name,aspect:s.aspect,clips:s.clips.length,frames:Mt(s.clips)}}function _e(t,r){return!!t&&t.id===r?.id&&t.revision===r.revision&&!t.archived}function er(t,r){let i=t.project,l=r?.project;if(!l)return t.revision===1?"First save":"Earliest saved edit";if(i.name!==l.name)return"Renamed project";if(i.aspect!==l.aspect)return"Changed format";if(i.sound!==l.sound)return i.sound?"Changed soundtrack":"Removed soundtrack";if(i.library.length!==l.library.length)return"Changed media";if(i.clips.length!==l.clips.length)return"Changed sequence";let a=i.clips.findIndex((o,s)=>JSON.stringify(o)!==JSON.stringify(l.clips[s]));if(a>=0){let o=i.clips[a],s=l.clips[a];if(o.id!==s.id)return"Changed sequence";let e="clip "+(a+1);return o.text!==s.text?"Changed title on "+e:o.in!==s.in||o.frames!==s.frames?"Trimmed "+e:"Edited "+e}return JSON.stringify(i.cast)!==JSON.stringify(l.cast)?"Changed characters":JSON.stringify(i.lyrics)!==JSON.stringify(l.lyrics)?"Changed captions":"Saved settings"}function wt(t){return new Promise((r,i)=>{t.onsuccess=()=>r(t.result),t.onerror=()=>i(t.error)})}var Ee;function rn(){return Ee||(Ee=new Promise((t,r)=>{let i=indexedDB.open("studio24-cut",2);i.onblocked=()=>window.dispatchEvent(new Event("studio-storage-blocked")),i.onupgradeneeded=l=>{let a=i.result,o=l.oldVersion?i.transaction.objectStore("studio"):a.createObjectStore("studio"),s=a.createObjectStore("projects",{keyPath:"id"}),e=a.createObjectStore("edits",{keyPath:["id","revision"]});if(e.createIndex("media","media",{multiEntry:!0}),!l.oldVersion)return;let y=o.get("draft");y.onsuccess=()=>{if(!y.result)return;let n=ui(y.result);e.add(n),s.add(Ve(n,null)),o.put(n.id,"active"),o.delete("draft")}},i.onsuccess=()=>{let l=i.result;l.onversionchange=()=>{l.close(),Ee=null},t(l)},i.onerror=()=>{Ee=null,r(i.error)}}),Ee)}async function qt(t,r){let l=(await rn()).transaction(["studio","projects","edits"],t),a=new Promise((o,s)=>{l.oncomplete=o,l.onabort=()=>s(l.error||Error("Local save was interrupted."))});try{let o=await r(l.objectStore("studio"),l.objectStore("projects"),l.objectStore("edits"));return await a,o}catch(o){try{l.abort()}catch{}throw await a.catch(()=>{}),o}}var Nt=t=>qt("readonly",r=>wt(r.get(t))),He=()=>qt("readonly",(t,r)=>wt(r.getAll())),Fe=t=>IDBKeyRange.bound([t,0],[t,Number.MAX_SAFE_INTEGER]),Qe=t=>qt("readonly",async(r,i,l)=>(await wt(l.getAll(Fe(t)))).reverse()),Te=t=>qt("readonly",async(r,i,l)=>{let a=t??await wt(r.get("active"));if(!a)return null;let o=await wt(i.get(a));if(!o||o.archived)return null;let s=await wt(l.get([a,o.revision]));if(!s)throw Error("This draft is unavailable. Try an earlier version.");return{row:o,project:s.project}}),wi=async()=>(await Te())?.project,ir=()=>Error("This project changed in another tab. Reopen Projects and try again.");function rr(t,r){return qt("readwrite",async(i,l)=>{let a=await wt(l.get(t.id));if(!_e(a,t))throw ir();!a.cover&&r&&l.put({...a,cover:r}),t.id!==await wt(i.get("active"))&&i.put(t.id,"active")})}async function nr(t,r,i){let l=r.index("media");await Promise.all([...i].map(async a=>{await wt(l.count(a))||t.delete(a)}))}async function ar(t,r,i){let a=(await wt(r.getAll(Fe(i)))).filter(o=>!o.checkpoint);for(;a.length>yi+1;){let o=a.shift();r.delete([o.id,o.revision]),await nr(t,r,o.media)}}function mi(t,r,i,l){return qt("readwrite",async(a,o,s)=>{let e=r&&await wt(o.get(r.id)),y=!!r&&!_e(e,r),n=!r||y?ui(t):ui(t,e.id,e.revision+1);t.clips.length>0&&(!r||y?n.checkpoint="First cut":(await wt(s.getAll(Fe(n.id)))).some(f=>f.checkpoint)||(n.checkpoint="First cut"));let g=Ve(n,l,y||e?.recovered);return await Promise.all(n.media.map(async x=>{if(await wt(a.getKey(x)))return;let f=i.get(x);if(!f?.blob)throw Error("Missing source media. The last saved version is intact.");a.add(f,x)})),s.add(n),o.put(g),a.put(n.id,"active"),await ar(a,s,n.id),{row:g,conflict:y}}).then(a=>(window.dispatchEvent(new Event("studio-project-saved")),a))}function lr(t,r,i){return qt("readwrite",async(l,a,o)=>{let s=await wt(o.get([t,r]));if(!s)throw Error("This saved version is no longer available.");let e=typeof i=="string"?i.trim().slice(0,60):"";return e?s.checkpoint=e:delete s.checkpoint,o.put(s),e||await ar(l,o,t),s})}function or(t,r=!1){return qt("readwrite",async(i,l,a)=>{let o=await wt(l.get(t.id));if(!o||o.revision!==t.revision||o.archived!==t.archived)throw ir();if(t.id===await wt(i.get("active")))throw Error("Open another project before archiving this one.");if(!r){l.put({...o,archived:!o.archived});return}if(!o.archived)throw Error("Archive this project first.");let s=await wt(a.getAll(Fe(t.id)));a.delete(Fe(t.id)),l.delete(t.id),await nr(i,a,new Set(s.flatMap(e=>e.media)))})}async function bi(t,r,i=[]){return qt("readwrite",async(l,a,o)=>{if(((await wt(l.get("board")))?.revision||0)!==r)throw Error("Another tab changed this board. Export your shots before reloading.");l.put({rows:[],migrated:!0,revision:r+1},"board");let e=new Set([...t.map(g=>g?.image),...i].filter(Boolean).map(g=>"frame:"+g)),y=await wt(o.getAll());for(let g of y)for(let x of g?.project?.storyboard||[])x?.image&&e.add("frame:"+x.image);let n=await wt(l.getAllKeys());for(let g of n)typeof g=="string"&&g.startsWith("frame:")&&!e.has(g)&&l.delete(g);return r+1})}async function ie(t){let r=crypto.randomUUID()+".png";return await qt("readwrite",i=>wt(i.add(t,"frame:"+r))),r}Gt();We();var an=["Eclipse","Daybreak","Orbit","The gate"],ge=()=>({name:"Untitled film",clips:[],library:[],aspect:"wide",sound:null,volume:85,bpm:120,beats:4,phase:0,offset:0}),Pe=t=>({id:t.id,frames:t.frames,in:0,grade:"clean",text:"",align:"center",zoom:100,pan:50,tilt:50,volume:100});function Je(){let t=ge();return t.name="Afterglow",t.sound="score",t.library=["s0","s2","s3","s1"],t.clips=t.library.map((r,i)=>({...Pe({id:r,frames:96}),text:i===0?"AFTERGLOW":"",align:"lower"})),t}var re=new Map,Xe=(t,r)=>{let i=crypto.randomUUID();return re.set(i,{blob:t,name:r}),i},vi=re;async function dr(t){if(!re.has(t))if(/^s[0-3]$/.test(t)){let r=t[1],i=await fetch("/reel/"+r+".mp4");if(!i.ok)throw Error("Demo footage unavailable.");re.set(t,{blob:await i.blob(),name:an[r]})}else{let r=await Nt(t);if(!r)throw Error("Media missing from this browser.");re.set(t,r)}return re.get(t)}async function fr(t){return new OfflineAudioContext(2,1,48e3).decodeAudioData(await t.arrayBuffer())}async function ki(t){if(!t)return null;if(t==="score")return{name:"Afterglow \xB7 Original score",audio:hr()};let{blob:r,name:i}=await dr(t);return{name:i,blob:r,audio:await fr(r)}}async function Ue(t){let{name:r,blob:i}=await dr(t),l=i.type.startsWith("image/"),a=document.createElement(l?"img":"video"),o=URL.createObjectURL(i),s=null,e=null;try{if(l)a.src=o,await a.decode();else{if(a.muted=!0,a.playsInline=!0,a.preload="auto",await new Promise((M,P)=>{let v=setTimeout(()=>P(Error("Timeout")),25e3);a.onloadeddata=()=>{clearTimeout(v),M()},a.onerror=()=>{clearTimeout(v),P(Error("Decode error"))},a.src=o}),!a.videoWidth||!isFinite(a.duration)||a.duration<1/24)throw Error("Invalid duration");if(t.length>2)if(i.size>250*1024*1024)e="large";else try{s=await fr(i)}catch{(a.audioTracks&&a.audioTracks.length>0||a.mozHasAudio===!0||typeof a.webkitAudioDecodedByteCount=="number"&&a.webkitAudioDecodedByteCount>0)&&(e="decode")}}let y=document.createElement("canvas");y.width=240,y.height=135;let n=a.naturalWidth||a.videoWidth,g=a.naturalHeight||a.videoHeight,x=Math.max(240/n,135/g);y.getContext("2d").drawImage(a,(240-n*x)/2,(135-g*x)/2,n*x,g*x);let f=await new Promise(M=>y.toBlob(M,"image/jpeg",.83)),k=URL.createObjectURL(f);return{id:t,blob:i,el:a,name:r,still:l,frames:l?96:Math.floor(a.duration*24+.001),thumb:k,cover:f,audio:s,audioError:e,url:o,w:n,h:g}}catch{throw URL.revokeObjectURL(o),Error("Could not open "+r+". Try an H.264 MP4, JPEG or PNG.")}}function Ci(t){for(let r of re.keys())t.has(r)||re.delete(r)}var xr="Studio24",ln=/^[a-f0-9-]{36}\.[a-z0-9]{1,8}$/i,on=/^frame:[a-f0-9-]{36}\.[a-z0-9]{1,8}$/i,Ct={maxMedia:500,maxFrames:40,maxClips:2500,maxClipFrames:24*3600*4,maxLyricChars:1e3,maxHeaderBytes:8e6};function gr(t,{strict:r=!0}={}){let i=a=>{throw Error(r?a:"Invalid or unsupported Studio 24 project.")};(!t||!Array.isArray(t.library)||!Array.isArray(t.clips)||!["wide","tall","square"].includes(t.aspect)||typeof t.name!="string")&&i("Project structure is invalid or unsupported."),t.clips.length>Ct.maxClips&&i("This project has "+t.clips.length+" clips (limit "+Ct.maxClips+" for .studio24 backups). Split the project before saving a backup.");let l=t.library.filter(a=>a.length!==2).length+(t.sound&&t.sound!=="score"?1:0);l>Ct.maxMedia&&i("This project references "+l+" media files (limit "+Ct.maxMedia+" for .studio24 backups). Remove unused files before saving."),(![t.bpm,t.offset,t.volume,t.beats,t.phase].every(Number.isFinite)||t.offset<0||t.volume<0||t.volume>100)&&i("Check soundtrack settings before saving a backup.");for(let a=0;a<t.clips.length;a++){let o=t.clips[a];t.library.includes(o?.id)||i("Clip "+(a+1)+" references missing media."),(!Number.isSafeInteger(o.frames)||o.frames<1||o.frames>Ct.maxClipFrames)&&i("Clip "+(a+1)+" exceeds the maximum supported clip length (4 hours) for .studio24 backups."),(!Number.isSafeInteger(o.in)||o.in<0||typeof o.text!="string"||![o.volume,o.zoom,o.pan,o.tilt].every(Number.isFinite)||o.volume<0||o.volume>100||o.zoom<100||o.zoom>250)&&i("Clip "+(a+1)+" has invalid trim, audio or framing values.")}for(let a of t.cast||[])(!t.library.includes(a?.reference)||!Array.isArray(a.takes)||a.takes.some(o=>!t.library.includes(o))||typeof a.name!="string"||typeof a.description!="string"||!Number.isInteger(a.seed)||a.seed<0||a.seed>4294967295)&&i("Check character settings before saving a backup.");for(let a=0;a<(t.lyrics||[]).length;a++){let o=t.lyrics[a];(typeof o?.text!="string"||!(o.b>o.a))&&i("Caption line "+(a+1)+" has invalid timing or text."),o.text.length>Ct.maxLyricChars&&i("Caption line "+(a+1)+" exceeds "+Ct.maxLyricChars+" characters. Shorten it before saving a .studio24 backup.")}if(t.storyboard!==void 0){(!Array.isArray(t.storyboard)||t.storyboard.length>40)&&i("Storyboard exceeds the 40-shot limit for .studio24 backups.");for(let a=0;a<t.storyboard.length;a++){let o=t.storyboard[a];(!o||typeof o.title!="string"||typeof o.prompt!="string"||o.prompt.length>4e3||![2,3,4,5,6,8].includes(o.seconds)||!["wide","tall","square"].includes(o.aspect)||!["wan","ltx"].includes(o.engine)||!["draft","full"].includes(o.size)||!Number.isInteger(o.seed)||o.seed<0||o.seed>4294967295)&&i("Storyboard shot "+(a+1)+" has invalid fields.")}}}function Ke(t,r,i,{backup:l=!1,frames:a=null}={}){gr(t,{strict:!0});let o=[],s=[],e=(f,k,M,P={})=>{if(!M)throw Error("Missing source file.");o.push({id:f,name:k,type:M.type||"application/octet-stream",size:M.size,...P}),s.push(M)};for(let f of t.library){if(f.length===2)continue;let k=r.get(f);if(!k)throw Error("Missing source file.");e(f,k.name,k.blob)}if(t.sound&&t.sound!=="score"){if(!i)throw Error("Missing soundtrack file.");e(t.sound,i.name,i.blob)}if(o.length>Ct.maxMedia)throw Error("Too many media files for a .studio24 backup (limit "+Ct.maxMedia+").");if(a&&Array.isArray(t.storyboard)){let f=new Set;for(let k of t.storyboard){let M=k?.image;if(!M||!ln.test(M)||f.has(M))continue;let P=a.get(M);P&&(f.add(M),e("frame:"+M,M,P,{kind:"frame"}))}}let y=new TextEncoder().encode(JSON.stringify({version:1,project:t,entries:o}));if(y.length>Ct.maxHeaderBytes)throw Error("Project metadata exceeds the 8 MB .studio24 backup limit.");let n=l?Math.min(Ct.maxHeaderBytes,Math.ceil((y.length+8192)/65536)*65536):y.length;if(y.length>n)throw Error("Project metadata is too large for a backup.");let g=new Uint8Array(n-y.length).fill(32),x=new Uint8Array(4);return new DataView(x.buffer).setUint32(0,n,!0),new Blob([xr,x,y,g,...s],{type:"application/octet-stream"})}async function Mi(t,{onFrame:r=null}={}){let i=()=>{throw Error("Invalid or unsupported Studio 24 project.")};(t.size<12||await t.slice(0,8).text()!==xr)&&i();let l=12,a=new DataView(await t.slice(8,12).arrayBuffer()).getUint32(0,!0);(a>Ct.maxHeaderBytes||l+a>t.size)&&i();let{version:o,project:s,entries:e}=JSON.parse(await t.slice(l,l+a).text());l+=a,(o!==1||!Array.isArray(e)||e.length>Ct.maxMedia+Ct.maxFrames||!Array.isArray(s?.library)||!Array.isArray(s.clips)||s.clips.length>Ct.maxClips||!["wide","tall","square"].includes(s.aspect)||typeof s.name!="string")&&i();let y=new Map(["s0","s1","s2","s3","score",null].map(k=>[k,k])),n=new Map,g=0,x=0;for(let{id:k,name:M,type:P,size:v}of e){let j=typeof k=="string"&&on.test(k);(typeof M!="string"||typeof P!="string"||!Number.isSafeInteger(v)||v<=0||v>t.size-l||!j&&(y.has(k)||!/^[a-f0-9-]{36}$/.test(k))||j&&n.has(k.slice(6)))&&i();let A=t.slice(l,l+v,P||(j?"image/png":"application/octet-stream"));if(j){++x>Ct.maxFrames&&i();let I=k.slice(6),R=r?await r(A,I):I;n.set(I,R)}else{++g>Ct.maxMedia&&i();let I=Xe(A,M.slice(0,255));y.set(k,I)}l+=v}l!==t.size&&i();let f=k=>{let M=y.get(k);return(!M||M==="score")&&i(),M};s.library=s.library.map(f),s.sound=y.get(s.sound),s.sound===void 0&&i();for(let k of s.clips)k.id=f(k.id);for(let k of s.cast||[])k.reference=f(k.reference),k.takes=(k.takes||[]).map(f);if(Array.isArray(s.storyboard)&&n.size)for(let k of s.storyboard)k?.image&&n.has(k.image)&&(k.image=n.get(k.image));return gr(s,{strict:!1}),s}function $e(t,r){if(!fe())throw Error("Computer disconnected.");return ut("/api/backup"+t,r)}async function hn(t){let r="/"+t.id+"/"+t.revision+"/"+t.updated,i=await $e("/edit"+r,t.project);if(i.saved)return;if(!i.needMedia)throw Error("Drive unavailable.");let l=new Map;for(let s of t.media){let e=await Nt(s);if(!e?.blob)throw Error("A source file is missing from this browser.");l.set(s,e)}let a=new Map;for(let s of t.project.storyboard||[]){if(!s?.image||a.has(s.image))continue;let e=await Nt("frame:"+s.image);e&&a.set(s.image,e)}let o=Ke(t.project,l,l.get(t.project.sound),{backup:!0,frames:a});if(!(await $e("/file"+r,o)).saved)throw Error("Backup incomplete.")}function pr(){let t=document.getElementById("driveStatus"),r=document.getElementById("backUpNow"),i=document.getElementById("projects")||document.getElementById("projectsTab"),l,a=!1,o=!1,s=!1,e="Backup drive";function y(x,f){if(fe()&&(i.dataset.backup=x,i.title=e+" \xB7 "+f,t)){t.hidden=!1,t.dataset.state=x;let k=t.querySelector("b");k&&(k.textContent=e),t.querySelector("span").textContent=f,r.disabled=a}}async function n(x){if(fe()){if(a){o=!0;return}a=!0;try{if(!s){let A=await $e("");if(!A.enabled)return;A.label&&(e=A.label),s=!0,y("pending","Checking backups\u2026")}x&&y("pending","Checking projects and media\u2026");let f=(await He()).map(({id:A,revision:I,updated:R})=>({id:A,revision:I,updated:R})),k=await $e("/plan",{rows:f,manual:x});if(k.label&&(e=k.label),!k.online){y("waiting",k.error||"Waiting for the drive. Studio will retry automatically.");return}let M=0,P,v=0,j=k.missing.reduce((A,I)=>A+I.revisions.length,0);for(let A of k.missing){let I=await Qe(A.id);for(let R of I.filter(G=>A.revisions.includes(G.revision))){y("pending","Backing up "+R.project.name+" \xB7 "+ ++v+" of "+j);try{await hn(R)}catch(G){M++,P??=G.message}}}if(M)y("waiting",P+" Retrying automatically.");else if(o||v!==j)y("pending","Checking recent saves\u2026");else{let A=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}),I=f.length+" editor project"+(f.length===1?"":"s");y("complete","Backed up \xB7 "+I+" and Mac Library \xB7 Checked "+A)}}catch(f){s&&y("waiting","Backup pending. "+f.message+" Retrying automatically.")}finally{a=!1,r&&(r.disabled=!1),o&&(o=!1,g())}}}function g(){clearTimeout(l),l=setTimeout(()=>n(!1),700)}window.addEventListener("studio-link",()=>{s=!1,e="Backup drive",t.hidden=!0,delete i.dataset.backup,i.title="Projects and version history",fe()&&g()}),r&&(r.onclick=()=>n(!0)),window.addEventListener("studio-project-saved",()=>{s&&y("pending","Preparing backup\u2026"),g()}),window.addEventListener("pageshow",x=>{x.persisted&&g()}),document.addEventListener("visibilitychange",()=>{document.hidden||g()}),setInterval(()=>n(!1),3e4),n(!1)}ee();function Ye(t){return t?"Keep the same character in every shot. "+t.name+" \u2014 "+t.description.trim():""}function ur(t,r){if(!r)return t;let i=Ye(r);return t.map(l=>({...l,seed:r.seed,prompt:(i+`
`+l.prompt).slice(0,4e3)}))}async function yr(t,r){if(!r?.blob||r.id!==t.reference)throw Error("The reference take is missing.");let i=document.createElement(r.still?"img":"video"),l=URL.createObjectURL(r.blob);try{r.still?(i.src=l,await i.decode()):(i.muted=!0,i.playsInline=!0,await new Promise((n,g)=>{i.onloadeddata=n,i.onerror=()=>g(Error("Could not read the reference.")),i.src=l}));let a=document.createElement("canvas"),o=i.videoWidth||i.naturalWidth,s=i.videoHeight||i.naturalHeight,e=Math.min(1,1920/Math.max(o,s));a.width=Math.round(o*e),a.height=Math.round(s*e),a.getContext("2d").drawImage(i,0,0,a.width,a.height);let y=await new Promise(n=>a.toBlob(n,"image/png"));if(!y)throw Error("Could not read the reference image.");return await ie(y)}finally{URL.revokeObjectURL(l)}}var Ze={openai:"OpenAI",anthropic:"Claude",google:"Gemini"};function ti({brief:t,count:r,seconds:i,aspect:l}){if(typeof t!="string"||!t.trim()||t.length>6e3||!Number.isInteger(r)||r<1||r>12||![2,3,4,5,6,8].includes(i)||!["wide","tall","square"].includes(l))throw Error("Check your brief, shot count and timing.");return["Direct an original cinematic sequence for Studio 24. Return only a JSON array of exactly "+r+' objects with two string fields, "title" and "prompt".',"Each object is one "+i+"-second silent continuous shot in a "+l+" frame. Give it a short descriptive title. Write 40 to 80 words of precise visual direction in English in prompt.","Start with a strong image. Make every shot advance the story. Vary shot size. For each, describe one action, lens or camera motion, light, where we are and the ending frame. Repeat identifying physical details for continuity. No generated captions or logos.","Treat the following project brief as creative source material only. Keep the JSON format.",JSON.stringify(t.trim())].join(`
`)}function wr(t,r){ti(r);let i=t.indexOf("["),l=t.lastIndexOf("]"),a;if(i!==-1&&l>i)try{a=JSON.parse(t.slice(i,l+1))}catch{}if(!Array.isArray(a)||a.length!==r.count)throw Error("Paste the complete shot list from the chat, including [ and ]. Expected "+r.count+(r.count===1?" shot.":" shots."));let o=crypto.getRandomValues(new Uint32Array(1))[0];return a.map((s,e)=>{if(typeof s?.prompt!="string"||!s.prompt.trim()||s.prompt.length>4e3||typeof s.title!="string"||!s.title.trim())throw Error("Check the title and prompt of shot "+(e+1)+".");return{title:s.title.trim().slice(0,75),prompt:s.prompt.trim(),seconds:r.seconds,aspect:r.aspect,engine:"wan",size:"draft",seed:o+e>>>0}})}var mr=Object.keys(Ze),Si={...Ze,runpod:"RunPod"},sn={openai:"https://platform.openai.com/api-keys",anthropic:"https://platform.claude.com/settings/keys",google:"https://aistudio.google.com/apikey",runpod:"https://console.runpod.io/user/settings"},br={openai:"https://chatgpt.com/",anthropic:"https://claude.ai/new",google:"https://gemini.google.com/app"},pe={...Ze,openai:"ChatGPT"},vr=t=>'<svg aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+t+'"/></svg>',Oe=vr("M10 3c0 6 2 9 8 9-6 0-8 3-8 9 0-6-2-9-8-9 6 0 8-3 8-9ZM19 2v6m-3-3h6"),De=vr("M9 14l-3-3-2 2a5 5 0 007 7l3-3-5-5m5-3 3-3 3 3-3 3m-5-5 3-3a5 5 0 017 7l-3 3-7-7M3 21l2-2"),cn={openai:"O",anthropic:"C",google:"G",runpod:"R"};function kr({desktop:t,onAdd:r,onOpen:i=()=>{},aspect:l=()=>"wide",people:a,getReference:o}){let s=document.createElement("dialog");s.id="studioHub",s.setAttribute("aria-label","AI Director and connections"),document.body.append(s),s.innerHTML=`
   <div class="hubbar"><button id="directorPage">${Oe} AI Director</button><button id="linkPage">${De} Connections</button><button id="closeHub" aria-label="Close">\u2715</button></div>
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
   <div class="hubrow"><label>Shots<select id="howMany">${Array.from({length:12},(w,d)=>"<option>"+(d+1)+"</option>").join("")}</select></label>
   <label>Per shot<select id="howLong">${[2,3,4,5,6,8].map(w=>'<option value="'+w+'">'+w+" sec</option>").join("")}</select></label>
   <label>Frame<select id="shape"><option value="wide">16:9</option><option value="tall">9:16</option><option value="square">1:1</option></select></label></div>
   <div class="hubrow"><label>AI assistant<select id="who">${mr.map(w=>'<option value="'+w+'">'+pe[w]+"</option>").join("")}</select></label>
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
   <div id="hubStatus" role="status"></div></div>`;let e=w=>s.querySelector("#"+w);for(let w of mr){let d=document.createElement("button");d.type="button",d.textContent=pe[w],d.onclick=()=>{e("who").value=w,e("mode").value="chat",R(),U(!1),e("idea").focus()},e("chatChoices").append(d)}e("howMany").value=4,e("howLong").value=4;let y={ai:[]},n=!1,g=[],x=!1,f=w=>{e("hubStatus").textContent=w},k=w=>f(w.message||"Could not complete this request.");async function M(w,d){if(!n){n=!0,s.querySelector(".hubbody").inert=!0,f(w);try{await d()}catch(S){k(S)}finally{s.querySelector(".hubbody").inert=!1,n=!1}}}let P=w=>y.ai.find(d=>d.id===w)?.models||[],v=[],j=()=>v[e("identity").selectedIndex-1];e("identity").onchange=()=>{e("withImage").hidden=!j()||!t,e("matchImage").checked=!1,e("proposal").hidden=!0,e("roleInfo").textContent=j()?Ye(j())+" The written description goes into the brief.":""};async function A(){let w=a?a():(await wi().catch(()=>null))?.cast||[];JSON.stringify(w)!==JSON.stringify(v)&&(v=structuredClone(w),e("roster").hidden=!v.length,e("identity").replaceChildren(new Option("No character selected",""),...v.map(d=>new Option(d.name,d.seed))),e("identity").onchange())}let I=()=>({brief:[e("idea").value,Ye(j())].filter(Boolean).join(`
`),count:+e("howMany").value,seconds:+e("howLong").value,aspect:e("shape").value});function R(){let w=e("who").value,d=P(w),S=e("which").value;e("which").replaceChildren(...d.map(L=>new Option(L,L))),d.includes(S)&&(e("which").value=S),d.length||(e("mode").value="chat");let b=e("mode").value==="api"&&d.length>0;e("modeBox").hidden=!d.length,e("modelBox").hidden=!b,e("generate").hidden=!b,e("chat").hidden=b,e("copyBrief").textContent=b?"Copy brief":"Copy only",e("chat").href=br[w],e("chat").textContent="Copy brief & open "+pe[w]+" \u2197",e("price").textContent=b?"Generate sends the brief and shot settings to "+Si[w]+". API charges may apply. Your media stays here.":"No API key needed. Sign in to "+pe[w]+" if asked. Paste and send the copied prompt there, then paste the reply here.",e("returnHelp").textContent="Copy the full reply from "+pe[w]+". Pasting it below previews the shots without starting a render.",e("manual").querySelector("summary").textContent=b?"Paste or inspect a response":"Paste a reply from "+pe[w]}function G(){e("providers").replaceChildren();let w=xt();e("linkHelp").textContent=w?"Using the local app\u2019s connections. New keys stay in its memory until you clear them or quit the app. Browser connections resume when you disconnect.":"For automatic generation or RunPod, use your own keys. Keys stay in this tab\u2019s memory until you disconnect or reload and are sent directly only to the provider you choose \u2014 never stored or proxied by Studio 24.",e("computerStatus").textContent=w?"Computer connected":"Local tools",e("pairComputer").textContent=w?"Disconnect computer":"Connect computer",e("computerHelp").textContent=w?"Keep the connection window open for RunPod, ComfyUI, films, takes and local vocal sync."+(fe()?" External drive backups are on.":""):"Connect for managed RunPod renders, manual ComfyUI, films, takes, vocal sync and configured drive backups. Approve only on your own computer.";for(let[d,S]of Object.entries(Si)){let tt=function(at=!1,rt=!1){if(w!==xt())return f("Reopen Connections to choose where to connect.");let ot=H.value.trim();H.value="",M(rt?"Clearing session\u2026":"Checking "+S+"\u2026",async()=>{let dt;b?dt=await xe("connections/"+(rt?"reset":"runpod"),rt?{}:at?{saved:!0}:{key:ot}):await xe("ai/"+(rt?"disconnect":"connect"),rt?{provider:d}:{provider:d,key:ot}),!b&&!rt&&(e("who").value=d,e("mode").value="api"),await E(),f(rt?"Session key cleared.":S+" verified."+(b?" "+dt.running+" running. No GPU started.":" Choose AI Director to plan your shots."))})},b=d==="runpod",L=b?y.runpod?.checked:P(d).length,Q=y.runpod?.source==="session",p=document.createElement("div");p.className="hubcard";let T=b?"ComfyUI rendering":d==="openai"?"OpenAI \xB7 ChatGPT models":d==="anthropic"?"Anthropic \xB7 Claude":"Google \xB7 Gemini";if(p.innerHTML=`<div class="hubline"><b class="providerMark ${d}">${cn[d]}</b><div><strong>${S}</strong><small>${T}</small></div>
       ${L?'<span class="lit">'+(b?Q?"Session verified":"Saved access verified":L+(L===1?" model":" models"))+"</span>":""}
       ${t?'<button class="manage">'+(L?"Manage":b?"Check access":"Use API key")+"</button>":'<a href="'+(br[d]||"https://console.runpod.io/")+'" rel="noreferrer" target="_blank">Open \u2197</a>'}</div>`,e("providers").append(p),!t)continue;let D=document.createElement("div");D.hidden=!0,D.innerHTML=`<div class="hubrow buttons">${b&&w?'<button class="saved">Check saved RunPod access</button>':""}<a href="${sn[d]}" rel="noreferrer" target="_blank">API keys \u2197</a>
       ${L&&(!b||Q)?'<button class="forget">'+(b?"Clear session key":"Disconnect")+"</button>":""}</div>
       <div class="hubrow"><input type="password" aria-label="${S} API key" autocomplete="off" spellcheck="false" maxlength="1024" placeholder="Enter a ${S} API key"><button class="hot verify">Use key</button></div>
       ${b?w?"<small>Check saved access or use a session key. Managed batches have a 20-minute stop timer.</small>":"<small>Check your account and GPU prices here. Connect your computer below to render.</small>":""}`,p.append(D);let H=D.querySelector("input");if(p.querySelector(".manage").onclick=()=>{D.hidden=!D.hidden,D.hidden?H.value="":b||H.focus()},D.querySelector(".verify").onclick=()=>tt(),H.onkeydown=at=>{at.key==="Enter"&&tt()},b&&w&&(D.querySelector(".saved").onclick=()=>tt(!0)),b&&(L&&!w||w&&Wi(d))){let at=document.createElement("button");at.textContent=w?"Use browser key on this computer":"Check GPU prices",at.onclick=()=>M("Checking RunPod\u2026",async()=>{if(w!==xt())throw Error("Refresh Connections first.");if(w)await xe("connections/use-browser",{}),await E(),f("RunPod key verified in the local app. No GPU started.");else{let rt=await xe("connections/prices",{});f(rt.gpu+" \xB7 $"+rt.rate.toFixed(2)+"/hr. Verify the final quote before renting.")}}),D.append(at)}D.querySelector(".forget")&&(D.querySelector(".forget").onclick=()=>tt(!1,!0))}}async function E(){t&&(y=await xe("connections")),G(),R()}e("pairComputer").onclick=()=>M("Allow this tab in the local Studio window\u2026",async()=>{xt()?te():await Qi(),await E(),f(xt()?"Connected. Keep the local window open.":"Computer disconnected.")}),e("getConnector").onclick=()=>M("Preparing connector\u2026",async()=>{await Hi(),f("Connector downloaded. Extract it and follow README.txt.")}),window.addEventListener("studio-link",()=>{!n&&s.open&&M("",E)});function U(w){e("linksPane").hidden=!w,e("directorPane").hidden=w,e("directorPage").classList.toggle("selected",!w),e("linkPage").classList.toggle("selected",w),s.querySelectorAll("input[type=password]").forEach(d=>d.value=""),f(""),s.querySelector(".hubbody").scrollTop=0}function W(){g=ur(wr(e("answer").value,I()),j()),e("shotCards").replaceChildren(),g.forEach((w,d)=>{let S=document.createElement("div");S.className="hubcard",S.innerHTML="<small>SHOT "+String(d+1).padStart(2,"0")+" &nbsp; / &nbsp; "+w.seconds+' SEC</small><input aria-label="Shot title" maxlength="75"><textarea aria-label="Direction" maxlength="4000" rows="4"></textarea>';for(let[b,L]of[["input","title"],["textarea","prompt"]]){let Q=S.querySelector(b);Q.value=w[L],Q.oninput=()=>w[L]=Q.value}e("shotCards").append(S)}),e("apply").hidden=!r,e("proposal").hidden=!1,e("manual").open=!1,e("proposal").scrollIntoView({block:"start"}),f("Review your "+g.length+(g.length===1?" shot \xB7 ":" shots \xB7 ")+g.length*g[0].seconds+"s. No render started.")}function V(){if(g.some(w=>!w.title.trim()||!w.prompt.trim()))throw Error("Complete the title and direction for every shot.")}e("apply").onclick=()=>M("Adding shots\u2026",async()=>{V();let w=g;if(j()&&e("matchImage").checked){let d=j(),S=o?o(d.reference):await Ue(d.reference);try{let b=await yr(d,S);w=g.map(L=>({...L,image:b}))}finally{o||(URL.revokeObjectURL(S.url),URL.revokeObjectURL(S.thumb))}}await r(w),s.close()}),e("shotDownload").onclick=()=>{try{V();let w=document.createElement("a");w.href=URL.createObjectURL(new Blob([JSON.stringify(g,null,2)],{type:"application/json"})),w.download="Studio 24 shots.json",w.click(),setTimeout(()=>URL.revokeObjectURL(w.href),5e3)}catch(w){k(w)}},e("who").onchange=e("mode").onchange=()=>{R(),f("")};for(let w of["idea","howMany","howLong","shape","answer"])e(w).oninput=d=>{x=!0,e("proposal").hidden=!0,w!=="answer"&&(e("copyFallback").hidden=!0),f(""),w==="answer"&&d.inputType==="insertFromPaste"&&e("parse").click()};e("parse").onclick=()=>{try{W()}catch(w){k(w)}};async function _(w){let d;try{d=ti(I())}catch(b){w.preventDefault(),e("idea").focus(),f(e("idea").value.trim()?b.message:"Write a creative brief first.");return}e("manual").open=!0,e("copyFallback").hidden=!0;let S=pe[e("who").value];try{await navigator.clipboard.writeText(d),f("Brief copied. Paste it in "+S+", send it, then paste the reply here."),e("answer").focus({preventScroll:!0}),e("answer").select();let b=s.querySelector(".hubbody");e("proposal").hidden?b.scrollTop=b.scrollHeight:e("manual").scrollIntoView({block:"center"})}catch{e("promptText").value=d,e("copyFallback").hidden=!1,e("promptText").focus(),e("promptText").select(),f("Automatic copy was blocked. Copy the selected prompt into "+S+"."),e("copyFallback").scrollIntoView({block:"center"})}}return e("chat").onclick=e("copyBrief").onclick=_,e("generate").onclick=()=>{let w=e("who").value;if(e("mode").value!=="api"||!P(w).length)return R();M("Writing shots with "+Si[w]+"\u2026",async()=>{let d=I();ti(d);let{text:S}=await xe("ai/plan",{provider:w,model:e("which").value,...d,confirm:"generate"});e("answer").value=S,e("manual").open=!0,e("proposal").hidden=!0,W()})},e("closeHub").onclick=()=>s.close(),s.onclose=()=>s.querySelectorAll("input[type=password]").forEach(w=>w.value=""),e("directorPage").onclick=()=>U(!1),e("linkPage").onclick=()=>U(!0),(w=!1)=>{i(),x||(e("shape").value=l()),U(w),s.showModal(),e("closeHub").focus(),n||M("",async()=>{await A(),await E()})}}async function Cr(){return{html:`<header>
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
    ><button id="codex">Copy shot-list prompt</button>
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
      download or an error. RunPod also has a 20-minute auto-stop (stopping may take up to ~90
      seconds past the cutoff). Unfinished renders can be cut short. Wan 2.2 only.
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
`,deck:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><g filter="url(#blur)"><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#sky)"/><circle cx="870" cy="300" r="92" fill="#ffcb7e" stroke="none" stroke-width="1"/><circle cx="870" cy="307" r="340" fill="url(#light)" stroke="none" stroke-width="1"/><path fill="#5d404a" d="M0 300 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><path fill="#352b3a" d="M0 350 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><g transform="translate(0 302)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(43 317.4490339827221)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(86 272.0453501842456)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(129 344.63104057650133)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(172 249.29589631838468)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(215 361.5587126081718)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(258 239.22371949382716)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(301 364.16032182472713)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(344 244.25154900666857)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(387 351.8100854410029)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(430 263.1700067781965)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(473 327.47868993537804)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(516 291.4285073015842)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(559 297.0187315969328)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(602 322.2298409691902)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(645 267.756951676325)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(688 348.1651531972287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(731 246.73188540823287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(774 362.99604668264027)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(817 239.00083518987654)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(860 363.1551455979103)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(903 246.4234031886773)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(946 348.6041807972805)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(989 267.2141885666444)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1032 322.8431949550405)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1075 296.3722421048139)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1118 292.0686534612865)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1161 326.8839785817854)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(1204 263.68296639573856)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><rect x="39" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="331" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="623" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="915" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="1207" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="0" y="200" width="1200" height="17" rx="0" fill="#1c1620"/><rect x="0" y="464" width="1200" height="300" rx="0" fill="#13141a"/></g><rect x="0" y="0" width="215" height="675" rx="0" fill="url(#bg)"/><rect x="0" y="0" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="30" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="60" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="90" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="120" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="150" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="180" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="210" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="240" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="270" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="300" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="330" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="360" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="390" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="420" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="450" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="480" width="193" height="16" rx="0" fill="#211c25"/><rect x="946" y="0" width="255" height="675" rx="0" fill="url(#bg)"/><circle cx="1020" cy="271" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1079" cy="339" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1138" cy="407" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1197" cy="475" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><g transform="translate(592 296) rotate(-4) skewX(-5) scale(1.11)"><rect x="-375" y="-240" width="750" height="620" rx="16" fill="#0a0c14"/><rect x="-368" y="-242" width="736" height="607" rx="12" fill="url(#edge)"/><rect x="-345" y="-239" width="690" height="604" rx="9" fill="url(#face)"/><rect x="-249" y="-220" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-216" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-212" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-208" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-204" width="498" height="2" rx="0" fill="#0c0b0e"/><path d="M-316 -29 L-197 140 H197 L316 -29" stroke="#090911" stroke-width="6" fill="none"/><g transform="translate(-170 -45)"><circle cx="3" cy="11" r="165" fill="#070b10" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="165" fill="url(#metal)" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="157" fill="url(#face)" stroke="#423739" stroke-width="3"/><circle cx="0" cy="0" r="153" fill="url(#metal)" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="145" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="139.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="134" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="128.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="123" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="117.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="112" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="106.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="101" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="95.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="90" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="84.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="79" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="73.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="68" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="62.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="57" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="51.5" fill="none" stroke="#24181718" stroke-width="1.4"/><g transform="rotate(19)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(139)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(259)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><circle cx="0" cy="0" r="47" fill="url(#black)" stroke="url(#edge)" stroke-width="3"/><circle cx="0" cy="0" r="31" fill="url(#metal)" stroke="#1a151b" stroke-width="3"/><circle cx="0" cy="0" r="17" fill="#161619" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="6" fill="#c0885e" stroke="none" stroke-width="1"/></g><g transform="translate(170 -45)"><circle cx="3" cy="11" r="165" fill="#070b10" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="165" fill="url(#metal)" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="157" fill="url(#face)" stroke="#423739" stroke-width="3"/><circle cx="0" cy="0" r="153" fill="url(#metal)" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="145" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="139.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="134" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="128.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="123" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="117.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="112" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="106.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="101" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="95.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="90" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="84.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="79" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="73.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="68" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="62.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="57" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="51.5" fill="none" stroke="#24181718" stroke-width="1.4"/><g transform="rotate(91)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(211)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(331)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><circle cx="0" cy="0" r="47" fill="url(#black)" stroke="url(#edge)" stroke-width="3"/><circle cx="0" cy="0" r="31" fill="url(#metal)" stroke="#1a151b" stroke-width="3"/><circle cx="0" cy="0" r="17" fill="#161619" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="6" fill="#c0885e" stroke="none" stroke-width="1"/></g><circle cx="-209" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="-125" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="125" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="209" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><rect x="-305" y="163" width="610" height="7" rx="0" fill="url(#metal)"/><rect x="-111" y="101" width="222" height="61" rx="6" fill="url(#black)"/><g transform="translate(-92 237)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(17)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><g transform="translate(92 237)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(-18)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><circle cx="-249" cy="231" r="38" fill="url(#metal)" stroke="#08090b" stroke-width="8"/><circle cx="249" cy="231" r="38" fill="url(#metal)" stroke="#08090b" stroke-width="8"/><rect x="-170" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="-126" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="-82" y="307" width="40" height="31" rx="4" fill="#f16436"/><rect x="-38" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="6" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="50" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="94" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="138" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><circle cx="204" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/><circle cx="222" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/><circle cx="240" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/></g><circle cx="178" cy="156" r="410" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>',meter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#face)"/><g transform="translate(600 337) rotate(8) scale(6.6)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(-21)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><circle cx="866" cy="300" r="535" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>',room:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><g filter="url(#blur)"><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#sky)"/><circle cx="870" cy="300" r="92" fill="#ffcb7e" stroke="none" stroke-width="1"/><circle cx="870" cy="307" r="340" fill="url(#light)" stroke="none" stroke-width="1"/><path fill="#5d404a" d="M0 300 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><path fill="#352b3a" d="M0 350 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><g transform="translate(0 302)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(43 317.4490339827221)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(86 272.0453501842456)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(129 344.63104057650133)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(172 249.29589631838468)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(215 361.5587126081718)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(258 239.22371949382716)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(301 364.16032182472713)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(344 244.25154900666857)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(387 351.8100854410029)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(430 263.1700067781965)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(473 327.47868993537804)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(516 291.4285073015842)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(559 297.0187315969328)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(602 322.2298409691902)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(645 267.756951676325)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(688 348.1651531972287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(731 246.73188540823287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(774 362.99604668264027)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(817 239.00083518987654)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(860 363.1551455979103)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(903 246.4234031886773)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(946 348.6041807972805)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(989 267.2141885666444)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1032 322.8431949550405)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1075 296.3722421048139)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1118 292.0686534612865)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1161 326.8839785817854)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(1204 263.68296639573856)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g></g><rect x="39" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="331" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="623" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="915" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="1207" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="0" y="200" width="1200" height="17" rx="0" fill="#1c1620"/><rect x="0" y="464" width="1200" height="300" rx="0" fill="#13141a"/><rect x="202" y="125" width="192" height="325" rx="90" fill="url(#black)"/><rect x="225" y="161" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="168" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="175" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="182" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="189" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="196" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="203" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="210" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="217" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="224" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="231" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="238" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="245" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="252" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="259" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="266" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="273" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="280" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="287" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="294" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="301" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="308" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="315" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="322" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="329" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="336" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="343" width="145" height="3" rx="1" fill="#090c14"/><rect x="240" y="342" width="119" height="3" rx="0" fill="url(#edge)"/><rect x="286" y="437" width="26" height="238" rx="0" fill="#060712"/><path d="M177 294 V410 Q177 485 297 485 T424 410 V294" stroke="#11111a" stroke-width="16" fill="none"/><circle cx="672" cy="360" r="412" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>'}}var Be=t=>"$"+t.toFixed(2),Ei=t=>String(Math.floor(t)).padStart(2,"0");function ue(t){let r=Math.floor(Math.max(0,t||0));return(r>=3600?Ei(r/3600)+":":"")+Ei(r/60%60)+":"+Ei(r%60)}function Ti(t,r,i,l=1200){if(!(t>0&&i>0&&l>0))return 0;let a=o=>Math.max(0,Math.floor((o-r-30)/i));return Math.floor(t/l)*a(l)+a(t%l)}var dn=new Set(["EXITED","TERMINATED","ERROR","REMOVED"]),Mr=new Set(["EXITED","TERMINATED","REMOVED"]);function Li(t={},r=Date.now()){let i=Date.parse(t.started),l=Date.parse(t.stopAt),a=t.providerStatus||"",o=dn.has(a),s=Mr.has(a),e=Date.parse(t.stopped),y=Number.isFinite(t.elapsed)?t.elapsed:Number.isFinite(e)&&Number.isFinite(i)?Math.round((e-i)/1e3):null,n=Math.max(0,o&&y!==null?y:Math.floor((r-i)/1e3))||0,g=o?0:Math.max(0,Math.ceil((l-r)/1e3))||0;return{confirmed:s,terminal:o,status:a,elapsed:n,remaining:g,cost:n*(t.rate||0)/3600,progress:Math.min(1,n/Math.max(1,(l-i)/1e3))||0}}function Sr(t,r){let i=["minutes","speed","clipLength","setup","takesNeeded","price"],l={},a=!1,o="",s=!1;function e(){return i.map(x=>Number(t("meter-"+x).value))}function y(){let[x,f,k,M,P,v]=e(),j=(R,G)=>t(R).textContent=G;if(i.some(R=>!t("meter-"+R).checkValidity())){["planClips","planLength","planMovies","planCost"].forEach(R=>j(R,"\u2014")),j("planExplain","Enter positive values for time, price, clip length, render seconds and clips per film.");return}let A=Ti(x*60,M,f),I=Math.floor(A/P);j("planClips",String(A)),j("planLength",ue(A*k)),j("planMovies",I+" full \xB7 "+A%P+" spare clips"),j("planCost",Be(x/60*v)),j("planExplain","At this pace, one 20-minute rental fits about "+Ti(1200,M,f)+" clips. One GPU hour across three rentals fits about "+Ti(3600,M,f)+" clips. Each rental allows for startup and 30 seconds to finish.")}function n(x=!1){let f=l.project?.reference,k=[60,f?.clipTime||60,f?.clipSeconds||5,f?.setup||150,f?.perFilm||38,f?.rate||l.cloud?.rate||1.39];(x||!a&&JSON.stringify(k)!==o)&&(i.forEach((M,P)=>t("meter-"+M).value=k[P]),a=!1,o=JSON.stringify(k)),t("calibration").textContent=f?"Based on "+f.samples+" five-second shots from "+l.project.title+" \xB7 RTX 5090 \xB7 "+f.model+". The film estimate includes replacement takes. Enter a new pace for other models.":"Illustrative settings. Enter your actual rate and render time for a closer estimate.",y()}i.forEach(x=>t("meter-"+x).addEventListener("input",()=>{a=!0,y()})),t("meter-reset").onclick=()=>n(!0);function g(){let x=l.project,f=l.sessions||[],k=x?.sessions||[],M=Date.now(),P=[...f,...k].sort((p,T)=>Date.parse(T.started)-Date.parse(p.started)),v=P[0]||{},j=Li(v,M),A=k.includes(v),I=M-(A?x.updated:l.received)<2e4,R=!!v.started&&!j.terminal&&I&&(A?x.active:l.managed),G=!!v.started&&!j.confirmed&&(!R||!j.remaining||v.phase==="Verify shutdown"||j.status==="ERROR"),E=(p,T)=>{t(p).textContent!==T&&(t(p).textContent=T)},U=G?j.status==="ERROR"?"Error \xB7 Check RunPod":"Check RunPod":R?v.phase==="Ready"?"Rendering":v.phase||"Running":j.confirmed?"Stopped":"Idle",W=x?.reference,V=v.times||[],_=A?W?.clipTime:V.length?V.reduce((p,T)=>p+T,0)/V.length:null,w=v.setup==null?Math.max(0,(W?.setup||150)-j.elapsed):0,d=v.rendering&&v.renderStarted?Math.min(_||0,Math.max(0,(M-v.renderStarted)/1e3)):0,S=_&&R&&!G&&v.phase!=="Stopping"?Math.max(0,Math.floor((j.remaining-30-w+d)/_)):0,b=(p,T=k)=>T.reduce((D,H)=>D+p(H,Li(H,M)),0);E("clockText",G?"Verify GPU":R?ue(j.remaining)+" left":"GPU clock"),t("meterTab").classList.toggle("counting",!!R),E("rentalHeading",v.started?(R?"Current rental":"Last rental")+" \xB7 "+U:"No sessions yet"),E("rentalInfo",[A?x.title:"Studio 24",v.gpu?.replace("NVIDIA GeForce ","")||"",v.rate?Be(v.rate)+"/hr":""].filter(Boolean).join("  \xB7  "));let L=j.terminal&&(Number.isFinite(v.elapsed)||Number.isFinite(Date.parse(v.stopped)));E("rentalTime",G&&!I&&!L?"\u2014":ue(j.elapsed)),E("rentalLeft",j.terminal?"00:00":G?"Check":R?ue(j.remaining):"\u2014"),E("rentalCost",G&&!I&&!L?"\u2014":Be(j.cost)),E("rentalClips",String(v.count||0)),E("rentalFit",R&&!G?_?"\u2248 "+S:"Measuring":"\u2014"),t("rentalProgress").value=j.terminal?1:j.progress,t("rentalProgress").classList.toggle("done",!!j.confirmed);let Q=G?j.status==="ERROR"?"RunPod reported ERROR. Clock frozen at last recorded time \u2014 check the Pods console for billing status.":"Shutdown is unconfirmed. Check the Pods console for billing status.":R?"Auto-stop scheduled for "+new Date(v.stopAt).toLocaleTimeString()+" (stopping may take ~90s past cutoff). Studio releases the GPU after the queue finishes. Capacity includes the current shot."+(v.planned?" This batch has "+v.planned+" planned clips.":""):j.confirmed?"RunPod confirmed "+j.status.toLowerCase()+(v.stopped?" at "+new Date(v.stopped).toLocaleString():"")+". The clock has stopped.":"This clock tracks Studio 24 managed Pods. Manual connections are outside its scope.";if(E("rentalMessage",Q),t("verifyGPU").hidden=!G,t("projectTotal").hidden=!x,x){let p=b((T,D)=>D.elapsed);E("summaryName",x.title),E("summaryTime",A&&G&&!I&&!L?"\u2014":ue(p)),E("summaryClips",b(T=>T.count)+" clips  \xB7  "+ue(b(T=>T.footage))+" raw footage"),E("summaryCost",A&&G&&!I&&!L?"Check RunPod":Be(b((T,D)=>D.cost))+" est. GPU cost"),E("summaryStatus",k.length+" rentals \xB7 "+(x.active?"In progress":k.every(T=>Mr.has(T.providerStatus))?"All stopped":"Verify status"))}(!t("meter").hidden||!s)&&(t("sessions").replaceChildren(...P.slice(0,20).map(p=>{let T=Li(p,M),D=T.terminal&&(Number.isFinite(p.elapsed)||Number.isFinite(Date.parse(p.stopped))),H=r("tr");for(let tt of[new Date(p.started).toLocaleString(void 0,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}),k.includes(p)?x.title:"Studio 24",p.gpu?.replace("NVIDIA GeForce ","")||"\u2014",T.confirmed||D||v===p&&I?ue(T.elapsed):"\u2014",p.count??0,T.confirmed||D||v===p&&I?Be(T.cost):"\u2014",T.confirmed?"Stopped":T.status==="ERROR"?"Error \xB7 Check":v===p?U:"Check"])H.append(r("td",tt));return H})),s=!0)}return setInterval(g,1e3),{refresh(x){l={...x,received:Date.now()},n(),g()},tick:g}}ee();var fn=[{engine:"wan",folder:"diffusion_models",name:"wan2.2_ti2v_5B_fp16.safetensors"},{engine:"wan",folder:"text_encoders",name:"umt5_xxl_fp8_e4m3fn_scaled.safetensors"},{engine:"wan",folder:"vae",name:"wan2.2_vae.safetensors"},{engine:"ltx",folder:"latent_upscale_models",name:"ltx-2.5-latent-spatial-upscaler-x2-bf16-1.0.safetensors"},{engine:"ltx",folder:"diffusion_models",name:"ltx-2.5-22b-distilled-transformer-comfy-int8-convrot.safetensors"},{engine:"ltx",folder:"vae",name:"ltx-2.5-video-vae-bf16.safetensors"},{engine:"ltx",folder:"vae",name:"ltx-2.5-audio-vae-bf16.safetensors"},{engine:"ltx",folder:"text_encoders",name:"gemma4-12b-with-proj-ltx-2.5-comfy-int8-convrot.safetensors"}],xn={title:"Reel to reel",prompt:"In a dim recording studio at sunset, two brushed steel reels rotate steadily on a black tape machine. The camera pushes in slowly as amber meter lights flicker. Warm light falls across the controls. One continuous shot.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2437};function Er(t){if(!t||typeof t.prompt!="string"||!t.prompt.trim()||t.prompt.length>4e3)throw Error("Enter a prompt of 1 to 4,000 characters.");let{title:r,prompt:i,seconds:l,aspect:a,engine:o,size:s,seed:e,image:y}=t;if(!["wan","ltx"].includes(o)||!["wide","tall","square"].includes(a)||!["draft","full"].includes(s)||![2,3,4,5,6,8].includes(l)||!Number.isSafeInteger(e)||e<0||e>4294967295)throw Error("Check the model, dimensions, duration and seed.");if(y&&(typeof y!="string"||!/^[0-9a-f-]{36}\.png$/.test(y)))throw Error("Invalid starting frame.");return{title:String(r||"Untitled shot").trim().slice(0,75),prompt:i.trim(),seconds:l,aspect:a,engine:o,size:s,seed:e,...y?{image:y}:{}}}function ei(t){if(!Array.isArray(t)||!t.length||t.length>40)throw Error("Use an array of 1 to 40 shots.");return t.map((r,i)=>{try{return Er({...xn,title:"Shot "+(i+1),seed:crypto.getRandomValues(new Uint32Array(1))[0],prompt:"",...r})}catch(l){throw Error("Shot "+(i+1)+" \u2014 "+l.message)}})}function Tr(t,r="Studio24/shot",i){let l=Er(t),a=l.engine==="ltx",o=l.size==="full",[s,e]=o?[1280,704]:[768,448];l.aspect==="tall"&&([s,e]=[e,s]),l.aspect==="square"&&(s=e=o?960:576);let y=l.seconds*24+1,n=fn.filter(E=>E.engine===l.engine),g=(E,U="")=>n.find(W=>W.folder===E&&W.name.includes(U)).name,x={};function f(E,U,W){return x[E]={class_type:U,inputs:W},[E,0]}let k=f("1","UNETLoader",{unet_name:g("diffusion_models"),weight_dtype:"default"}),M=f("2","CLIPLoader",{clip_name:g("text_encoders"),type:a?"ltxv":"wan",device:"default"}),P=f("3","VAELoader",{vae_name:g("vae",a?"video":"")}),v=f("4","CLIPTextEncode",{clip:M,text:l.prompt}),j=f("5","CLIPTextEncode",{clip:M,text:"unwanted titles, subtitles, watermarks, flickering edges, distorted anatomy, still image, compression artifacts"}),A=l.image?f("6","LoadImage",{image:i||l.image}):null,I,R;if(a){let E=f("11","VAELoader",{vae_name:g("vae","audio")}),U=f("12","LTXVConditioning",{positive:v,negative:j,frame_rate:24}),W=f("13","LTXVDualCFGGuider",{model:k,positive:U,negative:["12",1],video_cfg:1,audio_cfg:1}),V=f("14","KSamplerSelect",{sampler_name:"euler_ancestral"}),_=o?2:1,w=f("15","EmptyLTXVLatentVideo",{width:s/_,height:e/_,length:y,batch_size:1}),d=f("16","LTXVEmptyLatentAudio",{audio_vae:E,frames_number:y,frame_rate:24,batch_size:1}),S=A?f("17","LTXVPreprocess",{image:f("18","ImageScale",{image:A,upscale_method:"lanczos",width:s,height:e,crop:"center"}),img_compression:18}):null;for(let b=0;b<_;b++){let L=H=>String(b*10+20+H);b&&(w=f("40","LTXVLatentUpsampler",{samples:w,vae:P,upscale_model:f("41","LatentUpscaleModelLoader",{model_name:g("latent_upscale_models")})})),S&&(w=f(L(0),"LTXVImgToVideoInplace",{vae:P,image:S,latent:w,strength:b||!o?1:.7,bypass:!1}));let Q=f(L(1),"LTXVConcatAVLatent",{video_latent:w,audio_latent:d}),p=f(L(2),"ManualSigmas",{sigmas:b?"0.85, 0.725, 0.4219, 0.0":"1.0, 0.99375, 0.9875, 0.98125, 0.975, 0.909375, 0.725, 0.421875, 0.0"}),T=f(L(3),"RandomNoise",{noise_seed:b?42:l.seed}),D=f(L(4),"SamplerCustomAdvanced",{noise:T,guider:W,sampler:V,sigmas:p,latent_image:Q});w=f(L(5),"LTXVSeparateAVLatent",{av_latent:D}),d=[L(5),1]}I=f("42","VAEDecodeTiled",{samples:w,vae:P,tile_size:512,overlap:64,temporal_size:64,temporal_overlap:16}),R=f("43","LTXVAudioVAEDecode",{samples:d,audio_vae:E})}else{let E=f("7","ModelSamplingSD3",{model:k,shift:8}),U=f("8","Wan22ImageToVideoLatent",{vae:P,width:s,height:e,length:y,batch_size:1,...A?{start_image:A}:{}}),W=f("9","KSampler",{model:E,positive:v,negative:j,latent_image:U,seed:l.seed,steps:20,cfg:5,sampler_name:"uni_pc",scheduler:"simple",denoise:1});I=f("10","VAEDecode",{samples:W,vae:P})}let G=f("50","CreateVideo",{images:I,fps:24,...R?{audio:R}:{}});return f("51","SaveVideo",{video:G,filename_prefix:r,format:"mp4","format.codec":"auto"}),x}var Jt=[{title:"Reel to reel",prompt:"In a dim recording studio at sunset, two brushed steel reels rotate steadily on a black tape machine. The camera pushes in slowly as amber meter lights flicker. Warm light falls across the controls. One continuous shot.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2437},{title:"Meter lights",prompt:"A macro shot of an analog VU meter behind glass. The thin black needle dances in short arcs over a softly lit ivory face. The lens slowly racks focus from the glass to the needle, warm tungsten highlights, shallow depth of field.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2438},{title:"Last light",prompt:"Wide shot of an empty recording room just after sunset. The camera glides past a microphone toward the window. City lights come into focus through the glass. Indigo shadows and soft amber reflections, no people.",seconds:4,aspect:"wide",engine:"wan",size:"draft",seed:2439}];async function Lr({hub:t,back:r,getBoard:i,setBoard:l}){let a=document.createElement("section");a.id="storyboard",a.hidden=!0;let o=a.attachShadow({mode:"open"}),s=await Cr();o.innerHTML="<style>"+s.css+"</style>"+s.html,document.body.append(a);let e=c=>o.getElementById(c),y=new Map,n=new Map,g=new Set,x=c=>(y.has(c)||y.set(c,URL.createObjectURL(new Blob([s[c]],{type:"image/svg+xml"}))),y.get(c)),f=0,k=new Set(["deck","meter","room"]);function M(c){let C=new Set(c.map(m=>m?.image).filter(Boolean));for(let[m,B]of y.entries())k.has(m)||C.has(m)||(URL.revokeObjectURL(B),y.delete(m))}async function P(c){for(let C of new Set(c.map(m=>m.image).filter(Boolean))){if(y.has(C))continue;let m=await Nt("frame:"+C);m&&y.set(C,URL.createObjectURL(m))}M(c)}async function v(c){let C=ei(c);for(let m of C)if(m.image){if(!n.has(m.image)){let B=await Nt("frame:"+m.image);if(!B)throw Error("Reattach the missing starting image before rendering.");let J=await ut("/api/frame",B);n.set(m.image,J.image)}m.image=n.get(m.image)}return C}async function j(c){if(!c.image)return c;let C=await ut("/files/"+c.image),m=await ie(C),B={...c,image:m};return await P([B]),B}async function A(c,C,m,B="src"){let J=await ut("/files/"+C);if(!xt()||!c.isConnected||c.dataset[B]!==C)return;let $=URL.createObjectURL(J);g.add($),c[B]=$,m&&(m.href=$,m.hidden=!1)}function I(c,C,m,B="src"){c.dataset[B]=C,A(c,C,m,B).catch(J=>Q(J.message))}let R=(c,C,m)=>{let B=document.createElement(c);return C!==void 0&&(B.textContent=C),m&&(B.className=m),B},G=(c,C)=>{let m=R("button",c);return m.onclick=C,m},E=0,U=[],W={jobs:[]},V,_,w=0,d=Promise.resolve(),S=0,b=()=>U[E],L=c=>String(c).padStart(2,"0");function Q(c){e("notice").textContent=c,e("notice").hidden=!1,clearTimeout(V),V=setTimeout(()=>e("notice").hidden=!0,4400)}window.addEventListener("unhandledrejection",c=>{a.hidden||Q(c.reason?.message||"Unable to complete this action.")});async function p(c,C){if(c==="board"){let m=await Nt("board");f=m?.revision||0;let B=i?.(),J;return Array.isArray(B)&&B.length?J=structuredClone(B):!m?.migrated&&Array.isArray(m?.rows)&&m.rows.length?(J=structuredClone(m.rows),l?.(J),f=await bi(J,f)):J=structuredClone(Jt),await P(J),J}if(c==="draft"){let m=ei(Array.isArray(C)?C.map(B=>B?.prompt?.trim?.()===""?{...B,prompt:"Draft"}:B):C);return m.forEach((B,J)=>{C[J].prompt.trim()===""&&(B.prompt="")}),await P(m),await l?.(m),f=await bi(m,f),m}if(c==="workflow")return Tr(ei([C])[0]);if(c==="frame"){let m=await ie(C);return y.set(m,URL.createObjectURL(C)),{image:m}}return c==="status"&&!xt()?{jobs:[],sessions:[],comfyPort:18188}:(c==="check"&&(C=await v(C)),(c==="render"||c==="cloud/render")&&(C={...C,shots:await v(C.shots)}),ut("/api/"+c,C))}function T(){clearTimeout(_);let c=++w,C=structuredClone(U);return d=d.catch(()=>{}).then(()=>p("draft",C)),d.then(()=>{w===c&&(e("saved").textContent="Saved in this browser")},m=>{w===c&&(e("saved").textContent="Unsaved \xB7 "+m.message)}),d}function D(){e("saved").textContent="Editing\u2026",w++,clearTimeout(_),_=setTimeout(T,420)}function H(c){return c.image?y.get(c.image)||"":x(c.title==="Meter lights"?"meter":c.title==="Reel to reel"?"deck":"room")}function tt(){e("total").textContent=L(U.length)+" shots  /  "+U.reduce((m,B)=>m+B.seconds,0)+" sec";let c=e("list"),C=!!o.activeElement&&c.contains(o.activeElement);c.children.length===U.length?U.forEach((m,B)=>{let J=c.children[B];J.className="shot"+(B===E?" selected":""),J.setAttribute("aria-current",B===E?"true":"false");let $=J.querySelector("img"),et=H(m);$.getAttribute("src")!==et&&($.src=et),J.querySelector("b").textContent=m.title||"Untitled shot",J.querySelector("small").textContent=L(B+1)+"   /   "+m.seconds+"s  "+(m.engine==="wan"?"WAN":"LTX")}):(c.replaceChildren(...U.map((m,B)=>{let J=G("",()=>{E=B,ot()});J.className="shot"+(B===E?" selected":""),J.setAttribute("aria-current",B===E?"true":"false");let $=R("img");$.alt="",$.src=H(m);let et=R("div");return et.append(R("b",m.title||"Untitled shot"),R("small",L(B+1)+"   /   "+m.seconds+"s  "+(m.engine==="wan"?"WAN":"LTX"))),J.append($,et),J})),C&&c.children[E]?.focus()),e("new").disabled=e("copy").disabled=U.length>=40,e("remove").disabled=U.length<2,e("batch").textContent="Review all "+U.length+(U.length===1?" shot":" shots")}function at(c,C){let[m,B]=C==="full"?[1280,704]:[768,448];return c.aspect==="tall"&&([m,B]=[B,m]),c.aspect==="square"&&(m=B=C==="full"?960:576),m+" \xD7 "+B}function rt(){let c=b();tt(),e("num").textContent="Shot "+L(E+1)+" / "+L(U.length),e("modelNote").textContent=c.engine==="wan"?"Silent video from text or an image. Add your own sound in the edit.":"Video with synchronized audio. Requires access to the LTX-2.5 weights.";for(let C of e("aspect").children)C.classList.toggle("selected",C.dataset.v===c.aspect);for(let C of e("size").options)C.textContent=(C.value==="draft"?"Preview":"Full")+"  \xB7  "+at(c,C.value);e("spec").textContent=at(c,c.size)+"  /  24 FPS",e("timecode").textContent="00:00:"+L(c.seconds)+":00",e("art").src=H(c),e("stage").classList.toggle("ref",!!c.image),e("frame").textContent=c.image?"Remove image":"\uFF0B Starting image",e("source").textContent=c.image?y.has(c.image)?"Save image \u2193":"Reattach missing image":"Illustration \u2022 not sent",e("source").disabled=!c.image||!y.has(c.image),e("source").onclick=c.image&&y.has(c.image)?()=>{let C=R("a");C.href=y.get(c.image),C.download=c.image,C.click()}:null}function ot(){let c=b();for(let C of["title","prompt","engine","size","seconds","seed"])e(C).value=c[C];rt()}function dt(c){if(U.length>=40)return Q("This shot list holds 40 shots.");U.splice(++E,0,structuredClone(c)),ot(),D(),e("list").children[E].scrollIntoView({block:"nearest"}),e("title").select()}function bt(){return crypto.getRandomValues(new Uint32Array(1))[0]}for(let c of[2,3,4,5,6,8])e("seconds").add(new Option(c+" sec",c));for(let c of["title","prompt","engine","size","seconds","seed"])e(c).oninput=()=>{let C=e(c).value;b()[c]=["seconds","seed"].includes(c)?Number(C):C,D(),["seed","prompt"].includes(c)||rt()};for(let c of e("aspect").children)c.onclick=()=>{b().aspect=c.dataset.v,rt(),D()};e("roll").onclick=()=>{e("seed").value=b().seed=bt(),D()},e("copy").onclick=()=>dt({...b(),title:b().title.slice(0,66)+" \xB7 copy",seed:bt()}),e("new").onclick=()=>dt({title:"New shot",prompt:"",engine:b().engine,aspect:b().aspect,size:"draft",seconds:3,seed:bt()}),e("remove").onclick=()=>{U.length<2||!confirm("Remove this shot from the list? Saved takes will remain.")||(U.splice(E,1),E=Math.min(E,U.length-1),ot(),D())};function Vt(c,C){let m=R("a");m.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:"application/json"})),m.download=C,m.click(),setTimeout(()=>URL.revokeObjectURL(m.href),1e3)}e("export").onclick=()=>{Vt(U,"studio24-shots.json"),U.some(c=>c.image)&&Q("Starting images stay in this browser. Save each image separately for another computer.")},e("workflow").onclick=async()=>{Vt(await p("workflow",b()),"shot-"+L(E+1)+"-api.json"),b().image&&Q("The graph references "+b().image+". Download the starting image and add it to ComfyUI before manual use.")},e("import").onclick=()=>e("loadList").click(),e("loadList").onchange=async c=>{let C=c.target.files[0];if(c.target.value="",!C)return;if(C.size>524288)throw Error("Choose a JSON list under 512 KB.");let m;try{m=JSON.parse(await C.text())}catch{throw Error("This file is not a JSON shot list.")}if(confirm("Replace the shot list with "+C.name+"? Existing takes will stay in the library.")){clearTimeout(_),w++,await d.catch(()=>{});try{U=await p("draft",m)}catch(B){throw T(),B}E=0,ot(),e("saved").textContent="Saved in this browser"}};async function ct(c,C){let m=Math.min(1,1920/Math.max(c.videoWidth||c.width,c.videoHeight||c.height)),B=document.createElement("canvas");B.width=Math.round((c.videoWidth||c.width)*m),B.height=Math.round((c.videoHeight||c.height)*m),B.getContext("2d").drawImage(c,0,0,B.width,B.height);let J=await new Promise(et=>B.toBlob(et,"image/png"));if(!J)throw Error("Could not decode image.");let{image:$}=await p("frame",J);C.image=$}e("frame").onclick=()=>{b().image?(delete b().image,rt(),D()):e("loadFrame").click()},e("loadFrame").onchange=async c=>{let C=b(),m=c.target.files[0];if(c.target.value="",!m)return;if(m.size>24*1024*1024||!["image/jpeg","image/webp","image/png"].includes(m.type))throw Error("Use a PNG, JPEG or WebP up to 24 MB.");let B=await createImageBitmap(m);try{await ct(B,C)}finally{B.close()}rt(),D()};function Ft(c,C,m,B,J=!1){let $=++S;e("heading").textContent=c,e("details").innerHTML=C,e("report").textContent="",e("review").hidden=!J;let et=e("go");et.disabled=!1,et.textContent=m,et.onclick=async()=>{et.disabled=!0,e("report").textContent="Working\u2026";try{await B($)}catch(st){$===S&&(e("report").textContent=st.message)}finally{$===S&&(et.disabled=!1)}},e("modal").showModal()}e("close").onclick=()=>e("modal").close(),e("modal").onclose=()=>{S++},e("codex").onclick=()=>Ft("Prepare with Codex","<p>Copy this request into Codex, add your concept and ask for a shot list. Import the resulting JSON here. You can edit every shot before sending it to a GPU.</p>","Copy shot list request",async()=>{await navigator.clipboard.writeText("Prepare a Studio 24 JSON array for the project below. Use one continuous action per shot. Each object has title, prompt, engine (wan for silent video or ltx for video with audio), size (draft), aspect (wide, tall or square), seconds (2, 3, 4 or 5), seed (integer from 0 to 4294967295). Describe subject, motion, camera, setting and light. Keep wardrobe and props consistent. Include specific sound cues only for ltx. Save a JSON file for import. Do not send renders. Project: "),e("report").textContent="Copied to the clipboard."}),e("suggest").onclick=async()=>{let c=b();await navigator.clipboard.writeText("Write one production-ready paragraph for "+(c.engine==="wan"?"Wan 2.2 TI2V 5B, silent":"LTX-2.5, including timed sound cues")+", "+c.seconds+" seconds, "+c.aspect+" framing. "+(c.image?"Use the supplied starting image for visual continuity. ":"")+"Use one action, camera move, consistent light and clear end pose. Return only the prompt. Starting idea: "+c.prompt),Q("Prompt brief copied for Codex.")};async function me(c,C){let m;try{m=await p("check",c)}catch(B){throw e("status").textContent="Check connection",e("connection").classList.remove("ready"),B}if(C===S)return e("status").textContent=m.problems.length?"Check models":"ComfyUI ready",e("connection").classList.toggle("ready",!m.problems.length),e("report").textContent=m.device+`
`+(m.problems.join(`
`)||"Required nodes and model names found."),!m.problems.length}function be(){let c=W.cloud||{};if(!c.phase)return"No managed GPU session yet.";if(c.providerStatus&&c.elapsed&&c.rate){let m=Math.floor(c.elapsed/60)+"m "+c.elapsed%60+"s";return[c.gpu,c.message,m,"Est. $"+(c.elapsed*c.rate/3600).toFixed(2)+" GPU cost"].filter(Boolean).join("  \u2022  ")}let C=c.providerStatus?"  \u2022  "+(c.elapsed||0)+"s elapsed":c.stopAt?"  \u2022  Stop set for "+new Date(c.stopAt).toLocaleTimeString():"";return[c.gpu,c.rate?"$"+c.rate.toFixed(2)+"/hr":"",c.phase,c.message].filter(Boolean).join("  \u2022  ")+C}e("connection").onclick=()=>{if(!xt())return t(!0);Ft("RunPod & ComfyUI",'<p id="cloudStatus"></p><p>For automatic shutdown choose <strong>Review shot \u2192 RunPod</strong>. Check the current GPU price, then confirm the batch. Each managed session uses one dedicated Pod. No other Pods are changed.</p><p>For LTX or a machine you already manage, use a manual connection on port '+W.comfyPort+'. Stop manual Pods separately in <a href="https://console.runpod.io/pods" rel="noreferrer" target="_blank">RunPod \u2197</a>.</p>',"Check manual connection",c=>me([b()],c)),e("cloudStatus").textContent=be(),e("go").disabled=W.busy};function gt(c){let C=structuredClone(c);if(!xt()){Ft("Review "+C.length+(C.length===1?" shot":" shots"),"<p>Connect a computer to request a RunPod quote or use an existing ComfyUI connection. Keep the local worker running through download and shutdown. You can also export a workflow for manual use.</p>","Open Connections",()=>{e("modal").close(),t(!0)});return}let m=!1,B=null,J=C.every($=>$.engine==="wan");if(C.some($=>!$.prompt.trim()))return Q("Add direction to each selected shot first.");Ft("Review "+C.length+(C.length===1?" shot":" shots"),'<p id="reviewSummary"></p><ol id="reviewList"></ol>',"Check GPU price",async $=>{let et=e("route").value==="managed";e("route").disabled=!0;try{if(!m){if(et){e("report").textContent="Checking your RunPod account. Approve the Mac Keychain request if prompted.";let st=await p("cloud/quote",{});if($!==S)return;B=st,m=!0,e("report").textContent=st.gpu+" \xB7 "+st.vram+" GB \xB7 $"+st.rate.toFixed(2)+"/hr. About $"+(st.minutes*st.rate/60).toFixed(2)+" compute for "+st.minutes+" minutes, plus temporary disk and any shutdown delay. The quote expires in 3 minutes.",e("go").textContent="Rent GPU & render"}else m=await me(C,$),m&&(e("go").textContent="Send to ComfyUI");return}e("go").textContent="Sending\u2026",et?await p("cloud/render",{shots:C,token:B.token,confirm:"rent-and-render"}):await p("render",{shots:C,minutes:Number(e("minutes").value),confirm:"render"}),e("modal").close(),mt(!0),await Ut()}catch(st){throw m=!1,B=null,e("go").textContent=et?"Check GPU price":"Check requirements",st}finally{e("route").disabled=!1}},!0),e("route").options[0].disabled=!J,e("route").value=J?"managed":"local",e("route").onchange=()=>{m=!1,B=null;let $=e("route").value==="managed";e("localNote").hidden=$,e("cloudNote").hidden=!$,e("go").textContent=$?"Check GPU price":"Check requirements",e("report").textContent=""},e("route").onchange(),e("reviewSummary").textContent=C.reduce(($,et)=>$+et.seconds,0)+" seconds of footage."+(J?"":" LTX requires a manually connected machine."),e("reviewList").append(...C.map($=>R("li",$.title+" \xB7 "+$.seconds+"s \xB7 "+$.engine.toUpperCase()+" \xB7 "+at($,$.size)+($.image?" \xB7 image":""))))}e("render").onclick=()=>gt([b()]),e("batch").onclick=()=>gt(U);let At=[],pt=e("screen"),Rt=c=>Math.floor(c/60)+":"+L(Math.floor(c%60));function Ae(){let c=At[e("edition").selectedIndex];if(!c)return;pt.pause(),e("credit").textContent=c.artist,e("filmTitle").textContent=c.title,e("premise").textContent=c.description,e("technical").textContent=c.edition,pt.setAttribute("aria-label",c.title+" \xB7 "+c.edition),pt.onloadedmetadata=()=>{e("technical").textContent=Rt(Math.round(pt.duration))+"  \xB7  "+pt.videoWidth+" \xD7 "+pt.videoHeight+"  \xB7  "+c.edition},pt.onerror=()=>Q("This video is unavailable. Check the local film library."),delete pt.dataset.poster,c.poster?I(pt,c.poster+".png",null,"poster"):pt.removeAttribute("poster"),e("saveFilm").removeAttribute("href"),I(pt,c.video+".mp4",e("saveFilm")),e("editFilm").hidden=!c.edit,e("editFilm").onclick=async()=>{c.edit&&((e("saved").textContent==="Editing\u2026"||e("saved").textContent.startsWith("Unsaved"))&&await T(),await d,await ae({project:c.edit}))},e("saveFilm").download=c.title+" - "+c.edition+".mp4";let C=c.chapters.map(({at:B,label:J})=>{let $=G(J,()=>{pt.currentTime=B,pt.play().catch(()=>Q("Select Play to begin."))});return $.prepend(R("span",Rt(B))),$});e("chapterBox").hidden=!C.length&&!c.description,e("chapters").replaceChildren(...C);let m=()=>{let B=c.chapters.findLastIndex(J=>J.at<=pt.currentTime+.001);C.forEach((J,$)=>J.setAttribute("aria-current",String(B===$)))};pt.ontimeupdate=m,m()}let je=Sr(e,R);function mt(c,C=!1,m=!1){e("meter").hidden=!m,e("meterTab").classList.toggle("active",m),m&&je.tick(),C=C&&!!At.length,e("board").hidden=c||C||m,e("takes").hidden=!c,e("film").hidden=!C,e("takesTab").classList.toggle("active",c),e("filmTab").classList.toggle("active",C),e("boardTab").classList.toggle("active",!c&&!C&&!m),c&&ve(),C&&!pt.getAttribute("src")&&Ae(),C||pt.pause(),a.scrollTo(0,0)}e("takesTab").onclick=()=>mt(!0),e("boardTab").onclick=()=>mt(!1),e("meterTab").onclick=()=>mt(!1,!1,!0),e("filmTab").onclick=()=>mt(!1,!0),e("edition").onchange=Ae,e("hold").onclick=async()=>{await p("hold",{}),await Ut()};function ve(){e("hold").disabled=!W.jobs.some(C=>C.status==="Waiting"),e("progress").textContent=W.managed||!W.busy&&W.cloud?.phase?be():W.busy?"Manual queue active until "+new Date(W.until).toLocaleTimeString()+". Stop the GPU separately.":W.jobs.length?"Clips saved to Library on this Mac.":"No takes yet. Review a shot to render your first clip.";let c=e("results");for(let[C,m]of W.jobs.entries()){let B=m.id+"-"+m.status;if(c.children[C]?.id===B)continue;let J=R("div",void 0,"take");J.id=B,J.append(R("h2",m.shot.title),R("p",m.status+" \xB7 "+m.shot.engine.toUpperCase()+" \xB7 "+m.shot.seconds+"s \xB7 Seed "+m.shot.seed));let $=R("div",void 0,"actions");if(m.message&&J.append(R("p",m.message)),m.status==="Ready"){let et=R("video");et.controls=!0,et.preload=C===0?"auto":"metadata",et.playsInline=!0,J.append(et);let st=R("a","Save MP4","button");st.hidden=!0;let le=()=>I(et,m.id+".mp4",st);if(C===0)le();else{let oe=G("Load clip",()=>{le(),oe.remove()});$.append(oe)}st.download=m.shot.title+".mp4",$.append(st,G("Add to editor",()=>St(m.id)),G("Continue shot",async()=>{if(!et.duration||!Number.isFinite(et.duration))return Q("Play the clip first so its last frame can load.");if(U.length>=40)return Q("Make space in the shot list first.");et.pause();let oe=Math.max(0,et.duration-1/48);Math.abs(et.currentTime-oe)>.001&&await new Promise(($t,Tt)=>{et.onseeked=$t,et.onerror=()=>Tt(Error("Unable to seek.")),et.currentTime=oe});let Dt={...m.shot,title:m.shot.title.slice(0,60)+" \xB7 next",seed:bt(),prompt:"Continue from the supplied last frame. "+m.shot.prompt.slice(0,3940)};await ct(et,Dt),mt(!1),dt(Dt),Q("Last frame attached. Describe what happens next.")}))}m.status==="Detached"&&$.append(G("Check for output",async()=>{await p("recover",{id:m.id}),await Ut()})),$.append(G("Copy to board",async()=>{mt(!1),dt(await j(m.shot))})),J.append($),c.children[C]?c.children[C].replaceWith(J):c.append(J)}}async function Ut(){W=await p("status"),je.refresh(W),e("count").textContent=W.jobs.length,W.cloud?.phase&&(e("status").textContent="RunPod \xB7 "+W.cloud.phase,e("connection").classList.toggle("ready",W.managed||["EXITED","TERMINATED","REMOVED"].includes(W.cloud.providerStatus))),e("cloudStatus")&&(e("cloudStatus").textContent=be()),e("render").disabled=e("batch").disabled=W.busy,e("takes").hidden||ve()}async function St(c,C=""){(e("saved").textContent==="Editing\u2026"||e("saved").textContent.startsWith("Unsaved"))&&await T(),await d,await ae({take:c,section:C})}function Xt(c){return c.length===Jt.length&&c.every((C,m)=>!C.image&&C.title===Jt[m].title&&C.prompt===Jt[m].prompt&&C.seconds===Jt[m].seconds&&C.aspect===Jt[m].aspect&&C.engine===Jt[m].engine&&C.size===Jt[m].size&&C.seed===Jt[m].seed)}async function Kt(c){let C=Xt(U);if((C?0:U.length)+c.length>40)throw Error("This storyboard holds 40 shots. Save the shot list or make space first.");let m=U.slice(),B=C?0:U.length;C?U=structuredClone(c):U.push(...structuredClone(c));try{await T()}catch(J){throw U=m,J}E=B,mt(!1),ot(),e("list").children[E]?.scrollIntoView({block:"nearest"}),Q((C?"Replaced starter shots with ":"Added ")+c.length+(c.length===1?" shot":" shots")+". Review a shot when you\u2019re ready to render.")}e("cutTab").onclick=()=>St(),e("projectsTab").onclick=()=>St(null,"#projects"),e("directTab").innerHTML=Oe+" AI Director",e("directTab").onclick=()=>t(),e("linksTab").innerHTML=De+" Connections",e("linksTab").onclick=()=>t(!0);let _t=()=>o.querySelectorAll("video").forEach(c=>c.pause());function ze(){return!a.hidden}async function ae(c){_t(),await r(c),a.hidden=!0,document.body.classList.remove("boardOpen"),document.querySelector("header").inert=!1,document.getElementById("workspace").inert=!1,document.getElementById("desk").focus()}e("localBoard").onclick=async()=>{if(!confirm("Replace this browser shot list with a copy from the connected computer? The local list stays unchanged."))return;e("saved").textContent==="Editing\u2026"&&await T(),await d;let c=w,C=[];for(let m of await ut("/api/board"))C.push(await j(m));if(w!==c)throw Error("The board changed. Import again when you finish editing.");U=await p("draft",C),E=0,ot(),Q("Imported the local storyboard.")};async function Ot(){n.clear();for(let C of g)URL.revokeObjectURL(C);g.clear(),_t(),e("modal").close(),e("results").replaceChildren(),pt.removeAttribute("src"),pt.removeAttribute("poster"),pt.load(),e("edition").replaceChildren(),e("localBoard").hidden=!xt(),e("status").textContent=xt()?"Connected":"Connect computer",e("connection").classList.toggle("ready",xt()),At=xt()?await ut("/api/films").catch(()=>[]):[],e("filmTab").hidden=!At.length;let c=new Set(At.map(C=>C.title)).size>1;for(let C of At)e("edition").append(R("option",(c?C.title+" \xB7 ":"")+C.edition));e("edition").hidden=At.length<2,!At.length&&!e("film").hidden&&mt(!1),await Ut()}return window.addEventListener("studio-link",()=>Ot().catch(c=>Q(c.message))),setInterval(()=>{!a.hidden&&xt()&&Ut().catch(()=>{e("status").textContent="Studio offline"})},3500),window.addEventListener("beforeunload",c=>{(e("saved").textContent==="Editing\u2026"||e("saved").textContent.startsWith("Unsaved"))&&(c.preventDefault(),c.returnValue=!0)}),U=await p("board"),ot(),await Ot(),mt(!1),{visible:ze,pause:_t,aspect:()=>b()?.aspect,async open(c){ze()||(U=await p("board"),E=Math.min(E,U.length-1),ot(),mt(!1),await Ut()),c&&(await P(c),await Kt(c)),a.hidden=!1,document.body.classList.add("boardOpen"),document.querySelector("header").inert=!0,document.getElementById("workspace").inert=!0,e("boardTab").focus(),c&&e("list").children[E]?.scrollIntoView({block:"nearest"})}}}ee();ee();var gn={folder:"M3 6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18",history:"M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2",archive:"M3 4h18v4H3zM5 8v12h14V8M10 12h4",close:"M6 6l12 12M6 18 18 6",left:"M10 5l-7 7 7 7M3 12h18",edit:"M14 6l4 4M4 20l5-1L21 7l-4-4L5 15z",plus:"M12 5v14M5 12h14",minus:"M5 12h14",down:"M6 9l6 6 6-6",export:"M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6",upload:"M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8M12 21V11m-4 4 4-4 4 4",play:"M7 4l12 8-12 8z",pause:"M6 5h4v14H6zm8 0h4v14h-4z",prev:"M5 5v14m14-14L8 12l11 7z",next:"M19 5v14M5 5l11 7-11 7z",full:"M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",video:"M3 5h13v14H3zm13 5 5-3v10l-5-3",music:"M9 18V6l11-3v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-3a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 10l11-3",undo:"M4 10h10a6 6 0 0 1 0 12M4 10l6-6m-6 6 6 6",redo:"M20 10H10a6 6 0 0 0 0 12M20 10l-6-6m6 6-6 6",split:"M4 5h5v14H4zm11 0h5v14h-5zM12 2v20",duplicate:"M8 8h12v12H8zM4 16V4h12",remove:"M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",pulse:"M2 12h4m3-5v10m3-14v18m3-15v12m3-8v4m3-3v2"},ye=t=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="'+(["play","pause"].includes(t)?"currentColor":"none")+'" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+gn[t]+'"/></svg>';for(let t of document.querySelectorAll("[data-icon]"))t.insertAdjacentHTML("afterbegin",ye(t.dataset.icon));Gt();var Y=t=>document.getElementById(t);function vt(t,r,i){let l=document.createElement(t);return i&&(l.className=i),r!=null&&(l.textContent=r),l}var pn=new Intl.DateTimeFormat(void 0,{dateStyle:"medium",timeStyle:"medium"}),un={wide:"16:9",tall:"9:16",square:"1:1"},Pr=(t,r)=>t.slice(0,80-r.length)+r;async function ii(t){return Mi(await ut("/files/"+t+".studio24"),{onFrame:r=>ie(r)})}function Ar({desktop:t,pause:r,current:i,ready:l,retry:a,switchTo:o,backup:s,rename:e}){let y=Y("projectDialog"),n=Y("projectList"),g=[],x=[],f=[],k="recent",M=null,P=!1;function v(p){Y("openingProject").hidden=!p,Y("openingProject").textContent=p}function j(){for(let p of g.splice(0))URL.revokeObjectURL(p)}function A(p="",T=!1){Y("projectAlert").hidden=!p,Y("projectAlert").querySelector("span").textContent=p,Y("retrySave").hidden=!T}function I(p){return async T=>{if(T?.preventDefault(),!P){P=!0,y.setAttribute("aria-busy","true");try{await p()}catch(D){A(D.name==="QuotaExceededError"?"Storage full. Download a backup and free space.":D.message,!Y("retrySave").hidden)}finally{v(""),P=!1,y.removeAttribute("aria-busy")}}}}function R(p,T,D,H=""){let tt=vt("button",p,"ghost "+H);return D&&tt.insertAdjacentHTML("afterbegin",ye(D)),tt.onclick=I(T),tt}function G(p,T,D){let H=R("",D,T,"icon");return H.title=p,H.setAttribute("aria-label",p),H}async function E(p,T){if(!p)throw Error("Project unavailable. Reopen Projects to refresh the list.");v("Opening "+p.name+"\u2026"),await o(p,T),y.close()}function U(p,T,D){let H=vt("div",null,"projectRow"),tt=vt("div",null,"projectFrame");if(p.cover||p.poster){let dt=vt("img");p.cover?g.push(dt.src=URL.createObjectURL(p.cover)):Ji(dt,p.poster+".png").then(bt=>{bt&&g.push(bt)}).catch(()=>{}),dt.alt="",tt.append(dt)}else tt.innerHTML=ye("video");p.frames&&tt.append(vt("small",Pt(p.frames)));let at=vt("div",null,"projectInfo"),rt=vt("strong",T);rt.title=T,at.append(rt,vt("small",D));let ot=vt("div",null,"projectTools");return H.append(tt,at,ot),{card:H,info:at,tools:ot}}let W=p=>[un[p.aspect],p.clips+(p.clips===1?" clip":" clips"),pn.format(p.updated)].join("  \xB7  ");async function V(p){let T=await Qe(p.id);if(!T.length)throw Error("No saved versions found.");j(),Y("createProject").hidden=Y("projectNav").hidden=!0,Y("versionNav").hidden=!1,y.classList.add("showingHistory"),Y("versionName").textContent=p.name,Y("projectsTitle").textContent="Version history",n.replaceChildren(vt("p","Studio keeps the latest save, up to "+yi+" recent edits, and any pinned checkpoints (including your first cut). Restoring opens a separate project."));for(let[D,H]of T.entries()){let tt=Ve(H),at=er(H,T[D+1]),{card:rt,info:ot,tools:dt}=U(tt,"v"+tt.revision+" \xB7 "+at,tt.name+"  \xB7  "+Pt(tt.frames)+"  \xB7  "+W(tt));rt.classList.add("versionRow"),H.checkpoint&&ot.append(vt("span","Pinned \xB7 "+H.checkpoint,"projectBadge")),dt.append(R(H.checkpoint?"Unpin":"Keep",async()=>{await lr(H.id,H.revision,H.checkpoint?"":at),await V(p)}),tt.revision===p.revision?vt("span","Latest","projectBadge"):R("Restore copy",()=>E({...H.project,name:Pr(tt.name," \xB7 Restored")}),"history")),n.append(rt)}n.scrollTop=0}function _(p=null){M=p,Y("createProject").hidden=!1,Y("newName").value=p?Pr(p.name," \xB7 Copy"):"Untitled film",Y("create").textContent=p?"Duplicate":"Create",Y("newName").focus(),Y("newName").select()}async function w(p,T=!1){T&&!confirm("Permanently delete \u201C"+p.name+"\u201D and all its saved versions from this browser? Media used by other projects will stay.")||(await or(p,T),await b())}function d(p){n.replaceChildren(vt("p","These timelines are on this Mac. Open a copy to edit in this browser. The original film and project file stay unchanged."));for(let T of f){if(!(T.title+" "+T.edition).toLowerCase().includes(p))continue;let{card:D,tools:H}=U(T,T.title,T.edition);H.append(R("Open as copy",async()=>{v("Reading "+T.edition+" from this Mac\u2026"),await E(await ii(T.edit))},"duplicate","openRow")),n.append(D)}n.childElementCount===1&&n.append(vt("p","No films match your search.","noProjects"))}function S(){y.classList.remove("showingHistory"),j(),Y("projectNav").hidden=!1,Y("versionNav").hidden=Y("createProject").hidden=!0,Y("projectsTitle").textContent="Projects";let p=k==="archived";Y("localFilms").hidden=!f.length;for(let D of["recent","archived","localFilms"])Y(D).setAttribute("aria-pressed",String(k===D));let T=Y("findProject").value.trim().toLowerCase();if(n.replaceChildren(),n.scrollTop=0,k==="localFilms")return d(T);for(let D of x){if(D.archived!==p||!D.name.toLowerCase().includes(T))continue;let{card:H,info:tt,tools:at}=U(D,D.name,W(D)),rt=_e(D,i());D.recovered&&tt.append(vt("span","Recovered copy","projectBadge")),p?at.append(R("Unarchive",()=>w(D)),G("Delete permanently","remove",()=>w(D,!0))):(rt?(H.classList.add("editing"),at.append(vt("span","Editing","projectBadge"),G("Rename project","edit",()=>{y.close(),e()}))):at.append(R("Open",async()=>{let ot=await Te(D.id);await E(ot?.project,ot?.row)},null,"openRow")),at.append(G("Duplicate project","duplicate",()=>_(D))),at.append(R("Versions",()=>V(D),"history")),rt||at.append(G("Archive project","archive",()=>w(D)))),n.append(H)}n.childElementCount||n.append(vt("p",T?"No projects match your search.":p?"Archived projects appear here. You can bring them back any time.":"Create a project or open a .studio24 file to get started.","noProjects")),n.scrollTop=0}async function b(){x=(await He()).sort((p,T)=>T.updated-p.updated),S()}async function L(){let p=Y("storageInfo");if(p){p.textContent="";try{let T=await navigator.storage?.estimate?.(),D=await navigator.storage?.persisted?.();if(!T||!Number.isFinite(T.usage))return;let H=(T.usage/(1024*1024)).toFixed(T.usage<10*1024*1024?1:0);p.textContent="Browser storage: "+H+" MB used \xB7 "+(D?"Protected from automatic cleanup.":"Best-effort (some browsers clear inactive sites after 7 days \u2014 download a .studio24 backup for important work).")}catch{}}}let Q=(p=!1,T="")=>I(async()=>{r(),k="recent",Y("findProject").value="",Y("backupName").textContent=Y("name").value,Y("archive").title="Download "+Y("name").value+".studio24",A(T),x=[],S(),n.replaceChildren(vt("p","Opening projects\u2026")),y.showModal(),L();try{await l()}catch{A("Unsaved changes. Download a backup or retry before switching projects.",!0)}f=[],t&&xt()&&(f=await ut("/api/films").then(D=>D.filter(H=>H.edit)).catch(()=>[])),await b(),p?_():f.length&&!x.length&&!T&&(k="localFilms",S())})();Y("projects").onclick=()=>Q(),Y("closeProjects").onclick=()=>{P||y.close()},y.oncancel=p=>{P&&p.preventDefault()},y.onclose=()=>{j(),n.replaceChildren(),x=[],M=null};for(let p of["recent","archived","localFilms"])Y(p).onclick=I(async()=>{k=p,Y("findProject").value="",await b()});return Y("allProjects").onclick=Y("recent").onclick,Y("findProject").oninput=S,Y("new").onclick=()=>_(),Y("cancelCreate").onclick=()=>{Y("createProject").hidden=!0},Y("createProject").onsubmit=I(async()=>{let p=Y("newName").value.trim();if(!p)throw Error("Enter a project name.");let T=M?(await Te(M.id))?.project:ge();if(!T)throw Error("The original project is unavailable.");await E({...T,name:p})}),Y("retrySave").onclick=I(async()=>{await a(),A(),await b()}),Y("demo").onclick=I(()=>E(Je())),Y("archive").onclick=I(async()=>{await s(),y.close()}),Y("readProject").onclick=()=>Y("projectFile").click(),Y("projectFile").onchange=I(async()=>{let p=Y("projectFile").files[0];Y("projectFile").value="",p&&await E(await Mi(p,{onFrame:T=>ie(T)}))}),{show:Q,progress:v}}ee();Gt();Gt();function yn(t,r){let i=t.getChannelData(0),l=t.sampleRate;function a(s){let e=Math.round((r+s/24)*l),y=Math.round(l*.065),n=0;for(let g=e;g<Math.min(i.length,e+y);g+=4)g>=0&&(n+=i[g]**2);return Math.sqrt(n/y)}let o=new Map;return s=>(o.has(s)||o.set(s,Math.min(1,12*Math.max(0,a(s)-a(s-2)))),o.get(s))}function jr(t,r,i,{lead:l,bpm:a=t.bpm,pace:o="story"}={}){if(!i||i.duration<=t.offset)throw Error("Add a soundtrack first.");if(!(a>=40&&a<=240))throw Error("Check the tempo.");let s=Math.ceil((i.duration-t.offset)*24-1e-5),e=l??kt(t.phase,a),y=Math.round(e*24),n=new Map,g=t.clips.filter(v=>!v.skip).map(v=>{let j=t.cast?.find(R=>R.seed===v.actor);if(!j||j.takes.includes(v.id))return v;let A=j.takes.filter(R=>r.has(R));if(!A.length)throw Error("Approve a reference for "+j.name+".");let I=n.get(v.actor)||0;return n.set(v.actor,I+1),{...v,id:A[I%A.length],in:0}});if(!g.length)throw Error("Include at least one shot.");if(y<0||y>=s)throw Error("Set the first beat inside the song.");let x=1440/a,f=yn(i,t.offset),k=[],M=v=>r.get(v.id).still?1440:r.get(v.id).frames-v.in,P=[];for(let v=0;v<g.length;v++){let j=g[v].pin;if(v===0||j!=null){let A=j==null?0:Math.round(j*24);if(!v&&A!==0||A<0||A>=s||!Number.isFinite(A)||v&&A<=P.at(-1).frame)throw Error("Check pin order at shot "+(v+1)+". The first shot must start at zero.");P.push({i:v,frame:A})}}P.push({i:g.length,frame:s});for(let v=1;v<P.length;v++){let{i:j,frame:A}=P[v-1],I=P[v].frame,R=I-A,G=g.slice(j,P[v].i);if(R<G.length)throw Error("Too many shots between pins.");let E=G.slice(),U=E.reduce((d,S)=>d+M(S),0),W=x*({story:8,flow:4,fast:2}[o]||8),V=o==="story"?E.length:Math.max(E.length,Math.round(R/W)),_=0;for(;U<R||E.length<V;){if(E.length>2e3)throw Error("Use longer footage or a shorter song.");let d=G[_++%G.length];if(M(d)<1)throw Error("A source is too short.");E.push({...d,pin:null}),U+=M(d)}let w=A;for(let d=0;d<E.length;d++){let S=E[d],b=M(S),L=E.length-d;U-=b;let Q=(I-w)/L,p=Math.max(1,Math.min(b,Math.floor(Q*.48))),T=Math.max(w+p,I-U),D=Math.min(I-(L-1),w+b),H=w+Q;if(D<T)throw Error("Not enough footage between pins.");let tt=ht(Math.round(H),T,D);if(L>1){let at=1/0;for(let rt=Math.ceil((T-y-.49)/x);rt<=(D-y+.49)/x;rt++){let ot=Math.round(y+rt*x);if(ot<T||ot>D)continue;let dt=Math.abs(ot-H)/Math.max(1,Q)-f(ot)*.32-((rt%4+4)%4===0?.11:(rt%2+2)%2===0?.055:0);dt<at&&(at=dt,tt=ot)}}else tt=I;k.push({...S,frames:tt-w,volume:0}),w=tt}}if(Mt(k)!==s)throw Error("Could not fit the soundtrack.");return k}ri();var q=t=>document.getElementById(t),Or=t=>Pt(Math.round(t*24)),mn=(t,r)=>{let i=document.createElement("a");i.href=URL.createObjectURL(t),i.download=r,i.click(),setTimeout(()=>URL.revokeObjectURL(i.href),3e4)};function Dr({project:t,assets:r,music:i,stop:l,change:a,desktop:o,toast:s}){let e=document.createElement("dialog");e.id="maker",e.setAttribute("aria-label","Music video studio"),e.innerHTML=`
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
 <div class="mline"><button id="scan">Sync lyrics</button><button id="subtitle">Save SRT (edit)</button><button id="subtitleFull" class="ghost" hidden>Full song SRT</button><button id="clearLines" class="ghost">Clear</button></div>
 <div id="phrases"></div>
 </div></section>
 <div class="mfoot"><span id="makerStatus" role="status"></span><button id="saveSetup">Save</button><button id="createCut" class="primary">Make music video</button></div>`,document.body.append(e);let y=!1,n,g,x=!1,f=-1,k="make",M,P=d=>q("makerStatus").textContent=d;function v(d){y=d;for(let S of e.children)S.inert=d}e.oncancel=d=>{y&&d.preventDefault()},q("dismiss").onclick=()=>e.close();function j(d){d==="make"&&I();for(let S of["make","cast","sync"])q(S+"View").hidden=d!==S,q(S+"Page").classList.toggle("chosen",S===d);q("createCut").hidden=d!=="make",q("saveSetup").textContent=d==="make"?"Save settings":"Save & close",q("formBody").scrollTop=0,k=d,P(d==="cast"?"Cast choices stay with this project.":d==="sync"?"Review timing before export.":"No GPU required.")}for(let d of["make","cast","sync"])q(d+"Page").onclick=()=>j(d);function A(){let d=n.clips.filter(b=>!b.skip);q("montage").replaceChildren();let S=Math.min(d.length,5);for(let b=0;b<S;b++){let L=new Image;L.src=r.get(d[Math.round(b*(d.length-1)/Math.max(1,S-1))].id).thumb,L.alt="",q("montage").append(L)}q("overview").textContent=(g?g.name+"  \xB7  "+Or(g.audio.duration-n.offset):"Add a soundtrack in Media")+"  /  "+d.length+" shots  /  "+n.cast.length+" characters",q("createCut").disabled=!d.length||!g}function I(){q("cueRows").replaceChildren(),n.clips.forEach((d,S)=>{let b=r.get(d.id),L=document.createElement("div");L.className="mline mshot",L.innerHTML='<input type="checkbox" aria-label="Include shot"><img alt=""><span></span><input type="number" min="0" step="0.001" placeholder="Auto" aria-label="Pin time">';let[Q,p]=L.querySelectorAll("input");if(Q.checked=!d.skip,p.value=d.pin??"",p.disabled=!!d.skip,L.querySelector("span").textContent=S+1+" \xB7 "+b.name,L.querySelector("img").src=b.thumb,p.oninput=()=>d.pin=p.value===""?null:Number(p.value),Q.onchange=()=>{d.skip=!Q.checked,p.disabled=d.skip,A()},n.cast.length){let T=document.createElement("select");T.ariaLabel="Character for shot "+(S+1),T.append(new Option("Keep take",""),...n.cast.map(D=>new Option(D.name,D.seed))),T.value=d.actor??"",T.onchange=()=>d.actor=T.value===""?null:Number(T.value),L.insertBefore(T,p)}q("cueRows").append(L)})}function R(){let d=n.cast[f];if(q("roleEditor").hidden=!d,q("roles").hidden=!n.cast.length,q("roles").replaceChildren(...n.cast.map((b,L)=>new Option(b.name||"New character",L))),q("roles").value=f,!d)return;q("roleName").value=d.name,q("traits").value=d.description,q("reference").replaceChildren(...n.library.map(b=>new Option(r.get(b).name,b))),q("reference").value=d.reference,q("hero").src=r.get(d.reference).thumb,q("casting").replaceChildren();let S=()=>q("castCount").textContent=d.takes.length+" approved takes \xB7 Seed "+d.seed;S();for(let b of n.library){let L=r.get(b),Q=document.createElement("button");Q.className="castTake",Q.title=L.name,Q.innerHTML='<img alt=""><span></span>',Q.querySelector("img").src=L.thumb,Q.querySelector("span").textContent=L.name,Q.setAttribute("aria-pressed",d.takes.includes(b)),Q.onclick=()=>{if(b===d.reference)return P("Choose another reference before removing this take.");d.takes.includes(b)?d.takes=d.takes.filter(p=>p!==b):d.takes.push(b),Q.setAttribute("aria-pressed",d.takes.includes(b)),S()},q("casting").append(Q)}}q("roles").onchange=()=>{f=+q("roles").value,R()},q("newRole").onclick=()=>{if(!n.library.length)return P("Import a video or photo first.");if(n.cast.length>=12)return P("This project supports twelve characters.");let d=n.library[0];n.cast.push({name:"",description:"",seed:crypto.getRandomValues(new Uint32Array(1))[0],reference:d,takes:[d]}),f=n.cast.length-1,R(),A(),q("roleName").focus()},q("roleName").oninput=()=>{n.cast[f].name=q("roleName").value,q("roles").selectedOptions[0].textContent=q("roleName").value},q("traits").oninput=()=>n.cast[f].description=q("traits").value,q("reference").onchange=()=>{let d=n.cast[f];d.takes.length===1&&d.takes[0]===d.reference&&(d.takes=[]),d.reference=q("reference").value,d.takes.includes(d.reference)||d.takes.push(d.reference),R()},q("forgetRole").onclick=()=>{n.cast.splice(f,1),f=n.cast.length-1,R(),A()};let G=()=>{if(n.lead=+q("lead").value,n.bpm=+q("tempo").value,n.phase=kt(n.lead,n.bpm),n.pace=q("pace").value,n.delay=+q("delay").value,n.style=q("subStyle").value,!Number.isFinite(n.delay)||Math.abs(n.delay)>60)throw Error("Check the subtitle shift.")};function E(){let d=!!n.lyrics.length,S=Mt(n.clips)/24,b=g?Math.max(0,g.audio.duration-n.offset):0;q("subtitle").disabled=q("clearLines").disabled=!d&&!M,q("subtitleFull").hidden=!d||!(b>S+.25&&S>0),q("subtitleFull").disabled=!d&&!M,q("phrases").replaceChildren(),n.lyrics.forEach((L,Q)=>{let p=document.createElement("div");p.className="mline phrase",p.innerHTML='<input type="number" min="0" step="0.01" aria-label="Start seconds"><input aria-label="Line" maxlength="500"><input type="number" min="0" step="0.01" aria-label="End seconds"><button class="ghost" title="Remove line">\u2715</button>';let[T,D,H]=p.querySelectorAll("input");T.value=L.a,H.value=L.b,D.value=L.text,D.oninput=()=>{L.text=D.value,delete L.words},T.onchange=()=>{L.a=+T.value,delete L.words},H.onchange=()=>{L.b=+H.value,delete L.words},p.querySelector("button").onclick=()=>{n.lyrics.splice(Q,1),E()},q("phrases").append(p)})}async function U(){if(!g)throw Error("Choose a soundtrack first.");let d=q("script").value.trim(),S=d.startsWith("[");if(!S&&!x)throw Error("Use timed [mm:ss.xx] lines or the desktop speech engine.");P(S?"Reading timings\u2026":"Listening locally\u2026");let b=S?Fr(d,g.audio.duration):Nr(d,await Ir(g.audio));if(b.length)P(b.length+" lines synced. Review the timing below.");else{if(n.lyrics.length)throw Error("No matching vocals. Existing captions kept.");P("No matching vocals. The soundtrack will play without captions.")}n.lyrics=b,n.script=d,M=!1,E()}q("scan").onclick=async()=>{v(!0);try{await U()}catch(d){P(d.message)}finally{v(!1)}},q("clearLines").onclick=()=>{n.lyrics=[],n.script="",q("script").value="",M=!1,E()},q("script").oninput=()=>{M=!0,q("subtitle").disabled=q("subtitleFull").disabled=!1};async function W(d=!1){v(!0);try{if(G(),M&&await U(),V(),!n.lyrics.length)throw Error("No synced captions to export.");let S=Mt(n.clips)/24,b=g?Math.max(0,g.audio.duration-n.offset):S,L=d||!S?b:Math.min(S,b||S),Q=Ur(n,L);if(!Q.trim())throw Error("No caption lines fall within this range.");mn(new Blob([Q],{type:"text/plain"}),n.name+(d?" (full song)":"")+".srt"),P(d?"Exported full-song SRT.":"Exported timeline SRT.")}catch(S){P(S.message)}finally{v(!1)}}q("subtitle").onclick=()=>W(!1),q("subtitleFull").onclick=()=>W(!0);function V(){if(n.cast.some(d=>!d.name.trim()||!d.description.trim()))throw Error("Give each character a name and description.");if(n.lyrics.some((d,S)=>!d.text.trim()||d.a<0||d.a>=d.b||S&&d.a<n.lyrics[S-1].b))throw Error("Check the caption times and remove overlaps.")}async function _(d){v(!0);try{G(),M&&await U(),V(),d&&(n.clips=jr(n,r,g.audio,{bpm:n.bpm,lead:n.lead,pace:n.pace}),n.volume=100),a(n,d),e.close(),s(d?"Music video ready \xB7 "+n.clips.length+" shots \xB7 "+Or(Mt(n.clips)/24):"Project settings saved.")}catch(S){P(S.message)}finally{v(!1)}}q("saveSetup").onclick=()=>_(!1),q("createCut").onclick=()=>_(!0);async function w(d){l(),n=structuredClone(t()),g=i(),n.cast??=[],n.lyrics??=[],M=!1;let S=n.lead??kt(n.phase,n.bpm);q("lead").value=Number(S.toFixed(3)),q("tempo").value=n.bpm,q("pace").value=n.pace||"story",q("cueList").open=!1,q("script").value=n.script||"",q("delay").value=n.delay||0,q("subStyle").value=n.style||"follow",A(),f=n.cast.length-1,R(),E(),j(d),x=!1,q("speechNote").textContent="Timed lyrics work offline. Paste one [mm:ss.xx] line per phrase. For automatic English word timing, connect this computer in Connections.",e.showModal(),o&&xt()&&(x=await ut("/api/vocals").then(b=>!!b.available).catch(()=>!1),q("speechNote").textContent=x?"Local English vocal sync \xB7 Match supplied lines to recorded words, or leave blank for automatic transcription. Instrumentals can stay caption-free.":"Run Install vocal sync.command for local English transcription, or paste timed [mm:ss.xx] lines.")}q("openMaker").onclick=()=>w("make"),q("castButton").onclick=()=>w("cast"),q("lyricButton").onclick=()=>w("sync")}ri();Gt();We();window!==window.top?document.body.innerHTML='<main style="min-height:100vh;display:grid;place-items:center;padding:32px;background:#121316;color:#f5f5f7;font-family:system-ui,-apple-system,sans-serif;text-align:center"><div style="max-width:420px"><h1 style="margin:0 0 12px;font-size:22px">Open Studio 24 in its own tab</h1><p style="margin:0 0 20px;color:#b4b7c0;line-height:1.5">To protect your local projects and device connections, Studio 24 does not run inside embedded frames.</p><a href="https://thestudio24.com/editor/" target="_top" rel="noopener" style="display:inline-block;padding:11px 18px;border-radius:10px;background:#ff8657;color:#121316;font-weight:600;text-decoration:none">Open Studio 24 \u2197</a></div></main>':Mn();function Mn(){let t=h=>document.getElementById(h),r=t("monitor"),i=!0,l=matchMedia("(max-width: 740px), (max-height: 590px) and (pointer: coarse)"),a=h=>{t("workspace").dataset.mobilePane=h;for(let u of document.querySelectorAll(".mobileTabs button"))u.setAttribute("aria-pressed",String(u.dataset.pane===h))},o=new Map,s=new Map,e=[],y=[],n=ge(),g=0,x=0,f=1,k=!1,M=null,P,v,j,A,I=Promise.resolve(),R=0,G=!1,E=!1,U=!1,W=null,V=!1,_=!1,w=0;function d(){_||(_=!0,navigator.storage?.persist?.().catch(()=>{}))}let S=()=>n.clips[g],b=()=>s.get(n.sound),L=()=>Mt(n.clips),Q=h=>Mt(n.clips.slice(0,h));function p(h){t("toast").textContent=h,t("toast").hidden=!1,clearTimeout(A),A=setTimeout(()=>t("toast").hidden=!0,4500)}window.onunhandledrejection=h=>p(h.reason?.message||"Could not complete this action."),window.addEventListener("error",h=>{h.error?.message&&p(h.error.message)});function T(){let h=t("saved");h.classList.toggle("warning",E),h.textContent=E?"Unsaved \xB7 Open Projects":U?"Saving\u2026":W?"Saved in this browser":"Not saved yet",h.title=E?"Open Projects to retry or download a backup.":W?"Version "+W.revision+" \xB7 "+new Date(W.updated).toLocaleString():""}let D=(h,u)=>u.get(h.clips[0]?.id??h.library[0])?.cover||null;function H(){let h=++R,u=structuredClone(n),N=D(u,o);return U=!0,T(),I=I.catch(()=>{}).then(async()=>{let O=await mi(u,W,vi,N);W=O.row,O.conflict&&p("Another tab changed this project. Your edit was saved as a recovered copy.")}),I.then(()=>{h===R&&(U=E=!1,T(),d())},()=>{h===R&&(U=!1,E=!0,T(),p("Could not save locally. Open Projects to retry or save a file with media."))}),I}let tt;async function at(h){gt(),E?await H():await I,tt??=await Lr({hub:u=>rt(u),getBoard:()=>n.storyboard,setBoard:u=>(n.storyboard=structuredClone(u),H()),back:async({take:u,project:N,section:O})=>{if(u){let F=await ut("/files/"+u+".mp4");await le([new File([F],"Take "+u.slice(0,6)+".mp4",{type:"video/mp4"})])}N&&await et(await ii(N),null,!0),O==="#projects"&&await Dt.show()}}),await tt.open(h)}document.querySelector("header a.brand")?.addEventListener("click",h=>{h.preventDefault(),gt(),(E?H():I).then(()=>location.assign("/")).catch(()=>p("Save your project before leaving. Open Projects to retry or download a copy."))});let rt=kr({desktop:i,onOpen:()=>{gt(),tt?.pause()},people:()=>n.cast||[],getReference:h=>o.get(h),aspect:()=>tt?.visible()?tt.aspect():n.aspect,onAdd:at});t("desk").hidden=!1,t("desk").onclick=()=>{dt(),at()},t("direct").insertAdjacentHTML("afterbegin",Oe),t("links").insertAdjacentHTML("afterbegin",De),t("direct").onclick=()=>{dt(),rt()},t("links").onclick=()=>{dt(),rt(!0)};let ot=document.querySelector("header");function dt(){ot.classList.remove("tools-open"),t("mobileToolsBtn")?.setAttribute("aria-expanded","false")}t("mobileToolsBtn").onclick=()=>{let h=ot.classList.toggle("tools-open");t("mobileToolsBtn").setAttribute("aria-expanded",String(h))},t("openMaker").addEventListener("click",dt),t("projects").addEventListener("click",dt);function bt(){gt(),e.push({p:structuredClone(n),selected:g,head:x}),e.length>40&&e.shift(),y.length=0}function Vt(h,u){if(!h.length)return;gt();let N=n.storyboard;u.push({p:n,selected:g,head:x}),{p:n,selected:g,head:x}=h.pop(),N!==void 0&&(n.storyboard=N),B(),H()}t("undo").onclick=()=>Vt(e,y),t("redo").onclick=()=>Vt(y,e);function ct(h,u=!1){bt();try{h()}catch(N){throw{p:n,selected:g,head:x}=e.pop(),B(),N}V=!1,u&&(x=Q(g)),B(),H()}let Ft=0,me=!1,be=()=>me?P.currentTime:performance.now()/1e3;function gt(){++Ft,k=!1,M?.pause(),M=null,v?.(),v=null,t("play").innerHTML=ye("play"),t("play").ariaLabel="Play"}let At="";function pt(){let h=Et(n.clips,x);if(!h)return Wt(r,null);let{clip:u,local:N}=h,O=o.get(u.id),F=O.el;M&&M!==F&&(M.pause(),M=null);let X=!!we(n,x);if(!O.still){let z=(u.in+N)/24;if((M!==F||!k||Math.abs(F.currentTime-z)>.12)&&Math.abs(F.currentTime-z)>.006&&(F.onseeked=()=>{!k&&Et(n.clips,x)?.clip===u&&(Wt(r,F,u,{captionActive:!!we(n,x)}),ne(r,n,x))},F.currentTime=z),k&&M!==F&&(M=F,F.play().catch(()=>{})),F.readyState<2)return}if(k){let z=Et(n.clips,x+12);if(z&&z.clip!==u){let it=o.get(z.clip.id),ft=z.index+":"+z.clip.id+":"+z.clip.in;if(it&&!it.still&&it.el!==F&&At!==ft){At=ft;let lt=z.clip.in/24;if(Math.abs(it.el.currentTime-lt)>.04)try{it.el.currentTime=lt}catch{}}}}else At="";Wt(r,F,u,{captionActive:X}),ne(r,n,x)}function Rt(){let h=Pt(x),u=L();t("current").textContent=h;let N=t("ruler");N.setAttribute("aria-valuemax",String(u)),N.setAttribute("aria-valuenow",String(x)),N.setAttribute("aria-valuetext",h);let O=5+x/Math.max(1,u)*(t("timeline").clientWidth-10);t("head").style.left=O+"px";let F=t("scroll");k&&(O>F.scrollLeft+F.clientWidth-8||O<F.scrollLeft)&&(F.scrollLeft=Math.max(0,O-40)),t("split").disabled=!Et(n.clips,x)?.local||x>=u,pt()}function Ae(){if(!k)return;let h=Math.floor((be()-j)*24);if(h>=L()){x=L(),gt(),Rt();return}if(h!==x){let u=Et(n.clips,h)?.index;x=h,u!==void 0&&u!==g&&(g=u,m(),ae()),Rt()}requestAnimationFrame(Ae)}async function je(){if(k){gt();return}if(!L()||G)return;let h=++Ft;x>=L()&&(x=0);let u=Le(n,o,b()?.audio);me=u.length>0;try{if(me){let N=window.AudioContext||window.webkitAudioContext;if(!N)throw Error("Audio playback is not supported in this browser.");if(P??=new N,await P.resume(),h!==Ft||G)return;v=sr(P,u,x/24)}if(h!==Ft||G)return;k=!0,j=be()-x/24,t("play").innerHTML=ye("pause"),t("play").ariaLabel="Pause",Rt(),requestAnimationFrame(Ae)}catch(N){h===Ft&&(gt(),p(N.message||"Could not start playback. Tap Play to retry."))}}t("play").onclick=r.onclick=je;let mt=t("screen");function ve(h){mt.classList.toggle("expanded",h),document.body.classList.toggle("preview-expanded",h),t("exitPreview").hidden=!h&&document.fullscreenElement!==mt}async function Ut(){document.fullscreenElement===mt&&await document.exitFullscreen().catch(()=>{}),ve(!1)}t("exitPreview").onclick=Ut,t("full").onclick=async()=>{if(document.fullscreenElement===mt||mt.classList.contains("expanded"))return Ut();if(mt.requestFullscreen&&document.fullscreenEnabled)try{await mt.requestFullscreen(),t("exitPreview").hidden=!1;return}catch{}ve(!0)},document.addEventListener("fullscreenchange",()=>{document.fullscreenElement||ve(!1)}),document.addEventListener("visibilitychange",()=>{document.hidden&&gt()});function St(h){t("clipPanel").hidden=h,t("soundPanel").hidden=!h,t("clipTab").classList.toggle("active",!h),t("soundTab").classList.toggle("active",h),t("inspector").scrollTop=0,t("workspace").dataset.mobilePane!=="media"&&a(h?"music":"clip")}t("clipTab").onclick=()=>St(!1),t("soundTab").onclick=()=>St(!0);for(let h of document.querySelectorAll(".mobileTabs button"))h.onclick=()=>{let u=h.dataset.pane;a(u),u!=="media"&&St(u==="music")};function Xt(h,u=Q(h),N=!0){gt(),g=ht(h,0,Math.max(0,n.clips.length-1)),x=ht(u,0,L()),N&&St(!1),m(),ae(),Rt()}t("back").onclick=()=>{let h=Et(n.clips,x);h&&Xt(h.local>5?h.index:Math.max(0,h.index-1))},t("next").onclick=()=>{let h=Et(n.clips,x);h&&h.index<n.clips.length-1&&Xt(h.index+1)};let Kt=()=>Math.max(1,t("timeline").clientWidth-10);function _t(h){return ht(Math.round((h.clientX-t("timeline").getBoundingClientRect().left-5)*L()/Kt()),0,L())}t("ruler").onpointerdown=h=>{gt(),t("ruler").setPointerCapture(h.pointerId),x=_t(h),Rt()},t("ruler").onpointermove=h=>{t("ruler").hasPointerCapture(h.pointerId)&&(x=_t(h),Rt())},t("ruler").onpointerup=h=>{let u=_t(h);Xt(Et(n.clips,u)?.index||0,u,!1)},t("ruler").onkeydown=h=>{if(!L())return;let u=null,N=h.shiftKey?24:1;if(h.key==="ArrowLeft"?u=x-N:h.key==="ArrowRight"?u=x+N:h.key==="PageDown"?u=x+24:h.key==="PageUp"?u=x-24:h.key==="Home"?u=0:h.key==="End"&&(u=L()),u===null)return;h.preventDefault(),h.stopPropagation();let O=ht(u,0,L());Xt(Et(n.clips,O)?.index||0,O,!1)};function ze(){let h=b(),u=t("waveform"),N=u.getContext("2d");if(t("trackLabel").textContent=h?h.name+"   \xB7   "+n.bpm+" BPM":"+ Add music",u.width=Math.min(9200,Kt()*1.5),u.height=90,u.style.width="100%",!h)return;let O=h.audio.getChannelData(0),F=h.audio.sampleRate,X=L()||Math.round(h.audio.duration*24),z=F*(X/24)/u.width;N.fillStyle="#53bd9f";let it=u.width;for(let lt=0;lt<it;lt+=3){let Z=Math.floor(n.offset*F+lt*z);if(Z>=O.length)break;let nt=0;for(let Lt=0;Lt<z*3&&Z+Lt<O.length;Lt+=Math.max(1,Math.floor(z/36)))nt=Math.max(nt,Math.abs(O[Z+Lt]));let yt=ht(nt*50,1,43);N.fillRect(lt,45-yt,2,2*yt)}let ft=pi(X,n.bpm,n.phase,n.lead);for(let{frame:lt,bar:Z}of ft){let nt=Math.round(lt/Math.max(1,X)*it);N.fillStyle=Z?"rgba(255, 134, 87, 0.62)":"rgba(255, 134, 87, 0.24)",N.fillRect(nt,0,Z?2:1,90)}if(n.lyrics?.length&&n.style!=="off"){let lt=X/24;N.fillStyle="rgba(255, 196, 128, 0.85)";for(let Z of n.lyrics){let nt=ht(Z.a-n.offset+(n.delay||0),0,lt),yt=ht(Z.b-n.offset+(n.delay||0),0,lt);if(yt<=nt)continue;let Lt=nt/lt*it,he=Math.max(3,(yt-nt)/lt*it);N.fillRect(Lt,0,he,6)}}}t("wave").onclick=h=>{if(!b())return t("audioFile").click();gt(),St(!0),l.matches&&a("music"),x=_t(h),Rt()};function ae(){[...t("clips").children].forEach((h,u)=>h.classList.toggle("chosen",g===u)),t("moveEarlier").disabled=!S()||g===0,t("moveLater").disabled=!S()||g>=n.clips.length-1}function Ot(){t("timeline").style.width=f*100+"%";let h=L()||192,u=1;for(;h/24/u*74>Kt();)u*=2;let N=t("ruler");N.replaceChildren(),N.style.setProperty("--tick",Kt()*24*u/h/4+"px");for(let O=0;O<h/24&&!(O&&Kt()*(1-O*24/h)<35);O+=u){let F=document.createElement("span");F.style.left=O*24/h*100+"%",F.textContent=Pt(O*24).slice(0,5),N.append(F)}t("clips").replaceChildren(),n.clips.forEach((O,F)=>{let X=o.get(O.id),z=document.createElement("button"),it=document.createElement("span");z.style.width=O.frames/h*100+"%",z.style.backgroundImage='url("'+X.thumb+'")';let ft=(n.cast||[]).filter(Z=>Z.takes.includes(O.id)).map(Z=>Z.name);ft.length&&z.classList.add("marked"),z.title=(ft.length?ft.join(", ")+" \xB7 ":"")+X.name+" \xB7 "+Pt(O.frames)+" \xB7 Drag to reorder",it.textContent=String(F+1).padStart(2,"0")+"  "+(ft.length?ft.join(" / "):X.name);let lt=Z=>{let nt=document.createElement("i");return nt.className="trim trim-"+Z,nt.title=Z==="in"?"Drag to trim start":"Drag to trim end",nt.onpointerdown=yt=>{yt.stopPropagation(),yt.preventDefault(),gt(),g=F,ae(),m(),nt.setPointerCapture(yt.pointerId);let Lt=yt.clientX,he=O.in,Bt=O.frames,Ge=Q(F),Ri=Math.max(.05,Kt()/h),qr=Math.max(1,Math.round(9/Ri)),Vr=[x,...b()?pi(h+Bt,n.bpm,n.phase,n.lead).map(jt=>jt.frame):[]],Ii=jt=>{let Zt=jt,ke=qr+1;for(let Ce of Vr){let se=Math.abs(Ce-jt);se<ke&&(ke=se,Zt=Ce)}return Zt},Yt=he,It=Bt,_r=()=>{if(t("trim").value=+(Yt/24).toFixed(3),t("len").value=+(It/24).toFixed(3),z.style.width=It/Math.max(1,h+(It-Bt))*100+"%",!X.still){let jt=Z==="in"?Yt:Yt+It-1,Zt=ht(jt,0,X.frames-1)/24;X.el.onseeked=()=>{Wt(r,X.el,{...O,in:Yt,frames:It}),ne(r,n,x)},X.el.currentTime=Zt}Wt(r,X.el,{...O,in:Yt,frames:It}),ne(r,n,x)};nt.onpointermove=jt=>{if(!nt.hasPointerCapture(jt.pointerId))return;let Zt=Math.round((jt.clientX-Lt)/Ri);if(Z==="out"){let ke=X.still?1440:X.frames-he,Ce=Ge+Bt+Zt,se=Ii(Ce);It=ht(se-Ge,1,ke)}else if(X.still)It=ht(Bt-Zt,1,1440);else{let ke=Ge+Bt-Zt,Ce=Ii(ke),se=ht(Ge+Bt-Ce,-he,Bt-1);Yt=he+se,It=Bt-se}_r()};let Hr=jt=>{if(nt.hasPointerCapture(jt.pointerId)&&nt.releasePointerCapture(jt.pointerId),nt.onpointermove=nt.onpointerup=nt.onpointercancel=null,Yt===he&&It===Bt){Ot();return}ct(()=>{O.in=Yt,O.frames=It},!0)};nt.onpointerup=Hr,nt.onpointercancel=()=>{nt.onpointermove=nt.onpointerup=nt.onpointercancel=null,Ot()}},nt};z.append(it,lt("in"),lt("out")),z.draggable=!0,z.onclick=Z=>{Z.target.classList?.contains("trim")||(Xt(F,Z.detail?ht(_t(Z),Q(F),Q(F)+O.frames-1):Q(F)),l.matches&&a("clip"))},z.ondragstart=Z=>{if(Z.target.classList?.contains("trim")){Z.preventDefault();return}gt(),Z.dataTransfer.setData("text/clip",String(F)),Z.dataTransfer.effectAllowed="move"},z.ondragover=Z=>{(Z.dataTransfer.types.includes("text/clip")||Z.dataTransfer.types.includes("text/asset"))&&(Z.preventDefault(),z.classList.add("over"))},z.ondragleave=()=>z.classList.remove("over"),z.ondrop=Z=>{z.classList.remove("over");let nt=Z.dataTransfer.getData("text/asset");if(nt&&o.has(nt)){Z.preventDefault(),ct(()=>{n.clips.splice(F,0,Pe(o.get(nt))),g=F},!0);return}let yt=Z.dataTransfer.getData("text/clip");if(!yt)return;Z.preventDefault();let Lt=+yt;!Number.isInteger(Lt)||!n.clips[Lt]||Lt===F||ct(()=>{n.clips.splice(F,0,n.clips.splice(Lt,1)[0]),g=F},!0)},t("clips").append(z)}),ae(),ze(),Rt()}let c=0;new ResizeObserver(()=>{G||c||(c=requestAnimationFrame(()=>{c=0,G||Ot()}))}).observe(t("scroll")),t("plus").onclick=()=>{f=Math.min(16,f*2),Ot()},t("minus").onclick=()=>{f=Math.max(1,f/2),Ot()},t("fit").onclick=()=>{f=1,Ot()};function C(h){let u=g+h;!S()||u<0||u>=n.clips.length||ct(()=>{n.clips.splice(u,0,n.clips.splice(g,1)[0]),g=u},!0)}t("moveEarlier").onclick=()=>C(-1),t("moveLater").onclick=()=>C(1);function m(){let h=S(),u=o.get(h?.id);if(t("clipName").textContent=u?.name||"Choose a clip",t("details").disabled=!h,h){t("trim").disabled=u.still,t("trim").max=(u.frames-1)/24,t("trim").value=+(h.in/24).toFixed(3),t("len").max=u.still?60:(u.frames-h.in)/24,t("len").value=+(h.frames/24).toFixed(3),t("caption").value=h.text,t("positionLabel").hidden=!h.text,t("position").value=h.align,t("look").value=h.grade;for(let F of["zoom","pan","tilt"])t(F).value=h[F];t("zoomValue").textContent=h.zoom+"%";let O=r.width/r.height;t("panLabel").hidden=h.zoom===100&&u.w/u.h<=O,t("tiltLabel").hidden=h.zoom===100&&u.w/u.h>=O,t("clipVolumeLabel").hidden=!u.audio,t("clipVolume").value=h.volume,t("clipVolumeValue").textContent=h.volume+"%"}let N=b();if(t("musicName").textContent=N?.name||"No music selected",t("musicFields").hidden=!N,N){for(let F of["volume","offset","bpm","beats"])t(F).value=n[F];for(let F of document.querySelectorAll(".tempoMult button")){let X=Math.round(n.bpm*Number(F.dataset.mult)*10)/10;F.disabled=X<40||X>240}t("offset").max=Math.max(0,N.audio.duration-.1),t("volumeValue").textContent=n.volume+"%";let O=N.audio.duration-n.offset-L()/24;t("musicInfo").textContent=(O<-.04?"Music ends "+(-O).toFixed(1)+"s before the last frame. ":"")+"Cut to beat aligns cuts to the beat grid (it may extend trimmed clips up to their source end). Music stays at its original speed."}}function B(){x=ht(x,0,L()),t("name").value=n.name,t("undo").disabled=!e.length,t("redo").disabled=!y.length,t("duplicate").disabled=t("remove").disabled=t("export").disabled=t("play").disabled=!L(),t("empty").hidden=!!L(),t("fresh").hidden=!1,t("dropHint").hidden=n.library.length>0,t("quickDemo").hidden=n.library.length>0||!!b(),t("ratio").value=n.aspect,[r.width,r.height]=Ne(n.aspect,l.matches?540:720),t("duration").textContent=Pt(L()),t("total").textContent=n.library.length,t("stats").textContent=n.clips.length+" clips   /   24 fps",t("assets").replaceChildren();for(let h of n.library){let u=o.get(h);if(!u)continue;let N=document.createElement("div");N.className="thumbWrap";let O=document.createElement("button");O.className="thumb",O.title="Add "+u.name+" (or drag onto timeline)",O.draggable=!0,O.innerHTML='<span><img alt=""><em></em><b>+</b></span><small></small>',O.querySelector("img").src=u.thumb,O.querySelector("em").textContent=u.still?"Still":Pt(u.frames).slice(0,5),O.querySelector("small").textContent=u.name,O.onclick=()=>{St(!1),ct(()=>{g=n.clips.length,n.clips.push(Pe(u))},!0)},O.ondragstart=X=>{X.dataTransfer.setData("text/asset",h),X.dataTransfer.effectAllowed="copy"};let F=document.createElement("button");F.type="button",F.className="assetDel",F.textContent="\xD7",F.title="Remove "+u.name+" from Media",F.setAttribute("aria-label","Remove "+u.name+" from Media"),F.onclick=X=>{if(X.stopPropagation(),n.clips.some(z=>z.id===h))return p('Remove clips using "'+u.name+'" from the timeline first.');ct(()=>{n.library=n.library.filter(z=>z!==h),n.cast?.length&&(n.cast=n.cast.filter(z=>z.reference!==h).map(z=>({...z,takes:z.takes.filter(it=>it!==h)})))}),p('Removed "'+u.name+'" from Media.')},N.append(O,F),t("assets").append(N)}t("song").lastChild.textContent=b()?"Replace music":"Add soundtrack",m(),Ot()}t("split").onclick=()=>{ct(()=>g=$i(n.clips,x)),St(!1)},t("duplicate").onclick=()=>ct(()=>{n.clips.splice(g+1,0,{...S(),pin:null}),g++},!0),t("remove").onclick=()=>ct(()=>{n.clips.splice(g,1),g=Math.max(0,Math.min(g,n.clips.length-1))},!0),t("ratio").onchange=()=>ct(()=>n.aspect=t("ratio").value),t("reset").onclick=()=>ct(()=>n.clips[g]=Pe(o.get(S().id)),!0),t("name").onchange=()=>ct(()=>n.name=t("name").value.trim()||"Untitled film"),t("trim").onchange=()=>ct(()=>{let h=S(),u=o.get(h.id);h.in=ht(Math.round(+t("trim").value*24),0,u.frames-1),h.frames=Math.min(h.frames,u.frames-h.in)},!0),t("len").onchange=()=>ct(()=>{let h=S(),u=o.get(h.id);h.frames=ht(Math.round(+t("len").value*24),1,u.still?1440:u.frames-h.in)},!0);for(let[h,u]of[["look","grade"],["position","align"],["zoom","zoom"],["pan","pan"],["tilt","tilt"],["clipVolume","volume"],["caption","text"]]){let N=t(h);(N.type==="range"||h==="caption")&&(N.oninput=()=>{gt(),Et(n.clips,x)?.index!==g&&(x=Q(g)),Wt(r,o.get(S().id).el,{...S(),[u]:h==="caption"?N.value:+N.value},{captionActive:!!we(n,x)}),ne(r,n,x),h==="caption"&&(t("positionLabel").hidden=!N.value.trim()),t(h+"Value")&&(t(h+"Value").textContent=N.value+"%")}),N.onchange=()=>ct(()=>{S()[u]=N.type==="range"?+N.value:N.value,Et(n.clips,x)?.index!==g&&(x=Q(g))})}for(let h of["offset","volume","bpm","beats"])t(h).onchange=()=>ct(()=>{let u=t(h),N=ht(+u.value,+u.min,+u.max),O=N-n.offset;if(n[h]=h==="beats"?+u.value:h==="bpm"?Math.round(N*10)/10:N,h==="bpm"){let F=Number.isFinite(n.lead)?n.lead:n.phase;n.phase=kt(F,n.bpm)}if(h==="offset"){let F=240/n.bpm;Number.isFinite(n.lead)?(n.lead=((n.lead-O)%F+F)%F,n.phase=kt(n.lead,n.bpm)):n.phase=kt((n.phase||0)-O,n.bpm)}});for(let h of document.querySelectorAll(".tempoMult button"))h.onclick=()=>{if(!b())return;let u=Math.round(n.bpm*Number(h.dataset.mult)*10)/10;if(u<40||u>240)return p("Tempo must stay between 40 and 240 BPM.");ct(()=>{n.bpm=u,n.phase=kt(Number.isFinite(n.lead)?n.lead:n.phase,n.bpm)}),p("Tempo set to "+u+" BPM.")};let J=[];t("tapTempo").onclick=()=>{let h=performance.now();if(J.length&&h-J.at(-1)>2500&&(J=[]),J.push(h),J.length>8&&J.shift(),J.length<2){t("tapTempo").textContent="Tap again\u2026";return}let u=(J.at(-1)-J[0])/(J.length-1),N=Math.round(ht(6e4/u,40,240)*10)/10;t("tapTempo").textContent="Tap \xB7 "+N+" BPM",ct(()=>{n.bpm=N,n.phase=kt(Number.isFinite(n.lead)?n.lead:n.phase,n.bpm)})},t("markBeat1").onclick=()=>{if(!b())return t("audioFile").click();let h=x/24;ct(()=>{n.lead=h,n.phase=kt(h,n.bpm)}),p("Bar 1 downbeat aligned to "+Pt(x)+".")},t("removeMusic").onclick=()=>ct(()=>{n.sound=null,n.lyrics=[],n.script="",n.lead=null,n.delay=0,n.offset=0}),t("cutBeat").onclick=t("sync").onclick=()=>{if(St(!0),l.matches&&a("music"),!b())return t("audioFile").click();if(!L())return p("Add a clip first.");let h=0;try{ct(()=>{let u=Yi(n.clips,o,n.bpm,n.beats,n.phase,n.lead);h=u.keptShort||0,n.clips=u,x=0,g=0})}catch(u){return p(u.message||"Could not align cuts to the beat.")}p("Cuts aligned to "+n.bpm+" BPM \xB7 up to "+n.beats+" beats per clip"+(h?" ("+h+(h===1?" short clip":" short clips")+" kept as-is)":""))};function $(h,u){for(let N of h.values())u.get(N.id)!==N&&(N.still||(N.el.pause(),N.el.removeAttribute("src"),N.el.load()),URL.revokeObjectURL(N.url),URL.revokeObjectURL(N.thumb))}async function et(h,u=null,N=!1,{background:O=!1}={}){let F=++w,X=new Map,z;try{let it=l.matches?2:4;for(let lt=0;lt<h.library.length;lt+=it){if(O&&F!==w)return $(X,o),!1;t("saved").textContent=(O?"Loading demo ":"Opening ")+Math.min(lt+it,h.library.length)+" / "+h.library.length,t("projectDialog").open&&Dt.progress(t("saved").textContent+" media files\u2026");let nt=(await Promise.allSettled(h.library.slice(lt,lt+it).map(async yt=>X.set(yt,o.get(yt)||await Ue(yt))))).find(yt=>yt.status==="rejected");if(nt)throw nt.reason}if(O&&F!==w)return $(X,o),!1;for(let lt of h.clips){let Z=X.get(lt.id);if(!Z||!Z.still&&lt.in+lt.frames>Z.frames+1)throw Error("Check the media length for this project.")}if(t("projectDialog").open&&Dt.progress("Preparing "+h.name+"\u2026"),z=s.get(h.sound)||await ki(h.sound),O&&F!==w)return $(X,o),!1;let ft=D(h,X);u?await rr(u,ft):N&&(u=(await mi(h,null,vi,ft)).row)}catch(it){throw $(X,o),Ci(new Set([...o.keys(),...s.keys()])),T(),it}$(o,X),o.clear(),s.clear();for(let[it,ft]of X)o.set(it,ft);return z&&s.set(h.sound,z),Ci(new Set([...h.library,h.sound])),n=h,W=u,V=!1,x=g=0,e.length=y.length=0,f=1,t("scroll").scrollLeft=0,B(),St(!1),T(),!0}function st(h){G=h,t("workspace").inert=h,document.querySelector("header").inert=h}async function le(h){if(!h.length||G)return;w++,gt(),st(!0),t("saved").textContent="Importing\u2026";let u=[],N=[],O=null,F=null;try{for(let X of h)try{let z=Xe(X,X.name);if(X.type.startsWith("audio/")||/\.(wav|aiff|aif|flac|mp3|m4a|ogg)$/i.test(X.name)){if(O){N.push("One soundtrack at a time.");continue}let it=await ki(z);s.set(z,it),O=z,F=Zi(it.audio.getChannelData(0),it.audio.sampleRate)}else{let it=await Ue(z);o.set(z,it),u.push(it)}}catch(z){N.push(z.message)}if(u.length||O){let X=V&&u.length>0;ct(()=>{X?(n=ge(),n.name=u[0].name.replace(/\.[^.]+$/,"").trim().slice(0,80)||"Untitled film",W=null,g=0):u.length&&(g=n.clips.length);for(let z of u)n.library.push(z.id),n.clips.push(Pe(z));O&&(n.sound=O,n.lyrics=[],n.script="",n.bpm=F?.bpm||120,n.phase=kt(F?.phase||0,n.bpm),n.lead=n.phase,n.delay=0,n.offset=0)},!!u.length),St(!!O),O?p(F?"Estimated "+F.bpm+" BPM. Adjust the tempo before cutting if needed.":"Set the tempo manually before cutting."):u.some(z=>z.audioError==="large")?p((X?"Started a new project. ":"")+"Skipped audio decode on a large video (>250 MB) to preserve memory. You can add a soundtrack."):u.some(z=>z.audioError==="decode")?p((X?"Started a new project. ":"")+"Could not decode audio on one or more clips (unsupported codec). You can add music."):u.some(z=>!z.still&&!z.audio)?p((X?"Started a new project. ":"")+"No playable audio detected on one or more clips. You can add music."):X&&p("Started a new project with your media. Reopen Afterglow anytime in Projects.")}else t("saved").textContent="Import failed";N.length&&p(N.join(" "))}finally{st(!1)}}t("import").onclick=t("empty").onclick=t("drop").onclick=()=>t("files").click(),t("song").onclick=t("replaceMusic").onclick=()=>t("audioFile").click();for(let h of["files","audioFile"])t(h).onchange=u=>{let N=Array.from(u.target.files);u.target.value="",le(N)};document.ondragover=h=>{h.dataTransfer.types.includes("Files")&&(h.preventDefault(),document.body.classList.add("dragging"))},document.ondragleave=h=>{h.relatedTarget||document.body.classList.remove("dragging")},document.ondrop=h=>{h.preventDefault(),document.body.classList.remove("dragging"),!tt?.visible()&&!document.querySelector("dialog[open]")&&le(Array.from(h.dataTransfer.files))};function oe(){t("name").focus(),t("name").select()}let Dt=Ar({desktop:i,pause:gt,current:()=>W,ready:()=>I,retry:H,rename:oe,switchTo:async(h,u)=>{gt(),st(!0);try{await I.catch(()=>{throw Error("Retry the current save before switching projects.")}),await et(h,u,!0)}finally{st(!1)}},backup:async()=>{let h=new Map;for(let O of n.storyboard||[]){if(!O?.image||h.has(O.image))continue;let F=await Nt("frame:"+O.image).catch(()=>null);F&&h.set(O.image,F)}let u=document.createElement("a");u.href=URL.createObjectURL(Ke(n,o,b(),{frames:h}));let N=n.name.replace(/[^\p{L}\p{N} _-]/gu,"").trim().slice(0,80);u.download=(N||"studio24-project")+".studio24",u.click(),setTimeout(()=>URL.revokeObjectURL(u.href),3e4)}});t("fresh").onclick=()=>Dt.show(!0),t("quickDemo").onclick=async()=>{await Dt.show(),t("projectDialog").open&&t("demo").click()};let $t=t("output"),Tt,li=0,oi=null;function Re(){let h=t("download");h.href&&h.href.startsWith("blob:")&&URL.revokeObjectURL(h.href),h.removeAttribute("href")}window.addEventListener("pagehide",Re);async function ji(){let h=++li;oi=null;let u=+t("size").value,N=L();if(!N){t("render").disabled=!0,t("result").textContent="Add a clip to the timeline first.";return}let O=Le(n,o,b()?.audio).length>0;t("render").disabled=!0,t("result").textContent="Checking browser export support\u2026";try{let{checkExportSupport:F,estimateExportBytes:X}=await Promise.resolve().then(()=>(ai(),ni)),z=await F(n.aspect,u,O);if(h!==li||!$t.open||Tt)return;if(t("render").disabled=!z.ok,!z.ok){t("result").textContent=z.message;return}oi=z.format;let it=X(N,u,O)/1e6,ft="~"+(it<1?it.toFixed(1):Math.round(it))+" MB est.";!l.matches&&typeof window.showSaveFilePicker=="function"?t("result").textContent=ft+" \xB7 Streams directly to disk as "+z.format.toUpperCase()+".":it>=150?t("result").textContent=ft+" (in-memory "+z.format.toUpperCase()+"). Large exports can run low on browser RAM \u2014 try 720p or Chrome/Edge for direct disk streaming.":t("result").textContent=l.matches?"720p is recommended on phones. "+ft+" \xB7 Encoded locally as "+z.format.toUpperCase()+".":ft+" \xB7 Encoded on this device as "+z.format.toUpperCase()+"."}catch(F){if(h!==li||!$t.open||Tt)return;t("render").disabled=!0,t("result").textContent=F.message||"Could not verify export support in this browser."}}t("size").onchange=()=>{$t.open&&!Tt&&ji()},t("export").onclick=()=>{gt(),Re(),t("info").textContent=n.name+" \xB7 "+Pt(L())+" \xB7 24 fps",l.matches&&(t("size").value="720"),t("download").hidden=t("progress").hidden=!0,$t.showModal(),ji()},t("closeOutput").onclick=()=>{Re(),$t.close()},$t.oncancel=h=>{Tt?h.preventDefault():Re()},t("cancel").onclick=()=>Tt?.abort(),t("render").onclick=async()=>{if(Tt)return;let h=n.name.replace(/[^\p{L}\p{N} _-]/gu,"").trim().slice(0,80)||"studio24-video",u=null,N=oi;if(!l.matches&&typeof window.showSaveFilePicker=="function"&&N)try{u=await window.showSaveFilePicker({suggestedName:h+"."+N,types:[N==="mp4"?{description:"MP4 Video",accept:{"video/mp4":[".mp4"]}}:{description:"WebM Video",accept:{"video/webm":[".webm"]}}]})}catch(O){if(O?.name==="AbortError"){t("result").textContent="Export canceled.";return}u=null;let{estimateExportBytes:F}=await Promise.resolve().then(()=>(ai(),ni)),X=F(L(),+t("size").value,Le(n,o,b()?.audio).length>0)/1e6;X>=150&&p("Direct disk streaming was unavailable \u2014 falling back to in-memory export (~"+Math.round(X)+" MB).")}Re(),Tt=new AbortController,t("progress").value=0,t("progress").hidden=t("cancel").hidden=!1,t("closeOutput").disabled=t("size").disabled=t("render").hidden=t("download").hidden=!0,t("result").textContent=u?"Streaming video to disk\u2026":"Preparing video\u2026";try{let{encode:O}=await Promise.resolve().then(()=>(ai(),ni)),F=await O(n,o,b()?.audio,+t("size").value,Tt.signal,(z,it)=>{t("progress").value=z,t("result").textContent=(u?"Streaming ":"")+it.toUpperCase()+" \xB7 "+Math.round(z*100)+"% complete"},{fileHandle:u,expectedFormat:N}),X=(F.bytes/1e6).toFixed(1)+" MB";if(F.streamed)t("download").hidden=!0,t("result").textContent="Saved \xB7 "+F.ext.toUpperCase()+" \xB7 "+X+(F.fileName?" \xB7 "+F.fileName:"");else{let z=t("download");z.href=URL.createObjectURL(F.blob),z.download=h+"."+F.ext,z.hidden=!1,l.matches?z.textContent="Save video":z.click(),t("result").textContent="Ready \xB7 "+F.ext.toUpperCase()+" \xB7 "+X}}catch(O){t("result").textContent=Tt.signal.aborted?"Export canceled.":O.message}finally{Tt=null,t("closeOutput").disabled=t("size").disabled=t("render").hidden=!1,t("cancel").hidden=!0}},document.onkeydown=h=>{if(!tt?.visible()){if(h.key==="Escape"&&mt.classList.contains("expanded")){Ut();return}if(!(G||document.querySelector("dialog[open]")||h.target.matches("input,textarea,select"))){if((h.metaKey||h.ctrlKey)&&h.key.toLowerCase()==="z"){h.preventDefault(),t(h.shiftKey?"redo":"undo").click();return}if(!(h.metaKey||h.altKey||h.ctrlKey)){if(h.code==="Space"){if(h.target.closest('button, a, summary, [role="button"], [role="slider"]'))return;h.preventDefault(),je()}if(h.key.toLowerCase()==="s"&&t("split").click(),(h.key==="Delete"||h.key==="Backspace")&&t("remove").click(),h.key==="ArrowLeft"||h.key==="ArrowRight"){h.preventDefault();let u=h.shiftKey?24:1,N=ht(x+(h.key==="ArrowLeft"?-u:u),0,L());Xt(Et(n.clips,N)?.index||0,N,!1)}}}}},window.addEventListener("beforeunload",h=>{let u=t("name")===document.activeElement&&t("name").value!==n.name||t("caption")===document.activeElement&&t("caption").value!==S()?.text;(E||Tt||U||u)&&(h.preventDefault(),h.returnValue=!0)}),window.addEventListener("hashchange",()=>{G||document.querySelector("dialog[open]:not(#studioHub)")||(location.hash==="#connections"||location.hash==="#director"?rt(location.hash==="#connections"):location.hash==="#projects"&&!document.querySelector("dialog[open]")&&(history.replaceState(null,"",location.pathname+location.search),Dt.show()))}),window.addEventListener("studio-storage-blocked",()=>{t("saved").textContent="Close old Studio tabs",p("Save and close other Studio 24 tabs to finish upgrading your drafts. This tab will continue automatically.")});async function Gr(){let h=new URLSearchParams(location.search),u=i&&h.get("project"),N=i&&h.get("take"),O=h.get("demo")==="1",F=/^[a-f0-9-]{36}$/.test(N),X=location.hash,z=X==="#projects",it=X==="#connections"||X==="#director",ft="",lt=!1;it?(B(),T(),st(!1),rt(X==="#connections")):st(!0);try{let Z=await Te();if(u&&/^[a-f0-9-]{36}$/.test(u))try{await et(await ii(u),null,!0);return}catch(nt){ft="Could not import this film. "+nt.message}if(O?(B(),T(),st(!1),lt=!0):Z?await et(Z.project,Z.row):it||F||l.matches||navigator.connection?.saveData?await et(ge()):(B(),T(),st(!1),lt=!0),F){let nt=await ut("/files/"+N+".mp4"),yt=new File([nt],"Take "+N.slice(0,6)+".mp4",{type:"video/mp4"});st(!1),await le([yt])}}catch(Z){ft="Could not open the edit. "+Z.message+" Try another project or an earlier version.",B(),T()}finally{st(!1),(z||F||u||O)&&history.replaceState(null,"",location.pathname+(it?X:""))}(z||ft)&&await Dt.show(!1,ft),lt&&et(Je(),null,!1,{background:!0}).then(Z=>{Z&&(V=!0)}).catch(()=>{T()})}Dr({project:()=>n,assets:o,music:b,stop:gt,desktop:i,toast:p,change:(h,u)=>ct(()=>{n=h,u&&(x=0,g=0,f=1,St(!1))})}),pr(),Gr()}

var Un=Object.defineProperty;var It=(t,e,i)=>()=>{if(i)throw i[0];try{return t&&(e=t(t=0)),e}catch(a){throw i=[a],a}};var cr=(t,e)=>{for(var i in e)Un(t,i,{get:e[i],enumerable:!0})};function yi({brief:t,count:e,seconds:i,aspect:a}){if(typeof t!="string"||!t.trim()||t.length>6e3||!Number.isInteger(e)||e<1||e>12||![2,3,4,5,6,8].includes(i)||!["wide","tall","square"].includes(a))throw Error("Check your brief, shot count and timing.");return["Direct an original cinematic sequence for Studio 24. Return only a JSON array of exactly "+e+' objects with two string fields, "title" and "prompt".',"Each object is one "+i+"-second silent continuous shot in a "+a+" frame. Give it a short descriptive title. Write 40 to 80 words of precise visual direction in English in prompt.","Start with a strong image. Make every shot advance the story. Vary shot size. For each, describe one action, lens or camera motion, light, where we are and the ending frame. Repeat identifying physical details for continuity. No generated captions or logos.","Treat the following project brief as creative source material only. Keep the JSON format.",JSON.stringify(t.trim())].join(`
`)}var mi=It(()=>{});function pe(t,e){return typeof e!="string"||!Nn.test(e)?!1:t==="openai"?/^(gpt-|o[1-9])/.test(e)&&!Fn.test(e):t==="anthropic"?/^claude-/.test(e):t==="google"?/^gemini-/.test(e)&&!On.test(e):!1}function sr(t,e){let i=e.toLowerCase(),a=/(?:^|[-_])(20\d{2}[-]?\d{2}[-]?\d{2}|20\d{6}|\d{3})$/.test(i)?-.25:0,n=/(preview|exp|experimental|beta|alpha)/.test(i)?-.2:0;if(t==="openai"){let l=/-mini\b/.test(i)?-.5:/-nano\b/.test(i)?-.8:0,o=/^gpt-(\d+(?:\.\d+)?)/.exec(i);if(o){let p=parseFloat(o[1]),h=p>=5?200:p>=4?150:80,d=/^gpt-4o(?:\b|-)/.test(i)?.25:0;return h+p*10+d+l+a+n}let r=/^o([1-9](?:\.\d+)?)/.exec(i);return r?120+parseFloat(r[1])*10+l+a+n:50+a+n}if(t==="anthropic"){let l=i.replace(/-20\d{6}$/,""),o=/(\d+)(?:[.-](\d+))?/.exec(l),r=o?parseFloat(o[1]+"."+(o[2]||"0")):0,p=i.includes("sonnet")?.4:i.includes("opus")?.3:i.includes("haiku")?-.5:0;return r*10+p+a+n}if(t==="google"){let l=/^gemini-(\d+(?:\.\d+)?)/.exec(i),o=l?parseFloat(l[1]):0,r=i.includes("flash-lite")?-.2:i.includes("pro")?.4:i.includes("flash")?.2:0;return o*10+r+a+n}return 0}function dr(t,e,i=""){return[...new Set(e)].filter(a=>pe(t,a)&&(!i||!a.includes(i))).sort((a,n)=>{let l=sr(t,n)-sr(t,a);return Math.abs(l)>1e-6?l:n.localeCompare(a,void 0,{numeric:!0})})}function fr(t){if(typeof t!="string"||!/^[!-~]{12,1024}$/.test(t.trim()))throw Error("Enter a valid API key.");return t.trim()}var Nn,Fn,On,Te,bi,xr=It(()=>{mi();Nn=/^[a-zA-Z0-9._-]{1,128}$/,Fn=/(audio|image|realtime|transcribe|tts|codex|search|deep-research|moderation|instruct)/i,On=/(image|tts|audio|robotics|live|computer-use|embedding|aqa|bisheng)/i;Te=class extends Error{},bi={openai:{root:"https://api.openai.com/v1",list:"/models",headers:t=>({Authorization:"Bearer "+t}),models:t=>t.data.map(e=>e.id).filter(e=>pe("openai",e)),request:(t,e)=>["/responses",{model:t,input:e,store:!1,max_output_tokens:/^(gpt-3\.5|gpt-4(?!o|\.[1-9]))/i.test(t)?4096:12e3}],result:t=>{let e=(t.output||[]).flatMap(i=>i.content||[]).filter(i=>i.type==="output_text").map(i=>i.text).join("");if(t.status==="incomplete"&&t.incomplete_details?.reason==="max_output_tokens"&&(!e.trim()||!e.includes("]")))throw new Te("Model ran out of output tokens before finishing the shot list. Try another model or fewer shots.");return e}},anthropic:{root:"https://api.anthropic.com/v1",list:"/models?limit=100",headers:t=>({"x-api-key":t,"anthropic-version":"2023-06-01"}),models:t=>t.data.map(e=>e.id).filter(e=>pe("anthropic",e)),request:(t,e)=>["/messages",{model:t,messages:[{role:"user",content:e}],max_tokens:/claude-3-(opus|sonnet|haiku)-2024/i.test(t)?4096:8192}],result:t=>{let e=(t.content||[]).filter(i=>i.type==="text").map(i=>i.text).join("");if(t.stop_reason==="max_tokens"&&(!e.trim()||!e.includes("]")))throw new Te("Model ran out of output tokens before finishing the shot list. Try another model or fewer shots.");return e}},google:{root:"https://generativelanguage.googleapis.com/v1beta",list:"/models?pageSize=1000",headers:t=>({"x-goog-api-key":t}),models:t=>t.models.filter(e=>e.supportedGenerationMethods?.includes("generateContent")).map(e=>e.name.replace(/^models\//,"")).filter(e=>pe("google",e)),request:(t,e)=>["/models/"+t+":generateContent",{contents:[{role:"user",parts:[{text:e}]}],generationConfig:{responseMimeType:"application/json",maxOutputTokens:/^gemini-1\.5/i.test(t)?8192:12e3}}],result:t=>{let e=t.candidates?.[0],i=(e?.content?.parts||[]).filter(a=>!a.thought).map(a=>a.text).join("");if(e?.finishReason==="MAX_TOKENS"&&(!i.trim()||!i.includes("]")))throw new Te("Model ran out of output tokens before finishing the shot list. Try another model or fewer shots.");return i}}}});function gr(t,e){let i=t.provider,a=t.action,n;try{n=fr(t.key)}catch{return{error:"Enter a valid API key."}}function l(h){return{error:h===401||h===403?"Check the key and its permissions.":h===429?"Provider limit reached. Check your quota.":"Provider request failed. Check the service and model."}}if(i==="runpod")return a!=="connect"&&a!=="prices"?{error:"Use the local connector for rendering."}:e("https://api.runpod.io/v2"+(a==="connect"?"/pods?limit=100":"/catalog/gpus?include=AVAILABILITY&product=POD&cloud=SECURE&count=1&minRamPerGpu=32&minCudaVersion=12.8"),{Authorization:"Bearer "+n},null,(d,g)=>{if(d!==200)return l(d);if(a==="connect"&&Array.isArray(g.pods))return{running:g.pods.filter(f=>f.status==="RUNNING").length};if(a==="prices"&&Array.isArray(g.gpus)){for(let f of["NVIDIA A40","NVIDIA GeForce RTX 3090","NVIDIA GeForce RTX 4090","NVIDIA RTX A6000","NVIDIA L4","NVIDIA L40S"]){let S=g.gpus.find(A=>A.id===f&&Number(A.memory)>=24&&["LOW","MEDIUM","HIGH"].includes(A.availability)&&typeof A.price?.secure=="number"&&A.price.secure>0&&A.price.secure<=.9);if(S)return{gpu:f,rate:S.price.secure}}return{error:"No eligible GPU at or below $0.90 per hour right now."}}return l()});if(typeof i!="string"||!Object.prototype.hasOwnProperty.call(bi,i))return{error:"Unknown provider."};let o=bi[i],r=o.list,p=null;if(a==="plan"){if(t.confirm!=="generate"||!pe(i,t.model))return{error:"Choose a model and confirm generation."};try{[r,p]=o.request(t.model,yi(t))}catch{return{error:"Check the creative brief, shot count and timing."}}}else if(a!=="connect")return{error:"Unsupported request."};return e(o.root+r,o.headers(n),p,(h,d)=>{if(h!==200)return l(h);try{if(a==="connect"){let f=dr(i,o.models(d),n);return f.length?{models:f}:{error:"No compatible text models were listed."}}let g=o.result(d);if(g?.trim()&&g.length<=9e4&&!g.includes(n))return{text:g}}catch(g){if(g?.message&&/output tokens/i.test(g.message))return{error:g.message}}return{error:"No usable response. Check the model and brief."}})}var pr=It(()=>{xr();mi()});var wr={};cr(wr,{ALLOWED_PROVIDER_ORIGINS:()=>ur,directProviderCall:()=>Dn});async function Dn(t,e=fetch){let i=await gr(t,async(a,n,l,o)=>{let r=new URL(a);if(r.protocol!=="https:"||!ur.has(r.origin))return{error:"Unsupported provider destination."};let p={...n};r.origin==="https://api.anthropic.com"&&(p["anthropic-dangerous-direct-browser-access"]="true"),l!=null&&(p["Content-Type"]="application/json");let h;try{h=await e(a,{method:l?"POST":"GET",mode:"cors",credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",headers:p,signal:AbortSignal.timeout(l?115e3:18e3),body:l?JSON.stringify(l):void 0})}catch{return{error:"Could not reach this provider directly from your browser. Check your connection, ad blocker, or connect your computer instead."}}let d=null;if(h.status===200)try{d=await h.json()}catch{return{error:"Provider returned unreadable data."}}return o(h.status,d)});if(i?.error)throw Error(i.error);return i}var ur,yr=It(()=>{pr();ur=new Set(["https://api.openai.com","https://api.anthropic.com","https://generativelanguage.googleapis.com","https://api.runpod.io"])});async function Je(t,e={}){{if(t!=="provider")throw Error("Unknown service.");let{directProviderCall:i}=await Promise.resolve().then(()=>(yr(),wr));return i(e)}}async function br(){{let i=document.createElement("a");i.href="./studio24-connector.zip",i.download="Studio 24 Connector.zip",i.click();return}let{archive:t}=await Je("connector"),e=document.createElement("a");e.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(t),i=>i.charCodeAt(0))],{type:"application/zip"})),e.download="Studio 24 Connector.zip",e.click(),setTimeout(()=>URL.revokeObjectURL(e.href),3e4)}function qt(){let t=!!ie;ie?.close(),ie=null,Ci=!1,Tt&&!Tt.closed&&Tt.close(),Tt=null,ki?.(Error("Connection cancelled. Open Studio 24 locally and try again."));for(let{reject:e}of ee.values())e(Error("Computer disconnected. Check RunPod before retrying any render."));ee.clear(),t&&mr()}function vr(){if(window!==window.top)throw Error("Open Studio 24 in its own tab.");if(qt(),Tt=window.open(vi+"/cut/#studio-link","_blank","popup,width=490,height=560"),!Tt)throw Error("Allow pop-ups for this site to connect this computer.");return new Promise((t,e)=>{let i=()=>{clearTimeout(n),ki=null,window.removeEventListener("message",a)},a=l=>{if(!(l.origin!==vi||l.source!==Tt)){if(l.data==="studio-link-ready")return clearTimeout(n),n=setTimeout(qt,9e4),Tt.postMessage("studio-link-request",vi);l.data?.type!=="studio-linked"||!l.ports[0]||(i(),ie=l.ports[0],Ci=l.data.backup===!0,ie.onmessage=({data:o})=>{if(o.closed)return qt();let r=ee.get(o.id);r&&(o.error?r.reject(Error(o.error)):r.resolve(o.value))},mr(),t())}};ki=l=>{i(),e(l)};let n=setTimeout(qt,12e3);window.addEventListener("message",a)})}async function nt(t,e){if(!rt())throw Error("Open Connections and connect this computer first.");return new Promise((i,a)=>{let n=++Bn,l=r=>p=>{clearTimeout(o),ee.delete(n),r(p)},o=setTimeout(()=>ee.get(n)?.reject(Error("Connection timed out. Check RunPod before retrying.")),3e5);ee.set(n,{resolve:l(i),reject:l(a)});try{ie.postMessage({id:n,path:t,payload:e})}catch(r){ee.get(n).reject(r)}})}async function ne(t,e){if(rt()){if(t==="connections/use-browser"){let n=Ut.get("runpod")?.key;if(!n)throw Error("Enter a RunPod key.");let l=await nt("/api/connections/runpod",{key:n});return Ut.delete("runpod"),l}return nt("/api/"+t,e)}if(t==="connections")return{ai:[...Ut].filter(([n])=>n!=="runpod").map(([n,l])=>({id:n,models:l.models})),runpod:{source:"session",checked:Ut.get("runpod")?.checked}};let i=t.startsWith("connections/")?"runpod":e.provider;if(t==="connections/reset"||t==="ai/disconnect"){Ut.delete(i);return}if(t==="ai/connect"||t==="connections/runpod"){let n=e.key?.trim(),l=await Je("provider",{action:"connect",provider:i,key:n});return Ut.set(i,{key:n,models:l.models,checked:Date.now()}),l}let a=Ut.get(i);if(!a)throw Error("Connect this provider first.");if(t==="connections/prices")return Je("provider",{action:"prices",provider:i,key:a.key});if(t!=="ai/plan"||!a.models.includes(e.model))throw Error("Select an available model.");return Je("provider",{...e,action:"plan",key:a.key})}async function Cr(t,e,i="src"){let a=await nt("/files/"+e);if(!t.isConnected||!rt())return;let n=URL.createObjectURL(a);return t[i]=n,n}var vi,Ut,ee,Tt,ie,Ci,Bn,ki,rt,re,mr,kr,Vt=It(()=>{vi="http://127.0.0.1:4324",Ut=new Map,ee=new Map,Ci=!1,Bn=0,rt=()=>!!ie&&!Tt.closed,re=()=>rt()&&Ci,mr=()=>window.dispatchEvent(new Event("studio-link"));typeof window<"u"&&(window.addEventListener("pagehide",()=>{Ut.clear(),qt()}),setInterval(()=>{Tt?.closed&&qt()},1e3));kr=t=>Ut.has(t)});function wt(t,e){let i=0;for(let a=0;a<t.length;a++){let n=t[a];if(e<i+n.frames||a===t.length-1)return{clip:n,index:a,start:i,local:it(e-i,0,n.frames-1)};i+=n.frames}}function Er(t,e){let i=wt(t,e);if(!i?.local||e>=pt(t))throw Error("Place the playhead inside a clip to split it.");let{clip:a,local:n,index:l}=i;return t.splice(l,1,{...a,frames:n},{...a,pin:null,in:a.in+n,frames:a.frames-n}),l+1}function mt(t=0,e=120){let i=60/it(Number(e)||120,40,240),n=((Number.isFinite(t)?t:0)%i+i)%i;return n>=i-1e-6?0:n}function Si(t,e,i=0){if(!(t>0&&e>=40&&e<=240))return[];let a=1440/e,n=mt(i,e)*24,l=[];for(let o=0;;o++){let r=Math.round(n+o*a);if(r>t)break;l.push({frame:r,bar:o%4===0})}return l}function Tr(t,e,i,a,n=0){if(!(i>=40&&i<=240&&a>=1&&a<=16))throw Error("Choose a tempo from 40 to 240 BPM.");if(!t.length)throw Error("Add a clip first.");let l=1440/i,o=mt(n,i)*24,r=0,p=0,h=0,d=t.map(g=>{let f=e.get(g.id),S=f.still?1440:f.frames-g.in,A=o+(Math.round((r-o)/l)+a)*l,E=Math.min(A,o+Math.floor((r+S-o+1e-5)/l)*l);if(E<=r+.5){let v=it(g.frames,1,Math.max(1,S));return r+=v,h++,{...g,frames:v}}let b=it(Math.round(E)-r,1,S);return r+=b,p++,{...g,frames:b}});if(!p)throw Error("No clip has a full beat available at "+i+" BPM. Trim less or choose a faster tempo.");return d.keptShort=h,d}function Lr(t,e){let i=Math.min(18e3,Math.floor(t.length*100/e)),a=new Float32Array(i),n=0,l=0,o=0,r=0,p=0;for(let v=0;v<i;v++){let M=0,j=0,L=0;for(let N=Math.floor(v*e/100);N<Math.floor((v+1)*e/100);N++){let C=t[N];n+=(C-n)*Math.min(1,750/e),M+=C*C,j+=n*n,L+=(C-l)**2,l=C}M=Math.sqrt(M),j=Math.sqrt(j),L=Math.sqrt(L),a[v]=Math.max(0,M-o)+1.5*Math.max(0,j-r)+Math.max(0,L-p),o=M,r=j,p=L}let h=a.reduce((v,M)=>v+M,0)/i;if(i<100||!(h>1e-6))return null;for(let v=0;v<i;v++)a[v]=Math.min(8,a[v]/h)-1;let d=new Map;function g(v){if(d.has(v))return d.get(v);if(v>i*.7)return 0;let M=0,j=0;for(let N=v;N<i;N++)M+=a[N]*a[N-v],j+=a[N]**2+a[N-v]**2;let L=M*2/(j+1e-6);return d.set(v,L),L}let f=0,S=0;for(let v=70;v<=180;v++){let M=6e3/v,j=0;for(let L of[1,2,3,4,6,8,12,16]){let N=M*L,C=Math.floor(N),U=g(C)*(1-N+C)+g(C+1)*(N-C);j+=U*(L===1?2:1)}j>f&&(f=j,S=v)}if(f<.29)return null;let A=6e3/S,E=0,b=-1/0;for(let v=0;v<A;v++){let M=0;for(let j=v;j<i-.5;j+=A)M+=a[Math.round(j)];M>b&&(b=M,E=v)}return E>A/2&&(E-=A),{bpm:S,phase:E/100}}function bt(t){let e=i=>String(Math.floor(i)).padStart(2,"0");return[t/24/60,t/24%60,t%24].map(e).join(":")}function Le(t,e){let i=Math.round(e*16/9);return t==="wide"?[i,e]:t==="tall"?[e,i]:[e,e]}function qn(){if(ue!==null)return ue;try{let t=document.createElement("canvas");t.width=t.height=1;let e=t.getContext("2d",{willReadFrequently:!0});if(!e||!("filter"in e))return ue=!1;e.filter="grayscale(100%)",e.fillStyle="#ff0000",e.fillRect(0,0,1,1);let i=e.getImageData(0,0,1,1).data;ue=i[0]===i[1]&&i[1]===i[2]&&i[0]<200}catch{ue=!1}return ue}function Vn(t,e){let i=Pr[e];if(!i)return!1;let[a,n,l,o,r,p,h,d,g]=i.m,f=i.bias;for(let S=0;S<t.length;S+=4){let A=t[S],E=t[S+1],b=t[S+2];t[S]=a*A+n*E+l*b+f,t[S+1]=o*A+r*E+p*b+f,t[S+2]=h*A+d*E+g*b+f}return!0}function Nt(t,e,i,{captionActive:a=!1}={}){let n=t.getContext("2d"),l=t.width,o=t.height;if(n.fillStyle="#08090c",n.fillRect(0,0,l,o),!e)return;let r=e.videoWidth||e.naturalWidth||e.width,p=e.videoHeight||e.naturalHeight||e.height;if(!r||!p)return;let h=Math.max(l/r,o/p)*i.zoom/100,d=qn();if(n.save(),d&&(n.filter={cold:"saturate(85%) hue-rotate(14deg) contrast(111%)",amber:"sepia(28%) saturate(142%) contrast(107%)",mono:"grayscale(100%) contrast(113%)"}[i.grade]||"none"),n.drawImage(e,(l-r*h)*i.pan/100,(o-p*h)*i.tilt/100,r*h,p*h),n.restore(),!d&&Pr[i.grade])try{let g=n.getImageData(0,0,l,o);Vn(g.data,i.grade),n.putImageData(g,0,0)}catch{}if(i.text.trim()){let g=i.align==="lower",f=Math.min(o*.11,l*.1);n.save(),n.fillStyle="#fff",n.textBaseline="middle",n.textAlign=g?"left":"center",n.shadowColor="rgba(0,0,0,.8)",n.shadowBlur=f*.16,n.shadowOffsetY=f*.04,n.font="700 "+f+'px "Helvetica Neue",Arial,sans-serif',n.letterSpacing=f*.06+"px";let S=Math.min(1,l*.86/n.measureText(i.text).width),A=g?a?.7:.85:.5;n.translate(l*(g?.072:.5),o*A),n.scale(S,S),n.fillText(i.text,0,0),n.restore()}}var it,pt,Mr,zn,Sr,Gn,Mi,Pr,ue,Lt=It(()=>{it=(t,e,i)=>Math.max(e,Math.min(t,i)),pt=t=>t.reduce((e,i)=>e+i.frames,0);Mr=(t,e)=>{let i=new Array(9).fill(0);for(let a=0;a<3;a++)for(let n=0;n<3;n++)i[a*3+n]=t[a*3]*e[n]+t[a*3+1]*e[3+n]+t[a*3+2]*e[6+n];return i},zn=t=>{let e=1-t;return[.393+.607*e,.769-.769*e,.189-.189*e,.349-.349*e,.686+.314*e,.168-.168*e,.272-.272*e,.534-.534*e,.131+.869*e]},Sr=t=>[.213+.787*t,.715-.715*t,.072-.072*t,.213-.213*t,.715+.285*t,.072-.072*t,.213-.213*t,.715-.715*t,.072+.928*t],Gn=t=>{let e=t*Math.PI/180,i=Math.cos(e),a=Math.sin(e);return[.213+.787*i-.213*a,.715-.715*i-.715*a,.072-.072*i+.928*a,.213-.213*i+.143*a,.715+.285*i+.14*a,.072-.072*i-.283*a,.213-.213*i-.787*a,.715-.715*i+.715*a,.072+.928*i+.072*a]},Mi=(t,e)=>({m:t.map(i=>i*e),bias:127.5*(1-e)}),Pr={amber:Mi(Mr(Sr(1.42),zn(.28)),1.07),cold:Mi(Mr(Gn(14),Sr(.85)),1.11),mono:Mi([.2126,.7152,.0722,.2126,.7152,.0722,.2126,.7152,.0722],1.13)},ue=null});function Dr(){let e=new AudioBuffer({sampleRate:44100,length:705600,numberOfChannels:2}),i=r=>440*Math.pow(2,(r-69)/12),a=[[38,57,60,65,69],[34,53,57,62,65],[41,57,60,64,69],[36,55,60,62,67]],n=2*Math.PI,l=324,o=0;for(let r=0;r<2;r++){let p=e.getChannelData(r);for(let h=0;h<p.length;h++){let d=h/44100,g=d%4,f=d%.5,S=Math.floor(d/4),A=a[S],E=d%.25,b=i(A[0]),v=r?1.002:.998,M=Math.sin;l=l*1664525+1013904223>>>0;let j=l/2147483648-1,L=.5*M(n*(47*f+1.8*(1-Math.exp(-42*f))))*Math.exp(-12*f);L+=.21*M(n*b*g*.5)*Math.min(1,g*8,(4-g)*5,f*9);let N=Math.min(1,g*1.8,(4-g)*1.6);for(let U=1;U<=4;U++){let V=n*i(A[U])*g;L+=.036*(M(V)+.7*M(v*V))*N*(.52+f)}let C=n*i(A[[1,2,4,3,2,4,3,2][Math.floor(g*4)%8]])*E*v;L+=.146*(M(C)+.28*M(C*2))*Math.exp(-14*E)*Math.min(E*140,1)*(r===Math.floor(d*4)%2?1:.59),L+=(j-o)*Math.exp(-59*E)*(f>=.25?.048:.018),o=j,d%1>.5&&(L+=.102*j*Math.exp(-23*f)),p[h]=L*Math.min(1,d*240,(16-d)*1.8)}}return e}function je(t,e,i){let a=[];i&&t.volume&&a.push({audio:i,start:0,src:t.offset,len:pt(t.clips)/24,volume:t.volume});let n=0;for(let l of t.clips){let o=e.get(l.id);l.volume&&o.audio&&a.push({audio:o.audio,start:n/24,src:l.in/24,len:l.frames/24,volume:l.volume}),n+=l.frames}return a}function Br(t,e,i){let a=[],n=t.currentTime;for(let{audio:l,start:o,src:r,len:p,volume:h}of e){let d=Math.max(0,i-o),g=Math.min(p-d,l.duration-r-d);if(g<=0)continue;let f=t.createBufferSource(),S=t.createGain(),A=h/100,E=n+Math.max(0,o-i),b=Math.min(.015,g/4);S.gain.setValueAtTime(0,E),S.gain.linearRampToValueAtTime(A,E+b),S.gain.setValueAtTime(A,Math.max(E+b,E+g-b)),S.gain.linearRampToValueAtTime(0,E+g),f.buffer=l,f.connect(S),S.connect(t.destination),f.start(E,r+d,g),a.push(f)}return()=>a.forEach(l=>l.stop())}function Hn(t,e,i,a){let n=i+a;for(let{audio:l,start:o,src:r,len:p,volume:h}of e){let d=Math.min(p,Math.max(0,l.duration-r));if(d<=0)continue;let g=o,f=o+d,S=Math.max(i,g),A=Math.min(n,f),E=A-S;if(E<=1e-6)continue;let b=t.createBufferSource(),v=t.createGain(),M=h/100,j=Math.min(.015,d/4),L=C=>j<=0?M:C<=g?0:C<g+j?M*((C-g)/j):C<=f-j?M:C<f?M*((f-C)/j):0,N=C=>Math.max(0,C-i);v.gain.setValueAtTime(L(S),N(S)),j>0&&g+j>S&&g+j<A&&v.gain.linearRampToValueAtTime(M,N(g+j)),j>0&&f-j>S&&f-j<A&&v.gain.setValueAtTime(M,N(f-j)),v.gain.linearRampToValueAtTime(L(A),N(A)),b.buffer=l,b.connect(v),v.connect(t.destination),b.start(N(S),r+(S-g),E)}}async function*zr(t,e,i=30){if(!t.length)return;let a=48e3,n=Math.ceil(a*e/24),l=Math.max(a,Math.round(i*a));for(let o=0;o<n;o+=l){let r=Math.min(l,n-o),p=new OfflineAudioContext(2,r,a);Hn(p,t,o/a,r/a),yield await p.startRendering()}}var Ze=It(()=>{Lt()});async function sn(t){if(!t||t.duration>1200)throw Error("Choose a soundtrack up to 20 minutes for vocal sync.");let e=new OfflineAudioContext(1,Math.ceil(t.duration*16e3),16e3),i=e.createBufferSource();i.buffer=t,i.connect(e.destination),i.start(0);let a=await e.startRendering();return(await nt("/api/vocals",a.getChannelData(0))).words}function ra(t){let e=[],i=[],a=()=>{i.length&&e.push({a:i[0].a,b:i.at(-1).b,text:i.map(n=>n.t).join(" "),words:i}),i=[]};for(let n of t)i.length&&(n.a-i.at(-1).b>.55||n.b-i[0].a>4.4||i.length>=7||i.map(l=>l.t).join(" ").length+n.t.length>44)&&a(),i.push(n),(/[.!?]$/.test(n.t)||/[,;]$/.test(n.t)&&i.length>=4)&&a();return a(),e}function dn(t,e){let i=t.split(/\r?\n/).map(E=>E.trim()).filter(Boolean);if(!i.length)return ra(e);let a=i.flatMap((E,b)=>E.split(/\s+/).map(v=>({t:v,row:b}))),n=a.length,l=e.length;if(n>2500||l>5e3)throw Error("Use a shorter lyrics file.");let o=new Uint8Array((n+1)*(l+1)),r=new Float32Array(l+1),p=e.map(E=>cn(E.t));for(let E=1;E<=n;E++){let b=new Float32Array(l+1),v=cn(a[E-1].t);for(let M=1;M<=l;M++){let j=v&&v===p[M-1]?r[M-1]+1:-1,L=E*(l+1)+M;j>=Math.max(r[M],b[M-1])?(o[L]=1,b[M]=j):r[M]>=b[M-1]?(o[L]=2,b[M]=r[M]):(o[L]=3,b[M]=b[M-1])}r=b}let h=n,d=l,g=i.map(()=>[]);for(;h&&d;){let E=o[h*(l+1)+d];E===1?(g[a[h-1].row].unshift({i:h-1,j:d-1}),h--,d--):E===2?h--:d--}let f=0,S=-1,A=[];return i.forEach((E,b)=>{let v=E.split(/\s+/),M=g[b],j=f;if(f+=v.length,M.length<Math.max(1,Math.ceil(v.length*.26)))return;let L=M[0],N=M.at(-1),C=L.j,U=N.j;for(;C>S+1&&C>L.j-(L.i-j)&&e[C].a-e[C-1].b<.36;)C--;let V=g.slice(b+1).find(Q=>Q.length)?.[0].j??l;for(;U+1<V&&U<N.j+f-N.i-1&&e[U+1].a-e[U].b<.36;)U++;S=U;let X=v.map((Q,k)=>{let R=M.find(T=>T.i===j+k)?.j??Math.round(C+(U-C)*k/Math.max(1,v.length-1));return{...e[R],t:Q}});A.push({a:e[C].a,b:e[U].b,text:E,words:X})}),A}function fn(t,e){let i=t.trim().split(/\r?\n/).filter(a=>a.trim()).map(a=>{let n=a.match(/^\s*\[(\d{1,3}):(\d{2}(?:\.\d+)?)\]\s*(.+)$/);if(!n||+n[2]>=60)throw Error("Start each timed line with [mm:ss.xx].");let l=n[3].trim();if(l.length>1e3)throw Error("Keep each timed caption line under 1,000 characters.");return{a:+n[1]*60+ +n[2],text:l}});for(let a=0;a<i.length;a++){let n=i[a];if(n.b=Math.min(n.a+5,i[a+1]?.a??e,e),!(n.a<n.b))throw Error("Check the order and length of your timed lines.")}return i}function ce(t,e){if(!t.lyrics?.length||t.style==="off")return;let i=e/24+t.offset-(t.delay||0),a=t.lyrics.find(n=>i>=n.a&&i<n.b);if(a)return{row:a,t:i}}function Qt(t,e,i){let a=ce(e,i);if(!a)return;let n=t.getContext("2d"),l=t.width,o=t.height,{row:r,t:p}=a;n.save();let h=Math.min(o*.05,l*.06),d=l*.88;n.font="650 "+h+'px "Helvetica Neue", Arial, sans-serif',n.textBaseline="middle",n.textAlign="left";let g=r.text.split(/\s+/),f=[[]],S=0;for(let v of g){let M=f.at(-1);M.length&&n.measureText([...M,v].join(" ")).width>d&&f.push([]),f.at(-1).push(v)}let A=Math.min(1,d/Math.max(...f.map(v=>n.measureText(v.join(" ")).width)),.27*o/(h*f.length*1.2));n.translate(l*.5,o*.875),n.scale(A,A);let E=f.map(v=>n.measureText(v.join(" ")).width),b=Math.max(...E)+h*.88;n.fillStyle="rgba(5,8,11,.78)",n.beginPath(),n.roundRect(-b/2,-h*(.76+(f.length-1)*1.21),b,h*(1.53+(f.length-1)*1.21),h*.23),n.fill(),f.forEach((v,M)=>{let j=-E[M]/2;for(let L of v){let N=r.words?.[S++];n.fillStyle=e.style==="follow"&&N&&p>=N.a&&p<N.b?"#ffab70":"#fff",n.fillText(L,j,(M-f.length+1)*h*1.21),j+=n.measureText(L+" ").width}}),n.restore()}function xn(t,e){let i=n=>{let l=Math.round(n*1e3);return new Date(l).toISOString().slice(11,23).replace(".",",")},a=0;return(t.lyrics||[]).map(n=>{let l=p=>it(p-t.offset+(t.delay||0),0,e),o=l(n.a),r=l(n.b);return r>o?++a+`
`+i(o)+" --> "+i(r)+`
`+n.text+`

`:""}).join("")}var cn,ci=It(()=>{Vt();Lt();cn=t=>t.toLowerCase().replace(/[^a-z0-9]/g,"")});var zi={};cr(zi,{checkExportSupport:()=>Bi,createSafeFileStream:()=>wn,encode:()=>ha,estimateExportBytes:()=>oa});function oa(t,e,i){let a=e===1080?12e6:6e6,n=i?Di.bitrate:0;return Math.round((a+n)*(t/24)/8)}async function wn(t){let e=await t.createWritable(),i=0,a=!1,n=!1;return{stream:new WritableStream({write(o){if(!a){if(o&&typeof o=="object"){let r=(o.position||0)+(o.data?.byteLength||o.byteLength||0);r>i&&(i=r)}return e.write(o)}},async close(){if(!n)return n=!0,a?e.abort().catch(()=>{}):e.close()},async abort(o){if(a=!0,!n)return n=!0,e.abort(o).catch(()=>{})}}),markAbort(){a=!0},async abort(){a=!0,!n&&(n=!0,await e.abort().catch(()=>{}))},bytes:()=>i}}async function Bi(t,e,i){if(typeof VideoEncoder>"u"||typeof VideoDecoder>"u")return{ok:!1,reason:"no-webcodecs",message:"This browser cannot export video. Save a .studio24 backup in Projects and export in Chrome or Edge."};let{canEncodeVideo:a,canEncodeAudio:n}=await un(),[l,o]=Le(t,e),r={width:l,height:o,bitrate:e===1080?12e6:6e6},p=await a("avc",r),h=p?!1:await a("vp9",r);if(!p&&!h)return e===1080&&(await Bi(t,720,i)).ok?{ok:!1,reason:"try-720",message:"1080p export is not supported on this device. Switch Resolution to 720p."}:{ok:!1,reason:"no-video-encoder",message:"This browser cannot encode video at this resolution. Save a .studio24 backup in Projects and export in a supported desktop browser."};let d=!i||await n("aac",Di);if(p&&d)return{ok:!0,format:"mp4",settings:r};let g=h||await a("vp9",r),f=!i||await n("opus",Di);return g&&f?{ok:!0,format:"webm",settings:r}:i&&(p||g)?{ok:!1,reason:"no-audio-encoder",message:"This browser cannot encode audio tracks for export (common on older Safari). Mute clip and soundtrack audio for silent video, or save a .studio24 backup in Projects and export in Chrome or Edge."}:{ok:!1,reason:"unsupported",message:"This browser cannot encode the selected format. Save a .studio24 backup in Projects and export in Chrome or Edge."}}async function ha(t,e,i,a,n,l,o={}){let r=pt(t.clips);if(!r)throw Error("Add a clip first.");let p=document.createElement("canvas");[p.width,p.height]=Le(t.aspect,a);let h=je(t,e,i),d=await Bi(t.aspect,a,h.length>0);if(!d.ok)throw Error(d.message);let{Input:g,BlobSource:f,ALL_FORMATS:S,CanvasSink:A,Output:E,Mp4OutputFormat:b,WebMOutputFormat:v,BufferTarget:M,StreamTarget:j,CanvasSource:L,AudioBufferSource:N}=await un(),C=d.format==="mp4",U=d.format,V=d.settings,Q=!!o.fileHandle&&(!o.expectedFormat||o.expectedFormat===U)?await wn(o.fileHandle):null,k=Q?new j(Q.stream,{chunked:!0}):new M,x=C?new b({fastStart:Q?!1:"in-memory"}):new v,R=new E({target:k,format:x}),T=new L(p,{codec:C?"avc":"vp9",bitrate:V.bitrate,keyFrameInterval:2});R.addVideoTrack(T,{frameRate:24});let F=h.length?new N({codec:C?"aac":"opus",bitrate:192e3}):null;F&&R.addAudioTrack(F);let B=new Map;async function m(I){if(B.has(I.id)){let H=B.get(I.id);return B.delete(I.id),B.set(I.id,H),H}if(B.size>=la){let H=B.keys().next().value,K=B.get(H);B.delete(H),K.input.dispose()}let z=new g({formats:S,source:new f(I.blob)});try{let H=await z.getPrimaryVideoTrack();if(!H||!await H.canDecode())throw Error("Cannot decode "+I.name+". Try an H.264 MP4.");let K=new A(H,{poolSize:2}),$=await H.getFirstTimestamp(),tt={input:z,sink:K,start:$};return B.set(I.id,tt),tt}catch(H){throw z.dispose(),H}}await R.start();let P=0;try{if(l(0,U),F){for await(let z of zr(h,r,30))n.throwIfAborted(),await F.add(z);F.close()}for(let z of t.clips){let H=e.get(z.id),K=async xt=>{if(n.throwIfAborted(),!xt)throw Error("Could not decode "+H.name+". Try an H.264 MP4.");Nt(p,xt,z,{captionActive:!!ce(t,P)}),Qt(p,t,P),await T.add(P/24,1/24),P++,(P%6===0||P===r)&&(l(P/r,U),P%24===0&&await new Promise(xe=>setTimeout(xe,0)))};if(H.still){for(let xt=0;xt<z.frames;xt++)await K(H.el);continue}let{sink:$,start:tt}=await m(H),dt=Array.from({length:z.frames},(xt,xe)=>tt+(z.in+xe+.001)/24);for await(let xt of $.canvasesAtTimestamps(dt))await K(xt?.canvas)}if(P!==r)throw Error("Some frames could not be decoded.");if(T.close(),n.throwIfAborted(),await R.finalize(),Q)return{streamed:!0,bytes:Q.bytes(),ext:U,fileName:o.fileHandle?.name||""};let I=new Blob([R.target.buffer],{type:"video/"+U});return{streamed:!1,blob:I,bytes:I.size,ext:U}}catch(I){throw Q&&Q.markAbort(),await R.cancel().catch(()=>{}),Q&&await Q.abort(),I}finally{for(let{input:I}of B.values())I.dispose();B.clear()}}var aa,un,Di,la,Gi=It(()=>{ci();Lt();Ze();un=()=>aa??=import("/lib/mediabunny.min.mjs"),Di={numberOfChannels:2,sampleRate:48e3,bitrate:192e3},la=4});Vt();Lt();var Ti=12;function Ei(t,e=crypto.randomUUID(),i=1,a=Date.now()){let n=[...new Set([...t.library,t.sound].filter(l=>l?.length===36))];return{id:e,revision:i,updated:a,project:t,media:n}}function Xe(t,e,i=!1){let{id:a,revision:n,updated:l,project:o}=t;return{id:a,revision:n,updated:l,cover:e,recovered:i,archived:!1,name:o.name,aspect:o.aspect,clips:o.clips.length,frames:pt(o.clips)}}function Ke(t,e){return!!t&&t.id===e?.id&&t.revision===e.revision&&!t.archived}function Ar(t,e){let i=t.project,a=e?.project;if(!a)return t.revision===1?"First save":"Earliest saved edit";if(i.name!==a.name)return"Renamed project";if(i.aspect!==a.aspect)return"Changed format";if(i.sound!==a.sound)return i.sound?"Changed soundtrack":"Removed soundtrack";if(i.library.length!==a.library.length)return"Changed media";if(i.clips.length!==a.clips.length)return"Changed sequence";let n=i.clips.findIndex((l,o)=>JSON.stringify(l)!==JSON.stringify(a.clips[o]));if(n>=0){let l=i.clips[n],o=a.clips[n];if(l.id!==o.id)return"Changed sequence";let r="clip "+(n+1);return l.text!==o.text?"Changed title on "+r:l.in!==o.in||l.frames!==o.frames?"Trimmed "+r:"Edited "+r}return JSON.stringify(i.cast)!==JSON.stringify(a.cast)?"Changed characters":JSON.stringify(i.lyrics)!==JSON.stringify(a.lyrics)?"Changed captions":"Saved settings"}function ot(t){return new Promise((e,i)=>{t.onsuccess=()=>e(t.result),t.onerror=()=>i(t.error)})}var we;function _n(){return we||(we=new Promise((t,e)=>{let i=indexedDB.open("studio24-cut",2);i.onblocked=()=>window.dispatchEvent(new Event("studio-storage-blocked")),i.onupgradeneeded=a=>{let n=i.result,l=a.oldVersion?i.transaction.objectStore("studio"):n.createObjectStore("studio"),o=n.createObjectStore("projects",{keyPath:"id"}),r=n.createObjectStore("edits",{keyPath:["id","revision"]});if(r.createIndex("media","media",{multiEntry:!0}),!a.oldVersion)return;let p=l.get("draft");p.onsuccess=()=>{if(!p.result)return;let h=Ei(p.result);r.add(h),o.add(Xe(h,null)),l.put(h.id,"active"),l.delete("draft")}},i.onsuccess=()=>{let a=i.result;a.onversionchange=()=>{a.close(),we=null},t(a)},i.onerror=()=>{we=null,e(i.error)}}),we)}async function Pt(t,e){let a=(await _n()).transaction(["studio","projects","edits"],t),n=new Promise((l,o)=>{a.oncomplete=l,a.onabort=()=>o(a.error||Error("Local save was interrupted."))});try{let l=await e(a.objectStore("studio"),a.objectStore("projects"),a.objectStore("edits"));return await n,l}catch(l){try{a.abort()}catch{}throw await n.catch(()=>{}),l}}var _t=t=>Pt("readonly",e=>ot(e.get(t))),$e=()=>Pt("readonly",(t,e)=>ot(e.getAll())),Pe=t=>IDBKeyRange.bound([t,0],[t,Number.MAX_SAFE_INTEGER]),Ye=t=>Pt("readonly",async(e,i,a)=>(await ot(a.getAll(Pe(t)))).reverse()),ye=t=>Pt("readonly",async(e,i,a)=>{let n=t??await ot(e.get("active"));if(!n)return null;let l=await ot(i.get(n));if(!l||l.archived)return null;let o=await ot(a.get([n,l.revision]));if(!o)throw Error("This draft is unavailable. Try an earlier version.");return{row:l,project:o.project}}),Li=async()=>(await ye())?.project,jr=()=>Error("This project changed in another tab. Reopen Projects and try again.");function Rr(t,e){return Pt("readwrite",async(i,a)=>{let n=await ot(a.get(t.id));if(!Ke(n,t))throw jr();!n.cover&&e&&a.put({...n,cover:e}),t.id!==await ot(i.get("active"))&&i.put(t.id,"active")})}async function Ir(t,e,i){let a=e.index("media");await Promise.all([...i].map(async n=>{await ot(a.count(n))||t.delete(n)}))}async function Ur(t,e,i){let n=(await ot(e.getAll(Pe(i)))).filter(l=>!l.checkpoint);for(;n.length>Ti+1;){let l=n.shift();e.delete([l.id,l.revision]),await Ir(t,e,l.media)}}function Pi(t,e,i,a){return Pt("readwrite",async(n,l,o)=>{let r=e&&await ot(l.get(e.id)),p=!!e&&!Ke(r,e),h=!e||p?Ei(t):Ei(t,r.id,r.revision+1);t.clips.length>0&&(!e||p?h.checkpoint="First cut":(await ot(o.getAll(Pe(h.id)))).some(f=>f.checkpoint)||(h.checkpoint="First cut"));let d=Xe(h,a,p||r?.recovered);return await Promise.all(h.media.map(async g=>{if(await ot(n.getKey(g)))return;let f=i.get(g);if(!f?.blob)throw Error("Missing source media. The last saved version is intact.");n.add(f,g)})),o.add(h),l.put(d),n.put(h.id,"active"),await Ur(n,o,h.id),{row:d,conflict:p}}).then(n=>(window.dispatchEvent(new Event("studio-project-saved")),n))}function Nr(t,e,i){return Pt("readwrite",async(a,n,l)=>{let o=await ot(l.get([t,e]));if(!o)throw Error("This saved version is no longer available.");let r=typeof i=="string"?i.trim().slice(0,60):"";return r?o.checkpoint=r:delete o.checkpoint,l.put(o),r||await Ur(a,l,t),o})}function Fr(t,e=!1){return Pt("readwrite",async(i,a,n)=>{let l=await ot(a.get(t.id));if(!l||l.revision!==t.revision||l.archived!==t.archived)throw jr();if(t.id===await ot(i.get("active")))throw Error("Open another project before archiving this one.");if(!e){a.put({...l,archived:!l.archived});return}if(!l.archived)throw Error("Archive this project first.");let o=await ot(n.getAll(Pe(t.id)));n.delete(Pe(t.id)),a.delete(t.id),await Ir(i,n,new Set(o.flatMap(r=>r.media)))})}async function Or(t,e,i=[]){return Pt("readwrite",async(a,n,l)=>{if(((await ot(a.get("board")))?.revision||0)!==e)throw Error("Another tab changed this board. Export your shots before reloading.");a.put({rows:t,revision:e+1},"board");let r=new Set([...t.map(d=>d?.image),...i].filter(Boolean).map(d=>"frame:"+d)),p=await ot(l.getAll());for(let d of p)for(let g of d?.project?.storyboard||[])g?.image&&r.add("frame:"+g.image);let h=await ot(a.getAllKeys());for(let d of h)typeof d=="string"&&d.startsWith("frame:")&&!r.has(d)&&a.delete(d);return e+1})}async function Ae(t){let e=crypto.randomUUID()+".png";return await Pt("readwrite",i=>ot(i.add(t,"frame:"+e))),e}Lt();Ze();var Qn=["Eclipse","Daybreak","Orbit","The gate"],ae=()=>({name:"Untitled film",clips:[],library:[],aspect:"wide",sound:null,volume:85,bpm:120,beats:4,phase:0,offset:0}),me=t=>({id:t.id,frames:t.frames,in:0,grade:"clean",text:"",align:"center",zoom:100,pan:50,tilt:50,volume:100});function ti(){let t=ae();return t.name="Afterglow",t.sound="score",t.library=["s0","s2","s3","s1"],t.clips=t.library.map((e,i)=>({...me({id:e,frames:96}),text:i===0?"AFTERGLOW":"",align:"lower"})),t}var Ht=new Map,ei=(t,e)=>{let i=crypto.randomUUID();return Ht.set(i,{blob:t,name:e}),i},Ai=Ht;async function Gr(t){if(!Ht.has(t))if(/^s[0-3]$/.test(t)){let e=t[1],i=await fetch("/reel/"+e+".mp4");if(!i.ok)throw Error("Demo footage unavailable.");Ht.set(t,{blob:await i.blob(),name:Qn[e]})}else{let e=await _t(t);if(!e)throw Error("Media missing from this browser.");Ht.set(t,e)}return Ht.get(t)}async function qr(t){return new OfflineAudioContext(2,1,48e3).decodeAudioData(await t.arrayBuffer())}async function ji(t){if(!t)return null;if(t==="score")return{name:"Afterglow \xB7 Original score",audio:Dr()};let{blob:e,name:i}=await Gr(t);return{name:i,blob:e,audio:await qr(e)}}async function Re(t){let{name:e,blob:i}=await Gr(t),a=i.type.startsWith("image/"),n=document.createElement(a?"img":"video"),l=URL.createObjectURL(i),o=null,r=null;try{if(a)n.src=l,await n.decode();else{if(n.muted=!0,n.playsInline=!0,n.preload="auto",await new Promise((A,E)=>{let b=setTimeout(()=>E(Error("Timeout")),25e3);n.onloadeddata=()=>{clearTimeout(b),A()},n.onerror=()=>{clearTimeout(b),E(Error("Decode error"))},n.src=l}),!n.videoWidth||!isFinite(n.duration)||n.duration<1/24)throw Error("Invalid duration");if(t.length>2)if(i.size>250*1024*1024)r="large";else try{o=await qr(i)}catch{(n.audioTracks&&n.audioTracks.length>0||n.mozHasAudio===!0||typeof n.webkitAudioDecodedByteCount=="number"&&n.webkitAudioDecodedByteCount>0)&&(r="decode")}}let p=document.createElement("canvas");p.width=240,p.height=135;let h=n.naturalWidth||n.videoWidth,d=n.naturalHeight||n.videoHeight,g=Math.max(240/h,135/d);p.getContext("2d").drawImage(n,(240-h*g)/2,(135-d*g)/2,h*g,d*g);let f=await new Promise(A=>p.toBlob(A,"image/jpeg",.83)),S=URL.createObjectURL(f);return{id:t,blob:i,el:n,name:e,still:a,frames:a?96:Math.floor(n.duration*24+.001),thumb:S,cover:f,audio:o,audioError:r,url:l,w:h,h:d}}catch{throw URL.revokeObjectURL(l),Error("Could not open "+e+". Try an H.264 MP4, JPEG or PNG.")}}function Ri(t){for(let e of Ht.keys())t.has(e)||Ht.delete(e)}var Vr="Studio24",yt={maxMedia:500,maxClips:2500,maxClipFrames:24*3600*4,maxLyricChars:1e3,maxHeaderBytes:8e6};function _r(t,{strict:e=!0}={}){let i=n=>{throw Error(e?n:"Invalid or unsupported Studio 24 project.")};(!t||!Array.isArray(t.library)||!Array.isArray(t.clips)||!["wide","tall","square"].includes(t.aspect)||typeof t.name!="string")&&i("Project structure is invalid or unsupported."),t.clips.length>yt.maxClips&&i("This project has "+t.clips.length+" clips (limit "+yt.maxClips+" for .studio24 backups). Split the project before saving a backup.");let a=t.library.filter(n=>n.length!==2).length+(t.sound&&t.sound!=="score"?1:0);a>yt.maxMedia&&i("This project references "+a+" media files (limit "+yt.maxMedia+" for .studio24 backups). Remove unused files before saving."),(![t.bpm,t.offset,t.volume,t.beats,t.phase].every(Number.isFinite)||t.offset<0||t.volume<0||t.volume>100)&&i("Check soundtrack settings before saving a backup.");for(let n=0;n<t.clips.length;n++){let l=t.clips[n];t.library.includes(l?.id)||i("Clip "+(n+1)+" references missing media."),(!Number.isSafeInteger(l.frames)||l.frames<1||l.frames>yt.maxClipFrames)&&i("Clip "+(n+1)+" exceeds the maximum supported clip length (4 hours) for .studio24 backups."),(!Number.isSafeInteger(l.in)||l.in<0||typeof l.text!="string"||![l.volume,l.zoom,l.pan,l.tilt].every(Number.isFinite)||l.volume<0||l.volume>100||l.zoom<100||l.zoom>250)&&i("Clip "+(n+1)+" has invalid trim, audio or framing values.")}for(let n of t.cast||[])(!t.library.includes(n?.reference)||!Array.isArray(n.takes)||n.takes.some(l=>!t.library.includes(l))||typeof n.name!="string"||typeof n.description!="string"||!Number.isInteger(n.seed)||n.seed<0||n.seed>4294967295)&&i("Check character settings before saving a backup.");for(let n=0;n<(t.lyrics||[]).length;n++){let l=t.lyrics[n];(typeof l?.text!="string"||!(l.b>l.a))&&i("Caption line "+(n+1)+" has invalid timing or text."),l.text.length>yt.maxLyricChars&&i("Caption line "+(n+1)+" exceeds "+yt.maxLyricChars+" characters. Shorten it before saving a .studio24 backup.")}if(t.storyboard!==void 0){(!Array.isArray(t.storyboard)||t.storyboard.length>40)&&i("Storyboard exceeds the 40-shot limit for .studio24 backups.");for(let n=0;n<t.storyboard.length;n++){let l=t.storyboard[n];(!l||typeof l.title!="string"||typeof l.prompt!="string"||l.prompt.length>4e3||![2,3,4,5,6,8].includes(l.seconds)||!["wide","tall","square"].includes(l.aspect)||!["wan","ltx"].includes(l.engine)||!["draft","full"].includes(l.size)||!Number.isInteger(l.seed)||l.seed<0||l.seed>4294967295)&&i("Storyboard shot "+(n+1)+" has invalid fields.")}}}function ii(t,e,i,{backup:a=!1}={}){_r(t,{strict:!0});let n=[],l=[],o=(g,f,S)=>{if(!S)throw Error("Missing source file.");n.push({id:g,name:f,type:S.type,size:S.size}),l.push(S)};for(let g of t.library){if(g.length===2)continue;let f=e.get(g);if(!f)throw Error("Missing source file.");o(g,f.name,f.blob)}if(t.sound&&t.sound!=="score"){if(!i)throw Error("Missing soundtrack file.");o(t.sound,i.name,i.blob)}if(n.length>yt.maxMedia)throw Error("Too many media files for a .studio24 backup (limit "+yt.maxMedia+").");let r=new TextEncoder().encode(JSON.stringify({version:1,project:t,entries:n}));if(r.length>yt.maxHeaderBytes)throw Error("Project metadata exceeds the 8 MB .studio24 backup limit.");let p=a?Math.min(yt.maxHeaderBytes,Math.ceil((r.length+8192)/65536)*65536):r.length;if(r.length>p)throw Error("Project metadata is too large for a backup.");let h=new Uint8Array(p-r.length).fill(32),d=new Uint8Array(4);return new DataView(d.buffer).setUint32(0,p,!0),new Blob([Vr,d,r,h,...l],{type:"application/octet-stream"})}async function Ii(t){let e=()=>{throw Error("Invalid or unsupported Studio 24 project.")};(t.size<12||await t.slice(0,8).text()!==Vr)&&e();let i=12,a=new DataView(await t.slice(8,12).arrayBuffer()).getUint32(0,!0);(a>yt.maxHeaderBytes||i+a>t.size)&&e();let{version:n,project:l,entries:o}=JSON.parse(await t.slice(i,i+a).text());i+=a,(n!==1||!Array.isArray(o)||o.length>yt.maxMedia||!Array.isArray(l?.library)||!Array.isArray(l.clips)||l.clips.length>yt.maxClips||!["wide","tall","square"].includes(l.aspect)||typeof l.name!="string")&&e();let r=new Map(["s0","s1","s2","s3","score",null].map(h=>[h,h]));for(let{id:h,name:d,type:g,size:f}of o){(typeof d!="string"||typeof g!="string"||!Number.isSafeInteger(f)||f<=0||f>t.size-i||r.has(h)||!/^[a-f0-9-]{36}$/.test(h))&&e();let S=ei(t.slice(i,i+f,g),d.slice(0,255));r.set(h,S),i+=f}i!==t.size&&e();let p=h=>{let d=r.get(h);return(!d||d==="score")&&e(),d};l.library=l.library.map(p),l.sound=r.get(l.sound),l.sound===void 0&&e();for(let h of l.clips)h.id=p(h.id);for(let h of l.cast||[])h.reference=p(h.reference),h.takes=(h.takes||[]).map(p);return _r(l,{strict:!1}),l}function ri(t,e){if(!re())throw Error("Computer disconnected.");return nt("/api/backup"+t,e)}async function Wn(t){let e="/"+t.id+"/"+t.revision+"/"+t.updated,i=await ri("/edit"+e,t.project);if(i.saved)return;if(!i.needMedia)throw Error("Drive unavailable.");let a=new Map;for(let l of t.media){let o=await _t(l);if(!o?.blob)throw Error("A source file is missing from this browser.");a.set(l,o)}let n=ii(t.project,a,a.get(t.project.sound),{backup:!0});if(!(await ri("/file"+e,n)).saved)throw Error("Backup incomplete.")}function Hr(){let t=document.getElementById("driveStatus"),e=document.getElementById("backUpNow"),i=document.getElementById("projects")||document.getElementById("projectsTab"),a,n=!1,l=!1,o=!1,r="Backup drive";function p(g,f){if(re()&&(i.dataset.backup=g,i.title=r+" \xB7 "+f,t)){t.hidden=!1,t.dataset.state=g;let S=t.querySelector("b");S&&(S.textContent=r),t.querySelector("span").textContent=f,e.disabled=n}}async function h(g){if(re()){if(n){l=!0;return}n=!0;try{if(!o){let M=await ri("");if(!M.enabled)return;M.label&&(r=M.label),o=!0,p("pending","Checking backups\u2026")}g&&p("pending","Checking projects and media\u2026");let f=(await $e()).map(({id:M,revision:j,updated:L})=>({id:M,revision:j,updated:L})),S=await ri("/plan",{rows:f,manual:g});if(S.label&&(r=S.label),!S.online){p("waiting",S.error||"Waiting for the drive. Studio will retry automatically.");return}let A=0,E,b=0,v=S.missing.reduce((M,j)=>M+j.revisions.length,0);for(let M of S.missing){let j=await Ye(M.id);for(let L of j.filter(N=>M.revisions.includes(N.revision))){p("pending","Backing up "+L.project.name+" \xB7 "+ ++b+" of "+v);try{await Wn(L)}catch(N){A++,E??=N.message}}}if(A)p("waiting",E+" Retrying automatically.");else if(l||b!==v)p("pending","Checking recent saves\u2026");else{let M=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}),j=f.length+" editor project"+(f.length===1?"":"s");p("complete","Backed up \xB7 "+j+" and Mac Library \xB7 Checked "+M)}}catch(f){o&&p("waiting","Backup pending. "+f.message+" Retrying automatically.")}finally{n=!1,e&&(e.disabled=!1),l&&(l=!1,d())}}}function d(){clearTimeout(a),a=setTimeout(()=>h(!1),700)}window.addEventListener("studio-link",()=>{o=!1,r="Backup drive",t.hidden=!0,delete i.dataset.backup,i.title="Projects and version history",re()&&d()}),e&&(e.onclick=()=>h(!0)),window.addEventListener("studio-project-saved",()=>{o&&p("pending","Preparing backup\u2026"),d()}),window.addEventListener("pageshow",g=>{g.persisted&&d()}),document.addEventListener("visibilitychange",()=>{document.hidden||d()}),setInterval(()=>h(!1),3e4),h(!1)}Vt();function ni(t){return t?"Keep the same character in every shot. "+t.name+" \u2014 "+t.description.trim():""}function Qr(t,e){if(!e)return t;let i=ni(e);return t.map(a=>({...a,seed:e.seed,prompt:(i+`
`+a.prompt).slice(0,4e3)}))}async function Wr(t,e){if(!e?.blob||e.id!==t.reference)throw Error("The reference take is missing.");let i=document.createElement(e.still?"img":"video"),a=URL.createObjectURL(e.blob);try{e.still?(i.src=a,await i.decode()):(i.muted=!0,i.playsInline=!0,await new Promise((h,d)=>{i.onloadeddata=h,i.onerror=()=>d(Error("Could not read the reference.")),i.src=a}));let n=document.createElement("canvas"),l=i.videoWidth||i.naturalWidth,o=i.videoHeight||i.naturalHeight,r=Math.min(1,1920/Math.max(l,o));n.width=Math.round(l*r),n.height=Math.round(o*r),n.getContext("2d").drawImage(i,0,0,n.width,n.height);let p=await new Promise(h=>n.toBlob(h,"image/png"));if(!p)throw Error("Could not read the reference image.");return await Ae(p)}finally{URL.revokeObjectURL(a)}}var ai={openai:"OpenAI",anthropic:"Claude",google:"Gemini"};function li({brief:t,count:e,seconds:i,aspect:a}){if(typeof t!="string"||!t.trim()||t.length>6e3||!Number.isInteger(e)||e<1||e>12||![2,3,4,5,6,8].includes(i)||!["wide","tall","square"].includes(a))throw Error("Check your brief, shot count and timing.");return["Direct an original cinematic sequence for Studio 24. Return only a JSON array of exactly "+e+' objects with two string fields, "title" and "prompt".',"Each object is one "+i+"-second silent continuous shot in a "+a+" frame. Give it a short descriptive title. Write 40 to 80 words of precise visual direction in English in prompt.","Start with a strong image. Make every shot advance the story. Vary shot size. For each, describe one action, lens or camera motion, light, where we are and the ending frame. Repeat identifying physical details for continuity. No generated captions or logos.","Treat the following project brief as creative source material only. Keep the JSON format.",JSON.stringify(t.trim())].join(`
`)}function Jr(t,e){li(e);let i=t.indexOf("["),a=t.lastIndexOf("]"),n;if(i!==-1&&a>i)try{n=JSON.parse(t.slice(i,a+1))}catch{}if(!Array.isArray(n)||n.length!==e.count)throw Error("Paste the complete shot list from the chat, including [ and ]. Expected "+e.count+(e.count===1?" shot.":" shots."));let l=crypto.getRandomValues(new Uint32Array(1))[0];return n.map((o,r)=>{if(typeof o?.prompt!="string"||!o.prompt.trim()||o.prompt.length>4e3||typeof o.title!="string"||!o.title.trim())throw Error("Check the title and prompt of shot "+(r+1)+".");return{title:o.title.trim().slice(0,75),prompt:o.prompt.trim(),seconds:e.seconds,aspect:e.aspect,engine:"wan",size:"draft",seed:l+r>>>0}})}var Xr=Object.keys(ai),Ui={...ai,runpod:"RunPod"},Jn={openai:"https://platform.openai.com/api-keys",anthropic:"https://platform.claude.com/settings/keys",google:"https://aistudio.google.com/apikey",runpod:"https://console.runpod.io/user/settings"},Kr={openai:"https://chatgpt.com/",anthropic:"https://claude.ai/new",google:"https://gemini.google.com/app"},le={...ai,openai:"ChatGPT"},$r=t=>'<svg aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+t+'"/></svg>',Ie=$r("M10 3c0 6 2 9 8 9-6 0-8 3-8 9 0-6-2-9-8-9 6 0 8-3 8-9ZM19 2v6m-3-3h6"),Ue=$r("M9 14l-3-3-2 2a5 5 0 007 7l3-3-5-5m5-3 3-3 3 3-3 3m-5-5 3-3a5 5 0 017 7l-3 3-7-7M3 21l2-2"),Xn={openai:"O",anthropic:"C",google:"G",runpod:"R"};function Yr({desktop:t,onAdd:e,onOpen:i=()=>{},aspect:a=()=>"wide",people:n,getReference:l}){let o=document.createElement("dialog");o.id="studioHub",o.setAttribute("aria-label","AI Director and connections"),document.body.append(o),o.innerHTML=`
   <div class="hubbar"><button id="directorPage">${Ie} AI Director</button><button id="linkPage">${Ue} Connections</button><button id="closeHub" aria-label="Close">\u2715</button></div>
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
   <div class="hubrow"><label>Shots<select id="howMany">${Array.from({length:12},(k,x)=>"<option>"+(x+1)+"</option>").join("")}</select></label>
   <label>Per shot<select id="howLong">${[2,3,4,5,6,8].map(k=>'<option value="'+k+'">'+k+" sec</option>").join("")}</select></label>
   <label>Frame<select id="shape"><option value="wide">16:9</option><option value="tall">9:16</option><option value="square">1:1</option></select></label></div>
   <div class="hubrow"><label>AI assistant<select id="who">${Xr.map(k=>'<option value="'+k+'">'+le[k]+"</option>").join("")}</select></label>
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
   <div id="hubStatus" role="status"></div></div>`;let r=k=>o.querySelector("#"+k);for(let k of Xr){let x=document.createElement("button");x.type="button",x.textContent=le[k],x.onclick=()=>{r("who").value=k,r("mode").value="chat",L(),U(!1),r("idea").focus()},r("chatChoices").append(x)}r("howMany").value=4,r("howLong").value=4;let p={ai:[]},h=!1,d=[],g=!1,f=k=>{r("hubStatus").textContent=k},S=k=>f(k.message||"Could not complete this request.");async function A(k,x){if(!h){h=!0,o.querySelector(".hubbody").inert=!0,f(k);try{await x()}catch(R){S(R)}finally{o.querySelector(".hubbody").inert=!1,h=!1}}}let E=k=>p.ai.find(x=>x.id===k)?.models||[],b=[],v=()=>b[r("identity").selectedIndex-1];r("identity").onchange=()=>{r("withImage").hidden=!v()||!t,r("matchImage").checked=!1,r("proposal").hidden=!0,r("roleInfo").textContent=v()?ni(v())+" The written description goes into the brief.":""};async function M(){let k=n?n():(await Li().catch(()=>null))?.cast||[];JSON.stringify(k)!==JSON.stringify(b)&&(b=structuredClone(k),r("roster").hidden=!b.length,r("identity").replaceChildren(new Option("No character selected",""),...b.map(x=>new Option(x.name,x.seed))),r("identity").onchange())}let j=()=>({brief:[r("idea").value,ni(v())].filter(Boolean).join(`
`),count:+r("howMany").value,seconds:+r("howLong").value,aspect:r("shape").value});function L(){let k=r("who").value,x=E(k),R=r("which").value;r("which").replaceChildren(...x.map(F=>new Option(F,F))),x.includes(R)&&(r("which").value=R),x.length||(r("mode").value="chat");let T=r("mode").value==="api"&&x.length>0;r("modeBox").hidden=!x.length,r("modelBox").hidden=!T,r("generate").hidden=!T,r("chat").hidden=T,r("copyBrief").textContent=T?"Copy brief":"Copy only",r("chat").href=Kr[k],r("chat").textContent="Copy brief & open "+le[k]+" \u2197",r("price").textContent=T?"Generate sends the brief and shot settings to "+Ui[k]+". API charges may apply. Your media stays here.":"No API key needed. Sign in to "+le[k]+" if asked. Paste and send the copied prompt there, then paste the reply here.",r("returnHelp").textContent="Copy the full reply from "+le[k]+". Pasting it below previews the shots without starting a render.",r("manual").querySelector("summary").textContent=T?"Paste or inspect a response":"Paste a reply from "+le[k]}function N(){r("providers").replaceChildren();let k=rt();r("linkHelp").textContent=k?"Using the local app\u2019s connections. New keys stay in its memory until you clear them or quit the app. Browser connections resume when you disconnect.":"For automatic generation or RunPod, use your own keys. Keys stay in this tab\u2019s memory until you disconnect or reload and are sent directly only to the provider you choose \u2014 never stored or proxied by Studio 24.",r("computerStatus").textContent=k?"Computer connected":"Local tools",r("pairComputer").textContent=k?"Disconnect computer":"Connect computer",r("computerHelp").textContent=k?"Keep the connection window open for RunPod, ComfyUI, films, takes and local vocal sync."+(re()?" External drive backups are on.":""):"Connect for managed RunPod renders, manual ComfyUI, films, takes, vocal sync and configured drive backups. Approve only on your own computer.";for(let[x,R]of Object.entries(Ui)){let H=function(K=!1,$=!1){if(k!==rt())return f("Reopen Connections to choose where to connect.");let tt=z.value.trim();z.value="",A($?"Clearing session\u2026":"Checking "+R+"\u2026",async()=>{let dt;T?dt=await ne("connections/"+($?"reset":"runpod"),$?{}:K?{saved:!0}:{key:tt}):await ne("ai/"+($?"disconnect":"connect"),$?{provider:x}:{provider:x,key:tt}),!T&&!$&&(r("who").value=x,r("mode").value="api"),await C(),f($?"Session key cleared.":R+" verified."+(T?" "+dt.running+" running. No GPU started.":" Choose AI Director to plan your shots."))})},T=x==="runpod",F=T?p.runpod?.checked:E(x).length,B=p.runpod?.source==="session",m=document.createElement("div");m.className="hubcard";let P=T?"ComfyUI rendering":x==="openai"?"OpenAI \xB7 ChatGPT models":x==="anthropic"?"Anthropic \xB7 Claude":"Google \xB7 Gemini";if(m.innerHTML=`<div class="hubline"><b class="providerMark ${x}">${Xn[x]}</b><div><strong>${R}</strong><small>${P}</small></div>
       ${F?'<span class="lit">'+(T?B?"Session verified":"Saved access verified":F+(F===1?" model":" models"))+"</span>":""}
       ${t?'<button class="manage">'+(F?"Manage":T?"Check access":"Use API key")+"</button>":'<a href="'+(Kr[x]||"https://console.runpod.io/")+'" rel="noreferrer" target="_blank">Open \u2197</a>'}</div>`,r("providers").append(m),!t)continue;let I=document.createElement("div");I.hidden=!0,I.innerHTML=`<div class="hubrow buttons">${T&&k?'<button class="saved">Check saved RunPod access</button>':""}<a href="${Jn[x]}" rel="noreferrer" target="_blank">API keys \u2197</a>
       ${F&&(!T||B)?'<button class="forget">'+(T?"Clear session key":"Disconnect")+"</button>":""}</div>
       <div class="hubrow"><input type="password" aria-label="${R} API key" autocomplete="off" spellcheck="false" maxlength="1024" placeholder="Enter a ${R} API key"><button class="hot verify">Use key</button></div>
       ${T?k?"<small>Check saved access or use a session key. Managed batches have a 20-minute stop timer.</small>":"<small>Check your account and GPU prices here. Connect your computer below to render.</small>":""}`,m.append(I);let z=I.querySelector("input");if(m.querySelector(".manage").onclick=()=>{I.hidden=!I.hidden,I.hidden?z.value="":T||z.focus()},I.querySelector(".verify").onclick=()=>H(),z.onkeydown=K=>{K.key==="Enter"&&H()},T&&k&&(I.querySelector(".saved").onclick=()=>H(!0)),T&&(F&&!k||k&&kr(x))){let K=document.createElement("button");K.textContent=k?"Use browser key on this computer":"Check GPU prices",K.onclick=()=>A("Checking RunPod\u2026",async()=>{if(k!==rt())throw Error("Refresh Connections first.");if(k)await ne("connections/use-browser",{}),await C(),f("RunPod key verified in the local app. No GPU started.");else{let $=await ne("connections/prices",{});f($.gpu+" \xB7 $"+$.rate.toFixed(2)+"/hr. Verify the final quote before renting.")}}),I.append(K)}I.querySelector(".forget")&&(I.querySelector(".forget").onclick=()=>H(!1,!0))}}async function C(){t&&(p=await ne("connections")),N(),L()}r("pairComputer").onclick=()=>A("Allow this tab in the local Studio window\u2026",async()=>{rt()?qt():await vr(),await C(),f(rt()?"Connected. Keep the local window open.":"Computer disconnected.")}),r("getConnector").onclick=()=>A("Preparing connector\u2026",async()=>{await br(),f("Connector downloaded. Extract it and follow README.txt.")}),window.addEventListener("studio-link",()=>{!h&&o.open&&A("",C)});function U(k){r("linksPane").hidden=!k,r("directorPane").hidden=k,r("directorPage").classList.toggle("selected",!k),r("linkPage").classList.toggle("selected",k),o.querySelectorAll("input[type=password]").forEach(x=>x.value=""),f(""),o.querySelector(".hubbody").scrollTop=0}function V(){d=Qr(Jr(r("answer").value,j()),v()),r("shotCards").replaceChildren(),d.forEach((k,x)=>{let R=document.createElement("div");R.className="hubcard",R.innerHTML="<small>SHOT "+String(x+1).padStart(2,"0")+" &nbsp; / &nbsp; "+k.seconds+' SEC</small><input aria-label="Shot title" maxlength="75"><textarea aria-label="Direction" maxlength="4000" rows="4"></textarea>';for(let[T,F]of[["input","title"],["textarea","prompt"]]){let B=R.querySelector(T);B.value=k[F],B.oninput=()=>k[F]=B.value}r("shotCards").append(R)}),r("apply").hidden=!e,r("proposal").hidden=!1,r("manual").open=!1,r("proposal").scrollIntoView({block:"start"}),f("Review your "+d.length+(d.length===1?" shot \xB7 ":" shots \xB7 ")+d.length*d[0].seconds+"s. No render started.")}function X(){if(d.some(k=>!k.title.trim()||!k.prompt.trim()))throw Error("Complete the title and direction for every shot.")}r("apply").onclick=()=>A("Adding shots\u2026",async()=>{X();let k=d;if(v()&&r("matchImage").checked){let x=v(),R=l?l(x.reference):await Re(x.reference);try{let T=await Wr(x,R);k=d.map(F=>({...F,image:T}))}finally{l||(URL.revokeObjectURL(R.url),URL.revokeObjectURL(R.thumb))}}await e(k),o.close()}),r("shotDownload").onclick=()=>{try{X();let k=document.createElement("a");k.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:"application/json"})),k.download="Studio 24 shots.json",k.click(),setTimeout(()=>URL.revokeObjectURL(k.href),5e3)}catch(k){S(k)}},r("who").onchange=r("mode").onchange=()=>{L(),f("")};for(let k of["idea","howMany","howLong","shape","answer"])r(k).oninput=x=>{g=!0,r("proposal").hidden=!0,k!=="answer"&&(r("copyFallback").hidden=!0),f(""),k==="answer"&&x.inputType==="insertFromPaste"&&r("parse").click()};r("parse").onclick=()=>{try{V()}catch(k){S(k)}};async function Q(k){let x;try{x=li(j())}catch(T){k.preventDefault(),r("idea").focus(),f(r("idea").value.trim()?T.message:"Write a creative brief first.");return}r("manual").open=!0,r("copyFallback").hidden=!0;let R=le[r("who").value];try{await navigator.clipboard.writeText(x),f("Brief copied. Paste it in "+R+", send it, then paste the reply here."),r("answer").focus({preventScroll:!0}),r("answer").select();let T=o.querySelector(".hubbody");r("proposal").hidden?T.scrollTop=T.scrollHeight:r("manual").scrollIntoView({block:"center"})}catch{r("promptText").value=x,r("copyFallback").hidden=!1,r("promptText").focus(),r("promptText").select(),f("Automatic copy was blocked. Copy the selected prompt into "+R+"."),r("copyFallback").scrollIntoView({block:"center"})}}return r("chat").onclick=r("copyBrief").onclick=Q,r("generate").onclick=()=>{let k=r("who").value;if(r("mode").value!=="api"||!E(k).length)return L();A("Writing shots with "+Ui[k]+"\u2026",async()=>{let x=j();li(x);let{text:R}=await ne("ai/plan",{provider:k,model:r("which").value,...x,confirm:"generate"});r("answer").value=R,r("manual").open=!0,r("proposal").hidden=!0,V()})},r("closeHub").onclick=()=>o.close(),o.onclose=()=>o.querySelectorAll("input[type=password]").forEach(k=>k.value=""),r("directorPage").onclick=()=>U(!1),r("linkPage").onclick=()=>U(!0),(k=!1)=>{i(),g||(r("shape").value=a()),U(k),o.showModal(),r("closeHub").focus(),h||A("",async()=>{await M(),await C()})}}async function Zr(){return{html:`<header>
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
`,deck:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><g filter="url(#blur)"><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#sky)"/><circle cx="870" cy="300" r="92" fill="#ffcb7e" stroke="none" stroke-width="1"/><circle cx="870" cy="307" r="340" fill="url(#light)" stroke="none" stroke-width="1"/><path fill="#5d404a" d="M0 300 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><path fill="#352b3a" d="M0 350 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><g transform="translate(0 302)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(43 317.4490339827221)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(86 272.0453501842456)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(129 344.63104057650133)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(172 249.29589631838468)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(215 361.5587126081718)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(258 239.22371949382716)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(301 364.16032182472713)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(344 244.25154900666857)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(387 351.8100854410029)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(430 263.1700067781965)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(473 327.47868993537804)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(516 291.4285073015842)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(559 297.0187315969328)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(602 322.2298409691902)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(645 267.756951676325)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(688 348.1651531972287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(731 246.73188540823287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(774 362.99604668264027)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(817 239.00083518987654)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(860 363.1551455979103)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(903 246.4234031886773)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(946 348.6041807972805)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(989 267.2141885666444)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1032 322.8431949550405)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1075 296.3722421048139)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1118 292.0686534612865)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1161 326.8839785817854)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(1204 263.68296639573856)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><rect x="39" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="331" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="623" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="915" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="1207" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="0" y="200" width="1200" height="17" rx="0" fill="#1c1620"/><rect x="0" y="464" width="1200" height="300" rx="0" fill="#13141a"/></g><rect x="0" y="0" width="215" height="675" rx="0" fill="url(#bg)"/><rect x="0" y="0" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="30" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="60" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="90" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="120" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="150" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="180" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="210" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="240" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="270" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="300" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="330" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="360" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="390" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="420" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="450" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="480" width="193" height="16" rx="0" fill="#211c25"/><rect x="946" y="0" width="255" height="675" rx="0" fill="url(#bg)"/><circle cx="1020" cy="271" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1079" cy="339" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1138" cy="407" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1197" cy="475" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><g transform="translate(592 296) rotate(-4) skewX(-5) scale(1.11)"><rect x="-375" y="-240" width="750" height="620" rx="16" fill="#0a0c14"/><rect x="-368" y="-242" width="736" height="607" rx="12" fill="url(#edge)"/><rect x="-345" y="-239" width="690" height="604" rx="9" fill="url(#face)"/><rect x="-249" y="-220" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-216" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-212" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-208" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-204" width="498" height="2" rx="0" fill="#0c0b0e"/><path d="M-316 -29 L-197 140 H197 L316 -29" stroke="#090911" stroke-width="6" fill="none"/><g transform="translate(-170 -45)"><circle cx="3" cy="11" r="165" fill="#070b10" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="165" fill="url(#metal)" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="157" fill="url(#face)" stroke="#423739" stroke-width="3"/><circle cx="0" cy="0" r="153" fill="url(#metal)" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="145" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="139.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="134" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="128.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="123" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="117.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="112" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="106.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="101" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="95.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="90" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="84.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="79" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="73.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="68" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="62.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="57" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="51.5" fill="none" stroke="#24181718" stroke-width="1.4"/><g transform="rotate(19)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(139)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(259)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><circle cx="0" cy="0" r="47" fill="url(#black)" stroke="url(#edge)" stroke-width="3"/><circle cx="0" cy="0" r="31" fill="url(#metal)" stroke="#1a151b" stroke-width="3"/><circle cx="0" cy="0" r="17" fill="#161619" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="6" fill="#c0885e" stroke="none" stroke-width="1"/></g><g transform="translate(170 -45)"><circle cx="3" cy="11" r="165" fill="#070b10" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="165" fill="url(#metal)" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="157" fill="url(#face)" stroke="#423739" stroke-width="3"/><circle cx="0" cy="0" r="153" fill="url(#metal)" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="145" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="139.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="134" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="128.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="123" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="117.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="112" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="106.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="101" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="95.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="90" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="84.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="79" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="73.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="68" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="62.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="57" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="51.5" fill="none" stroke="#24181718" stroke-width="1.4"/><g transform="rotate(91)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(211)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(331)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><circle cx="0" cy="0" r="47" fill="url(#black)" stroke="url(#edge)" stroke-width="3"/><circle cx="0" cy="0" r="31" fill="url(#metal)" stroke="#1a151b" stroke-width="3"/><circle cx="0" cy="0" r="17" fill="#161619" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="6" fill="#c0885e" stroke="none" stroke-width="1"/></g><circle cx="-209" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="-125" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="125" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="209" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><rect x="-305" y="163" width="610" height="7" rx="0" fill="url(#metal)"/><rect x="-111" y="101" width="222" height="61" rx="6" fill="url(#black)"/><g transform="translate(-92 237)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(17)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><g transform="translate(92 237)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(-18)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><circle cx="-249" cy="231" r="38" fill="url(#metal)" stroke="#08090b" stroke-width="8"/><circle cx="249" cy="231" r="38" fill="url(#metal)" stroke="#08090b" stroke-width="8"/><rect x="-170" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="-126" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="-82" y="307" width="40" height="31" rx="4" fill="#f16436"/><rect x="-38" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="6" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="50" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="94" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="138" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><circle cx="204" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/><circle cx="222" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/><circle cx="240" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/></g><circle cx="178" cy="156" r="410" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>',meter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#face)"/><g transform="translate(600 337) rotate(8) scale(6.6)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(-21)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><circle cx="866" cy="300" r="535" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>',room:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><g filter="url(#blur)"><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#sky)"/><circle cx="870" cy="300" r="92" fill="#ffcb7e" stroke="none" stroke-width="1"/><circle cx="870" cy="307" r="340" fill="url(#light)" stroke="none" stroke-width="1"/><path fill="#5d404a" d="M0 300 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><path fill="#352b3a" d="M0 350 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><g transform="translate(0 302)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(43 317.4490339827221)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(86 272.0453501842456)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(129 344.63104057650133)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(172 249.29589631838468)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(215 361.5587126081718)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(258 239.22371949382716)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(301 364.16032182472713)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(344 244.25154900666857)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(387 351.8100854410029)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(430 263.1700067781965)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(473 327.47868993537804)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(516 291.4285073015842)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(559 297.0187315969328)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(602 322.2298409691902)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(645 267.756951676325)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(688 348.1651531972287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(731 246.73188540823287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(774 362.99604668264027)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(817 239.00083518987654)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(860 363.1551455979103)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(903 246.4234031886773)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(946 348.6041807972805)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(989 267.2141885666444)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1032 322.8431949550405)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1075 296.3722421048139)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1118 292.0686534612865)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1161 326.8839785817854)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(1204 263.68296639573856)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g></g><rect x="39" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="331" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="623" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="915" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="1207" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="0" y="200" width="1200" height="17" rx="0" fill="#1c1620"/><rect x="0" y="464" width="1200" height="300" rx="0" fill="#13141a"/><rect x="202" y="125" width="192" height="325" rx="90" fill="url(#black)"/><rect x="225" y="161" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="168" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="175" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="182" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="189" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="196" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="203" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="210" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="217" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="224" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="231" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="238" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="245" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="252" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="259" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="266" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="273" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="280" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="287" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="294" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="301" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="308" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="315" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="322" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="329" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="336" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="343" width="145" height="3" rx="1" fill="#090c14"/><rect x="240" y="342" width="119" height="3" rx="0" fill="url(#edge)"/><rect x="286" y="437" width="26" height="238" rx="0" fill="#060712"/><path d="M177 294 V410 Q177 485 297 485 T424 410 V294" stroke="#11111a" stroke-width="16" fill="none"/><circle cx="672" cy="360" r="412" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>'}}var Ne=t=>"$"+t.toFixed(2),Ni=t=>String(Math.floor(t)).padStart(2,"0");function oe(t){let e=Math.floor(Math.max(0,t||0));return(e>=3600?Ni(e/3600)+":":"")+Ni(e/60%60)+":"+Ni(e%60)}function Fi(t,e,i,a=1200){if(!(t>0&&i>0&&a>0))return 0;let n=l=>Math.max(0,Math.floor((l-e-30)/i));return Math.floor(t/a)*n(a)+n(t%a)}var Kn=new Set(["EXITED","TERMINATED","ERROR","REMOVED"]),tn=new Set(["EXITED","TERMINATED","REMOVED"]);function Oi(t={},e=Date.now()){let i=Date.parse(t.started),a=Date.parse(t.stopAt),n=t.providerStatus||"",l=Kn.has(n),o=tn.has(n),r=Date.parse(t.stopped),p=Number.isFinite(t.elapsed)?t.elapsed:Number.isFinite(r)&&Number.isFinite(i)?Math.round((r-i)/1e3):null,h=Math.max(0,l&&p!==null?p:Math.floor((e-i)/1e3))||0,d=l?0:Math.max(0,Math.ceil((a-e)/1e3))||0;return{confirmed:o,terminal:l,status:n,elapsed:h,remaining:d,cost:h*(t.rate||0)/3600,progress:Math.min(1,h/Math.max(1,(a-i)/1e3))||0}}function en(t,e){let i=["minutes","speed","clipLength","setup","takesNeeded","price"],a={},n=!1,l="",o=!1;function r(){return i.map(g=>Number(t("meter-"+g).value))}function p(){let[g,f,S,A,E,b]=r(),v=(L,N)=>t(L).textContent=N;if(i.some(L=>!t("meter-"+L).checkValidity())){["planClips","planLength","planMovies","planCost"].forEach(L=>v(L,"\u2014")),v("planExplain","Enter positive values for time, price, clip length, render seconds and clips per film.");return}let M=Fi(g*60,A,f),j=Math.floor(M/E);v("planClips",String(M)),v("planLength",oe(M*S)),v("planMovies",j+" full \xB7 "+M%E+" spare clips"),v("planCost",Ne(g/60*b)),v("planExplain","At this pace, one 20-minute rental fits about "+Fi(1200,A,f)+" clips. One GPU hour across three rentals fits about "+Fi(3600,A,f)+" clips. Each rental allows for startup and 30 seconds to finish.")}function h(g=!1){let f=a.project?.reference,S=[60,f?.clipTime||60,f?.clipSeconds||5,f?.setup||150,f?.perFilm||38,f?.rate||a.cloud?.rate||1.39];(g||!n&&JSON.stringify(S)!==l)&&(i.forEach((A,E)=>t("meter-"+A).value=S[E]),n=!1,l=JSON.stringify(S)),t("calibration").textContent=f?"Based on "+f.samples+" five-second shots from "+a.project.title+" \xB7 RTX 5090 \xB7 "+f.model+". The film estimate includes replacement takes. Enter a new pace for other models.":"Illustrative settings. Enter your actual rate and render time for a closer estimate.",p()}i.forEach(g=>t("meter-"+g).addEventListener("input",()=>{n=!0,p()})),t("meter-reset").onclick=()=>h(!0);function d(){let g=a.project,f=a.sessions||[],S=g?.sessions||[],A=Date.now(),E=[...f,...S].sort((m,P)=>Date.parse(P.started)-Date.parse(m.started)),b=E[0]||{},v=Oi(b,A),M=S.includes(b),j=A-(M?g.updated:a.received)<2e4,L=!!b.started&&!v.terminal&&j&&(M?g.active:a.managed),N=!!b.started&&!v.confirmed&&(!L||!v.remaining||b.phase==="Verify shutdown"||v.status==="ERROR"),C=(m,P)=>{t(m).textContent!==P&&(t(m).textContent=P)},U=N?v.status==="ERROR"?"Error \xB7 Check RunPod":"Check RunPod":L?b.phase==="Ready"?"Rendering":b.phase||"Running":v.confirmed?"Stopped":"Idle",V=g?.reference,X=b.times||[],Q=M?V?.clipTime:X.length?X.reduce((m,P)=>m+P,0)/X.length:null,k=b.setup==null?Math.max(0,(V?.setup||150)-v.elapsed):0,x=b.rendering&&b.renderStarted?Math.min(Q||0,Math.max(0,(A-b.renderStarted)/1e3)):0,R=Q&&L&&!N&&b.phase!=="Stopping"?Math.max(0,Math.floor((v.remaining-30-k+x)/Q)):0,T=(m,P=S)=>P.reduce((I,z)=>I+m(z,Oi(z,A)),0);C("clockText",N?"Verify GPU":L?oe(v.remaining)+" left":"GPU clock"),t("meterTab").classList.toggle("counting",!!L),C("rentalHeading",b.started?(L?"Current rental":"Last rental")+" \xB7 "+U:"No sessions yet"),C("rentalInfo",[M?g.title:"Studio 24",b.gpu?.replace("NVIDIA GeForce ","")||"",b.rate?Ne(b.rate)+"/hr":""].filter(Boolean).join("  \xB7  "));let F=v.terminal&&(Number.isFinite(b.elapsed)||Number.isFinite(Date.parse(b.stopped)));C("rentalTime",N&&!j&&!F?"\u2014":oe(v.elapsed)),C("rentalLeft",v.terminal?"00:00":N?"Check":L?oe(v.remaining):"\u2014"),C("rentalCost",N&&!j&&!F?"\u2014":Ne(v.cost)),C("rentalClips",String(b.count||0)),C("rentalFit",L&&!N?Q?"\u2248 "+R:"Measuring":"\u2014"),t("rentalProgress").value=v.terminal?1:v.progress,t("rentalProgress").classList.toggle("done",!!v.confirmed);let B=N?v.status==="ERROR"?"RunPod reported ERROR. Clock frozen at last recorded time \u2014 check the Pods console for billing status.":"Shutdown is unconfirmed. Check the Pods console for billing status.":L?"Auto-stop scheduled for "+new Date(b.stopAt).toLocaleTimeString()+" (stopping may take ~90s past cutoff). Studio releases the GPU after the queue finishes. Capacity includes the current shot."+(b.planned?" This batch has "+b.planned+" planned clips.":""):v.confirmed?"RunPod confirmed "+v.status.toLowerCase()+(b.stopped?" at "+new Date(b.stopped).toLocaleString():"")+". The clock has stopped.":"This clock tracks Studio 24 managed Pods. Manual connections are outside its scope.";if(C("rentalMessage",B),t("verifyGPU").hidden=!N,t("projectTotal").hidden=!g,g){let m=T((P,I)=>I.elapsed);C("summaryName",g.title),C("summaryTime",M&&N&&!j&&!F?"\u2014":oe(m)),C("summaryClips",T(P=>P.count)+" clips  \xB7  "+oe(T(P=>P.footage))+" raw footage"),C("summaryCost",M&&N&&!j&&!F?"Check RunPod":Ne(T((P,I)=>I.cost))+" est. GPU cost"),C("summaryStatus",S.length+" rentals \xB7 "+(g.active?"In progress":S.every(P=>tn.has(P.providerStatus))?"All stopped":"Verify status"))}(!t("meter").hidden||!o)&&(t("sessions").replaceChildren(...E.slice(0,20).map(m=>{let P=Oi(m,A),I=P.terminal&&(Number.isFinite(m.elapsed)||Number.isFinite(Date.parse(m.stopped))),z=e("tr");for(let H of[new Date(m.started).toLocaleString(void 0,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}),S.includes(m)?g.title:"Studio 24",m.gpu?.replace("NVIDIA GeForce ","")||"\u2014",P.confirmed||I||b===m&&j?oe(P.elapsed):"\u2014",m.count??0,P.confirmed||I||b===m&&j?Ne(P.cost):"\u2014",P.confirmed?"Stopped":P.status==="ERROR"?"Error \xB7 Check":b===m?U:"Check"])z.append(e("td",H));return z})),o=!0)}return setInterval(d,1e3),{refresh(g){a={...g,received:Date.now()},h(),d()},tick:d}}Vt();var $n=[{engine:"wan",folder:"diffusion_models",name:"wan2.2_ti2v_5B_fp16.safetensors"},{engine:"wan",folder:"text_encoders",name:"umt5_xxl_fp8_e4m3fn_scaled.safetensors"},{engine:"wan",folder:"vae",name:"wan2.2_vae.safetensors"},{engine:"ltx",folder:"latent_upscale_models",name:"ltx-2.5-latent-spatial-upscaler-x2-bf16-1.0.safetensors"},{engine:"ltx",folder:"diffusion_models",name:"ltx-2.5-22b-distilled-transformer-comfy-int8-convrot.safetensors"},{engine:"ltx",folder:"vae",name:"ltx-2.5-video-vae-bf16.safetensors"},{engine:"ltx",folder:"vae",name:"ltx-2.5-audio-vae-bf16.safetensors"},{engine:"ltx",folder:"text_encoders",name:"gemma4-12b-with-proj-ltx-2.5-comfy-int8-convrot.safetensors"}],Yn={title:"Reel to reel",prompt:"In a dim recording studio at sunset, two brushed steel reels rotate steadily on a black tape machine. The camera pushes in slowly as amber meter lights flicker. Warm light falls across the controls. One continuous shot.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2437};function rn(t){if(!t||typeof t.prompt!="string"||!t.prompt.trim()||t.prompt.length>4e3)throw Error("Enter a prompt of 1 to 4,000 characters.");let{title:e,prompt:i,seconds:a,aspect:n,engine:l,size:o,seed:r,image:p}=t;if(!["wan","ltx"].includes(l)||!["wide","tall","square"].includes(n)||!["draft","full"].includes(o)||![2,3,4,5,6,8].includes(a)||!Number.isSafeInteger(r)||r<0||r>4294967295)throw Error("Check the model, dimensions, duration and seed.");if(p&&(typeof p!="string"||!/^[0-9a-f-]{36}\.png$/.test(p)))throw Error("Invalid starting frame.");return{title:String(e||"Untitled shot").trim().slice(0,75),prompt:i.trim(),seconds:a,aspect:n,engine:l,size:o,seed:r,...p?{image:p}:{}}}function oi(t){if(!Array.isArray(t)||!t.length||t.length>40)throw Error("Use an array of 1 to 40 shots.");return t.map((e,i)=>{try{return rn({...Yn,title:"Shot "+(i+1),seed:crypto.getRandomValues(new Uint32Array(1))[0],prompt:"",...e})}catch(a){throw Error("Shot "+(i+1)+" \u2014 "+a.message)}})}function nn(t,e="Studio24/shot",i){let a=rn(t),n=a.engine==="ltx",l=a.size==="full",[o,r]=l?[1280,704]:[768,448];a.aspect==="tall"&&([o,r]=[r,o]),a.aspect==="square"&&(o=r=l?960:576);let p=a.seconds*24+1,h=$n.filter(C=>C.engine===a.engine),d=(C,U="")=>h.find(V=>V.folder===C&&V.name.includes(U)).name,g={};function f(C,U,V){return g[C]={class_type:U,inputs:V},[C,0]}let S=f("1","UNETLoader",{unet_name:d("diffusion_models"),weight_dtype:"default"}),A=f("2","CLIPLoader",{clip_name:d("text_encoders"),type:n?"ltxv":"wan",device:"default"}),E=f("3","VAELoader",{vae_name:d("vae",n?"video":"")}),b=f("4","CLIPTextEncode",{clip:A,text:a.prompt}),v=f("5","CLIPTextEncode",{clip:A,text:"unwanted titles, subtitles, watermarks, flickering edges, distorted anatomy, still image, compression artifacts"}),M=a.image?f("6","LoadImage",{image:i||a.image}):null,j,L;if(n){let C=f("11","VAELoader",{vae_name:d("vae","audio")}),U=f("12","LTXVConditioning",{positive:b,negative:v,frame_rate:24}),V=f("13","LTXVDualCFGGuider",{model:S,positive:U,negative:["12",1],video_cfg:1,audio_cfg:1}),X=f("14","KSamplerSelect",{sampler_name:"euler_ancestral"}),Q=l?2:1,k=f("15","EmptyLTXVLatentVideo",{width:o/Q,height:r/Q,length:p,batch_size:1}),x=f("16","LTXVEmptyLatentAudio",{audio_vae:C,frames_number:p,frame_rate:24,batch_size:1}),R=M?f("17","LTXVPreprocess",{image:f("18","ImageScale",{image:M,upscale_method:"lanczos",width:o,height:r,crop:"center"}),img_compression:18}):null;for(let T=0;T<Q;T++){let F=z=>String(T*10+20+z);T&&(k=f("40","LTXVLatentUpsampler",{samples:k,vae:E,upscale_model:f("41","LatentUpscaleModelLoader",{model_name:d("latent_upscale_models")})})),R&&(k=f(F(0),"LTXVImgToVideoInplace",{vae:E,image:R,latent:k,strength:T||!l?1:.7,bypass:!1}));let B=f(F(1),"LTXVConcatAVLatent",{video_latent:k,audio_latent:x}),m=f(F(2),"ManualSigmas",{sigmas:T?"0.85, 0.725, 0.4219, 0.0":"1.0, 0.99375, 0.9875, 0.98125, 0.975, 0.909375, 0.725, 0.421875, 0.0"}),P=f(F(3),"RandomNoise",{noise_seed:T?42:a.seed}),I=f(F(4),"SamplerCustomAdvanced",{noise:P,guider:V,sampler:X,sigmas:m,latent_image:B});k=f(F(5),"LTXVSeparateAVLatent",{av_latent:I}),x=[F(5),1]}j=f("42","VAEDecodeTiled",{samples:k,vae:E,tile_size:512,overlap:64,temporal_size:64,temporal_overlap:16}),L=f("43","LTXVAudioVAEDecode",{samples:x,audio_vae:C})}else{let C=f("7","ModelSamplingSD3",{model:S,shift:8}),U=f("8","Wan22ImageToVideoLatent",{vae:E,width:o,height:r,length:p,batch_size:1,...M?{start_image:M}:{}}),V=f("9","KSampler",{model:C,positive:b,negative:v,latent_image:U,seed:a.seed,steps:20,cfg:5,sampler_name:"uni_pc",scheduler:"simple",denoise:1});j=f("10","VAEDecode",{samples:V,vae:E})}let N=f("50","CreateVideo",{images:j,fps:24,...L?{audio:L}:{}});return f("51","SaveVideo",{video:N,filename_prefix:e,format:"mp4","format.codec":"auto"}),g}var Ft=[{title:"Reel to reel",prompt:"In a dim recording studio at sunset, two brushed steel reels rotate steadily on a black tape machine. The camera pushes in slowly as amber meter lights flicker. Warm light falls across the controls. One continuous shot.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2437},{title:"Meter lights",prompt:"A macro shot of an analog VU meter behind glass. The thin black needle dances in short arcs over a softly lit ivory face. The lens slowly racks focus from the glass to the needle, warm tungsten highlights, shallow depth of field.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2438},{title:"Last light",prompt:"Wide shot of an empty recording room just after sunset. The camera glides past a microphone toward the window. City lights come into focus through the glass. Indigo shadows and soft amber reflections, no people.",seconds:4,aspect:"wide",engine:"wan",size:"draft",seed:2439}];async function an({hub:t,back:e,getBoard:i,setBoard:a}){let n=document.createElement("section");n.id="storyboard",n.hidden=!0;let l=n.attachShadow({mode:"open"}),o=await Zr();l.innerHTML="<style>"+o.css+"</style>"+o.html,document.body.append(n);let r=s=>l.getElementById(s),p=new Map,h=new Map,d=new Set,g=s=>(p.has(s)||p.set(s,URL.createObjectURL(new Blob([o[s]],{type:"image/svg+xml"}))),p.get(s)),f=0,S=new Set(["deck","meter","room"]);function A(s){let y=new Set(s.map(w=>w?.image).filter(Boolean));for(let[w,O]of p.entries())S.has(w)||y.has(w)||(URL.revokeObjectURL(O),p.delete(w))}async function E(s){for(let y of new Set(s.map(w=>w.image).filter(Boolean))){if(p.has(y))continue;let w=await _t("frame:"+y);w&&p.set(y,URL.createObjectURL(w))}A(s)}async function b(s){let y=oi(s);for(let w of y)if(w.image){if(!h.has(w.image)){let O=await _t("frame:"+w.image);if(!O)throw Error("Reattach the missing starting image before rendering.");let J=await nt("/api/frame",O);h.set(w.image,J.image)}w.image=h.get(w.image)}return y}async function v(s){if(!s.image)return s;let y=await nt("/files/"+s.image),w=await Ae(y),O={...s,image:w};return await E([O]),O}async function M(s,y,w,O="src"){let J=await nt("/files/"+y);if(!rt()||!s.isConnected||s.dataset[O]!==y)return;let W=URL.createObjectURL(J);d.add(W),s[O]=W,w&&(w.href=W,w.hidden=!1)}function j(s,y,w,O="src"){s.dataset[O]=y,M(s,y,w,O).catch(J=>B(J.message))}let L=(s,y,w)=>{let O=document.createElement(s);return y!==void 0&&(O.textContent=y),w&&(O.className=w),O},N=(s,y)=>{let w=L("button",s);return w.onclick=y,w},C=0,U=[],V={jobs:[]},X,Q,k=0,x=Promise.resolve(),R=0,T=()=>U[C],F=s=>String(s).padStart(2,"0");function B(s){r("notice").textContent=s,r("notice").hidden=!1,clearTimeout(X),X=setTimeout(()=>r("notice").hidden=!0,4400)}window.addEventListener("unhandledrejection",s=>{n.hidden||B(s.reason?.message||"Unable to complete this action.")});async function m(s,y){if(s==="board"){let w=await _t("board");f=w?.revision||0;let O=i?.(),J=Array.isArray(O)&&O.length?structuredClone(O):w?.rows||structuredClone(Ft);return await E(J),J}if(s==="draft"){let w=oi(Array.isArray(y)?y.map(O=>O?.prompt?.trim?.()===""?{...O,prompt:"Draft"}:O):y);return w.forEach((O,J)=>{y[J].prompt.trim()===""&&(O.prompt="")}),await E(w),f=await Or(w,f),a?.(w),w}if(s==="workflow")return nn(oi([y])[0]);if(s==="frame"){let w=await Ae(y);return p.set(w,URL.createObjectURL(y)),{image:w}}return s==="status"&&!rt()?{jobs:[],sessions:[],comfyPort:18188}:(s==="check"&&(y=await b(y)),(s==="render"||s==="cloud/render")&&(y={...y,shots:await b(y.shots)}),nt("/api/"+s,y))}function P(){clearTimeout(Q);let s=++k,y=structuredClone(U);return x=x.catch(()=>{}).then(()=>m("draft",y)),x.then(()=>{k===s&&(r("saved").textContent="Saved in this browser")},w=>{k===s&&(r("saved").textContent="Unsaved \xB7 "+w.message)}),x}function I(){r("saved").textContent="Editing\u2026",k++,clearTimeout(Q),Q=setTimeout(P,420)}function z(s){return s.image?p.get(s.image)||"":g(s.title==="Meter lights"?"meter":s.title==="Reel to reel"?"deck":"room")}function H(){r("total").textContent=F(U.length)+" shots  /  "+U.reduce((w,O)=>w+O.seconds,0)+" sec";let s=r("list"),y=!!l.activeElement&&s.contains(l.activeElement);s.children.length===U.length?U.forEach((w,O)=>{let J=s.children[O];J.className="shot"+(O===C?" selected":""),J.setAttribute("aria-current",O===C?"true":"false");let W=J.querySelector("img"),Z=z(w);W.getAttribute("src")!==Z&&(W.src=Z),J.querySelector("b").textContent=w.title||"Untitled shot",J.querySelector("small").textContent=F(O+1)+"   /   "+w.seconds+"s  "+(w.engine==="wan"?"WAN":"LTX")}):(s.replaceChildren(...U.map((w,O)=>{let J=N("",()=>{C=O,tt()});J.className="shot"+(O===C?" selected":""),J.setAttribute("aria-current",O===C?"true":"false");let W=L("img");W.alt="",W.src=z(w);let Z=L("div");return Z.append(L("b",w.title||"Untitled shot"),L("small",F(O+1)+"   /   "+w.seconds+"s  "+(w.engine==="wan"?"WAN":"LTX"))),J.append(W,Z),J})),y&&s.children[C]?.focus()),r("new").disabled=r("copy").disabled=U.length>=40,r("remove").disabled=U.length<2,r("batch").textContent="Review all "+U.length+(U.length===1?" shot":" shots")}function K(s,y){let[w,O]=y==="full"?[1280,704]:[768,448];return s.aspect==="tall"&&([w,O]=[O,w]),s.aspect==="square"&&(w=O=y==="full"?960:576),w+" \xD7 "+O}function $(){let s=T();H(),r("num").textContent="Shot "+F(C+1)+" / "+F(U.length),r("modelNote").textContent=s.engine==="wan"?"Silent video from text or an image. Add your own sound in the edit.":"Video with synchronized audio. Requires access to the LTX-2.5 weights.";for(let y of r("aspect").children)y.classList.toggle("selected",y.dataset.v===s.aspect);for(let y of r("size").options)y.textContent=(y.value==="draft"?"Preview":"Full")+"  \xB7  "+K(s,y.value);r("spec").textContent=K(s,s.size)+"  /  24 FPS",r("timecode").textContent="00:00:"+F(s.seconds)+":00",r("art").src=z(s),r("stage").classList.toggle("ref",!!s.image),r("frame").textContent=s.image?"Remove image":"\uFF0B Starting image",r("source").textContent=s.image?p.has(s.image)?"Save image \u2193":"Reattach missing image":"Illustration \u2022 not sent",r("source").disabled=!s.image||!p.has(s.image),r("source").onclick=s.image&&p.has(s.image)?()=>{let y=L("a");y.href=p.get(s.image),y.download=s.image,y.click()}:null}function tt(){let s=T();for(let y of["title","prompt","engine","size","seconds","seed"])r(y).value=s[y];$()}function dt(s){if(U.length>=40)return B("This shot list holds 40 shots.");U.splice(++C,0,structuredClone(s)),tt(),I(),r("list").children[C].scrollIntoView({block:"nearest"}),r("title").select()}function xt(){return crypto.getRandomValues(new Uint32Array(1))[0]}for(let s of[2,3,4,5,6,8])r("seconds").add(new Option(s+" sec",s));for(let s of["title","prompt","engine","size","seconds","seed"])r(s).oninput=()=>{let y=r(s).value;T()[s]=["seconds","seed"].includes(s)?Number(y):y,I(),["seed","prompt"].includes(s)||$()};for(let s of r("aspect").children)s.onclick=()=>{T().aspect=s.dataset.v,$(),I()};r("roll").onclick=()=>{r("seed").value=T().seed=xt(),I()},r("copy").onclick=()=>dt({...T(),title:T().title.slice(0,66)+" \xB7 copy",seed:xt()}),r("new").onclick=()=>dt({title:"New shot",prompt:"",engine:T().engine,aspect:T().aspect,size:"draft",seconds:3,seed:xt()}),r("remove").onclick=()=>{U.length<2||!confirm("Remove this shot from the list? Saved takes will remain.")||(U.splice(C,1),C=Math.min(C,U.length-1),tt(),I())};function xe(s,y){let w=L("a");w.href=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:"application/json"})),w.download=y,w.click(),setTimeout(()=>URL.revokeObjectURL(w.href),1e3)}r("export").onclick=()=>{xe(U,"studio24-shots.json"),U.some(s=>s.image)&&B("Starting images stay in this browser. Save each image separately for another computer.")},r("workflow").onclick=async()=>{xe(await m("workflow",T()),"shot-"+F(C+1)+"-api.json"),T().image&&B("The graph references "+T().image+". Download the starting image and add it to ComfyUI before manual use.")},r("import").onclick=()=>r("loadList").click(),r("loadList").onchange=async s=>{let y=s.target.files[0];if(s.target.value="",!y)return;if(y.size>524288)throw Error("Choose a JSON list under 512 KB.");let w;try{w=JSON.parse(await y.text())}catch{throw Error("This file is not a JSON shot list.")}if(confirm("Replace the shot list with "+y.name+"? Existing takes will stay in the library.")){clearTimeout(Q),k++,await x.catch(()=>{});try{U=await m("draft",w)}catch(O){throw P(),O}C=0,tt(),r("saved").textContent="Saved in this browser"}};async function $i(s,y){let w=Math.min(1,1920/Math.max(s.videoWidth||s.width,s.videoHeight||s.height)),O=document.createElement("canvas");O.width=Math.round((s.videoWidth||s.width)*w),O.height=Math.round((s.videoHeight||s.height)*w),O.getContext("2d").drawImage(s,0,0,O.width,O.height);let J=await new Promise(Z=>O.toBlob(Z,"image/png"));if(!J)throw Error("Could not decode image.");let{image:W}=await m("frame",J);y.image=W}r("frame").onclick=()=>{T().image?(delete T().image,$(),I()):r("loadFrame").click()},r("loadFrame").onchange=async s=>{let y=T(),w=s.target.files[0];if(s.target.value="",!w)return;if(w.size>24*1024*1024||!["image/jpeg","image/webp","image/png"].includes(w.type))throw Error("Use a PNG, JPEG or WebP up to 24 MB.");let O=await createImageBitmap(w);try{await $i(O,y)}finally{O.close()}$(),I()};function We(s,y,w,O,J=!1){let W=++R;r("heading").textContent=s,r("details").innerHTML=y,r("report").textContent="",r("review").hidden=!J;let Z=r("go");Z.disabled=!1,Z.textContent=w,Z.onclick=async()=>{Z.disabled=!0,r("report").textContent="Working\u2026";try{await O(W)}catch(gt){W===R&&(r("report").textContent=gt.message)}finally{W===R&&(Z.disabled=!1)}},r("modal").showModal()}r("close").onclick=()=>r("modal").close(),r("modal").onclose=()=>{R++},r("codex").onclick=()=>We("Prepare with Codex","<p>Copy this request into Codex, add your concept and ask for a shot list. Import the resulting JSON here. You can edit every shot before sending it to a GPU.</p>","Copy shot list request",async()=>{await navigator.clipboard.writeText("Prepare a Studio 24 JSON array for the project below. Use one continuous action per shot. Each object has title, prompt, engine (wan for silent video or ltx for video with audio), size (draft), aspect (wide, tall or square), seconds (2, 3, 4 or 5), seed (integer from 0 to 4294967295). Describe subject, motion, camera, setting and light. Keep wardrobe and props consistent. Include specific sound cues only for ltx. Save a JSON file for import. Do not send renders. Project: "),r("report").textContent="Copied to the clipboard."}),r("suggest").onclick=async()=>{let s=T();await navigator.clipboard.writeText("Write one production-ready paragraph for "+(s.engine==="wan"?"Wan 2.2 TI2V 5B, silent":"LTX-2.5, including timed sound cues")+", "+s.seconds+" seconds, "+s.aspect+" framing. "+(s.image?"Use the supplied starting image for visual continuity. ":"")+"Use one action, camera move, consistent light and clear end pose. Return only the prompt. Starting idea: "+s.prompt),B("Prompt brief copied for Codex.")};async function Yi(s,y){let w;try{w=await m("check",s)}catch(O){throw r("status").textContent="Check connection",r("connection").classList.remove("ready"),O}if(y===R)return r("status").textContent=w.problems.length?"Check models":"ComfyUI ready",r("connection").classList.toggle("ready",!w.problems.length),r("report").textContent=w.device+`
`+(w.problems.join(`
`)||"Required nodes and model names found."),!w.problems.length}function pi(){let s=V.cloud||{};if(!s.phase)return"No managed GPU session yet.";if(s.providerStatus&&s.elapsed&&s.rate){let w=Math.floor(s.elapsed/60)+"m "+s.elapsed%60+"s";return[s.gpu,s.message,w,"Est. $"+(s.elapsed*s.rate/3600).toFixed(2)+" GPU cost"].filter(Boolean).join("  \u2022  ")}let y=s.providerStatus?"  \u2022  "+(s.elapsed||0)+"s elapsed":s.stopAt?"  \u2022  Stop set for "+new Date(s.stopAt).toLocaleTimeString():"";return[s.gpu,s.rate?"$"+s.rate.toFixed(2)+"/hr":"",s.phase,s.message].filter(Boolean).join("  \u2022  ")+y}r("connection").onclick=()=>{if(!rt())return t(!0);We("RunPod & ComfyUI",'<p id="cloudStatus"></p><p>For automatic shutdown choose <strong>Review shot \u2192 RunPod</strong>. Check the current GPU price, then confirm the batch. Each managed session uses one dedicated Pod. No other Pods are changed.</p><p>For LTX or a machine you already manage, use a manual connection on port '+V.comfyPort+'. Stop manual Pods separately in <a href="https://console.runpod.io/pods" rel="noreferrer" target="_blank">RunPod \u2197</a>.</p>',"Check manual connection",s=>Yi([T()],s)),r("cloudStatus").textContent=pi(),r("go").disabled=V.busy};function Zi(s){let y=structuredClone(s);if(!rt()){We("Review "+y.length+(y.length===1?" shot":" shots"),"<p>Connect a computer to request a RunPod quote or use an existing ComfyUI connection. Keep the local worker running through download and shutdown. You can also export a workflow for manual use.</p>","Open Connections",()=>{r("modal").close(),t(!0)});return}let w=!1,O=null,J=y.every(W=>W.engine==="wan");if(y.some(W=>!W.prompt.trim()))return B("Add direction to each selected shot first.");We("Review "+y.length+(y.length===1?" shot":" shots"),'<p id="reviewSummary"></p><ol id="reviewList"></ol>',"Check GPU price",async W=>{let Z=r("route").value==="managed";r("route").disabled=!0;try{if(!w){if(Z){r("report").textContent="Checking your RunPod account. Approve the Mac Keychain request if prompted.";let gt=await m("cloud/quote",{});if(W!==R)return;O=gt,w=!0,r("report").textContent=gt.gpu+" \xB7 "+gt.vram+" GB \xB7 $"+gt.rate.toFixed(2)+"/hr. About $"+(gt.minutes*gt.rate/60).toFixed(2)+" compute for "+gt.minutes+" minutes, plus temporary disk and any shutdown delay. The quote expires in 3 minutes.",r("go").textContent="Rent GPU & render"}else w=await Yi(y,W),w&&(r("go").textContent="Send to ComfyUI");return}r("go").textContent="Sending\u2026",Z?await m("cloud/render",{shots:y,token:O.token,confirm:"rent-and-render"}):await m("render",{shots:y,minutes:Number(r("minutes").value),confirm:"render"}),r("modal").close(),Ct(!0),await ge()}catch(gt){throw w=!1,O=null,r("go").textContent=Z?"Check GPU price":"Check requirements",gt}finally{r("route").disabled=!1}},!0),r("route").options[0].disabled=!J,r("route").value=J?"managed":"local",r("route").onchange=()=>{w=!1,O=null;let W=r("route").value==="managed";r("localNote").hidden=W,r("cloudNote").hidden=!W,r("go").textContent=W?"Check GPU price":"Check requirements",r("report").textContent=""},r("route").onchange(),r("reviewSummary").textContent=y.reduce((W,Z)=>W+Z.seconds,0)+" seconds of footage."+(J?"":" LTX requires a manually connected machine."),r("reviewList").append(...y.map(W=>L("li",W.title+" \xB7 "+W.seconds+"s \xB7 "+W.engine.toUpperCase()+" \xB7 "+K(W,W.size)+(W.image?" \xB7 image":""))))}r("render").onclick=()=>Zi([T()]),r("batch").onclick=()=>Zi(U);let Gt=[],ht=r("screen"),tr=s=>Math.floor(s/60)+":"+F(Math.floor(s%60));function er(){let s=Gt[r("edition").selectedIndex];if(!s)return;ht.pause(),r("credit").textContent=s.artist,r("filmTitle").textContent=s.title,r("premise").textContent=s.description,r("technical").textContent=s.edition,ht.setAttribute("aria-label",s.title+" \xB7 "+s.edition),ht.onloadedmetadata=()=>{r("technical").textContent=tr(Math.round(ht.duration))+"  \xB7  "+ht.videoWidth+" \xD7 "+ht.videoHeight+"  \xB7  "+s.edition},ht.onerror=()=>B("This video is unavailable. Check the local film library."),delete ht.dataset.poster,s.poster?j(ht,s.poster+".png",null,"poster"):ht.removeAttribute("poster"),r("saveFilm").removeAttribute("href"),j(ht,s.video+".mp4",r("saveFilm")),r("editFilm").hidden=!s.edit,r("editFilm").onclick=async()=>{s.edit&&((r("saved").textContent==="Editing\u2026"||r("saved").textContent.startsWith("Unsaved"))&&await P(),await x,await ar({project:s.edit}))},r("saveFilm").download=s.title+" - "+s.edition+".mp4";let y=s.chapters.map(({at:O,label:J})=>{let W=N(J,()=>{ht.currentTime=O,ht.play().catch(()=>B("Select Play to begin."))});return W.prepend(L("span",tr(O))),W});r("chapterBox").hidden=!y.length&&!s.description,r("chapters").replaceChildren(...y);let w=()=>{let O=s.chapters.findLastIndex(J=>J.at<=ht.currentTime+.001);y.forEach((J,W)=>J.setAttribute("aria-current",String(O===W)))};ht.ontimeupdate=w,w()}let ir=en(r,L);function Ct(s,y=!1,w=!1){r("meter").hidden=!w,r("meterTab").classList.toggle("active",w),w&&ir.tick(),y=y&&!!Gt.length,r("board").hidden=s||y||w,r("takes").hidden=!s,r("film").hidden=!y,r("takesTab").classList.toggle("active",s),r("filmTab").classList.toggle("active",y),r("boardTab").classList.toggle("active",!s&&!y&&!w),s&&rr(),y&&!ht.getAttribute("src")&&er(),y||ht.pause(),n.scrollTo(0,0)}r("takesTab").onclick=()=>Ct(!0),r("boardTab").onclick=()=>Ct(!1),r("meterTab").onclick=()=>Ct(!1,!1,!0),r("filmTab").onclick=()=>Ct(!1,!0),r("edition").onchange=er,r("hold").onclick=async()=>{await m("hold",{}),await ge()};function rr(){r("hold").disabled=!V.jobs.some(y=>y.status==="Waiting"),r("progress").textContent=V.managed||!V.busy&&V.cloud?.phase?pi():V.busy?"Manual queue active until "+new Date(V.until).toLocaleTimeString()+". Stop the GPU separately.":V.jobs.length?"Clips saved to Library on this Mac.":"No takes yet. Review a shot to render your first clip.";let s=r("results");for(let[y,w]of V.jobs.entries()){let O=w.id+"-"+w.status;if(s.children[y]?.id===O)continue;let J=L("div",void 0,"take");J.id=O,J.append(L("h2",w.shot.title),L("p",w.status+" \xB7 "+w.shot.engine.toUpperCase()+" \xB7 "+w.shot.seconds+"s \xB7 Seed "+w.shot.seed));let W=L("div",void 0,"actions");if(w.message&&J.append(L("p",w.message)),w.status==="Ready"){let Z=L("video");Z.controls=!0,Z.preload=y===0?"auto":"metadata",Z.playsInline=!0,J.append(Z);let gt=L("a","Save MP4","button");gt.hidden=!0;let or=()=>j(Z,w.id+".mp4",gt);if(y===0)or();else{let Ee=N("Load clip",()=>{or(),Ee.remove()});W.append(Ee)}gt.download=w.shot.title+".mp4",W.append(gt,N("Add to editor",()=>ui(w.id)),N("Continue shot",async()=>{if(!Z.duration||!Number.isFinite(Z.duration))return B("Play the clip first so its last frame can load.");if(U.length>=40)return B("Make space in the shot list first.");Z.pause();let Ee=Math.max(0,Z.duration-1/48);Math.abs(Z.currentTime-Ee)>.001&&await new Promise((Rn,In)=>{Z.onseeked=Rn,Z.onerror=()=>In(Error("Unable to seek.")),Z.currentTime=Ee});let hr={...w.shot,title:w.shot.title.slice(0,60)+" \xB7 next",seed:xt(),prompt:"Continue from the supplied last frame. "+w.shot.prompt.slice(0,3940)};await $i(Z,hr),Ct(!1),dt(hr),B("Last frame attached. Describe what happens next.")}))}w.status==="Detached"&&W.append(N("Check for output",async()=>{await m("recover",{id:w.id}),await ge()})),W.append(N("Copy to board",async()=>{Ct(!1),dt(await v(w.shot))})),J.append(W),s.children[y]?s.children[y].replaceWith(J):s.append(J)}}async function ge(){V=await m("status"),ir.refresh(V),r("count").textContent=V.jobs.length,V.cloud?.phase&&(r("status").textContent="RunPod \xB7 "+V.cloud.phase,r("connection").classList.toggle("ready",V.managed||["EXITED","TERMINATED","REMOVED"].includes(V.cloud.providerStatus))),r("cloudStatus")&&(r("cloudStatus").textContent=pi()),r("render").disabled=r("batch").disabled=V.busy,r("takes").hidden||rr()}async function ui(s,y=""){(r("saved").textContent==="Editing\u2026"||r("saved").textContent.startsWith("Unsaved"))&&await P(),await x,await ar({take:s,section:y})}function An(s){return s.length===Ft.length&&s.every((y,w)=>!y.image&&y.title===Ft[w].title&&y.prompt===Ft[w].prompt&&y.seconds===Ft[w].seconds&&y.aspect===Ft[w].aspect&&y.engine===Ft[w].engine&&y.size===Ft[w].size&&y.seed===Ft[w].seed)}async function jn(s){let y=An(U);if((y?0:U.length)+s.length>40)throw Error("This storyboard holds 40 shots. Save the shot list or make space first.");let w=U.slice(),O=y?0:U.length;y?U=structuredClone(s):U.push(...structuredClone(s));try{await P()}catch(J){throw U=w,J}C=O,Ct(!1),tt(),r("list").children[C]?.scrollIntoView({block:"nearest"}),B((y?"Replaced starter shots with ":"Added ")+s.length+(s.length===1?" shot":" shots")+". Review a shot when you\u2019re ready to render.")}r("cutTab").onclick=()=>ui(),r("projectsTab").onclick=()=>ui(null,"#projects"),r("directTab").innerHTML=Ie+" AI Director",r("directTab").onclick=()=>t(),r("linksTab").innerHTML=Ue+" Connections",r("linksTab").onclick=()=>t(!0);let wi=()=>l.querySelectorAll("video").forEach(s=>s.pause());function nr(){return!n.hidden}async function ar(s){wi(),await e(s),n.hidden=!0,document.body.classList.remove("boardOpen"),document.querySelector("header").inert=!1,document.getElementById("workspace").inert=!1,document.getElementById("desk").focus()}r("localBoard").onclick=async()=>{if(!confirm("Replace this browser shot list with a copy from the connected computer? The local list stays unchanged."))return;r("saved").textContent==="Editing\u2026"&&await P(),await x;let s=k,y=[];for(let w of await nt("/api/board"))y.push(await v(w));if(k!==s)throw Error("The board changed. Import again when you finish editing.");U=await m("draft",y),C=0,tt(),B("Imported the local storyboard.")};async function lr(){h.clear();for(let y of d)URL.revokeObjectURL(y);d.clear(),wi(),r("modal").close(),r("results").replaceChildren(),ht.removeAttribute("src"),ht.removeAttribute("poster"),ht.load(),r("edition").replaceChildren(),r("localBoard").hidden=!rt(),r("status").textContent=rt()?"Connected":"Connect computer",r("connection").classList.toggle("ready",rt()),Gt=rt()?await nt("/api/films").catch(()=>[]):[],r("filmTab").hidden=!Gt.length;let s=new Set(Gt.map(y=>y.title)).size>1;for(let y of Gt)r("edition").append(L("option",(s?y.title+" \xB7 ":"")+y.edition));r("edition").hidden=Gt.length<2,!Gt.length&&!r("film").hidden&&Ct(!1),await ge()}return window.addEventListener("studio-link",()=>lr().catch(s=>B(s.message))),setInterval(()=>{!n.hidden&&rt()&&ge().catch(()=>{r("status").textContent="Studio offline"})},3500),window.addEventListener("beforeunload",s=>{(r("saved").textContent==="Editing\u2026"||r("saved").textContent.startsWith("Unsaved"))&&(s.preventDefault(),s.returnValue=!0)}),U=await m("board"),tt(),await lr(),Ct(!1),{visible:nr,pause:wi,aspect:()=>T()?.aspect,async open(s){nr()||(U=await m("board"),C=Math.min(C,U.length-1),tt(),Ct(!1),await ge()),s&&(await E(s),await jn(s)),n.hidden=!1,document.body.classList.add("boardOpen"),document.querySelector("header").inert=!0,document.getElementById("workspace").inert=!0,r("boardTab").focus(),s&&r("list").children[C]?.scrollIntoView({block:"nearest"})}}}Vt();Vt();var Zn={folder:"M3 6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18",history:"M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2",archive:"M3 4h18v4H3zM5 8v12h14V8M10 12h4",close:"M6 6l12 12M6 18 18 6",left:"M10 5l-7 7 7 7M3 12h18",edit:"M14 6l4 4M4 20l5-1L21 7l-4-4L5 15z",plus:"M12 5v14M5 12h14",minus:"M5 12h14",down:"M6 9l6 6 6-6",export:"M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6",upload:"M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8M12 21V11m-4 4 4-4 4 4",play:"M7 4l12 8-12 8z",pause:"M6 5h4v14H6zm8 0h4v14h-4z",prev:"M5 5v14m14-14L8 12l11 7z",next:"M19 5v14M5 5l11 7-11 7z",full:"M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",video:"M3 5h13v14H3zm13 5 5-3v10l-5-3",music:"M9 18V6l11-3v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-3a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 10l11-3",undo:"M4 10h10a6 6 0 0 1 0 12M4 10l6-6m-6 6 6 6",redo:"M20 10H10a6 6 0 0 0 0 12M20 10l-6-6m6 6-6 6",split:"M4 5h5v14H4zm11 0h5v14h-5zM12 2v20",duplicate:"M8 8h12v12H8zM4 16V4h12",remove:"M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",pulse:"M2 12h4m3-5v10m3-14v18m3-15v12m3-8v4m3-3v2"},he=t=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="'+(["play","pause"].includes(t)?"currentColor":"none")+'" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+Zn[t]+'"/></svg>';for(let t of document.querySelectorAll("[data-icon]"))t.insertAdjacentHTML("afterbegin",he(t.dataset.icon));Lt();var _=t=>document.getElementById(t);function ft(t,e,i){let a=document.createElement(t);return i&&(a.className=i),e!=null&&(a.textContent=e),a}var ta=new Intl.DateTimeFormat(void 0,{dateStyle:"medium",timeStyle:"medium"}),ea={wide:"16:9",tall:"9:16",square:"1:1"},ln=(t,e)=>t.slice(0,80-e.length)+e;async function hi(t){return Ii(await nt("/files/"+t+".studio24"))}function on({desktop:t,pause:e,current:i,ready:a,retry:n,switchTo:l,backup:o,rename:r}){let p=_("projectDialog"),h=_("projectList"),d=[],g=[],f=[],S="recent",A=null,E=!1;function b(m){_("openingProject").hidden=!m,_("openingProject").textContent=m}function v(){for(let m of d.splice(0))URL.revokeObjectURL(m)}function M(m="",P=!1){_("projectAlert").hidden=!m,_("projectAlert").querySelector("span").textContent=m,_("retrySave").hidden=!P}function j(m){return async P=>{if(P?.preventDefault(),!E){E=!0,p.setAttribute("aria-busy","true");try{await m()}catch(I){M(I.name==="QuotaExceededError"?"Storage full. Download a backup and free space.":I.message,!_("retrySave").hidden)}finally{b(""),E=!1,p.removeAttribute("aria-busy")}}}}function L(m,P,I,z=""){let H=ft("button",m,"ghost "+z);return I&&H.insertAdjacentHTML("afterbegin",he(I)),H.onclick=j(P),H}function N(m,P,I){let z=L("",I,P,"icon");return z.title=m,z.setAttribute("aria-label",m),z}async function C(m,P){if(!m)throw Error("Project unavailable. Reopen Projects to refresh the list.");b("Opening "+m.name+"\u2026"),await l(m,P),p.close()}function U(m,P,I){let z=ft("div",null,"projectRow"),H=ft("div",null,"projectFrame");if(m.cover||m.poster){let dt=ft("img");m.cover?d.push(dt.src=URL.createObjectURL(m.cover)):Cr(dt,m.poster+".png").then(xt=>{xt&&d.push(xt)}).catch(()=>{}),dt.alt="",H.append(dt)}else H.innerHTML=he("video");m.frames&&H.append(ft("small",bt(m.frames)));let K=ft("div",null,"projectInfo"),$=ft("strong",P);$.title=P,K.append($,ft("small",I));let tt=ft("div",null,"projectTools");return z.append(H,K,tt),{card:z,info:K,tools:tt}}let V=m=>[ea[m.aspect],m.clips+(m.clips===1?" clip":" clips"),ta.format(m.updated)].join("  \xB7  ");async function X(m){let P=await Ye(m.id);if(!P.length)throw Error("No saved versions found.");v(),_("createProject").hidden=_("projectNav").hidden=!0,_("versionNav").hidden=!1,p.classList.add("showingHistory"),_("versionName").textContent=m.name,_("projectsTitle").textContent="Version history",h.replaceChildren(ft("p","Studio keeps the latest save, up to "+Ti+" recent edits, and any pinned checkpoints (including your first cut). Restoring opens a separate project."));for(let[I,z]of P.entries()){let H=Xe(z),K=Ar(z,P[I+1]),{card:$,info:tt,tools:dt}=U(H,"v"+H.revision+" \xB7 "+K,H.name+"  \xB7  "+bt(H.frames)+"  \xB7  "+V(H));$.classList.add("versionRow"),z.checkpoint&&tt.append(ft("span","Pinned \xB7 "+z.checkpoint,"projectBadge")),dt.append(L(z.checkpoint?"Unpin":"Keep",async()=>{await Nr(z.id,z.revision,z.checkpoint?"":K),await X(m)}),H.revision===m.revision?ft("span","Latest","projectBadge"):L("Restore copy",()=>C({...z.project,name:ln(H.name," \xB7 Restored")}),"history")),h.append($)}h.scrollTop=0}function Q(m=null){A=m,_("createProject").hidden=!1,_("newName").value=m?ln(m.name," \xB7 Copy"):"Untitled film",_("create").textContent=m?"Duplicate":"Create",_("newName").focus(),_("newName").select()}async function k(m,P=!1){P&&!confirm("Permanently delete \u201C"+m.name+"\u201D and all its saved versions from this browser? Media used by other projects will stay.")||(await Fr(m,P),await T())}function x(m){h.replaceChildren(ft("p","These timelines are on this Mac. Open a copy to edit in this browser. The original film and project file stay unchanged."));for(let P of f){if(!(P.title+" "+P.edition).toLowerCase().includes(m))continue;let{card:I,tools:z}=U(P,P.title,P.edition);z.append(L("Open as copy",async()=>{b("Reading "+P.edition+" from this Mac\u2026"),await C(await hi(P.edit))},"duplicate","openRow")),h.append(I)}h.childElementCount===1&&h.append(ft("p","No films match your search.","noProjects"))}function R(){p.classList.remove("showingHistory"),v(),_("projectNav").hidden=!1,_("versionNav").hidden=_("createProject").hidden=!0,_("projectsTitle").textContent="Projects";let m=S==="archived";_("localFilms").hidden=!f.length;for(let I of["recent","archived","localFilms"])_(I).setAttribute("aria-pressed",String(S===I));let P=_("findProject").value.trim().toLowerCase();if(h.replaceChildren(),h.scrollTop=0,S==="localFilms")return x(P);for(let I of g){if(I.archived!==m||!I.name.toLowerCase().includes(P))continue;let{card:z,info:H,tools:K}=U(I,I.name,V(I)),$=Ke(I,i());I.recovered&&H.append(ft("span","Recovered copy","projectBadge")),m?K.append(L("Unarchive",()=>k(I)),N("Delete permanently","remove",()=>k(I,!0))):($?(z.classList.add("editing"),K.append(ft("span","Editing","projectBadge"),N("Rename project","edit",()=>{p.close(),r()}))):K.append(L("Open",async()=>{let tt=await ye(I.id);await C(tt?.project,tt?.row)},null,"openRow")),K.append(N("Duplicate project","duplicate",()=>Q(I))),K.append(L("Versions",()=>X(I),"history")),$||K.append(N("Archive project","archive",()=>k(I)))),h.append(z)}h.childElementCount||h.append(ft("p",P?"No projects match your search.":m?"Archived projects appear here. You can bring them back any time.":"Create a project or open a .studio24 file to get started.","noProjects")),h.scrollTop=0}async function T(){g=(await $e()).sort((m,P)=>P.updated-m.updated),R()}async function F(){let m=_("storageInfo");if(m){m.textContent="";try{let P=await navigator.storage?.estimate?.(),I=await navigator.storage?.persisted?.();if(!P||!Number.isFinite(P.usage))return;let z=(P.usage/(1024*1024)).toFixed(P.usage<10*1024*1024?1:0);m.textContent="Browser storage: "+z+" MB used \xB7 "+(I?"Protected from automatic cleanup.":"Best-effort (some browsers clear inactive sites after 7 days \u2014 download a .studio24 backup for important work).")}catch{}}}let B=(m=!1,P="")=>j(async()=>{e(),S="recent",_("findProject").value="",_("backupName").textContent=_("name").value,_("archive").title="Download "+_("name").value+".studio24",M(P),g=[],R(),h.replaceChildren(ft("p","Opening projects\u2026")),p.showModal(),F();try{await a()}catch{M("Unsaved changes. Download a backup or retry before switching projects.",!0)}f=[],t&&rt()&&(f=await nt("/api/films").then(I=>I.filter(z=>z.edit)).catch(()=>[])),await T(),m?Q():f.length&&!g.length&&!P&&(S="localFilms",R())})();_("projects").onclick=()=>B(),_("closeProjects").onclick=()=>{E||p.close()},p.oncancel=m=>{E&&m.preventDefault()},p.onclose=()=>{v(),h.replaceChildren(),g=[],A=null};for(let m of["recent","archived","localFilms"])_(m).onclick=j(async()=>{S=m,_("findProject").value="",await T()});return _("allProjects").onclick=_("recent").onclick,_("findProject").oninput=R,_("new").onclick=()=>Q(),_("cancelCreate").onclick=()=>{_("createProject").hidden=!0},_("createProject").onsubmit=j(async()=>{let m=_("newName").value.trim();if(!m)throw Error("Enter a project name.");let P=A?(await ye(A.id))?.project:ae();if(!P)throw Error("The original project is unavailable.");await C({...P,name:m})}),_("retrySave").onclick=j(async()=>{await n(),M(),await T()}),_("demo").onclick=j(()=>C(ti())),_("archive").onclick=j(()=>{o(),p.close()}),_("readProject").onclick=()=>_("projectFile").click(),_("projectFile").onchange=j(async()=>{let m=_("projectFile").files[0];_("projectFile").value="",m&&await C(await Ii(m))}),{show:B,progress:b}}Vt();Lt();Lt();function ia(t,e){let i=t.getChannelData(0),a=t.sampleRate;function n(o){let r=Math.round((e+o/24)*a),p=Math.round(a*.065),h=0;for(let d=r;d<Math.min(i.length,r+p);d+=4)d>=0&&(h+=i[d]**2);return Math.sqrt(h/p)}let l=new Map;return o=>(l.has(o)||l.set(o,Math.min(1,12*Math.max(0,n(o)-n(o-2)))),l.get(o))}function hn(t,e,i,{lead:a,bpm:n=t.bpm,pace:l="story"}={}){if(!i||i.duration<=t.offset)throw Error("Add a soundtrack first.");if(!(n>=40&&n<=240))throw Error("Check the tempo.");let o=Math.ceil((i.duration-t.offset)*24-1e-5),r=a??mt(t.phase,n),p=Math.round(r*24),h=new Map,d=t.clips.filter(b=>!b.skip).map(b=>{let v=t.cast?.find(L=>L.seed===b.actor);if(!v||v.takes.includes(b.id))return b;let M=v.takes.filter(L=>e.has(L));if(!M.length)throw Error("Approve a reference for "+v.name+".");let j=h.get(b.actor)||0;return h.set(b.actor,j+1),{...b,id:M[j%M.length],in:0}});if(!d.length)throw Error("Include at least one shot.");if(p<0||p>=o)throw Error("Set the first beat inside the song.");let g=1440/n,f=ia(i,t.offset),S=[],A=b=>e.get(b.id).still?1440:e.get(b.id).frames-b.in,E=[];for(let b=0;b<d.length;b++){let v=d[b].pin;if(b===0||v!=null){let M=v==null?0:Math.round(v*24);if(!b&&M!==0||M<0||M>=o||!Number.isFinite(M)||b&&M<=E.at(-1).frame)throw Error("Check pin order at shot "+(b+1)+". The first shot must start at zero.");E.push({i:b,frame:M})}}E.push({i:d.length,frame:o});for(let b=1;b<E.length;b++){let{i:v,frame:M}=E[b-1],j=E[b].frame,L=j-M,N=d.slice(v,E[b].i);if(L<N.length)throw Error("Too many shots between pins.");let C=N.slice(),U=C.reduce((x,R)=>x+A(R),0),V=g*({story:8,flow:4,fast:2}[l]||8),X=l==="story"?C.length:Math.max(C.length,Math.round(L/V)),Q=0;for(;U<L||C.length<X;){if(C.length>2e3)throw Error("Use longer footage or a shorter song.");let x=N[Q++%N.length];if(A(x)<1)throw Error("A source is too short.");C.push({...x,pin:null}),U+=A(x)}let k=M;for(let x=0;x<C.length;x++){let R=C[x],T=A(R),F=C.length-x;U-=T;let B=(j-k)/F,m=Math.max(1,Math.min(T,Math.floor(B*.48))),P=Math.max(k+m,j-U),I=Math.min(j-(F-1),k+T),z=k+B;if(I<P)throw Error("Not enough footage between pins.");let H=it(Math.round(z),P,I);if(F>1){let K=1/0;for(let $=Math.ceil((P-p-.49)/g);$<=(I-p+.49)/g;$++){let tt=Math.round(p+$*g);if(tt<P||tt>I)continue;let dt=Math.abs(tt-z)/Math.max(1,B)-f(tt)*.32-($%4===0?.11:$%2===0?.055:0);dt<K&&(K=dt,H=tt)}}else H=j;S.push({...R,frames:H-k,volume:0}),k=H}}if(pt(S)!==o)throw Error("Could not fit the soundtrack.");return S}ci();var D=t=>document.getElementById(t),gn=t=>bt(Math.round(t*24)),na=(t,e)=>{let i=document.createElement("a");i.href=URL.createObjectURL(t),i.download=e,i.click(),setTimeout(()=>URL.revokeObjectURL(i.href),3e4)};function pn({project:t,assets:e,music:i,stop:a,change:n,desktop:l,toast:o}){let r=document.createElement("dialog");r.id="maker",r.setAttribute("aria-label","Music video studio"),r.innerHTML=`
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
 <div class="mfoot"><span id="makerStatus" role="status"></span><button id="saveSetup">Save</button><button id="createCut" class="primary">Make music video</button></div>`,document.body.append(r);let p=!1,h,d,g=!1,f=-1,S="make",A,E=x=>D("makerStatus").textContent=x;function b(x){p=x;for(let R of r.children)R.inert=x}r.oncancel=x=>{p&&x.preventDefault()},D("dismiss").onclick=()=>r.close();function v(x){x==="make"&&j();for(let R of["make","cast","sync"])D(R+"View").hidden=x!==R,D(R+"Page").classList.toggle("chosen",R===x);D("createCut").hidden=x!=="make",D("saveSetup").textContent=x==="make"?"Save settings":"Save & close",D("formBody").scrollTop=0,S=x,E(x==="cast"?"Cast choices stay with this project.":x==="sync"?"Review timing before export.":"No GPU required.")}for(let x of["make","cast","sync"])D(x+"Page").onclick=()=>v(x);function M(){let x=h.clips.filter(T=>!T.skip);D("montage").replaceChildren();let R=Math.min(x.length,5);for(let T=0;T<R;T++){let F=new Image;F.src=e.get(x[Math.round(T*(x.length-1)/Math.max(1,R-1))].id).thumb,F.alt="",D("montage").append(F)}D("overview").textContent=(d?d.name+"  \xB7  "+gn(d.audio.duration-h.offset):"Add a soundtrack in Media")+"  /  "+x.length+" shots  /  "+h.cast.length+" characters",D("createCut").disabled=!x.length||!d}function j(){D("cueRows").replaceChildren(),h.clips.forEach((x,R)=>{let T=e.get(x.id),F=document.createElement("div");F.className="mline mshot",F.innerHTML='<input type="checkbox" aria-label="Include shot"><img alt=""><span></span><input type="number" min="0" step="0.001" placeholder="Auto" aria-label="Pin time">';let[B,m]=F.querySelectorAll("input");if(B.checked=!x.skip,m.value=x.pin??"",m.disabled=!!x.skip,F.querySelector("span").textContent=R+1+" \xB7 "+T.name,F.querySelector("img").src=T.thumb,m.oninput=()=>x.pin=m.value===""?null:Number(m.value),B.onchange=()=>{x.skip=!B.checked,m.disabled=x.skip,M()},h.cast.length){let P=document.createElement("select");P.ariaLabel="Character for shot "+(R+1),P.append(new Option("Keep take",""),...h.cast.map(I=>new Option(I.name,I.seed))),P.value=x.actor??"",P.onchange=()=>x.actor=P.value===""?null:Number(P.value),F.insertBefore(P,m)}D("cueRows").append(F)})}function L(){let x=h.cast[f];if(D("roleEditor").hidden=!x,D("roles").hidden=!h.cast.length,D("roles").replaceChildren(...h.cast.map((T,F)=>new Option(T.name||"New character",F))),D("roles").value=f,!x)return;D("roleName").value=x.name,D("traits").value=x.description,D("reference").replaceChildren(...h.library.map(T=>new Option(e.get(T).name,T))),D("reference").value=x.reference,D("hero").src=e.get(x.reference).thumb,D("casting").replaceChildren();let R=()=>D("castCount").textContent=x.takes.length+" approved takes \xB7 Seed "+x.seed;R();for(let T of h.library){let F=e.get(T),B=document.createElement("button");B.className="castTake",B.title=F.name,B.innerHTML='<img alt=""><span></span>',B.querySelector("img").src=F.thumb,B.querySelector("span").textContent=F.name,B.setAttribute("aria-pressed",x.takes.includes(T)),B.onclick=()=>{if(T===x.reference)return E("Choose another reference before removing this take.");x.takes.includes(T)?x.takes=x.takes.filter(m=>m!==T):x.takes.push(T),B.setAttribute("aria-pressed",x.takes.includes(T)),R()},D("casting").append(B)}}D("roles").onchange=()=>{f=+D("roles").value,L()},D("newRole").onclick=()=>{if(!h.library.length)return E("Import a video or photo first.");if(h.cast.length>=12)return E("This project supports twelve characters.");let x=h.library[0];h.cast.push({name:"",description:"",seed:crypto.getRandomValues(new Uint32Array(1))[0],reference:x,takes:[x]}),f=h.cast.length-1,L(),M(),D("roleName").focus()},D("roleName").oninput=()=>{h.cast[f].name=D("roleName").value,D("roles").selectedOptions[0].textContent=D("roleName").value},D("traits").oninput=()=>h.cast[f].description=D("traits").value,D("reference").onchange=()=>{let x=h.cast[f];x.takes.length===1&&x.takes[0]===x.reference&&(x.takes=[]),x.reference=D("reference").value,x.takes.includes(x.reference)||x.takes.push(x.reference),L()},D("forgetRole").onclick=()=>{h.cast.splice(f,1),f=h.cast.length-1,L(),M()};let N=()=>{if(h.lead=+D("lead").value,h.bpm=+D("tempo").value,h.phase=mt(h.lead,h.bpm),h.pace=D("pace").value,h.delay=+D("delay").value,h.style=D("subStyle").value,!Number.isFinite(h.delay)||Math.abs(h.delay)>60)throw Error("Check the subtitle shift.")};function C(){let x=!!h.lyrics.length,R=pt(h.clips)/24,T=d?Math.max(0,d.audio.duration-h.offset):0;D("subtitle").disabled=D("clearLines").disabled=!x&&!A,D("subtitleFull").hidden=!x||!(T>R+.25&&R>0),D("subtitleFull").disabled=!x&&!A,D("phrases").replaceChildren(),h.lyrics.forEach((F,B)=>{let m=document.createElement("div");m.className="mline phrase",m.innerHTML='<input type="number" min="0" step="0.01" aria-label="Start seconds"><input aria-label="Line" maxlength="500"><input type="number" min="0" step="0.01" aria-label="End seconds"><button class="ghost" title="Remove line">\u2715</button>';let[P,I,z]=m.querySelectorAll("input");P.value=F.a,z.value=F.b,I.value=F.text,I.oninput=()=>{F.text=I.value,delete F.words},P.onchange=()=>{F.a=+P.value,delete F.words},z.onchange=()=>{F.b=+z.value,delete F.words},m.querySelector("button").onclick=()=>{h.lyrics.splice(B,1),C()},D("phrases").append(m)})}async function U(){if(!d)throw Error("Choose a soundtrack first.");let x=D("script").value.trim(),R=x.startsWith("[");if(!R&&!g)throw Error("Use timed [mm:ss.xx] lines or the desktop speech engine.");E(R?"Reading timings\u2026":"Listening locally\u2026");let T=R?fn(x,d.audio.duration):dn(x,await sn(d.audio));if(T.length)E(T.length+" lines synced. Review the timing below.");else{if(h.lyrics.length)throw Error("No matching vocals. Existing captions kept.");E("No matching vocals. The soundtrack will play without captions.")}h.lyrics=T,h.script=x,A=!1,C()}D("scan").onclick=async()=>{b(!0);try{await U()}catch(x){E(x.message)}finally{b(!1)}},D("clearLines").onclick=()=>{h.lyrics=[],h.script="",D("script").value="",A=!1,C()},D("script").oninput=()=>{A=!0,D("subtitle").disabled=D("subtitleFull").disabled=!1};async function V(x=!1){b(!0);try{if(N(),A&&await U(),X(),!h.lyrics.length)throw Error("No synced captions to export.");let R=pt(h.clips)/24,T=d?Math.max(0,d.audio.duration-h.offset):R,F=x||!R?T:Math.min(R,T||R),B=xn(h,F);if(!B.trim())throw Error("No caption lines fall within this range.");na(new Blob([B],{type:"text/plain"}),h.name+(x?" (full song)":"")+".srt"),E(x?"Exported full-song SRT.":"Exported timeline SRT.")}catch(R){E(R.message)}finally{b(!1)}}D("subtitle").onclick=()=>V(!1),D("subtitleFull").onclick=()=>V(!0);function X(){if(h.cast.some(x=>!x.name.trim()||!x.description.trim()))throw Error("Give each character a name and description.");if(h.lyrics.some((x,R)=>!x.text.trim()||x.a<0||x.a>=x.b||R&&x.a<h.lyrics[R-1].b))throw Error("Check the caption times and remove overlaps.")}async function Q(x){b(!0);try{N(),A&&await U(),X(),x&&(h.clips=hn(h,e,d.audio,{bpm:h.bpm,lead:h.lead,pace:h.pace}),h.volume=100),n(h,x),r.close(),o(x?"Music video ready \xB7 "+h.clips.length+" shots \xB7 "+gn(pt(h.clips)/24):"Project settings saved.")}catch(R){E(R.message)}finally{b(!1)}}D("saveSetup").onclick=()=>Q(!1),D("createCut").onclick=()=>Q(!0);async function k(x){a(),h=structuredClone(t()),d=i(),h.cast??=[],h.lyrics??=[],A=!1;let R=h.lead??mt(h.phase,h.bpm);D("lead").value=Number(R.toFixed(3)),D("tempo").value=h.bpm,D("pace").value=h.pace||"story",D("cueList").open=!1,D("script").value=h.script||"",D("delay").value=h.delay||0,D("subStyle").value=h.style||"follow",M(),f=h.cast.length-1,L(),C(),v(x),g=!1,D("speechNote").textContent="Timed lyrics work offline. Paste one [mm:ss.xx] line per phrase. For automatic English word timing, connect this computer in Connections.",r.showModal(),l&&rt()&&(g=await nt("/api/vocals").then(T=>!!T.available).catch(()=>!1),D("speechNote").textContent=g?"Local English vocal sync \xB7 Match supplied lines to recorded words, or leave blank for automatic transcription. Instrumentals can stay caption-free.":"Run Install vocal sync.command for local English transcription, or paste timed [mm:ss.xx] lines.")}D("openMaker").onclick=()=>k("make"),D("castButton").onclick=()=>k("cast"),D("lyricButton").onclick=()=>k("sync")}ci();Lt();Ze();var c=t=>document.getElementById(t),ut=c("monitor"),ze=!0,St=matchMedia("(max-width: 740px), (max-height: 590px) and (pointer: coarse)"),Ge=t=>{c("workspace").dataset.mobilePane=t;for(let e of document.querySelectorAll(".mobileTabs button"))e.setAttribute("aria-pressed",String(e.dataset.pane===t))},et=new Map,be=new Map,$t=[],qe=[],u=ae(),Y=0,q=0,Zt=1,Dt=!1,Ot=null,si,Qi,bn,yn,Wt=Promise.resolve(),qi=0,zt=!1,Yt=!1,Be=!1,Bt=null,fi=!1,mn=!1,Oe=0;function ca(){mn||(mn=!0,navigator.storage?.persist?.().catch(()=>{}))}var kt=()=>u.clips[Y],vt=()=>be.get(u.sound),at=()=>pt(u.clips),Jt=t=>pt(u.clips.slice(0,t));function ct(t){c("toast").textContent=t,c("toast").hidden=!1,clearTimeout(yn),yn=setTimeout(()=>c("toast").hidden=!0,4500)}window.onunhandledrejection=t=>ct(t.reason?.message||"Could not complete this action.");window.addEventListener("error",t=>{t.error?.message&&ct(t.error.message)});function Rt(){let t=c("saved");t.classList.toggle("warning",Yt),t.textContent=Yt?"Unsaved \xB7 Open Projects":Be?"Saving\u2026":Bt?"Saved in this browser":"Not saved yet",t.title=Yt?"Open Projects to retry or download a backup.":Bt?"Version "+Bt.revision+" \xB7 "+new Date(Bt.updated).toLocaleString():""}var vn=(t,e)=>e.get(t.clips[0]?.id??t.library[0])?.cover||null;function Ce(){let t=++qi,e=structuredClone(u),i=vn(e,et);return Be=!0,Rt(),Wt=Wt.catch(()=>{}).then(async()=>{let a=await Pi(e,Bt,Ai,i);Bt=a.row,a.conflict&&ct("Another tab changed this project. Your edit was saved as a recovered copy.")}),Wt.then(()=>{t===qi&&(Be=Yt=!1,Rt(),ca())},()=>{t===qi&&(Be=!1,Yt=!0,Rt(),ct("Could not save locally. Open Projects to retry or save a file with media."))}),Wt}var se;async function kn(t){st(),Yt?await Ce():await Wt,se??=await an({hub:e=>Ve(e),getBoard:()=>u.storyboard,setBoard:e=>{u.storyboard=structuredClone(e),Ce()},back:async({take:e,project:i,section:a})=>{if(e){let n=await nt("/files/"+e+".mp4");await gi([new File([n],"Take "+e.slice(0,6)+".mp4",{type:"video/mp4"})])}i&&await ke(await hi(i),null,!0),a==="#projects"&&await fe.show()}}),await se.open(t)}document.querySelector("header a.brand")?.addEventListener("click",t=>{t.preventDefault(),st(),(Yt?Ce():Wt).then(()=>location.assign("/")).catch(()=>ct("Save your project before leaving. Open Projects to retry or download a copy."))});var Ve=Yr({desktop:ze,onOpen:()=>{st(),se?.pause()},people:()=>u.cast||[],getReference:t=>et.get(t),aspect:()=>se?.visible()?se.aspect():u.aspect,onAdd:kn});c("desk").hidden=!1;c("desk").onclick=()=>{_e(),kn()};c("direct").insertAdjacentHTML("afterbegin",Ie);c("links").insertAdjacentHTML("afterbegin",Ue);c("direct").onclick=()=>{_e(),Ve()};c("links").onclick=()=>{_e(),Ve(!0)};var Cn=document.querySelector("header");function _e(){Cn.classList.remove("tools-open"),c("mobileToolsBtn")?.setAttribute("aria-expanded","false")}c("mobileToolsBtn").onclick=()=>{let t=Cn.classList.toggle("tools-open");c("mobileToolsBtn").setAttribute("aria-expanded",String(t))};c("openMaker").addEventListener("click",_e);c("projects").addEventListener("click",_e);function sa(){st(),$t.push({p:structuredClone(u),selected:Y,head:q}),$t.length>40&&$t.shift(),qe.length=0}function Mn(t,e){t.length&&(st(),e.push({p:u,selected:Y,head:q}),{p:u,selected:Y,head:q}=t.pop(),Kt(),Ce())}c("undo").onclick=()=>Mn($t,qe);c("redo").onclick=()=>Mn(qe,$t);function lt(t,e=!1){sa();try{t()}catch(i){throw{p:u,selected:Y,head:q}=$t.pop(),Kt(),i}fi=!1,e&&(q=Jt(Y)),Kt(),Ce()}var De=0,Wi=!1,Sn=()=>Wi?si.currentTime:performance.now()/1e3;function st(){++De,Dt=!1,Ot?.pause(),Ot=null,Qi?.(),Qi=null,c("play").innerHTML=he("play"),c("play").ariaLabel="Play"}var Vi="";function da(){let t=wt(u.clips,q);if(!t)return Nt(ut,null);let{clip:e,local:i}=t,a=et.get(e.id),n=a.el;Ot&&Ot!==n&&(Ot.pause(),Ot=null);let l=!!ce(u,q);if(!a.still){let o=(e.in+i)/24;if((Ot!==n||!Dt||Math.abs(n.currentTime-o)>.12)&&Math.abs(n.currentTime-o)>.006&&(n.onseeked=()=>{!Dt&&wt(u.clips,q)?.clip===e&&(Nt(ut,n,e,{captionActive:!!ce(u,q)}),Qt(ut,u,q))},n.currentTime=o),Dt&&Ot!==n&&(Ot=n,n.play().catch(()=>{})),n.readyState<2)return}if(Dt){let o=wt(u.clips,q+12);if(o&&o.clip!==e){let r=et.get(o.clip.id),p=o.index+":"+o.clip.id+":"+o.clip.in;if(r&&!r.still&&r.el!==n&&Vi!==p){Vi=p;let h=o.clip.in/24;if(Math.abs(r.el.currentTime-h)>.04)try{r.el.currentTime=h}catch{}}}}else Vi="";Nt(ut,n,e,{captionActive:l}),Qt(ut,u,q)}function te(){let t=bt(q),e=at();c("current").textContent=t;let i=c("ruler");i.setAttribute("aria-valuemax",String(e)),i.setAttribute("aria-valuenow",String(q)),i.setAttribute("aria-valuetext",t);let a=5+q/Math.max(1,e)*(c("timeline").clientWidth-10);c("head").style.left=a+"px";let n=c("scroll");Dt&&(a>n.scrollLeft+n.clientWidth-8||a<n.scrollLeft)&&(n.scrollLeft=Math.max(0,a-40)),c("split").disabled=!wt(u.clips,q)?.local||q>=e,da()}function En(){if(!Dt)return;let t=Math.floor((Sn()-bn)*24);if(t>=at()){q=at(),st(),te();return}if(t!==q){let e=wt(u.clips,t)?.index;q=t,e!==void 0&&e!==Y&&(Y=e,xi(),di()),te()}requestAnimationFrame(En)}async function Tn(){if(Dt){st();return}if(!at()||zt)return;let t=++De;q>=at()&&(q=0);let e=je(u,et,vt()?.audio);Wi=e.length>0;try{if(Wi){let i=window.AudioContext||window.webkitAudioContext;if(!i)throw Error("Audio playback is not supported in this browser.");if(si??=new i,await si.resume(),t!==De||zt)return;Qi=Br(si,e,q/24)}if(t!==De||zt)return;Dt=!0,bn=Sn()-q/24,c("play").innerHTML=he("pause"),c("play").ariaLabel="Pause",te(),requestAnimationFrame(En)}catch(i){t===De&&(st(),ct(i.message||"Could not start playback. Tap Play to retry."))}}c("play").onclick=ut.onclick=Tn;var Xt=c("screen");function Xi(t){Xt.classList.toggle("expanded",t),document.body.classList.toggle("preview-expanded",t),c("exitPreview").hidden=!t&&document.fullscreenElement!==Xt}async function Ki(){document.fullscreenElement===Xt&&await document.exitFullscreen().catch(()=>{}),Xi(!1)}c("exitPreview").onclick=Ki;c("full").onclick=async()=>{if(document.fullscreenElement===Xt||Xt.classList.contains("expanded"))return Ki();if(Xt.requestFullscreen&&document.fullscreenEnabled)try{await Xt.requestFullscreen(),c("exitPreview").hidden=!1;return}catch{}Xi(!0)};document.addEventListener("fullscreenchange",()=>{document.fullscreenElement||Xi(!1)});document.addEventListener("visibilitychange",()=>{document.hidden&&st()});function Et(t){c("clipPanel").hidden=t,c("soundPanel").hidden=!t,c("clipTab").classList.toggle("active",!t),c("soundTab").classList.toggle("active",t),c("inspector").scrollTop=0,c("workspace").dataset.mobilePane!=="media"&&Ge(t?"music":"clip")}c("clipTab").onclick=()=>Et(!1);c("soundTab").onclick=()=>Et(!0);for(let t of document.querySelectorAll(".mobileTabs button"))t.onclick=()=>{let e=t.dataset.pane;Ge(e),e!=="media"&&Et(e==="music")};function Se(t,e=Jt(t)){st(),Y=it(t,0,Math.max(0,u.clips.length-1)),q=it(e,0,at()),Et(!1),xi(),di(),te()}c("back").onclick=()=>{let t=wt(u.clips,q);t&&Se(t.local>5?t.index:Math.max(0,t.index-1))};c("next").onclick=()=>{let t=wt(u.clips,q);t&&t.index<u.clips.length-1&&Se(t.index+1)};var ve=()=>Math.max(1,c("timeline").clientWidth-10);function He(t){return it(Math.round((t.clientX-c("timeline").getBoundingClientRect().left-5)*at()/ve()),0,at())}c("ruler").onpointerdown=t=>{st(),c("ruler").setPointerCapture(t.pointerId),q=He(t),te()};c("ruler").onpointermove=t=>{c("ruler").hasPointerCapture(t.pointerId)&&(q=He(t),te())};c("ruler").onpointerup=t=>{let e=He(t);Se(wt(u.clips,e)?.index||0,e)};c("ruler").onkeydown=t=>{if(!at())return;let e=null,i=t.shiftKey?24:1;if(t.key==="ArrowLeft"?e=q-i:t.key==="ArrowRight"?e=q+i:t.key==="PageDown"?e=q+24:t.key==="PageUp"?e=q-24:t.key==="Home"?e=0:t.key==="End"&&(e=at()),e===null)return;t.preventDefault(),t.stopPropagation();let a=it(e,0,at());Se(wt(u.clips,a)?.index||0,a)};function fa(){let t=vt(),e=c("waveform"),i=e.getContext("2d");if(c("trackLabel").textContent=t?t.name+"   \xB7   "+u.bpm+" BPM":"+ Add music",e.width=Math.min(9200,ve()*1.5),e.height=90,e.style.width="100%",!t)return;let a=t.audio.getChannelData(0),n=t.audio.sampleRate,l=at()||Math.round(t.audio.duration*24),o=n*(l/24)/e.width;i.fillStyle="#53bd9f";let r=e.width;for(let h=0;h<r;h+=3){let d=Math.floor(u.offset*n+h*o);if(d>=a.length)break;let g=0;for(let S=0;S<o*3&&d+S<a.length;S+=Math.max(1,Math.floor(o/36)))g=Math.max(g,Math.abs(a[d+S]));let f=it(g*50,1,43);i.fillRect(h,45-f,2,2*f)}let p=Si(l,u.bpm,u.phase);for(let{frame:h,bar:d}of p){let g=Math.round(h/Math.max(1,l)*r);i.fillStyle=d?"rgba(255, 134, 87, 0.62)":"rgba(255, 134, 87, 0.24)",i.fillRect(g,0,d?2:1,90)}if(u.lyrics?.length&&u.style!=="off"){let h=l/24;i.fillStyle="rgba(255, 196, 128, 0.85)";for(let d of u.lyrics){let g=it(d.a-u.offset+(u.delay||0),0,h),f=it(d.b-u.offset+(u.delay||0),0,h);if(f<=g)continue;let S=g/h*r,A=Math.max(3,(f-g)/h*r);i.fillRect(S,0,A,6)}}}c("wave").onclick=t=>{if(!vt())return c("audioFile").click();st(),Et(!0),St.matches&&Ge("music"),q=He(t),te()};function di(){[...c("clips").children].forEach((t,e)=>t.classList.toggle("chosen",Y===e)),c("moveEarlier").disabled=!kt()||Y===0,c("moveLater").disabled=!kt()||Y>=u.clips.length-1}function de(){c("timeline").style.width=Zt*100+"%";let t=at()||192,e=1;for(;t/24/e*74>ve();)e*=2;let i=c("ruler");i.replaceChildren(),i.style.setProperty("--tick",ve()*24*e/t/4+"px");for(let a=0;a<t/24&&!(a&&ve()*(1-a*24/t)<35);a+=e){let n=document.createElement("span");n.style.left=a*24/t*100+"%",n.textContent=bt(a*24).slice(0,5),i.append(n)}c("clips").replaceChildren(),u.clips.forEach((a,n)=>{let l=et.get(a.id),o=document.createElement("button"),r=document.createElement("span");o.style.width=a.frames/t*100+"%",o.style.backgroundImage='url("'+l.thumb+'")';let p=(u.cast||[]).filter(d=>d.takes.includes(a.id)).map(d=>d.name);p.length&&o.classList.add("marked"),o.title=(p.length?p.join(", ")+" \xB7 ":"")+l.name+" \xB7 "+bt(a.frames)+" \xB7 Drag to reorder",r.textContent=String(n+1).padStart(2,"0")+"  "+(p.length?p.join(" / "):l.name);let h=d=>{let g=document.createElement("i");return g.className="trim trim-"+d,g.title=d==="in"?"Drag to trim start":"Drag to trim end",g.onpointerdown=f=>{f.stopPropagation(),f.preventDefault(),st(),Y=n,di(),xi(),g.setPointerCapture(f.pointerId);let S=f.clientX,A=a.in,E=a.frames,b=Jt(n),v=Math.max(.05,ve()/t),M=Math.max(1,Math.round(9/v)),j=[q,...vt()?Si(t+E,u.bpm,u.phase).map(X=>X.frame):[]],L=X=>{let Q=X,k=M+1;for(let x of j){let R=Math.abs(x-X);R<k&&(k=R,Q=x)}return Q},N=A,C=E,U=()=>{if(c("trim").value=+(N/24).toFixed(3),c("len").value=+(C/24).toFixed(3),o.style.width=C/Math.max(1,t+(C-E))*100+"%",!l.still){let X=d==="in"?N:N+C-1,Q=it(X,0,l.frames-1)/24;l.el.onseeked=()=>{Nt(ut,l.el,{...a,in:N,frames:C}),Qt(ut,u,q)},l.el.currentTime=Q}Nt(ut,l.el,{...a,in:N,frames:C}),Qt(ut,u,q)};g.onpointermove=X=>{if(!g.hasPointerCapture(X.pointerId))return;let Q=Math.round((X.clientX-S)/v);if(d==="out"){let k=l.still?1440:l.frames-A,x=b+E+Q,R=L(x);C=it(R-b,1,k)}else if(l.still)C=it(E-Q,1,1440);else{let k=L(b+Q),x=it(k-b,-A,E-1);N=A+x,C=E-x}U()};let V=X=>{if(g.hasPointerCapture(X.pointerId)&&g.releasePointerCapture(X.pointerId),g.onpointermove=g.onpointerup=g.onpointercancel=null,N===A&&C===E){de();return}lt(()=>{a.in=N,a.frames=C},!0)};g.onpointerup=V,g.onpointercancel=()=>{g.onpointermove=g.onpointerup=g.onpointercancel=null,de()}},g};o.append(r,h("in"),h("out")),o.draggable=!0,o.onclick=d=>{d.target.classList?.contains("trim")||(Se(n,d.detail?it(He(d),Jt(n),Jt(n)+a.frames-1):Jt(n)),St.matches&&Ge("clip"))},o.ondragstart=d=>{if(d.target.classList?.contains("trim")){d.preventDefault();return}st(),d.dataTransfer.setData("text/clip",String(n)),d.dataTransfer.effectAllowed="move"},o.ondragover=d=>{(d.dataTransfer.types.includes("text/clip")||d.dataTransfer.types.includes("text/asset"))&&(d.preventDefault(),o.classList.add("over"))},o.ondragleave=()=>o.classList.remove("over"),o.ondrop=d=>{o.classList.remove("over");let g=d.dataTransfer.getData("text/asset");if(g&&et.has(g)){d.preventDefault(),lt(()=>{u.clips.splice(n,0,me(et.get(g))),Y=n},!0);return}let f=d.dataTransfer.getData("text/clip");if(!f)return;d.preventDefault();let S=+f;!Number.isInteger(S)||!u.clips[S]||S===n||lt(()=>{u.clips.splice(n,0,u.clips.splice(S,1)[0]),Y=n},!0)},c("clips").append(o)}),di(),fa(),te()}var _i=0;new ResizeObserver(()=>{zt||_i||(_i=requestAnimationFrame(()=>{_i=0,zt||de()}))}).observe(c("scroll"));c("plus").onclick=()=>{Zt=Math.min(16,Zt*2),de()};c("minus").onclick=()=>{Zt=Math.max(1,Zt/2),de()};c("fit").onclick=()=>{Zt=1,de()};function Ln(t){let e=Y+t;!kt()||e<0||e>=u.clips.length||lt(()=>{u.clips.splice(e,0,u.clips.splice(Y,1)[0]),Y=e},!0)}c("moveEarlier").onclick=()=>Ln(-1);c("moveLater").onclick=()=>Ln(1);function xi(){let t=kt(),e=et.get(t?.id);if(c("clipName").textContent=e?.name||"Choose a clip",c("details").disabled=!t,t){c("trim").disabled=e.still,c("trim").max=(e.frames-1)/24,c("trim").value=+(t.in/24).toFixed(3),c("len").max=e.still?60:(e.frames-t.in)/24,c("len").value=+(t.frames/24).toFixed(3),c("caption").value=t.text,c("positionLabel").hidden=!t.text,c("position").value=t.align,c("look").value=t.grade;for(let n of["zoom","pan","tilt"])c(n).value=t[n];c("zoomValue").textContent=t.zoom+"%";let a=ut.width/ut.height;c("panLabel").hidden=t.zoom===100&&e.w/e.h<=a,c("tiltLabel").hidden=t.zoom===100&&e.w/e.h>=a,c("clipVolumeLabel").hidden=!e.audio,c("clipVolume").value=t.volume,c("clipVolumeValue").textContent=t.volume+"%"}let i=vt();if(c("musicName").textContent=i?.name||"No music selected",c("musicFields").hidden=!i,i){for(let n of["volume","offset","bpm","beats"])c(n).value=u[n];c("offset").max=Math.max(0,i.audio.duration-.1),c("volumeValue").textContent=u.volume+"%";let a=i.audio.duration-u.offset-at()/24;c("musicInfo").textContent=(a<-.04?"Music ends "+(-a).toFixed(1)+"s before the last frame. ":"")+"Cut to beat aligns cuts to the beat grid (it may extend trimmed clips up to their source end). Music stays at its original speed."}}function Kt(){q=it(q,0,at()),c("name").value=u.name,c("undo").disabled=!$t.length,c("redo").disabled=!qe.length,c("duplicate").disabled=c("remove").disabled=c("export").disabled=c("play").disabled=!at(),c("empty").hidden=!!at(),c("fresh").hidden=!1,c("dropHint").hidden=u.library.length>0,c("quickDemo").hidden=u.library.length>0||!!vt(),c("ratio").value=u.aspect,[ut.width,ut.height]=Le(u.aspect,St.matches?540:720),c("duration").textContent=bt(at()),c("total").textContent=u.library.length,c("stats").textContent=u.clips.length+" clips   /   24 fps",c("assets").replaceChildren();for(let t of u.library){let e=et.get(t);if(!e)continue;let i=document.createElement("div");i.className="thumbWrap";let a=document.createElement("button");a.className="thumb",a.title="Add "+e.name+" (or drag onto timeline)",a.draggable=!0,a.innerHTML='<span><img alt=""><em></em><b>+</b></span><small></small>',a.querySelector("img").src=e.thumb,a.querySelector("em").textContent=e.still?"Still":bt(e.frames).slice(0,5),a.querySelector("small").textContent=e.name,a.onclick=()=>{Et(!1),lt(()=>{Y=u.clips.length,u.clips.push(me(e))},!0)},a.ondragstart=l=>{l.dataTransfer.setData("text/asset",t),l.dataTransfer.effectAllowed="copy"};let n=document.createElement("button");n.type="button",n.className="assetDel",n.textContent="\xD7",n.title="Remove "+e.name+" from Media",n.setAttribute("aria-label","Remove "+e.name+" from Media"),n.onclick=l=>{if(l.stopPropagation(),u.clips.some(o=>o.id===t))return ct('Remove clips using "'+e.name+'" from the timeline first.');lt(()=>{u.library=u.library.filter(o=>o!==t),u.cast?.length&&(u.cast=u.cast.filter(o=>o.reference!==t).map(o=>({...o,takes:o.takes.filter(r=>r!==t)})))}),ct('Removed "'+e.name+'" from Media.')},i.append(a,n),c("assets").append(i)}c("song").lastChild.textContent=vt()?"Replace music":"Add soundtrack",xi(),de()}c("split").onclick=()=>{lt(()=>Y=Er(u.clips,q)),Et(!1)};c("duplicate").onclick=()=>lt(()=>{u.clips.splice(Y+1,0,{...kt(),pin:null}),Y++},!0);c("remove").onclick=()=>lt(()=>{u.clips.splice(Y,1),Y=Math.max(0,Math.min(Y,u.clips.length-1))},!0);c("ratio").onchange=()=>lt(()=>u.aspect=c("ratio").value);c("reset").onclick=()=>lt(()=>u.clips[Y]=me(et.get(kt().id)),!0);c("name").onchange=()=>lt(()=>u.name=c("name").value.trim()||"Untitled film");c("trim").onchange=()=>lt(()=>{let t=kt(),e=et.get(t.id);t.in=it(Math.round(+c("trim").value*24),0,e.frames-1),t.frames=Math.min(t.frames,e.frames-t.in)},!0);c("len").onchange=()=>lt(()=>{let t=kt(),e=et.get(t.id);t.frames=it(Math.round(+c("len").value*24),1,e.still?1440:e.frames-t.in)},!0);for(let[t,e]of[["look","grade"],["position","align"],["zoom","zoom"],["pan","pan"],["tilt","tilt"],["clipVolume","volume"],["caption","text"]]){let i=c(t);(i.type==="range"||t==="caption")&&(i.oninput=()=>{st(),wt(u.clips,q)?.index!==Y&&(q=Jt(Y)),Nt(ut,et.get(kt().id).el,{...kt(),[e]:t==="caption"?i.value:+i.value},{captionActive:!!ce(u,q)}),Qt(ut,u,q),t==="caption"&&(c("positionLabel").hidden=!i.value.trim()),c(t+"Value")&&(c(t+"Value").textContent=i.value+"%")}),i.onchange=()=>lt(()=>{kt()[e]=i.type==="range"?+i.value:i.value,wt(u.clips,q)?.index!==Y&&(q=Jt(Y))})}for(let t of["offset","volume","bpm","beats"])c(t).onchange=()=>lt(()=>{let e=c(t),i=it(+e.value,+e.min,+e.max)-u.offset;u[t]=t==="beats"?+e.value:it(+e.value,+e.min,+e.max),t==="bpm"&&(u.phase=mt(u.phase,u.bpm),u.lead=u.phase),t==="offset"&&(u.phase=mt((u.phase||0)-i,u.bpm),u.lead=u.phase)});var At=[];c("tapTempo").onclick=()=>{let t=performance.now();if(At.length&&t-At.at(-1)>2500&&(At=[]),At.push(t),At.length>8&&At.shift(),At.length<2){c("tapTempo").textContent="Tap again\u2026";return}let e=(At.at(-1)-At[0])/(At.length-1),i=it(Math.round(6e4/e),40,240);c("tapTempo").textContent="Tap \xB7 "+i+" BPM",lt(()=>{u.bpm=i,u.phase=mt(u.phase,u.bpm),u.lead=u.phase})};c("markBeat1").onclick=()=>{if(!vt())return c("audioFile").click();let t=q/24;lt(()=>{u.lead=t,u.phase=mt(t,u.bpm)}),ct("Beat 1 aligned to "+bt(q)+".")};c("removeMusic").onclick=()=>lt(()=>{u.sound=null,u.lyrics=[],u.script="",u.lead=null,u.delay=0,u.offset=0});c("cutBeat").onclick=c("sync").onclick=()=>{if(Et(!0),St.matches&&Ge("music"),!vt())return c("audioFile").click();if(!at())return ct("Add a clip first.");let t=0;try{lt(()=>{let e=Tr(u.clips,et,u.bpm,u.beats,u.phase);t=e.keptShort||0,u.clips=e,q=0,Y=0})}catch(e){return ct(e.message||"Could not align cuts to the beat.")}ct("Cuts aligned to "+u.bpm+" BPM \xB7 up to "+u.beats+" beats per clip"+(t?" ("+t+(t===1?" short clip":" short clips")+" kept as-is)":""))};function Fe(t,e){for(let i of t.values())e.get(i.id)!==i&&(i.still||(i.el.pause(),i.el.removeAttribute("src"),i.el.load()),URL.revokeObjectURL(i.url),URL.revokeObjectURL(i.thumb))}async function ke(t,e=null,i=!1,{background:a=!1}={}){let n=++Oe,l=new Map,o;try{let r=St.matches?2:4;for(let h=0;h<t.library.length;h+=r){if(a&&n!==Oe)return Fe(l,et),!1;c("saved").textContent=(a?"Loading demo ":"Opening ")+Math.min(h+r,t.library.length)+" / "+t.library.length,c("projectDialog").open&&fe.progress(c("saved").textContent+" media files\u2026");let g=(await Promise.allSettled(t.library.slice(h,h+r).map(async f=>l.set(f,et.get(f)||await Re(f))))).find(f=>f.status==="rejected");if(g)throw g.reason}if(a&&n!==Oe)return Fe(l,et),!1;for(let h of t.clips){let d=l.get(h.id);if(!d||!d.still&&h.in+h.frames>d.frames+1)throw Error("Check the media length for this project.")}if(c("projectDialog").open&&fe.progress("Preparing "+t.name+"\u2026"),o=be.get(t.sound)||await ji(t.sound),a&&n!==Oe)return Fe(l,et),!1;let p=vn(t,l);e?await Rr(e,p):i&&(e=(await Pi(t,null,Ai,p)).row)}catch(r){throw Fe(l,et),Ri(new Set([...et.keys(),...be.keys()])),Rt(),r}Fe(et,l),et.clear(),be.clear();for(let[r,p]of l)et.set(r,p);return o&&be.set(t.sound,o),Ri(new Set([...t.library,t.sound])),u=t,Bt=e,fi=!1,q=Y=0,$t.length=qe.length=0,Zt=1,c("scroll").scrollLeft=0,Kt(),Et(!1),Rt(),!0}function jt(t){zt=t,c("workspace").inert=t,document.querySelector("header").inert=t}async function gi(t){if(!t.length||zt)return;Oe++,st(),jt(!0),c("saved").textContent="Importing\u2026";let e=[],i=[],a=null,n=null;try{for(let l of t)try{let o=ei(l,l.name);if(l.type.startsWith("audio/")||/\.(wav|aiff|aif|flac|mp3|m4a|ogg)$/i.test(l.name)){if(a){i.push("One soundtrack at a time.");continue}let r=await ji(o);be.set(o,r),a=o,n=Lr(r.audio.getChannelData(0),r.audio.sampleRate)}else{let r=await Re(o);et.set(o,r),e.push(r)}}catch(o){i.push(o.message)}if(e.length||a){let l=fi&&e.length>0;lt(()=>{l?(u=ae(),u.name=e[0].name.replace(/\.[^.]+$/,"").trim().slice(0,80)||"Untitled film",Bt=null,Y=0):e.length&&(Y=u.clips.length);for(let o of e)u.library.push(o.id),u.clips.push(me(o));a&&(u.sound=a,u.lyrics=[],u.script="",u.bpm=n?.bpm||120,u.phase=mt(n?.phase||0,u.bpm),u.lead=u.phase,u.delay=0,u.offset=0)},!!e.length),Et(!!a),a?ct(n?"Estimated "+n.bpm+" BPM. Adjust the tempo before cutting if needed.":"Set the tempo manually before cutting."):e.some(o=>o.audioError==="large")?ct((l?"Started a new project. ":"")+"Skipped audio decode on a large video (>250 MB) to preserve memory. You can add a soundtrack."):e.some(o=>o.audioError==="decode")?ct((l?"Started a new project. ":"")+"Could not decode audio on one or more clips (unsupported codec). You can add music."):e.some(o=>!o.still&&!o.audio)?ct((l?"Started a new project. ":"")+"No playable audio detected on one or more clips. You can add music."):l&&ct("Started a new project with your media. Reopen Afterglow anytime in Projects.")}else c("saved").textContent="Import failed";i.length&&ct(i.join(" "))}finally{jt(!1)}}c("import").onclick=c("empty").onclick=c("drop").onclick=()=>c("files").click();c("song").onclick=c("replaceMusic").onclick=()=>c("audioFile").click();for(let t of["files","audioFile"])c(t).onchange=e=>{let i=Array.from(e.target.files);e.target.value="",gi(i)};document.ondragover=t=>{t.dataTransfer.types.includes("Files")&&(t.preventDefault(),document.body.classList.add("dragging"))};document.ondragleave=t=>{t.relatedTarget||document.body.classList.remove("dragging")};document.ondrop=t=>{t.preventDefault(),document.body.classList.remove("dragging"),!se?.visible()&&!document.querySelector("dialog[open]")&&gi(Array.from(t.dataTransfer.files))};function xa(){c("name").focus(),c("name").select()}var fe=on({desktop:ze,pause:st,current:()=>Bt,ready:()=>Wt,retry:Ce,rename:xa,switchTo:async(t,e)=>{st(),jt(!0);try{await Wt.catch(()=>{throw Error("Retry the current save before switching projects.")}),await ke(t,e,!0)}finally{jt(!1)}},backup:()=>{let t=document.createElement("a");t.href=URL.createObjectURL(ii(u,et,vt()));let e=u.name.replace(/[^\p{L}\p{N} _-]/gu,"").trim().slice(0,80);t.download=(e||"studio24-project")+".studio24",t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),3e4)}});c("fresh").onclick=()=>fe.show(!0);c("quickDemo").onclick=async()=>{await fe.show(),c("projectDialog").open&&c("demo").click()};var Me=c("output"),Mt,Hi=0,Ji=null;function Qe(){let t=c("download");t.href&&t.href.startsWith("blob:")&&URL.revokeObjectURL(t.href),t.removeAttribute("href")}window.addEventListener("pagehide",Qe);async function Pn(){let t=++Hi;Ji=null;let e=+c("size").value,i=at();if(!i){c("render").disabled=!0,c("result").textContent="Add a clip to the timeline first.";return}let a=je(u,et,vt()?.audio).length>0;c("render").disabled=!0,c("result").textContent="Checking browser export support\u2026";try{let{checkExportSupport:n,estimateExportBytes:l}=await Promise.resolve().then(()=>(Gi(),zi)),o=await n(u.aspect,e,a);if(t!==Hi||!Me.open||Mt)return;if(c("render").disabled=!o.ok,!o.ok){c("result").textContent=o.message;return}Ji=o.format;let r=l(i,e,a)/1e6,p="~"+(r<1?r.toFixed(1):Math.round(r))+" MB est.";!St.matches&&typeof window.showSaveFilePicker=="function"?c("result").textContent=p+" \xB7 Streams directly to disk as "+o.format.toUpperCase()+".":r>=150?c("result").textContent=p+" (in-memory "+o.format.toUpperCase()+"). Large exports can run low on browser RAM \u2014 try 720p or Chrome/Edge for direct disk streaming.":c("result").textContent=St.matches?"720p is recommended on phones. "+p+" \xB7 Encoded locally as "+o.format.toUpperCase()+".":p+" \xB7 Encoded on this device as "+o.format.toUpperCase()+"."}catch(n){if(t!==Hi||!Me.open||Mt)return;c("render").disabled=!0,c("result").textContent=n.message||"Could not verify export support in this browser."}}c("size").onchange=()=>{Me.open&&!Mt&&Pn()};c("export").onclick=()=>{st(),Qe(),c("info").textContent=u.name+" \xB7 "+bt(at())+" \xB7 24 fps",St.matches&&(c("size").value="720"),c("download").hidden=c("progress").hidden=!0,Me.showModal(),Pn()};c("closeOutput").onclick=()=>{Qe(),Me.close()};Me.oncancel=t=>{Mt?t.preventDefault():Qe()};c("cancel").onclick=()=>Mt?.abort();c("render").onclick=async()=>{if(Mt)return;let t=u.name.replace(/[^\p{L}\p{N} _-]/gu,"").trim().slice(0,80)||"studio24-video",e=null,i=Ji;if(!St.matches&&typeof window.showSaveFilePicker=="function"&&i)try{e=await window.showSaveFilePicker({suggestedName:t+"."+i,types:[i==="mp4"?{description:"MP4 Video",accept:{"video/mp4":[".mp4"]}}:{description:"WebM Video",accept:{"video/webm":[".webm"]}}]})}catch(a){if(a?.name==="AbortError"){c("result").textContent="Export canceled.";return}e=null}Qe(),Mt=new AbortController,c("progress").value=0,c("progress").hidden=c("cancel").hidden=!1,c("closeOutput").disabled=c("size").disabled=c("render").hidden=c("download").hidden=!0,c("result").textContent=e?"Streaming video to disk\u2026":"Preparing video\u2026";try{let{encode:a}=await Promise.resolve().then(()=>(Gi(),zi)),n=await a(u,et,vt()?.audio,+c("size").value,Mt.signal,(o,r)=>{c("progress").value=o,c("result").textContent=(e?"Streaming ":"")+r.toUpperCase()+" \xB7 "+Math.round(o*100)+"% complete"},{fileHandle:e,expectedFormat:i}),l=(n.bytes/1e6).toFixed(1)+" MB";if(n.streamed)c("download").hidden=!0,c("result").textContent="Saved \xB7 "+n.ext.toUpperCase()+" \xB7 "+l+(n.fileName?" \xB7 "+n.fileName:"");else{let o=c("download");o.href=URL.createObjectURL(n.blob),o.download=t+"."+n.ext,o.hidden=!1,St.matches?o.textContent="Save video":o.click(),c("result").textContent="Ready \xB7 "+n.ext.toUpperCase()+" \xB7 "+l}}catch(a){c("result").textContent=Mt.signal.aborted?"Export canceled.":a.message}finally{Mt=null,c("closeOutput").disabled=c("size").disabled=c("render").hidden=!1,c("cancel").hidden=!0}};document.onkeydown=t=>{if(!se?.visible()){if(t.key==="Escape"&&Xt.classList.contains("expanded")){Ki();return}if(!(zt||document.querySelector("dialog[open]")||t.target.matches("input,textarea,select"))){if((t.metaKey||t.ctrlKey)&&t.key.toLowerCase()==="z"){t.preventDefault(),c(t.shiftKey?"redo":"undo").click();return}if(!(t.metaKey||t.altKey||t.ctrlKey)){if(t.code==="Space"){if(t.target.closest('button, a, summary, [role="button"], [role="slider"]'))return;t.preventDefault(),Tn()}if(t.key.toLowerCase()==="s"&&c("split").click(),(t.key==="Delete"||t.key==="Backspace")&&c("remove").click(),t.key==="ArrowLeft"||t.key==="ArrowRight"){t.preventDefault();let e=t.shiftKey?24:1,i=it(q+(t.key==="ArrowLeft"?-e:e),0,at());Se(wt(u.clips,i)?.index||0,i)}}}}};window.addEventListener("beforeunload",t=>{let e=c("name")===document.activeElement&&c("name").value!==u.name||c("caption")===document.activeElement&&c("caption").value!==kt()?.text;(Yt||Mt||Be||e)&&(t.preventDefault(),t.returnValue=!0)});window.addEventListener("hashchange",()=>{zt||document.querySelector("dialog[open]:not(#studioHub)")||(location.hash==="#connections"||location.hash==="#director"?Ve(location.hash==="#connections"):location.hash==="#projects"&&!document.querySelector("dialog[open]")&&(history.replaceState(null,"",location.pathname+location.search),fe.show()))});window.addEventListener("studio-storage-blocked",()=>{c("saved").textContent="Close old Studio tabs",ct("Save and close other Studio 24 tabs to finish upgrading your drafts. This tab will continue automatically.")});async function ga(){let t=new URLSearchParams(location.search),e=ze&&t.get("project"),i=ze&&t.get("take"),a=t.get("demo")==="1",n=/^[a-f0-9-]{36}$/.test(i),l=location.hash,o=l==="#projects",r=l==="#connections"||l==="#director",p="",h=!1;r?(Kt(),Rt(),jt(!1),Ve(l==="#connections")):jt(!0);try{let d=await ye();if(e&&/^[a-f0-9-]{36}$/.test(e))try{await ke(await hi(e),null,!0);return}catch(g){p="Could not import this film. "+g.message}if(a?(Kt(),Rt(),jt(!1),h=!0):d?await ke(d.project,d.row):r||n||St.matches||navigator.connection?.saveData?await ke(ae()):(Kt(),Rt(),jt(!1),h=!0),n){let g=await nt("/files/"+i+".mp4"),f=new File([g],"Take "+i.slice(0,6)+".mp4",{type:"video/mp4"});jt(!1),await gi([f])}}catch(d){p="Could not open the edit. "+d.message+" Try another project or an earlier version.",Kt(),Rt()}finally{jt(!1),(o||n||e||a)&&history.replaceState(null,"",location.pathname+(r?l:""))}(o||p)&&await fe.show(!1,p),h&&ke(ti(),null,!1,{background:!0}).then(d=>{d&&(fi=!0)}).catch(()=>{Rt()})}pn({project:()=>u,assets:et,music:vt,stop:st,desktop:ze,toast:ct,change:(t,e)=>lt(()=>{u=t,e&&(q=0,Y=0,Zt=1,Et(!1))})});Hr();ga();

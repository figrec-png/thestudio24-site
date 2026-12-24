var nn=Object.defineProperty;var we=(t,e,r)=>()=>{if(r)throw r[0];try{return t&&(e=t(t=0)),e}catch(a){throw r=[a],a}};var an=(t,e)=>{for(var r in e)nn(t,r,{get:e[r],enumerable:!0})};async function ze(t,e={}){{if(!["provider","connector"].includes(t))throw Error("Unknown service.");let r=await fetch("https://script.google.com/macros/s/AKfycbwxalNVKc92_i6uMhYkaOdtOCoamvR-Bo0KGsnuMDmdbXjkPV8I4EiafYDlzW1ynYoi/exec",{method:"POST",mode:"cors",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({...e,path:t})});if(!r.ok)throw Error("Could not reach Studio 24. Try again later.");let a=await r.json();if(a.error)throw Error(a.error);return a}}async function Qi(){let{archive:t}=await ze("connector"),e=document.createElement("a");e.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(t),r=>r.charCodeAt(0))],{type:"application/zip"})),e.download="Studio 24 Connector.zip",e.click(),setTimeout(()=>URL.revokeObjectURL(e.href),3e4)}function Nt(){let t=!!Kt;Kt?.close(),Kt=null,ci=!1,Mt&&!Mt.closed&&Mt.close(),Mt=null,hi?.(Error("Connection cancelled. Open Studio 24 locally and try again."));for(let{reject:e}of Jt.values())e(Error("Computer disconnected. Check RunPod before retrying any render."));Jt.clear(),t&&_i()}function Wi(){if(window!==window.top)throw Error("Open Studio 24 in its own tab.");if(Nt(),Mt=window.open(oi+"/cut/#studio-link","_blank","popup,width=490,height=560"),!Mt)throw Error("Allow pop-ups for this site to connect this computer.");return new Promise((t,e)=>{let r=()=>{clearTimeout(n),hi=null,window.removeEventListener("message",a)},a=i=>{if(!(i.origin!==oi||i.source!==Mt)){if(i.data==="studio-link-ready")return clearTimeout(n),n=setTimeout(Nt,9e4),Mt.postMessage("studio-link-request",oi);i.data?.type!=="studio-linked"||!i.ports[0]||(r(),Kt=i.ports[0],ci=i.data.backup===!0,Kt.onmessage=({data:c})=>{if(c.closed)return Nt();let l=Jt.get(c.id);l&&(c.error?l.reject(Error(c.error)):l.resolve(c.value))},_i(),t())}};hi=i=>{r(),e(i)};let n=setTimeout(Nt,12e3);window.addEventListener("message",a)})}async function it(t,e){if(!et())throw Error("Open Connections and connect this computer first.");return new Promise((r,a)=>{let n=++ln,i=l=>g=>{clearTimeout(c),Jt.delete(n),l(g)},c=setTimeout(()=>Jt.get(n)?.reject(Error("Connection timed out. Check RunPod before retrying.")),3e5);Jt.set(n,{resolve:i(r),reject:i(a)});try{Kt.postMessage({id:n,path:t,payload:e})}catch(l){Jt.get(n).reject(l)}})}async function $t(t,e){if(et()){if(t==="connections/use-browser"){let n=Pt.get("runpod")?.key;if(!n)throw Error("Enter a RunPod key.");let i=await it("/api/connections/runpod",{key:n});return Pt.delete("runpod"),i}return it("/api/"+t,e)}if(t==="connections")return{ai:[...Pt].filter(([n])=>n!=="runpod").map(([n,i])=>({id:n,models:i.models})),runpod:{source:"session",checked:Pt.get("runpod")?.checked}};let r=t.startsWith("connections/")?"runpod":e.provider;if(t==="connections/reset"||t==="ai/disconnect"){Pt.delete(r);return}if(t==="ai/connect"||t==="connections/runpod"){let n=e.key?.trim(),i=await ze("provider",{action:"connect",provider:r,key:n});return Pt.set(r,{key:n,models:i.models,checked:Date.now()}),i}let a=Pt.get(r);if(!a)throw Error("Connect this provider first.");if(t==="connections/prices")return ze("provider",{action:"prices",provider:r,key:a.key});if(t!=="ai/plan"||!a.models.includes(e.model))throw Error("Select an available model.");return ze("provider",{...e,action:"plan",key:a.key})}async function Ki(t,e,r="src"){let a=await it("/files/"+e);if(!t.isConnected||!et())return;let n=URL.createObjectURL(a);return t[r]=n,n}var oi,Pt,Jt,Mt,Kt,ci,ln,hi,et,Xt,_i,Ji,Ot=we(()=>{oi="http://127.0.0.1:4324",Pt=new Map,Jt=new Map,ci=!1,ln=0,et=()=>!!Kt&&!Mt.closed,Xt=()=>et()&&ci,_i=()=>window.dispatchEvent(new Event("studio-link"));typeof window<"u"&&(window.addEventListener("pagehide",()=>{Pt.clear(),Nt()}),setInterval(()=>{Mt?.closed&&Nt()},1e3));Ji=t=>Pt.has(t)});function ut(t,e){let r=0;for(let a=0;a<t.length;a++){let n=t[a];if(e<r+n.frames||a===t.length-1)return{clip:n,index:a,start:r,local:at(e-r,0,n.frames-1)};r+=n.frames}}function Zi(t,e){let r=ut(t,e);if(!r?.local||e>=gt(t))throw Error("Place the playhead inside a clip to split it.");let{clip:a,local:n,index:i}=r;return t.splice(i,1,{...a,frames:n},{...a,pin:null,in:a.in+n,frames:a.frames-n}),i+1}function Yi(t,e,r,a,n=0){if(!(r>=40&&r<=240&&a>=1&&a<=16))throw Error("Choose a tempo from 40 to 240 BPM.");if(!t.length)throw Error("Add a clip first.");let i=1440/r,c=0,l=0,g=0,h=t.map(x=>{let m=e.get(x.id),f=m.still?1440:m.frames-x.in,P=n*24+(Math.round((c-n*24)/i)+a)*i,A=Math.min(P,n*24+Math.floor((c+f-n*24+1e-5)/i)*i);if(A<=c+.5){let k=at(x.frames,1,Math.max(1,f));return c+=k,g++,{...x,frames:k}}let C=at(Math.round(A)-c,1,f);return c+=C,l++,{...x,frames:C}});if(!l)throw Error("No clip has a full beat available at "+r+" BPM. Trim less or choose a faster tempo.");return h.keptShort=g,h}function tr(t,e){let r=Math.min(18e3,Math.floor(t.length*100/e)),a=new Float32Array(r),n=0,i=0,c=0,l=0,g=0;for(let w=0;w<r;w++){let y=0,M=0,E=0;for(let I=Math.floor(w*e/100);I<Math.floor((w+1)*e/100);I++){let R=t[I];n+=(R-n)*Math.min(1,750/e),y+=R*R,M+=n*n,E+=(R-i)**2,i=R}y=Math.sqrt(y),M=Math.sqrt(M),E=Math.sqrt(E),a[w]=Math.max(0,y-c)+1.5*Math.max(0,M-l)+Math.max(0,E-g),c=y,l=M,g=E}let h=a.reduce((w,y)=>w+y,0)/r;if(r<100||!(h>1e-6))return null;for(let w=0;w<r;w++)a[w]=Math.min(8,a[w]/h)-1;let x=new Map;function m(w){if(x.has(w))return x.get(w);if(w>r*.7)return 0;let y=0,M=0;for(let I=w;I<r;I++)y+=a[I]*a[I-w],M+=a[I]**2+a[I-w]**2;let E=y*2/(M+1e-6);return x.set(w,E),E}let f=0,P=0;for(let w=70;w<=180;w++){let y=6e3/w,M=0;for(let E of[1,2,3,4,6,8,12,16]){let I=y*E,R=Math.floor(I),B=m(R)*(1-I+R)+m(R+1)*(I-R);M+=B*(E===1?2:1)}M>f&&(f=M,P=w)}if(f<.29)return null;let A=6e3/P,C=0,k=-1/0;for(let w=0;w<A;w++){let y=0;for(let M=w;M<r-.5;M+=A)y+=a[Math.round(M)];y>k&&(k=y,C=w)}return C>A/2&&(C-=A),{bpm:P,phase:C/100}}function wt(t){let e=r=>String(Math.floor(r)).padStart(2,"0");return[t/24/60,t/24%60,t%24].map(e).join(":")}function ye(t,e){let r=Math.round(e*16/9);return t==="wide"?[r,e]:t==="tall"?[e,r]:[e,e]}function cn(){if(oe!==null)return oe;try{let t=document.createElement("canvas");t.width=t.height=1;let e=t.getContext("2d",{willReadFrequently:!0});if(!e||!("filter"in e))return oe=!1;e.filter="grayscale(100%)",e.fillStyle="#ff0000",e.fillRect(0,0,1,1);let r=e.getImageData(0,0,1,1).data;oe=r[0]===r[1]&&r[1]===r[2]&&r[0]<200}catch{oe=!1}return oe}function sn(t,e){let r=er[e];if(!r)return!1;let[a,n,i,c,l,g,h,x,m]=r.m,f=r.bias;for(let P=0;P<t.length;P+=4){let A=t[P],C=t[P+1],k=t[P+2];t[P]=a*A+n*C+i*k+f,t[P+1]=c*A+l*C+g*k+f,t[P+2]=h*A+x*C+m*k+f}return!0}function Zt(t,e,r){let a=t.getContext("2d"),n=t.width,i=t.height;if(a.fillStyle="#08090c",a.fillRect(0,0,n,i),!e)return;let c=e.videoWidth||e.naturalWidth||e.width,l=e.videoHeight||e.naturalHeight||e.height;if(!c||!l)return;let g=Math.max(n/c,i/l)*r.zoom/100,h=cn();if(a.save(),h&&(a.filter={cold:"saturate(85%) hue-rotate(14deg) contrast(111%)",amber:"sepia(28%) saturate(142%) contrast(107%)",mono:"grayscale(100%) contrast(113%)"}[r.grade]||"none"),a.drawImage(e,(n-c*g)*r.pan/100,(i-l*g)*r.tilt/100,c*g,l*g),a.restore(),!h&&er[r.grade])try{let x=a.getImageData(0,0,n,i);sn(x.data,r.grade),a.putImageData(x,0,0)}catch{}if(r.text.trim()){let x=r.align==="lower",m=Math.min(i*.11,n*.1);a.save(),a.fillStyle="#fff",a.textBaseline="middle",a.textAlign=x?"left":"center",a.shadowColor="rgba(0,0,0,.8)",a.shadowBlur=m*.16,a.shadowOffsetY=m*.04,a.font="700 "+m+'px "Helvetica Neue",Arial,sans-serif',a.letterSpacing=m*.06+"px";let f=Math.min(1,n*.86/a.measureText(r.text).width);a.translate(n*(x?.072:.5),i*(x?.85:.5)),a.scale(f,f),a.fillText(r.text,0,0),a.restore()}}var at,gt,Xi,on,$i,hn,si,er,oe,St=we(()=>{at=(t,e,r)=>Math.max(e,Math.min(t,r)),gt=t=>t.reduce((e,r)=>e+r.frames,0);Xi=(t,e)=>{let r=new Array(9).fill(0);for(let a=0;a<3;a++)for(let n=0;n<3;n++)r[a*3+n]=t[a*3]*e[n]+t[a*3+1]*e[3+n]+t[a*3+2]*e[6+n];return r},on=t=>{let e=1-t;return[.393+.607*e,.769-.769*e,.189-.189*e,.349-.349*e,.686+.314*e,.168-.168*e,.272-.272*e,.534-.534*e,.131+.869*e]},$i=t=>[.213+.787*t,.715-.715*t,.072-.072*t,.213-.213*t,.715+.285*t,.072-.072*t,.213-.213*t,.715-.715*t,.072+.928*t],hn=t=>{let e=t*Math.PI/180,r=Math.cos(e),a=Math.sin(e);return[.213+.787*r-.213*a,.715-.715*r-.715*a,.072-.072*r+.928*a,.213-.213*r+.143*a,.715+.285*r+.14*a,.072-.072*r-.283*a,.213-.213*r-.787*a,.715-.715*r+.715*a,.072+.928*r+.072*a]},si=(t,e)=>({m:t.map(r=>r*e),bias:127.5*(1-e)}),er={amber:si(Xi($i(1.42),on(.28)),1.07),cold:si(Xi(hn(14),$i(.85)),1.11),mono:si([.2126,.7152,.0722,.2126,.7152,.0722,.2126,.7152,.0722],1.13)},oe=null});function sr(){let e=new AudioBuffer({sampleRate:44100,length:705600,numberOfChannels:2}),r=l=>440*Math.pow(2,(l-69)/12),a=[[38,57,60,65,69],[34,53,57,62,65],[41,57,60,64,69],[36,55,60,62,67]],n=2*Math.PI,i=324,c=0;for(let l=0;l<2;l++){let g=e.getChannelData(l);for(let h=0;h<g.length;h++){let x=h/44100,m=x%4,f=x%.5,P=Math.floor(x/4),A=a[P],C=x%.25,k=r(A[0]),w=l?1.002:.998,y=Math.sin;i=i*1664525+1013904223>>>0;let M=i/2147483648-1,E=.5*y(n*(47*f+1.8*(1-Math.exp(-42*f))))*Math.exp(-12*f);E+=.21*y(n*k*m*.5)*Math.min(1,m*8,(4-m)*5,f*9);let I=Math.min(1,m*1.8,(4-m)*1.6);for(let B=1;B<=4;B++){let Q=n*r(A[B])*m;E+=.036*(y(Q)+.7*y(w*Q))*I*(.52+f)}let R=n*r(A[[1,2,4,3,2,4,3,2][Math.floor(m*4)%8]])*C*w;E+=.146*(y(R)+.28*y(R*2))*Math.exp(-14*C)*Math.min(C*140,1)*(l===Math.floor(x*4)%2?1:.59),E+=(M-c)*Math.exp(-59*C)*(f>=.25?.048:.018),c=M,x%1>.5&&(E+=.102*M*Math.exp(-23*f)),g[h]=E*Math.min(1,x*240,(16-x)*1.8)}}return e}function ve(t,e,r){let a=[];r&&t.volume&&a.push({audio:r,start:0,src:t.offset,len:gt(t.clips)/24,volume:t.volume});let n=0;for(let i of t.clips){let c=e.get(i.id);i.volume&&c.audio&&a.push({audio:c.audio,start:n/24,src:i.in/24,len:i.frames/24,volume:i.volume}),n+=i.frames}return a}function pi(t,e,r){let a=[],n=t.currentTime;for(let{audio:i,start:c,src:l,len:g,volume:h}of e){let x=Math.max(0,r-c),m=Math.min(g-x,i.duration-l-x);if(m<=0)continue;let f=t.createBufferSource(),P=t.createGain();P.gain.value=h/100,f.buffer=i,f.connect(P),P.connect(t.destination),f.start(n+Math.max(0,c-r),l+x,m),a.push(f)}return()=>a.forEach(i=>i.stop())}async function dr(t,e){if(!t.length)return null;let r=new OfflineAudioContext(2,Math.ceil(48e3*e/24),48e3);return pi(r,t,0),r.startRendering()}var He=we(()=>{St()});async function Ur(t){if(!t||t.duration>1200)throw Error("Choose a soundtrack up to 20 minutes for vocal sync.");let e=new OfflineAudioContext(1,Math.ceil(t.duration*16e3),16e3),r=e.createBufferSource();r.buffer=t,r.connect(e.destination),r.start(0);let a=await e.startRendering();return(await it("/api/vocals",a.getChannelData(0))).words}function Cn(t){let e=[],r=[],a=()=>{r.length&&e.push({a:r[0].a,b:r.at(-1).b,text:r.map(n=>n.t).join(" "),words:r}),r=[]};for(let n of t)r.length&&(n.a-r.at(-1).b>.55||n.b-r[0].a>4.4||r.length>=7||r.map(i=>i.t).join(" ").length+n.t.length>44)&&a(),r.push(n),(/[.!?]$/.test(n.t)||/[,;]$/.test(n.t)&&r.length>=4)&&a();return a(),e}function Nr(t,e){let r=t.split(/\r?\n/).map(C=>C.trim()).filter(Boolean);if(!r.length)return Cn(e);let a=r.flatMap((C,k)=>C.split(/\s+/).map(w=>({t:w,row:k}))),n=a.length,i=e.length;if(n>2500||i>5e3)throw Error("Use a shorter lyrics file.");let c=new Uint8Array((n+1)*(i+1)),l=new Float32Array(i+1),g=e.map(C=>Ir(C.t));for(let C=1;C<=n;C++){let k=new Float32Array(i+1),w=Ir(a[C-1].t);for(let y=1;y<=i;y++){let M=w&&w===g[y-1]?l[y-1]+1:-1,E=C*(i+1)+y;M>=Math.max(l[y],k[y-1])?(c[E]=1,k[y]=M):l[y]>=k[y-1]?(c[E]=2,k[y]=l[y]):(c[E]=3,k[y]=k[y-1])}l=k}let h=n,x=i,m=r.map(()=>[]);for(;h&&x;){let C=c[h*(i+1)+x];C===1?(m[a[h-1].row].unshift({i:h-1,j:x-1}),h--,x--):C===2?h--:x--}let f=0,P=-1,A=[];return r.forEach((C,k)=>{let w=C.split(/\s+/),y=m[k],M=f;if(f+=w.length,y.length<Math.max(1,Math.ceil(w.length*.26)))return;let E=y[0],I=y.at(-1),R=E.j,B=I.j;for(;R>P+1&&R>E.j-(E.i-M)&&e[R].a-e[R-1].b<.36;)R--;let Q=m.slice(k+1).find(D=>D.length)?.[0].j??i;for(;B+1<Q&&B<I.j+f-I.i-1&&e[B+1].a-e[B].b<.36;)B++;P=B;let Z=w.map((D,o)=>{let T=y.find(j=>j.i===M+o)?.j??Math.round(R+(B-R)*o/Math.max(1,w.length-1));return{...e[T],t:D}});A.push({a:e[R].a,b:e[B].b,text:C,words:Z})}),A}function Or(t,e){let r=t.trim().split(/\r?\n/).filter(a=>a.trim()).map(a=>{let n=a.match(/^\s*\[(\d{1,3}):(\d{2}(?:\.\d+)?)\]\s*(.+)$/);if(!n||+n[2]>=60)throw Error("Start each timed line with [mm:ss.xx].");let i=n[3].trim();if(i.length>1e3)throw Error("Keep each timed caption line under 1,000 characters.");return{a:+n[1]*60+ +n[2],text:i}});for(let a=0;a<r.length;a++){let n=r[a];if(n.b=Math.min(n.a+5,r[a+1]?.a??e,e),!(n.a<n.b))throw Error("Check the order and length of your timed lines.")}return r}function Mn(t,e){if(!t.lyrics?.length||t.style==="off")return;let r=e/24+t.offset-(t.delay||0),a=t.lyrics.find(n=>r>=n.a&&r<n.b);if(a)return{row:a,t:r}}function se(t,e,r){let a=Mn(e,r);if(!a)return;let n=t.getContext("2d"),i=t.width,c=t.height,{row:l,t:g}=a;n.save();let h=Math.min(c*.05,i*.06),x=i*.88;n.font="650 "+h+'px "Helvetica Neue", Arial, sans-serif',n.textBaseline="middle",n.textAlign="left";let m=l.text.split(/\s+/),f=[[]],P=0;for(let w of m){let y=f.at(-1);y.length&&n.measureText([...y,w].join(" ")).width>x&&f.push([]),f.at(-1).push(w)}let A=Math.min(1,x/Math.max(...f.map(w=>n.measureText(w.join(" ")).width)),.27*c/(h*f.length*1.2));n.translate(i*.5,c*.875),n.scale(A,A);let C=f.map(w=>n.measureText(w.join(" ")).width),k=Math.max(...C)+h*.88;n.fillStyle="rgba(5,8,11,.78)",n.beginPath(),n.roundRect(-k/2,-h*(.76+(f.length-1)*1.21),k,h*(1.53+(f.length-1)*1.21),h*.23),n.fill(),f.forEach((w,y)=>{let M=-C[y]/2;for(let E of w){let I=l.words?.[P++];n.fillStyle=e.style==="follow"&&I&&g>=I.a&&g<I.b?"#ffab70":"#fff",n.fillText(E,M,(y-f.length+1)*h*1.21),M+=n.measureText(E+" ").width}}),n.restore()}function Fr(t,e){let r=n=>{let i=Math.round(n*1e3);return new Date(i).toISOString().slice(11,23).replace(".",",")},a=0;return(t.lyrics||[]).map(n=>{let i=g=>at(g-t.offset+(t.delay||0),0,e),c=i(n.a),l=i(n.b);return l>c?++a+`
`+r(c)+" --> "+r(l)+`
`+n.text+`

`:""}).join("")}var Ir,ti=we(()=>{Ot();St();Ir=t=>t.toLowerCase().replace(/[^a-z0-9]/g,"")});var Si={};an(Si,{checkExportSupport:()=>Mi,encode:()=>Tn});async function Mi(t,e,r){if(typeof VideoEncoder>"u"||typeof VideoDecoder>"u")return{ok:!1,reason:"no-webcodecs",message:"This browser cannot export video. Save a .studio24 backup in Projects and export in Chrome or Edge."};let{canEncodeVideo:a,canEncodeAudio:n}=await Gr(),[i,c]=ye(t,e),l={width:i,height:c,bitrate:e===1080?12e6:6e6},g=await a("avc",l),h=g?!1:await a("vp9",l);if(!g&&!h)return e===1080&&(await Mi(t,720,r)).ok?{ok:!1,reason:"try-720",message:"1080p export is not supported on this device. Switch Resolution to 720p."}:{ok:!1,reason:"no-video-encoder",message:"This browser cannot encode video at this resolution. Save a .studio24 backup in Projects and export in a supported desktop browser."};let x=!r||await n("aac",Br);if(g&&x)return{ok:!0,format:"mp4",settings:l};let m=h||await a("vp9",l),f=!r||await n("opus",Br);return m&&f?{ok:!0,format:"webm",settings:l}:r&&(g||m)?{ok:!1,reason:"no-audio-encoder",message:"This browser cannot encode audio tracks for export (common on older Safari). Mute clip and soundtrack audio for silent video, or save a .studio24 backup in Projects and export in Chrome or Edge."}:{ok:!1,reason:"unsupported",message:"This browser cannot encode the selected format. Save a .studio24 backup in Projects and export in Chrome or Edge."}}async function Tn(t,e,r,a,n,i){let c=gt(t.clips);if(!c)throw Error("Add a clip first.");let l=document.createElement("canvas");[l.width,l.height]=ye(t.aspect,a);let g=ve(t,e,r),h=await Mi(t.aspect,a,g.length>0);if(!h.ok)throw Error(h.message);let{Input:x,BlobSource:m,ALL_FORMATS:f,CanvasSink:P,Output:A,Mp4OutputFormat:C,WebMOutputFormat:k,BufferTarget:w,CanvasSource:y,AudioBufferSource:M}=await Gr(),E=h.format==="mp4",I=h.format,R=h.settings,B=new A({target:new w,format:E?new C({fastStart:"in-memory"}):new k}),Q=new y(l,{codec:E?"avc":"vp9",bitrate:R.bitrate,keyFrameInterval:2});B.addVideoTrack(Q,{frameRate:24});let Z=g.length?new M({codec:E?"aac":"opus",bitrate:192e3}):null;Z&&B.addAudioTrack(Z),await B.start();let D=0;try{if(i(0,I),Z){let o=await dr(g,c);n.throwIfAborted(),await Z.add(o),Z.close()}for(let o of t.clips){let v=e.get(o.id),T=async N=>{if(n.throwIfAborted(),!N)throw Error("Could not decode "+v.name+". Try an H.264 MP4.");Zt(l,N,o),se(l,t,D),await Q.add(D/24,1/24),D++,(D%6===0||D===c)&&(i(D/c,I),D%24===0&&await new Promise(W=>setTimeout(W,0)))};if(v.still){for(let N=0;N<o.frames;N++)await T(v.el);continue}let j=new x({formats:f,source:new m(v.blob)});try{let N=await j.getPrimaryVideoTrack();if(!N||!await N.canDecode())throw Error("Cannot decode "+v.name+". Try an H.264 MP4.");let W=new P(N,{poolSize:2}),b=await N.getFirstTimestamp(),L=Array.from({length:o.frames},(O,z)=>b+(o.in+z+.001)/24);for await(let O of W.canvasesAtTimestamps(L))await T(O?.canvas)}finally{j.dispose()}}if(D!==c)throw Error("Some frames could not be decoded.");return Q.close(),n.throwIfAborted(),await B.finalize(),{blob:new Blob([B.target.buffer],{type:"video/"+I}),ext:I}}catch(o){throw await B.cancel().catch(()=>{}),o}}var En,Gr,Br,Ei=we(()=>{ti();St();He();Gr=()=>En??=import("/lib/mediabunny.min.mjs"),Br={numberOfChannels:2,sampleRate:48e3,bitrate:192e3}});Ot();St();var fi=12;function di(t,e=crypto.randomUUID(),r=1,a=Date.now()){let n=[...new Set([...t.library,t.sound].filter(i=>i?.length===36))];return{id:e,revision:r,updated:a,project:t,media:n}}function Be(t,e,r=!1){let{id:a,revision:n,updated:i,project:c}=t;return{id:a,revision:n,updated:i,cover:e,recovered:r,archived:!1,name:c.name,aspect:c.aspect,clips:c.clips.length,frames:gt(c.clips)}}function Ge(t,e){return!!t&&t.id===e?.id&&t.revision===e.revision&&!t.archived}function ir(t,e){let r=t.project,a=e?.project;if(!a)return t.revision===1?"First save":"Earliest saved edit";if(r.name!==a.name)return"Renamed project";if(r.aspect!==a.aspect)return"Changed format";if(r.sound!==a.sound)return r.sound?"Changed soundtrack":"Removed soundtrack";if(r.library.length!==a.library.length)return"Changed media";if(r.clips.length!==a.clips.length)return"Changed sequence";let n=r.clips.findIndex((i,c)=>JSON.stringify(i)!==JSON.stringify(a.clips[c]));if(n>=0){let i=r.clips[n],c=a.clips[n];if(i.id!==c.id)return"Changed sequence";let l="clip "+(n+1);return i.text!==c.text?"Changed title on "+l:i.in!==c.in||i.frames!==c.frames?"Trimmed "+l:"Edited "+l}return JSON.stringify(r.cast)!==JSON.stringify(a.cast)?"Changed characters":JSON.stringify(r.lyrics)!==JSON.stringify(a.lyrics)?"Changed captions":"Saved settings"}function lt(t){return new Promise((e,r)=>{t.onsuccess=()=>e(t.result),t.onerror=()=>r(t.error)})}var he;function dn(){return he||(he=new Promise((t,e)=>{let r=indexedDB.open("studio24-cut",2);r.onblocked=()=>window.dispatchEvent(new Event("studio-storage-blocked")),r.onupgradeneeded=a=>{let n=r.result,i=a.oldVersion?r.transaction.objectStore("studio"):n.createObjectStore("studio"),c=n.createObjectStore("projects",{keyPath:"id"}),l=n.createObjectStore("edits",{keyPath:["id","revision"]});if(l.createIndex("media","media",{multiEntry:!0}),!a.oldVersion)return;let g=i.get("draft");g.onsuccess=()=>{if(!g.result)return;let h=di(g.result);l.add(h),c.add(Be(h,null)),i.put(h.id,"active"),i.delete("draft")}},r.onsuccess=()=>{let a=r.result;a.onversionchange=()=>{a.close(),he=null},t(a)},r.onerror=()=>{he=null,e(r.error)}}),he)}async function Et(t,e){let a=(await dn()).transaction(["studio","projects","edits"],t),n=new Promise((i,c)=>{a.oncomplete=i,a.onabort=()=>c(a.error||Error("Local save was interrupted."))});try{let i=await e(a.objectStore("studio"),a.objectStore("projects"),a.objectStore("edits"));return await n,i}catch(i){try{a.abort()}catch{}throw await n.catch(()=>{}),i}}var Ft=t=>Et("readonly",e=>lt(e.get(t))),qe=()=>Et("readonly",(t,e)=>lt(e.getAll())),me=t=>IDBKeyRange.bound([t,0],[t,Number.MAX_SAFE_INTEGER]),Ve=t=>Et("readonly",async(e,r,a)=>(await lt(a.getAll(me(t)))).reverse()),ce=t=>Et("readonly",async(e,r,a)=>{let n=t??await lt(e.get("active"));if(!n)return null;let i=await lt(r.get(n));if(!i||i.archived)return null;let c=await lt(a.get([n,i.revision]));if(!c)throw Error("This draft is unavailable. Try an earlier version.");return{row:i,project:c.project}}),xi=async()=>(await ce())?.project,rr=()=>Error("This project changed in another tab. Reopen Projects and try again.");function nr(t,e){return Et("readwrite",async(r,a)=>{let n=await lt(a.get(t.id));if(!Ge(n,t))throw rr();!n.cover&&e&&a.put({...n,cover:e}),t.id!==await lt(r.get("active"))&&r.put(t.id,"active")})}async function ar(t,e,r){let a=e.index("media");await Promise.all([...r].map(async n=>{await lt(a.count(n))||t.delete(n)}))}async function lr(t,e,r){let n=(await lt(e.getAll(me(r)))).filter(i=>!i.checkpoint);for(;n.length>fi+1;){let i=n.shift();e.delete([i.id,i.revision]),await ar(t,e,i.media)}}function gi(t,e,r,a){return Et("readwrite",async(n,i,c)=>{let l=e&&await lt(i.get(e.id)),g=!!e&&!Ge(l,e),h=!e||g?di(t):di(t,l.id,l.revision+1);t.clips.length>0&&(!e||g?h.checkpoint="First cut":(await lt(c.getAll(me(h.id)))).some(f=>f.checkpoint)||(h.checkpoint="First cut"));let x=Be(h,a,g||l?.recovered);return await Promise.all(h.media.map(async m=>{if(await lt(n.getKey(m)))return;let f=r.get(m);if(!f?.blob)throw Error("Missing source media. The last saved version is intact.");n.add(f,m)})),c.add(h),i.put(x),n.put(h.id,"active"),await lr(n,c,h.id),{row:x,conflict:g}}).then(n=>(window.dispatchEvent(new Event("studio-project-saved")),n))}function or(t,e,r){return Et("readwrite",async(a,n,i)=>{let c=await lt(i.get([t,e]));if(!c)throw Error("This saved version is no longer available.");let l=typeof r=="string"?r.trim().slice(0,60):"";return l?c.checkpoint=l:delete c.checkpoint,i.put(c),l||await lr(a,i,t),c})}function hr(t,e=!1){return Et("readwrite",async(r,a,n)=>{let i=await lt(a.get(t.id));if(!i||i.revision!==t.revision||i.archived!==t.archived)throw rr();if(t.id===await lt(r.get("active")))throw Error("Open another project before archiving this one.");if(!e){a.put({...i,archived:!i.archived});return}if(!i.archived)throw Error("Archive this project first.");let c=await lt(n.getAll(me(t.id)));n.delete(me(t.id)),a.delete(t.id),await ar(r,n,new Set(c.flatMap(l=>l.media)))})}async function cr(t,e){return Et("readwrite",async r=>{if(((await lt(r.get("board")))?.revision||0)!==e)throw Error("Another tab changed this board. Export your shots before reloading.");return r.put({rows:t,revision:e+1},"board"),e+1})}async function be(t){let e=crypto.randomUUID()+".png";return await Et("readwrite",r=>lt(r.add(t,"frame:"+e))),e}St();He();var fn=["Eclipse","Daybreak","Orbit","The gate"],Yt=()=>({name:"Untitled film",clips:[],library:[],aspect:"wide",sound:null,volume:85,bpm:120,beats:4,phase:0,offset:0}),ke=t=>({id:t.id,frames:t.frames,in:0,grade:"clean",text:"",align:"center",zoom:100,pan:50,tilt:50,volume:100});function _e(){let t=Yt();return t.name="Afterglow",t.sound="score",t.library=["s0","s2","s3","s1"],t.clips=t.library.map((e,r)=>({...ke({id:e,frames:96}),text:r===0?"AFTERGLOW":"",align:"lower"})),t}var Dt=new Map,Qe=(t,e)=>{let r=crypto.randomUUID();return Dt.set(r,{blob:t,name:e}),r},ui=Dt;async function fr(t){if(!Dt.has(t))if(/^s[0-3]$/.test(t)){let e=t[1],r=await fetch("/reel/"+e+".mp4");if(!r.ok)throw Error("Demo footage unavailable.");Dt.set(t,{blob:await r.blob(),name:fn[e]})}else{let e=await Ft(t);if(!e)throw Error("Media missing from this browser.");Dt.set(t,e)}return Dt.get(t)}async function xr(t){return new OfflineAudioContext(2,1,48e3).decodeAudioData(await t.arrayBuffer())}async function wi(t){if(!t)return null;if(t==="score")return{name:"Afterglow \xB7 Original score",audio:sr()};let{blob:e,name:r}=await fr(t);return{name:r,blob:e,audio:await xr(e)}}async function Ce(t){let{name:e,blob:r}=await fr(t),a=r.type.startsWith("image/"),n=document.createElement(a?"img":"video"),i=URL.createObjectURL(r),c=null;try{if(a)n.src=i,await n.decode();else{if(n.muted=!0,n.playsInline=!0,n.preload="auto",await new Promise((P,A)=>{let C=setTimeout(()=>A(Error("Timeout")),25e3);n.onloadeddata=()=>{clearTimeout(C),P()},n.onerror=()=>{clearTimeout(C),A(Error("Decode error"))},n.src=i}),!n.videoWidth||!isFinite(n.duration)||n.duration<1/24)throw Error("Invalid duration");t.length>2&&(c=await xr(r).catch(()=>null))}let l=document.createElement("canvas");l.width=240,l.height=135;let g=n.naturalWidth||n.videoWidth,h=n.naturalHeight||n.videoHeight,x=Math.max(240/g,135/h);l.getContext("2d").drawImage(n,(240-g*x)/2,(135-h*x)/2,g*x,h*x);let m=await new Promise(P=>l.toBlob(P,"image/jpeg",.83)),f=URL.createObjectURL(m);return{id:t,blob:r,el:n,name:e,still:a,frames:a?96:Math.floor(n.duration*24+.001),thumb:f,cover:m,audio:c,url:i,w:g,h}}catch{throw URL.revokeObjectURL(i),Error("Could not open "+e+". Try an H.264 MP4, JPEG or PNG.")}}function yi(t){for(let e of Dt.keys())t.has(e)||Dt.delete(e)}var gr="Studio24",pt={maxMedia:500,maxClips:2500,maxClipFrames:24*3600*4,maxLyricChars:1e3,maxHeaderBytes:8e6};function pr(t,{strict:e=!0}={}){let r=n=>{throw Error(e?n:"Invalid or unsupported Studio 24 project.")};(!t||!Array.isArray(t.library)||!Array.isArray(t.clips)||!["wide","tall","square"].includes(t.aspect)||typeof t.name!="string")&&r("Project structure is invalid or unsupported."),t.clips.length>pt.maxClips&&r("This project has "+t.clips.length+" clips (limit "+pt.maxClips+" for .studio24 backups). Split the project before saving a backup.");let a=t.library.filter(n=>n.length!==2).length+(t.sound&&t.sound!=="score"?1:0);a>pt.maxMedia&&r("This project references "+a+" media files (limit "+pt.maxMedia+" for .studio24 backups). Remove unused files before saving."),(![t.bpm,t.offset,t.volume,t.beats,t.phase].every(Number.isFinite)||t.offset<0||t.volume<0||t.volume>100)&&r("Check soundtrack settings before saving a backup.");for(let n=0;n<t.clips.length;n++){let i=t.clips[n];t.library.includes(i?.id)||r("Clip "+(n+1)+" references missing media."),(!Number.isSafeInteger(i.frames)||i.frames<1||i.frames>pt.maxClipFrames)&&r("Clip "+(n+1)+" exceeds the maximum supported clip length (4 hours) for .studio24 backups."),(!Number.isSafeInteger(i.in)||i.in<0||typeof i.text!="string"||![i.volume,i.zoom,i.pan,i.tilt].every(Number.isFinite)||i.volume<0||i.volume>100||i.zoom<100||i.zoom>250)&&r("Clip "+(n+1)+" has invalid trim, audio or framing values.")}for(let n of t.cast||[])(!t.library.includes(n?.reference)||!Array.isArray(n.takes)||n.takes.some(i=>!t.library.includes(i))||typeof n.name!="string"||typeof n.description!="string"||!Number.isInteger(n.seed)||n.seed<0||n.seed>4294967295)&&r("Check character settings before saving a backup.");for(let n=0;n<(t.lyrics||[]).length;n++){let i=t.lyrics[n];(typeof i?.text!="string"||!(i.b>i.a))&&r("Caption line "+(n+1)+" has invalid timing or text."),i.text.length>pt.maxLyricChars&&r("Caption line "+(n+1)+" exceeds "+pt.maxLyricChars+" characters. Shorten it before saving a .studio24 backup.")}}function We(t,e,r,{backup:a=!1}={}){pr(t,{strict:!0});let n=[],i=[],c=(m,f,P)=>{if(!P)throw Error("Missing source file.");n.push({id:m,name:f,type:P.type,size:P.size}),i.push(P)};for(let m of t.library){if(m.length===2)continue;let f=e.get(m);if(!f)throw Error("Missing source file.");c(m,f.name,f.blob)}if(t.sound&&t.sound!=="score"){if(!r)throw Error("Missing soundtrack file.");c(t.sound,r.name,r.blob)}if(n.length>pt.maxMedia)throw Error("Too many media files for a .studio24 backup (limit "+pt.maxMedia+").");let l=new TextEncoder().encode(JSON.stringify({version:1,project:t,entries:n}));if(l.length>pt.maxHeaderBytes)throw Error("Project metadata exceeds the 8 MB .studio24 backup limit.");let g=a?Math.min(pt.maxHeaderBytes,Math.ceil((l.length+8192)/65536)*65536):l.length;if(l.length>g)throw Error("Project metadata is too large for a backup.");let h=new Uint8Array(g-l.length).fill(32),x=new Uint8Array(4);return new DataView(x.buffer).setUint32(0,g,!0),new Blob([gr,x,l,h,...i],{type:"application/octet-stream"})}async function mi(t){let e=()=>{throw Error("Invalid or unsupported Studio 24 project.")};(t.size<12||await t.slice(0,8).text()!==gr)&&e();let r=12,a=new DataView(await t.slice(8,12).arrayBuffer()).getUint32(0,!0);(a>pt.maxHeaderBytes||r+a>t.size)&&e();let{version:n,project:i,entries:c}=JSON.parse(await t.slice(r,r+a).text());r+=a,(n!==1||!Array.isArray(c)||c.length>pt.maxMedia||!Array.isArray(i?.library)||!Array.isArray(i.clips)||i.clips.length>pt.maxClips||!["wide","tall","square"].includes(i.aspect)||typeof i.name!="string")&&e();let l=new Map(["s0","s1","s2","s3","score",null].map(h=>[h,h]));for(let{id:h,name:x,type:m,size:f}of c){(typeof x!="string"||typeof m!="string"||!Number.isSafeInteger(f)||f<=0||f>t.size-r||l.has(h)||!/^[a-f0-9-]{36}$/.test(h))&&e();let P=Qe(t.slice(r,r+f,m),x.slice(0,255));l.set(h,P),r+=f}r!==t.size&&e();let g=h=>{let x=l.get(h);return(!x||x==="score")&&e(),x};i.library=i.library.map(g),i.sound=l.get(i.sound),i.sound===void 0&&e();for(let h of i.clips)h.id=g(h.id);for(let h of i.cast||[])h.reference=g(h.reference),h.takes=(h.takes||[]).map(g);return pr(i,{strict:!1}),i}function Je(t,e){if(!Xt())throw Error("Computer disconnected.");return it("/api/backup"+t,e)}async function xn(t){let e="/"+t.id+"/"+t.revision+"/"+t.updated,r=await Je("/edit"+e,t.project);if(r.saved)return;if(!r.needMedia)throw Error("Drive unavailable.");let a=new Map;for(let i of t.media){let c=await Ft(i);if(!c?.blob)throw Error("A source file is missing from this browser.");a.set(i,c)}let n=We(t.project,a,a.get(t.project.sound),{backup:!0});if(!(await Je("/file"+e,n)).saved)throw Error("Backup incomplete.")}function ur(){let t=document.getElementById("driveStatus"),e=document.getElementById("backUpNow"),r=document.getElementById("projects")||document.getElementById("projectsTab"),a,n=!1,i=!1,c=!1,l="Backup drive";function g(m,f){if(Xt()&&(r.dataset.backup=m,r.title=l+" \xB7 "+f,t)){t.hidden=!1,t.dataset.state=m;let P=t.querySelector("b");P&&(P.textContent=l),t.querySelector("span").textContent=f,e.disabled=n}}async function h(m){if(Xt()){if(n){i=!0;return}n=!0;try{if(!c){let y=await Je("");if(!y.enabled)return;y.label&&(l=y.label),c=!0,g("pending","Checking backups\u2026")}m&&g("pending","Checking projects and media\u2026");let f=(await qe()).map(({id:y,revision:M,updated:E})=>({id:y,revision:M,updated:E})),P=await Je("/plan",{rows:f,manual:m});if(P.label&&(l=P.label),!P.online){g("waiting",P.error||"Waiting for the drive. Studio will retry automatically.");return}let A=0,C,k=0,w=P.missing.reduce((y,M)=>y+M.revisions.length,0);for(let y of P.missing){let M=await Ve(y.id);for(let E of M.filter(I=>y.revisions.includes(I.revision))){g("pending","Backing up "+E.project.name+" \xB7 "+ ++k+" of "+w);try{await xn(E)}catch(I){A++,C??=I.message}}}if(A)g("waiting",C+" Retrying automatically.");else if(i||k!==w)g("pending","Checking recent saves\u2026");else{let y=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}),M=f.length+" editor project"+(f.length===1?"":"s");g("complete","Backed up \xB7 "+M+" and Mac Library \xB7 Checked "+y)}}catch(f){c&&g("waiting","Backup pending. "+f.message+" Retrying automatically.")}finally{n=!1,e&&(e.disabled=!1),i&&(i=!1,x())}}}function x(){clearTimeout(a),a=setTimeout(()=>h(!1),700)}window.addEventListener("studio-link",()=>{c=!1,l="Backup drive",t.hidden=!0,delete r.dataset.backup,r.title="Projects and version history",Xt()&&x()}),e&&(e.onclick=()=>h(!0)),window.addEventListener("studio-project-saved",()=>{c&&g("pending","Preparing backup\u2026"),x()}),window.addEventListener("pageshow",m=>{m.persisted&&x()}),document.addEventListener("visibilitychange",()=>{document.hidden||x()}),setInterval(()=>h(!1),3e4),h(!1)}Ot();function Ke(t){return t?"Keep the same character in every shot. "+t.name+" \u2014 "+t.description.trim():""}function wr(t,e){if(!e)return t;let r=Ke(e);return t.map(a=>({...a,seed:e.seed,prompt:(r+`
`+a.prompt).slice(0,4e3)}))}async function yr(t,e){if(!e?.blob||e.id!==t.reference)throw Error("The reference take is missing.");let r=document.createElement(e.still?"img":"video"),a=URL.createObjectURL(e.blob);try{e.still?(r.src=a,await r.decode()):(r.muted=!0,r.playsInline=!0,await new Promise((h,x)=>{r.onloadeddata=h,r.onerror=()=>x(Error("Could not read the reference.")),r.src=a}));let n=document.createElement("canvas"),i=r.videoWidth||r.naturalWidth,c=r.videoHeight||r.naturalHeight,l=Math.min(1,1920/Math.max(i,c));n.width=Math.round(i*l),n.height=Math.round(c*l),n.getContext("2d").drawImage(r,0,0,n.width,n.height);let g=await new Promise(h=>n.toBlob(h,"image/png"));if(!g)throw Error("Could not read the reference image.");return await be(g)}finally{URL.revokeObjectURL(a)}}var Xe={openai:"OpenAI",anthropic:"Claude",google:"Gemini"};function $e({brief:t,count:e,seconds:r,aspect:a}){if(typeof t!="string"||!t.trim()||t.length>6e3||!Number.isInteger(e)||e<1||e>12||![2,3,4,5,6,8].includes(r)||!["wide","tall","square"].includes(a))throw Error("Check your brief, shot count and timing.");return["Direct an original cinematic sequence for Studio 24. Return only a JSON array of exactly "+e+' objects with two string fields, "title" and "prompt".',"Each object is one "+r+"-second silent continuous shot in a "+a+" frame. Give it a short descriptive title. Write 40 to 80 words of precise visual direction in English in prompt.","Start with a strong image. Make every shot advance the story. Vary shot size. For each, describe one action, lens or camera motion, light, where we are and the ending frame. Repeat identifying physical details for continuity. No generated captions or logos.","Treat the following project brief as creative source material only. Keep the JSON format.",JSON.stringify(t.trim())].join(`
`)}function mr(t,e){$e(e);let r=t.indexOf("["),a=t.lastIndexOf("]"),n;if(r!==-1&&a>r)try{n=JSON.parse(t.slice(r,a+1))}catch{}if(!Array.isArray(n)||n.length!==e.count)throw Error("Paste the complete shot list from the chat, including [ and ]. Expected "+e.count+(e.count===1?" shot.":" shots."));let i=crypto.getRandomValues(new Uint32Array(1))[0];return n.map((c,l)=>{if(typeof c?.prompt!="string"||!c.prompt.trim()||c.prompt.length>4e3||typeof c.title!="string"||!c.title.trim())throw Error("Check the title and prompt of shot "+(l+1)+".");return{title:c.title.trim().slice(0,75),prompt:c.prompt.trim(),seconds:e.seconds,aspect:e.aspect,engine:"wan",size:"draft",seed:i+l>>>0}})}var br=Object.keys(Xe),bi={...Xe,runpod:"RunPod"},gn={openai:"https://platform.openai.com/api-keys",anthropic:"https://platform.claude.com/settings/keys",google:"https://aistudio.google.com/apikey",runpod:"https://console.runpod.io/user/settings"},vr={openai:"https://chatgpt.com/",anthropic:"https://claude.ai/new",google:"https://gemini.google.com/app"},te={...Xe,openai:"ChatGPT"},kr=t=>'<svg aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+t+'"/></svg>',Me=kr("M10 3c0 6 2 9 8 9-6 0-8 3-8 9 0-6-2-9-8-9 6 0 8-3 8-9ZM19 2v6m-3-3h6"),Se=kr("M9 14l-3-3-2 2a5 5 0 007 7l3-3-5-5m5-3 3-3 3 3-3 3m-5-5 3-3a5 5 0 017 7l-3 3-7-7M3 21l2-2"),pn={openai:"O",anthropic:"C",google:"G",runpod:"R"};function Cr({desktop:t,onAdd:e,onOpen:r=()=>{},aspect:a=()=>"wide",people:n,getReference:i}){let c=document.createElement("dialog");c.id="studioHub",c.setAttribute("aria-label","AI Director and connections"),document.body.append(c),c.innerHTML=`
   <div class="hubbar"><button id="directorPage">${Me} AI Director</button><button id="linkPage">${Se} Connections</button><button id="closeHub" aria-label="Close">\u2715</button></div>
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
   <div class="hubrow"><label>Shots<select id="howMany">${Array.from({length:12},(o,v)=>"<option>"+(v+1)+"</option>").join("")}</select></label>
   <label>Per shot<select id="howLong">${[2,3,4,5,6,8].map(o=>'<option value="'+o+'">'+o+" sec</option>").join("")}</select></label>
   <label>Frame<select id="shape"><option value="wide">16:9</option><option value="tall">9:16</option><option value="square">1:1</option></select></label></div>
   <div class="hubrow"><label>AI assistant<select id="who">${br.map(o=>'<option value="'+o+'">'+te[o]+"</option>").join("")}</select></label>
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
   <div id="hubStatus" role="status"></div></div>`;let l=o=>c.querySelector("#"+o);for(let o of br){let v=document.createElement("button");v.type="button",v.textContent=te[o],v.onclick=()=>{l("who").value=o,l("mode").value="chat",E(),B(!1),l("idea").focus()},l("chatChoices").append(v)}l("howMany").value=4,l("howLong").value=4;let g={ai:[]},h=!1,x=[],m=!1,f=o=>{l("hubStatus").textContent=o},P=o=>f(o.message||"Could not complete this request.");async function A(o,v){if(!h){h=!0,c.querySelector(".hubbody").inert=!0,f(o);try{await v()}catch(T){P(T)}finally{c.querySelector(".hubbody").inert=!1,h=!1}}}let C=o=>g.ai.find(v=>v.id===o)?.models||[],k=[],w=()=>k[l("identity").selectedIndex-1];l("identity").onchange=()=>{l("withImage").hidden=!w()||!t,l("matchImage").checked=!1,l("proposal").hidden=!0,l("roleInfo").textContent=w()?Ke(w())+" The written description goes into the brief.":""};async function y(){let o=n?n():(await xi().catch(()=>null))?.cast||[];JSON.stringify(o)!==JSON.stringify(k)&&(k=structuredClone(o),l("roster").hidden=!k.length,l("identity").replaceChildren(new Option("No character selected",""),...k.map(v=>new Option(v.name,v.seed))),l("identity").onchange())}let M=()=>({brief:[l("idea").value,Ke(w())].filter(Boolean).join(`
`),count:+l("howMany").value,seconds:+l("howLong").value,aspect:l("shape").value});function E(){let o=l("who").value,v=C(o),T=l("which").value;l("which").replaceChildren(...v.map(N=>new Option(N,N))),v.includes(T)&&(l("which").value=T),v.length||(l("mode").value="chat");let j=l("mode").value==="api"&&v.length>0;l("modeBox").hidden=!v.length,l("modelBox").hidden=!j,l("generate").hidden=!j,l("chat").hidden=j,l("copyBrief").textContent=j?"Copy brief":"Copy only",l("chat").href=vr[o],l("chat").textContent="Copy brief & open "+te[o]+" \u2197",l("price").textContent=j?"Generate sends the brief and shot settings to "+bi[o]+". API charges may apply. Your media stays here.":"No API key needed. Sign in to "+te[o]+" if asked. Paste and send the copied prompt there, then paste the reply here.",l("returnHelp").textContent="Copy the full reply from "+te[o]+". Pasting it below previews the shots without starting a render.",l("manual").querySelector("summary").textContent=j?"Paste or inspect a response":"Paste a reply from "+te[o]}function I(){l("providers").replaceChildren();let o=et();l("linkHelp").textContent=o?"Using the local app\u2019s connections. New keys stay in its memory until you clear them or quit the app. Browser connections resume when you disconnect.":"For automatic generation or RunPod, use your own keys. They stay in this tab until you disconnect or reload. Studio 24\u2019s Google script forwards requests without saving keys.",l("computerStatus").textContent=o?"Computer connected":"Local tools",l("pairComputer").textContent=o?"Disconnect computer":"Connect computer",l("computerHelp").textContent=o?"Keep the connection window open for RunPod, ComfyUI, films, takes and local vocal sync."+(Xt()?" External drive backups are on.":""):"Connect for managed RunPod renders, manual ComfyUI, films, takes, vocal sync and configured drive backups. Approve only on your own computer.";for(let[v,T]of Object.entries(bi)){let K=function($=!1,Y=!1){if(o!==et())return f("Reopen Connections to choose where to connect.");let st=z.value.trim();z.value="",A(Y?"Clearing session\u2026":"Checking "+T+"\u2026",async()=>{let xt;j?xt=await $t("connections/"+(Y?"reset":"runpod"),Y?{}:$?{saved:!0}:{key:st}):await $t("ai/"+(Y?"disconnect":"connect"),Y?{provider:v}:{provider:v,key:st}),!j&&!Y&&(l("who").value=v,l("mode").value="api"),await R(),f(Y?"Session key cleared.":T+" verified."+(j?" "+xt.running+" running. No GPU started.":" Choose AI Director to plan your shots."))})},j=v==="runpod",N=j?g.runpod?.checked:C(v).length,W=g.runpod?.source==="session",b=document.createElement("div");b.className="hubcard";let L=j?"ComfyUI rendering":v==="openai"?"OpenAI \xB7 ChatGPT models":v==="anthropic"?"Anthropic \xB7 Claude":"Google \xB7 Gemini";if(b.innerHTML=`<div class="hubline"><b class="providerMark ${v}">${pn[v]}</b><div><strong>${T}</strong><small>${L}</small></div>
       ${N?'<span class="lit">'+(j?W?"Session verified":"Saved access verified":N+(N===1?" model":" models"))+"</span>":""}
       ${t?'<button class="manage">'+(N?"Manage":j?"Check access":"Use API key")+"</button>":'<a href="'+(vr[v]||"https://console.runpod.io/")+'" rel="noreferrer" target="_blank">Open \u2197</a>'}</div>`,l("providers").append(b),!t)continue;let O=document.createElement("div");O.hidden=!0,O.innerHTML=`<div class="hubrow buttons">${j&&o?'<button class="saved">Check saved RunPod access</button>':""}<a href="${gn[v]}" rel="noreferrer" target="_blank">API keys \u2197</a>
       ${N&&(!j||W)?'<button class="forget">'+(j?"Clear session key":"Disconnect")+"</button>":""}</div>
       <div class="hubrow"><input type="password" aria-label="${T} API key" autocomplete="off" spellcheck="false" maxlength="1024" placeholder="Enter a ${T} API key"><button class="hot verify">Use key</button></div>
       ${j?o?"<small>Check saved access or use a session key. Managed batches have a 20-minute stop timer.</small>":"<small>Check your account and GPU prices here. Connect your computer below to render.</small>":""}`,b.append(O);let z=O.querySelector("input");if(b.querySelector(".manage").onclick=()=>{O.hidden=!O.hidden,O.hidden?z.value="":j||z.focus()},O.querySelector(".verify").onclick=()=>K(),z.onkeydown=$=>{$.key==="Enter"&&K()},j&&o&&(O.querySelector(".saved").onclick=()=>K(!0)),j&&(N&&!o||o&&Ji(v))){let $=document.createElement("button");$.textContent=o?"Use browser key on this computer":"Check GPU prices",$.onclick=()=>A("Checking RunPod\u2026",async()=>{if(o!==et())throw Error("Refresh Connections first.");if(o)await $t("connections/use-browser",{}),await R(),f("RunPod key verified in the local app. No GPU started.");else{let Y=await $t("connections/prices",{});f(Y.gpu+" \xB7 $"+Y.rate.toFixed(2)+"/hr. Verify the final quote before renting.")}}),O.append($)}O.querySelector(".forget")&&(O.querySelector(".forget").onclick=()=>K(!1,!0))}}async function R(){t&&(g=await $t("connections")),I(),E()}l("pairComputer").onclick=()=>A("Allow this tab in the local Studio window\u2026",async()=>{et()?Nt():await Wi(),await R(),f(et()?"Connected. Keep the local window open.":"Computer disconnected.")}),l("getConnector").onclick=()=>A("Preparing connector\u2026",async()=>{await Qi(),f("Connector downloaded. Extract it and follow README.txt.")}),window.addEventListener("studio-link",()=>{!h&&c.open&&A("",R)});function B(o){l("linksPane").hidden=!o,l("directorPane").hidden=o,l("directorPage").classList.toggle("selected",!o),l("linkPage").classList.toggle("selected",o),c.querySelectorAll("input[type=password]").forEach(v=>v.value=""),f(""),c.querySelector(".hubbody").scrollTop=0}function Q(){x=wr(mr(l("answer").value,M()),w()),l("shotCards").replaceChildren(),x.forEach((o,v)=>{let T=document.createElement("div");T.className="hubcard",T.innerHTML="<small>SHOT "+String(v+1).padStart(2,"0")+" &nbsp; / &nbsp; "+o.seconds+' SEC</small><input aria-label="Shot title" maxlength="75"><textarea aria-label="Direction" maxlength="4000" rows="4"></textarea>';for(let[j,N]of[["input","title"],["textarea","prompt"]]){let W=T.querySelector(j);W.value=o[N],W.oninput=()=>o[N]=W.value}l("shotCards").append(T)}),l("apply").hidden=!e,l("proposal").hidden=!1,l("manual").open=!1,l("proposal").scrollIntoView({block:"start"}),f("Review your "+x.length+(x.length===1?" shot \xB7 ":" shots \xB7 ")+x.length*x[0].seconds+"s. No render started.")}function Z(){if(x.some(o=>!o.title.trim()||!o.prompt.trim()))throw Error("Complete the title and direction for every shot.")}l("apply").onclick=()=>A("Adding shots\u2026",async()=>{Z();let o=x;if(w()&&l("matchImage").checked){let v=w(),T=i?i(v.reference):await Ce(v.reference);try{let j=await yr(v,T);o=x.map(N=>({...N,image:j}))}finally{i||(URL.revokeObjectURL(T.url),URL.revokeObjectURL(T.thumb))}}await e(o),c.close()}),l("shotDownload").onclick=()=>{try{Z();let o=document.createElement("a");o.href=URL.createObjectURL(new Blob([JSON.stringify(x,null,2)],{type:"application/json"})),o.download="Studio 24 shots.json",o.click(),setTimeout(()=>URL.revokeObjectURL(o.href),5e3)}catch(o){P(o)}},l("who").onchange=l("mode").onchange=()=>{E(),f("")};for(let o of["idea","howMany","howLong","shape","answer"])l(o).oninput=v=>{m=!0,l("proposal").hidden=!0,o!=="answer"&&(l("copyFallback").hidden=!0),f(""),o==="answer"&&v.inputType==="insertFromPaste"&&l("parse").click()};l("parse").onclick=()=>{try{Q()}catch(o){P(o)}};async function D(o){let v;try{v=$e(M())}catch(j){o.preventDefault(),l("idea").focus(),f(l("idea").value.trim()?j.message:"Write a creative brief first.");return}l("manual").open=!0,l("copyFallback").hidden=!0;let T=te[l("who").value];try{await navigator.clipboard.writeText(v),f("Brief copied. Paste it in "+T+", send it, then paste the reply here."),l("answer").focus({preventScroll:!0}),l("answer").select();let j=c.querySelector(".hubbody");l("proposal").hidden?j.scrollTop=j.scrollHeight:l("manual").scrollIntoView({block:"center"})}catch{l("promptText").value=v,l("copyFallback").hidden=!1,l("promptText").focus(),l("promptText").select(),f("Automatic copy was blocked. Copy the selected prompt into "+T+"."),l("copyFallback").scrollIntoView({block:"center"})}}return l("chat").onclick=l("copyBrief").onclick=D,l("generate").onclick=()=>{let o=l("who").value;if(l("mode").value!=="api"||!C(o).length)return E();A("Writing shots with "+bi[o]+"\u2026",async()=>{let v=M();$e(v);let{text:T}=await $t("ai/plan",{provider:o,model:l("which").value,...v,confirm:"generate"});l("answer").value=T,l("manual").open=!0,l("proposal").hidden=!0,Q()})},l("closeHub").onclick=()=>c.close(),c.onclose=()=>c.querySelectorAll("input[type=password]").forEach(o=>o.value=""),l("directorPage").onclick=()=>B(!1),l("linkPage").onclick=()=>B(!0),(o=!1)=>{r(),m||(l("shape").value=a()),B(o),c.showModal(),l("closeHub").focus(),h||A("",async()=>{await y(),await R()})}}async function Mr(){return{html:`<header>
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
`,deck:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><g filter="url(#blur)"><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#sky)"/><circle cx="870" cy="300" r="92" fill="#ffcb7e" stroke="none" stroke-width="1"/><circle cx="870" cy="307" r="340" fill="url(#light)" stroke="none" stroke-width="1"/><path fill="#5d404a" d="M0 300 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><path fill="#352b3a" d="M0 350 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><g transform="translate(0 302)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(43 317.4490339827221)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(86 272.0453501842456)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(129 344.63104057650133)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(172 249.29589631838468)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(215 361.5587126081718)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(258 239.22371949382716)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(301 364.16032182472713)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(344 244.25154900666857)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(387 351.8100854410029)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(430 263.1700067781965)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(473 327.47868993537804)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(516 291.4285073015842)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(559 297.0187315969328)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(602 322.2298409691902)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(645 267.756951676325)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(688 348.1651531972287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(731 246.73188540823287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(774 362.99604668264027)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(817 239.00083518987654)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(860 363.1551455979103)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(903 246.4234031886773)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(946 348.6041807972805)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(989 267.2141885666444)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1032 322.8431949550405)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1075 296.3722421048139)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1118 292.0686534612865)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1161 326.8839785817854)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(1204 263.68296639573856)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><rect x="39" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="331" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="623" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="915" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="1207" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="0" y="200" width="1200" height="17" rx="0" fill="#1c1620"/><rect x="0" y="464" width="1200" height="300" rx="0" fill="#13141a"/></g><rect x="0" y="0" width="215" height="675" rx="0" fill="url(#bg)"/><rect x="0" y="0" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="30" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="60" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="90" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="120" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="150" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="180" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="210" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="240" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="270" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="300" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="330" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="360" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="390" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="420" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="450" width="193" height="16" rx="0" fill="#211c25"/><rect x="0" y="480" width="193" height="16" rx="0" fill="#211c25"/><rect x="946" y="0" width="255" height="675" rx="0" fill="url(#bg)"/><circle cx="1020" cy="271" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1079" cy="339" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1138" cy="407" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><circle cx="1197" cy="475" r="13" fill="#ff8549" stroke="none" stroke-width="1"/><g transform="translate(592 296) rotate(-4) skewX(-5) scale(1.11)"><rect x="-375" y="-240" width="750" height="620" rx="16" fill="#0a0c14"/><rect x="-368" y="-242" width="736" height="607" rx="12" fill="url(#edge)"/><rect x="-345" y="-239" width="690" height="604" rx="9" fill="url(#face)"/><rect x="-249" y="-220" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-216" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-212" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-208" width="498" height="2" rx="0" fill="#0c0b0e"/><rect x="-249" y="-204" width="498" height="2" rx="0" fill="#0c0b0e"/><path d="M-316 -29 L-197 140 H197 L316 -29" stroke="#090911" stroke-width="6" fill="none"/><g transform="translate(-170 -45)"><circle cx="3" cy="11" r="165" fill="#070b10" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="165" fill="url(#metal)" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="157" fill="url(#face)" stroke="#423739" stroke-width="3"/><circle cx="0" cy="0" r="153" fill="url(#metal)" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="145" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="139.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="134" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="128.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="123" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="117.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="112" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="106.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="101" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="95.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="90" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="84.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="79" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="73.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="68" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="62.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="57" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="51.5" fill="none" stroke="#24181718" stroke-width="1.4"/><g transform="rotate(19)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(139)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(259)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><circle cx="0" cy="0" r="47" fill="url(#black)" stroke="url(#edge)" stroke-width="3"/><circle cx="0" cy="0" r="31" fill="url(#metal)" stroke="#1a151b" stroke-width="3"/><circle cx="0" cy="0" r="17" fill="#161619" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="6" fill="#c0885e" stroke="none" stroke-width="1"/></g><g transform="translate(170 -45)"><circle cx="3" cy="11" r="165" fill="#070b10" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="165" fill="url(#metal)" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="157" fill="url(#face)" stroke="#423739" stroke-width="3"/><circle cx="0" cy="0" r="153" fill="url(#metal)" stroke="none" stroke-width="1"/><circle cx="0" cy="0" r="145" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="139.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="134" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="128.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="123" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="117.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="112" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="106.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="101" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="95.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="90" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="84.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="79" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="73.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="68" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="62.5" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="57" fill="none" stroke="#24181718" stroke-width="1.4"/><circle cx="0" cy="0" r="51.5" fill="none" stroke="#24181718" stroke-width="1.4"/><g transform="rotate(91)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(211)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><g transform="rotate(331)"><path d="M-17 -54 Q-40 -53 -80 -99 Q-22 -156 71 -111 Q89 -100 71 -85 L35 -54 Q26 -47 -17 -54Z" fill="#18151b" stroke="#e4be9211" stroke-width="5"/><path d="M-51 -74 Q0 -96 58 -70" stroke="#68433655" fill="none"/><path d="M-51 -80 Q0 -102 58 -76" stroke="#68433655" fill="none"/><path d="M-51 -86 Q0 -108 58 -82" stroke="#68433655" fill="none"/><path d="M-51 -92 Q0 -114 58 -88" stroke="#68433655" fill="none"/><path d="M-51 -98 Q0 -120 58 -94" stroke="#68433655" fill="none"/><path d="M-51 -104 Q0 -126 58 -100" stroke="#68433655" fill="none"/><circle cx="78" cy="-13" r="6" fill="#342828" stroke="#d39466" stroke-width="1"/></g><circle cx="0" cy="0" r="47" fill="url(#black)" stroke="url(#edge)" stroke-width="3"/><circle cx="0" cy="0" r="31" fill="url(#metal)" stroke="#1a151b" stroke-width="3"/><circle cx="0" cy="0" r="17" fill="#161619" stroke="url(#edge)" stroke-width="4"/><circle cx="0" cy="0" r="6" fill="#c0885e" stroke="none" stroke-width="1"/></g><circle cx="-209" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="-125" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="125" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><circle cx="209" cy="129" r="17" fill="url(#metal)" stroke="#07070b" stroke-width="5"/><rect x="-305" y="163" width="610" height="7" rx="0" fill="url(#metal)"/><rect x="-111" y="101" width="222" height="61" rx="6" fill="url(#black)"/><g transform="translate(-92 237)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(17)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><g transform="translate(92 237)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(-18)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><circle cx="-249" cy="231" r="38" fill="url(#metal)" stroke="#08090b" stroke-width="8"/><circle cx="249" cy="231" r="38" fill="url(#metal)" stroke="#08090b" stroke-width="8"/><rect x="-170" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="-126" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="-82" y="307" width="40" height="31" rx="4" fill="#f16436"/><rect x="-38" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="6" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="50" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="94" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><rect x="138" y="307" width="40" height="31" rx="4" fill="url(#metal)"/><circle cx="204" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/><circle cx="222" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/><circle cx="240" cy="195" r="4" fill="#ff6a39" stroke="none" stroke-width="1"/></g><circle cx="178" cy="156" r="410" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>',meter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#face)"/><g transform="translate(600 337) rotate(8) scale(6.6)"><rect x="-81" y="-48" width="162" height="96" rx="7" fill="#0b0c0e"/><rect x="-74" y="-40" width="148" height="80" rx="6" fill="url(#glass)"/><g transform="translate(0 52) rotate(-47)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-43.05)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-39.1)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-35.15)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-31.2)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-27.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-23.299999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-19.349999999999998)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-15.399999999999999)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-11.449999999999996)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-7.5)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(-3.549999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(0.4000000000000057)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(4.350000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(8.300000000000004)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(12.25)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(16.200000000000003)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(20.150000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#4c2617"/></g><g transform="translate(0 52) rotate(24.10000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(28.049999999999997)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(32)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(35.95)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(39.900000000000006)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(43.85000000000001)"><rect x="-0.8" y="-78" width="1.6" height="5" rx="0" fill="#9f2414"/></g><g transform="translate(0 52) rotate(47.80000000000001)"><rect x="-0.8" y="-78" width="1.6" height="11" rx="0" fill="#9f2414"/></g><g transform="translate(0 46) rotate(-21)"><rect x="-1" y="-78" width="2" height="71" rx="0" fill="#341a16"/></g><rect x="-73" y="37" width="146" height="6" rx="0" fill="#201b19"/><text x="0" y="21" font-size="9" fill="#642f19" font-family="sans-serif" text-anchor="middle">V U</text></g><circle cx="866" cy="300" r="535" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>',room:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3843"/><stop offset="0.5" stop-color="#1a1d2b"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#473a37"/><stop offset="0.2" stop-color="#c5a793"/><stop offset="0.4" stop-color="#5e5455"/><stop offset="0.6" stop-color="#332d30"/><stop offset="0.8" stop-color="#c27e52"/><stop offset="1" stop-color="#594643"/></linearGradient><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504242"/><stop offset="0.5" stop-color="#25252b"/><stop offset="1" stop-color="#171921"/></linearGradient><linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbc74"/><stop offset="0.3333333333333333" stop-color="#824d36"/><stop offset="0.6666666666666666" stop-color="#30262c"/><stop offset="1" stop-color="#efab69"/></linearGradient><linearGradient id="black" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111213"/><stop offset="0.5" stop-color="#3d3636"/><stop offset="1" stop-color="#13161e"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d405a"/><stop offset="0.3333333333333333" stop-color="#9c6170"/><stop offset="0.6666666666666666" stop-color="#f48d56"/><stop offset="1" stop-color="#ffbf77"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf71"/><stop offset="0.5" stop-color="#ff9a39"/><stop offset="1" stop-color="#a54d1f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="light"><stop stop-color="#ffac57" stop-opacity=".7"/><stop offset="1" stop-color="#ff8642" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset=".45" stop-color="#090b18" stop-opacity="0"/><stop offset="1" stop-color="#030711" stop-opacity=".72"/></radialGradient></defs><g filter="url(#blur)"><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#sky)"/><circle cx="870" cy="300" r="92" fill="#ffcb7e" stroke="none" stroke-width="1"/><circle cx="870" cy="307" r="340" fill="url(#light)" stroke="none" stroke-width="1"/><path fill="#5d404a" d="M0 300 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><path fill="#352b3a" d="M0 350 l130 -32 152 16 110 -54 292 90 127 25 168 -38 85 23 148 -62 V675 H0Z"/><g transform="translate(0 302)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(43 317.4490339827221)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(86 272.0453501842456)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(129 344.63104057650133)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(172 249.29589631838468)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(215 361.5587126081718)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(258 239.22371949382716)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(301 364.16032182472713)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(344 244.25154900666857)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(387 351.8100854410029)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(430 263.1700067781965)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(473 327.47868993537804)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(516 291.4285073015842)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(559 297.0187315969328)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(602 322.2298409691902)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(645 267.756951676325)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(688 348.1651531972287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(731 246.73188540823287)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(774 362.99604668264027)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(817 239.00083518987654)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(860 363.1551455979103)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(903 246.4234031886773)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(946 348.6041807972805)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(989 267.2141885666444)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1032 322.8431949550405)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1075 296.3722421048139)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1118 292.0686534612865)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g><g transform="translate(1161 326.8839785817854)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#ffa669"/></g><g transform="translate(1204 263.68296639573856)"><rect x="0" y="0" width="62" height="470" rx="0" fill="#211f2a"/><rect x="7" y="12" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="12" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="27" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="27" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="42" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="42" width="4" height="6" rx="0" fill="#ffa669"/><rect x="7" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="57" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="72" width="4" height="6" rx="0" fill="#ffa669"/><rect x="17" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="27" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="37" y="72" width="4" height="6" rx="0" fill="#39313a"/><rect x="7" y="87" width="4" height="6" rx="0" fill="#39313a"/><rect x="17" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="27" y="87" width="4" height="6" rx="0" fill="#ffa669"/><rect x="37" y="87" width="4" height="6" rx="0" fill="#39313a"/></g></g><rect x="39" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="331" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="623" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="915" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="1207" y="0" width="26" height="675" rx="0" fill="#100f18"/><rect x="0" y="200" width="1200" height="17" rx="0" fill="#1c1620"/><rect x="0" y="464" width="1200" height="300" rx="0" fill="#13141a"/><rect x="202" y="125" width="192" height="325" rx="90" fill="url(#black)"/><rect x="225" y="161" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="168" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="175" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="182" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="189" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="196" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="203" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="210" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="217" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="224" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="231" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="238" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="245" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="252" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="259" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="266" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="273" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="280" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="287" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="294" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="301" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="308" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="315" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="322" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="329" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="336" width="145" height="3" rx="1" fill="#090c14"/><rect x="225" y="343" width="145" height="3" rx="1" fill="#090c14"/><rect x="240" y="342" width="119" height="3" rx="0" fill="url(#edge)"/><rect x="286" y="437" width="26" height="238" rx="0" fill="#060712"/><path d="M177 294 V410 Q177 485 297 485 T424 410 V294" stroke="#11111a" stroke-width="16" fill="none"/><circle cx="672" cy="360" r="412" fill="url(#light)" stroke="none" stroke-width="1"/><rect x="0" y="0" width="1200" height="675" rx="0" fill="url(#shade)"/><rect width="1200" height="675" filter="url(#grain)" opacity=".105"/></svg>'}}var Ee=t=>"$"+t.toFixed(2),vi=t=>String(Math.floor(t)).padStart(2,"0");function ee(t){let e=Math.floor(Math.max(0,t||0));return(e>=3600?vi(e/3600)+":":"")+vi(e/60%60)+":"+vi(e%60)}function ki(t,e,r,a=1200){if(!(t>0&&r>0&&a>0))return 0;let n=i=>Math.max(0,Math.floor((i-e-30)/r));return Math.floor(t/a)*n(a)+n(t%a)}var un=new Set(["EXITED","TERMINATED","ERROR","REMOVED"]),Sr=new Set(["EXITED","TERMINATED","REMOVED"]);function Ci(t={},e=Date.now()){let r=Date.parse(t.started),a=Date.parse(t.stopAt),n=t.providerStatus||"",i=un.has(n),c=Sr.has(n),l=Date.parse(t.stopped),g=Number.isFinite(t.elapsed)?t.elapsed:Number.isFinite(l)&&Number.isFinite(r)?Math.round((l-r)/1e3):null,h=Math.max(0,i&&g!==null?g:Math.floor((e-r)/1e3))||0,x=i?0:Math.max(0,Math.ceil((a-e)/1e3))||0;return{confirmed:c,terminal:i,status:n,elapsed:h,remaining:x,cost:h*(t.rate||0)/3600,progress:Math.min(1,h/Math.max(1,(a-r)/1e3))||0}}function Er(t,e){let r=["minutes","speed","clipLength","setup","takesNeeded","price"],a={},n=!1,i="",c=!1;function l(){return r.map(m=>Number(t("meter-"+m).value))}function g(){let[m,f,P,A,C,k]=l(),w=(E,I)=>t(E).textContent=I;if(r.some(E=>!t("meter-"+E).checkValidity())){["planClips","planLength","planMovies","planCost"].forEach(E=>w(E,"\u2014")),w("planExplain","Enter positive values for time, price, clip length, render seconds and clips per film.");return}let y=ki(m*60,A,f),M=Math.floor(y/C);w("planClips",String(y)),w("planLength",ee(y*P)),w("planMovies",M+" full \xB7 "+y%C+" spare clips"),w("planCost",Ee(m/60*k)),w("planExplain","At this pace, one 20-minute rental fits about "+ki(1200,A,f)+" clips. One GPU hour across three rentals fits about "+ki(3600,A,f)+" clips. Each rental allows for startup and 30 seconds to finish.")}function h(m=!1){let f=a.project?.reference,P=[60,f?.clipTime||60,f?.clipSeconds||5,f?.setup||150,f?.perFilm||38,f?.rate||a.cloud?.rate||1.39];(m||!n&&JSON.stringify(P)!==i)&&(r.forEach((A,C)=>t("meter-"+A).value=P[C]),n=!1,i=JSON.stringify(P)),t("calibration").textContent=f?"Based on "+f.samples+" five-second shots from "+a.project.title+" \xB7 RTX 5090 \xB7 "+f.model+". The film estimate includes replacement takes. Enter a new pace for other models.":"Illustrative settings. Enter your actual rate and render time for a closer estimate.",g()}r.forEach(m=>t("meter-"+m).addEventListener("input",()=>{n=!0,g()})),t("meter-reset").onclick=()=>h(!0);function x(){let m=a.project,f=a.sessions||[],P=m?.sessions||[],A=Date.now(),C=[...f,...P].sort((b,L)=>Date.parse(L.started)-Date.parse(b.started)),k=C[0]||{},w=Ci(k,A),y=P.includes(k),M=A-(y?m.updated:a.received)<2e4,E=!!k.started&&!w.terminal&&M&&(y?m.active:a.managed),I=!!k.started&&!w.confirmed&&(!E||!w.remaining||k.phase==="Verify shutdown"||w.status==="ERROR"),R=(b,L)=>{t(b).textContent!==L&&(t(b).textContent=L)},B=I?w.status==="ERROR"?"Error \xB7 Check RunPod":"Check RunPod":E?k.phase==="Ready"?"Rendering":k.phase||"Running":w.confirmed?"Stopped":"Idle",Q=m?.reference,Z=k.times||[],D=y?Q?.clipTime:Z.length?Z.reduce((b,L)=>b+L,0)/Z.length:null,o=k.setup==null?Math.max(0,(Q?.setup||150)-w.elapsed):0,v=k.rendering&&k.renderStarted?Math.min(D||0,Math.max(0,(A-k.renderStarted)/1e3)):0,T=D&&E&&!I&&k.phase!=="Stopping"?Math.max(0,Math.floor((w.remaining-30-o+v)/D)):0,j=(b,L=P)=>L.reduce((O,z)=>O+b(z,Ci(z,A)),0);R("clockText",I?"Verify GPU":E?ee(w.remaining)+" left":"GPU clock"),t("meterTab").classList.toggle("counting",!!E),R("rentalHeading",k.started?(E?"Current rental":"Last rental")+" \xB7 "+B:"No sessions yet"),R("rentalInfo",[y?m.title:"Studio 24",k.gpu?.replace("NVIDIA GeForce ","")||"",k.rate?Ee(k.rate)+"/hr":""].filter(Boolean).join("  \xB7  "));let N=w.terminal&&(Number.isFinite(k.elapsed)||Number.isFinite(Date.parse(k.stopped)));R("rentalTime",I&&!M&&!N?"\u2014":ee(w.elapsed)),R("rentalLeft",w.terminal?"00:00":I?"Check":E?ee(w.remaining):"\u2014"),R("rentalCost",I&&!M&&!N?"\u2014":Ee(w.cost)),R("rentalClips",String(k.count||0)),R("rentalFit",E&&!I?D?"\u2248 "+T:"Measuring":"\u2014"),t("rentalProgress").value=w.terminal?1:w.progress,t("rentalProgress").classList.toggle("done",!!w.confirmed);let W=I?w.status==="ERROR"?"RunPod reported ERROR. Clock frozen at last recorded time \u2014 check the Pods console for billing status.":"Shutdown is unconfirmed. Check the Pods console for billing status.":E?"Auto-stop scheduled for "+new Date(k.stopAt).toLocaleTimeString()+" (stopping may take ~90s past cutoff). Studio releases the GPU after the queue finishes. Capacity includes the current shot."+(k.planned?" This batch has "+k.planned+" planned clips.":""):w.confirmed?"RunPod confirmed "+w.status.toLowerCase()+(k.stopped?" at "+new Date(k.stopped).toLocaleString():"")+". The clock has stopped.":"This clock tracks Studio 24 managed Pods. Manual connections are outside its scope.";if(R("rentalMessage",W),t("verifyGPU").hidden=!I,t("projectTotal").hidden=!m,m){let b=j((L,O)=>O.elapsed);R("summaryName",m.title),R("summaryTime",y&&I&&!M&&!N?"\u2014":ee(b)),R("summaryClips",j(L=>L.count)+" clips  \xB7  "+ee(j(L=>L.footage))+" raw footage"),R("summaryCost",y&&I&&!M&&!N?"Check RunPod":Ee(j((L,O)=>O.cost))+" est. GPU cost"),R("summaryStatus",P.length+" rentals \xB7 "+(m.active?"In progress":P.every(L=>Sr.has(L.providerStatus))?"All stopped":"Verify status"))}(!t("meter").hidden||!c)&&(t("sessions").replaceChildren(...C.slice(0,20).map(b=>{let L=Ci(b,A),O=L.terminal&&(Number.isFinite(b.elapsed)||Number.isFinite(Date.parse(b.stopped))),z=e("tr");for(let K of[new Date(b.started).toLocaleString(void 0,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}),P.includes(b)?m.title:"Studio 24",b.gpu?.replace("NVIDIA GeForce ","")||"\u2014",L.confirmed||O||k===b&&M?ee(L.elapsed):"\u2014",b.count??0,L.confirmed||O||k===b&&M?Ee(L.cost):"\u2014",L.confirmed?"Stopped":L.status==="ERROR"?"Error \xB7 Check":k===b?B:"Check"])z.append(e("td",K));return z})),c=!0)}return setInterval(x,1e3),{refresh(m){a={...m,received:Date.now()},h(),x()},tick:x}}Ot();var wn=[{engine:"wan",folder:"diffusion_models",name:"wan2.2_ti2v_5B_fp16.safetensors"},{engine:"wan",folder:"text_encoders",name:"umt5_xxl_fp8_e4m3fn_scaled.safetensors"},{engine:"wan",folder:"vae",name:"wan2.2_vae.safetensors"},{engine:"ltx",folder:"latent_upscale_models",name:"ltx-2.5-latent-spatial-upscaler-x2-bf16-1.0.safetensors"},{engine:"ltx",folder:"diffusion_models",name:"ltx-2.5-22b-distilled-transformer-comfy-int8-convrot.safetensors"},{engine:"ltx",folder:"vae",name:"ltx-2.5-video-vae-bf16.safetensors"},{engine:"ltx",folder:"vae",name:"ltx-2.5-audio-vae-bf16.safetensors"},{engine:"ltx",folder:"text_encoders",name:"gemma4-12b-with-proj-ltx-2.5-comfy-int8-convrot.safetensors"}],yn={title:"Reel to reel",prompt:"In a dim recording studio at sunset, two brushed steel reels rotate steadily on a black tape machine. The camera pushes in slowly as amber meter lights flicker. Warm light falls across the controls. One continuous shot.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2437};function Tr(t){if(!t||typeof t.prompt!="string"||!t.prompt.trim()||t.prompt.length>4e3)throw Error("Enter a prompt of 1 to 4,000 characters.");let{title:e,prompt:r,seconds:a,aspect:n,engine:i,size:c,seed:l,image:g}=t;if(!["wan","ltx"].includes(i)||!["wide","tall","square"].includes(n)||!["draft","full"].includes(c)||![2,3,4,5,6,8].includes(a)||!Number.isSafeInteger(l)||l<0||l>4294967295)throw Error("Check the model, dimensions, duration and seed.");if(g&&(typeof g!="string"||!/^[0-9a-f-]{36}\.png$/.test(g)))throw Error("Invalid starting frame.");return{title:String(e||"Untitled shot").trim().slice(0,75),prompt:r.trim(),seconds:a,aspect:n,engine:i,size:c,seed:l,...g?{image:g}:{}}}function Ze(t){if(!Array.isArray(t)||!t.length||t.length>40)throw Error("Use an array of 1 to 40 shots.");return t.map((e,r)=>{try{return Tr({...yn,title:"Shot "+(r+1),seed:crypto.getRandomValues(new Uint32Array(1))[0],prompt:"",...e})}catch(a){throw Error("Shot "+(r+1)+" \u2014 "+a.message)}})}function Lr(t,e="Studio24/shot",r){let a=Tr(t),n=a.engine==="ltx",i=a.size==="full",[c,l]=i?[1280,704]:[768,448];a.aspect==="tall"&&([c,l]=[l,c]),a.aspect==="square"&&(c=l=i?960:576);let g=a.seconds*24+1,h=wn.filter(R=>R.engine===a.engine),x=(R,B="")=>h.find(Q=>Q.folder===R&&Q.name.includes(B)).name,m={};function f(R,B,Q){return m[R]={class_type:B,inputs:Q},[R,0]}let P=f("1","UNETLoader",{unet_name:x("diffusion_models"),weight_dtype:"default"}),A=f("2","CLIPLoader",{clip_name:x("text_encoders"),type:n?"ltxv":"wan",device:"default"}),C=f("3","VAELoader",{vae_name:x("vae",n?"video":"")}),k=f("4","CLIPTextEncode",{clip:A,text:a.prompt}),w=f("5","CLIPTextEncode",{clip:A,text:"unwanted titles, subtitles, watermarks, flickering edges, distorted anatomy, still image, compression artifacts"}),y=a.image?f("6","LoadImage",{image:r||a.image}):null,M,E;if(n){let R=f("11","VAELoader",{vae_name:x("vae","audio")}),B=f("12","LTXVConditioning",{positive:k,negative:w,frame_rate:24}),Q=f("13","LTXVDualCFGGuider",{model:P,positive:B,negative:["12",1],video_cfg:1,audio_cfg:1}),Z=f("14","KSamplerSelect",{sampler_name:"euler_ancestral"}),D=i?2:1,o=f("15","EmptyLTXVLatentVideo",{width:c/D,height:l/D,length:g,batch_size:1}),v=f("16","LTXVEmptyLatentAudio",{audio_vae:R,frames_number:g,frame_rate:24,batch_size:1}),T=y?f("17","LTXVPreprocess",{image:f("18","ImageScale",{image:y,upscale_method:"lanczos",width:c,height:l,crop:"center"}),img_compression:18}):null;for(let j=0;j<D;j++){let N=z=>String(j*10+20+z);j&&(o=f("40","LTXVLatentUpsampler",{samples:o,vae:C,upscale_model:f("41","LatentUpscaleModelLoader",{model_name:x("latent_upscale_models")})})),T&&(o=f(N(0),"LTXVImgToVideoInplace",{vae:C,image:T,latent:o,strength:j||!i?1:.7,bypass:!1}));let W=f(N(1),"LTXVConcatAVLatent",{video_latent:o,audio_latent:v}),b=f(N(2),"ManualSigmas",{sigmas:j?"0.85, 0.725, 0.4219, 0.0":"1.0, 0.99375, 0.9875, 0.98125, 0.975, 0.909375, 0.725, 0.421875, 0.0"}),L=f(N(3),"RandomNoise",{noise_seed:j?42:a.seed}),O=f(N(4),"SamplerCustomAdvanced",{noise:L,guider:Q,sampler:Z,sigmas:b,latent_image:W});o=f(N(5),"LTXVSeparateAVLatent",{av_latent:O}),v=[N(5),1]}M=f("42","VAEDecodeTiled",{samples:o,vae:C,tile_size:512,overlap:64,temporal_size:64,temporal_overlap:16}),E=f("43","LTXVAudioVAEDecode",{samples:v,audio_vae:R})}else{let R=f("7","ModelSamplingSD3",{model:P,shift:8}),B=f("8","Wan22ImageToVideoLatent",{vae:C,width:c,height:l,length:g,batch_size:1,...y?{start_image:y}:{}}),Q=f("9","KSampler",{model:R,positive:k,negative:w,latent_image:B,seed:a.seed,steps:20,cfg:5,sampler_name:"uni_pc",scheduler:"simple",denoise:1});M=f("10","VAEDecode",{samples:Q,vae:C})}let I=f("50","CreateVideo",{images:M,fps:24,...E?{audio:E}:{}});return f("51","SaveVideo",{video:I,filename_prefix:e,format:"mp4","format.codec":"auto"}),m}var jt=[{title:"Reel to reel",prompt:"In a dim recording studio at sunset, two brushed steel reels rotate steadily on a black tape machine. The camera pushes in slowly as amber meter lights flicker. Warm light falls across the controls. One continuous shot.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2437},{title:"Meter lights",prompt:"A macro shot of an analog VU meter behind glass. The thin black needle dances in short arcs over a softly lit ivory face. The lens slowly racks focus from the glass to the needle, warm tungsten highlights, shallow depth of field.",seconds:3,aspect:"wide",engine:"wan",size:"draft",seed:2438},{title:"Last light",prompt:"Wide shot of an empty recording room just after sunset. The camera glides past a microphone toward the window. City lights come into focus through the glass. Indigo shadows and soft amber reflections, no people.",seconds:4,aspect:"wide",engine:"wan",size:"draft",seed:2439}];async function Pr({hub:t,back:e}){let r=document.createElement("section");r.id="storyboard",r.hidden=!0;let a=r.attachShadow({mode:"open"}),n=await Mr();a.innerHTML="<style>"+n.css+"</style>"+n.html,document.body.append(r);let i=s=>a.getElementById(s),c=new Map,l=new Map,g=new Set,h=s=>(c.has(s)||c.set(s,URL.createObjectURL(new Blob([n[s]],{type:"image/svg+xml"}))),c.get(s)),x=0;async function m(s){for(let p of new Set(s.map(u=>u.image).filter(Boolean))){if(c.has(p))continue;let u=await Ft("frame:"+p);u&&c.set(p,URL.createObjectURL(u))}}async function f(s){let p=Ze(s);for(let u of p)if(u.image){if(!l.has(u.image)){let U=await Ft("frame:"+u.image);if(!U)throw Error("Reattach the missing starting image before rendering.");let H=await it("/api/frame",U);l.set(u.image,H.image)}u.image=l.get(u.image)}return p}async function P(s){if(!s.image)return s;let p=await it("/files/"+s.image),u=await be(p),U={...s,image:u};return await m([U]),U}async function A(s,p,u,U="src"){let H=await it("/files/"+p);if(!et()||!s.isConnected||s.dataset[U]!==p)return;let V=URL.createObjectURL(H);g.add(V),s[U]=V,u&&(u.href=V,u.hidden=!1)}function C(s,p,u,U="src"){s.dataset[U]=p,A(s,p,u,U).catch(H=>v(H.message))}let k=(s,p,u)=>{let U=document.createElement(s);return p!==void 0&&(U.textContent=p),u&&(U.className=u),U},w=(s,p)=>{let u=k("button",s);return u.onclick=p,u},y=0,M=[],E={jobs:[]},I,R,B=0,Q=Promise.resolve(),Z=0,D=()=>M[y],o=s=>String(s).padStart(2,"0");function v(s){i("notice").textContent=s,i("notice").hidden=!1,clearTimeout(I),I=setTimeout(()=>i("notice").hidden=!0,4400)}window.addEventListener("unhandledrejection",s=>{r.hidden||v(s.reason?.message||"Unable to complete this action.")});async function T(s,p){if(s==="board"){let u=await Ft("board");x=u?.revision||0;let U=u?.rows||structuredClone(jt);return await m(U),U}if(s==="draft"){let u=Ze(Array.isArray(p)?p.map(U=>U?.prompt?.trim?.()===""?{...U,prompt:"Draft"}:U):p);return u.forEach((U,H)=>{p[H].prompt.trim()===""&&(U.prompt="")}),await m(u),x=await cr(u,x),u}if(s==="workflow")return Lr(Ze([p])[0]);if(s==="frame"){let u=await be(p);return c.set(u,URL.createObjectURL(p)),{image:u}}return s==="status"&&!et()?{jobs:[],sessions:[],comfyPort:18188}:(s==="check"&&(p=await f(p)),(s==="render"||s==="cloud/render")&&(p={...p,shots:await f(p.shots)}),it("/api/"+s,p))}function j(){clearTimeout(R);let s=++B,p=structuredClone(M);return Q=Q.catch(()=>{}).then(()=>T("draft",p)),Q.then(()=>{B===s&&(i("saved").textContent="Saved in this browser")},u=>{B===s&&(i("saved").textContent="Unsaved \xB7 "+u.message)}),Q}function N(){i("saved").textContent="Editing\u2026",B++,clearTimeout(R),R=setTimeout(j,420)}function W(s){return s.image?c.get(s.image)||"":h(s.title==="Meter lights"?"meter":s.title==="Reel to reel"?"deck":"room")}function b(){i("total").textContent=o(M.length)+" shots  /  "+M.reduce((u,U)=>u+U.seconds,0)+" sec";let s=i("list"),p=!!a.activeElement&&s.contains(a.activeElement);s.children.length===M.length?M.forEach((u,U)=>{let H=s.children[U];H.className="shot"+(U===y?" selected":""),H.setAttribute("aria-current",U===y?"true":"false");let V=H.querySelector("img"),J=W(u);V.getAttribute("src")!==J&&(V.src=J),H.querySelector("b").textContent=u.title||"Untitled shot",H.querySelector("small").textContent=o(U+1)+"   /   "+u.seconds+"s  "+(u.engine==="wan"?"WAN":"LTX")}):(s.replaceChildren(...M.map((u,U)=>{let H=w("",()=>{y=U,z()});H.className="shot"+(U===y?" selected":""),H.setAttribute("aria-current",U===y?"true":"false");let V=k("img");V.alt="",V.src=W(u);let J=k("div");return J.append(k("b",u.title||"Untitled shot"),k("small",o(U+1)+"   /   "+u.seconds+"s  "+(u.engine==="wan"?"WAN":"LTX"))),H.append(V,J),H})),p&&s.children[y]?.focus()),i("new").disabled=i("copy").disabled=M.length>=40,i("remove").disabled=M.length<2,i("batch").textContent="Review all "+M.length+(M.length===1?" shot":" shots")}function L(s,p){let[u,U]=p==="full"?[1280,704]:[768,448];return s.aspect==="tall"&&([u,U]=[U,u]),s.aspect==="square"&&(u=U=p==="full"?960:576),u+" \xD7 "+U}function O(){let s=D();b(),i("num").textContent="Shot "+o(y+1)+" / "+o(M.length),i("modelNote").textContent=s.engine==="wan"?"Silent video from text or an image. Add your own sound in the edit.":"Video with synchronized audio. Requires access to the LTX-2.5 weights.";for(let p of i("aspect").children)p.classList.toggle("selected",p.dataset.v===s.aspect);for(let p of i("size").options)p.textContent=(p.value==="draft"?"Preview":"Full")+"  \xB7  "+L(s,p.value);i("spec").textContent=L(s,s.size)+"  /  24 FPS",i("timecode").textContent="00:00:"+o(s.seconds)+":00",i("art").src=W(s),i("stage").classList.toggle("ref",!!s.image),i("frame").textContent=s.image?"Remove image":"\uFF0B Starting image",i("source").textContent=s.image?c.has(s.image)?"Save image \u2193":"Reattach missing image":"Illustration \u2022 not sent",i("source").disabled=!s.image||!c.has(s.image),i("source").onclick=s.image&&c.has(s.image)?()=>{let p=k("a");p.href=c.get(s.image),p.download=s.image,p.click()}:null}function z(){let s=D();for(let p of["title","prompt","engine","size","seconds","seed"])i(p).value=s[p];O()}function K(s){if(M.length>=40)return v("This shot list holds 40 shots.");M.splice(++y,0,structuredClone(s)),z(),N(),i("list").children[y].scrollIntoView({block:"nearest"}),i("title").select()}function $(){return crypto.getRandomValues(new Uint32Array(1))[0]}for(let s of[2,3,4,5,6,8])i("seconds").add(new Option(s+" sec",s));for(let s of["title","prompt","engine","size","seconds","seed"])i(s).oninput=()=>{let p=i(s).value;D()[s]=["seconds","seed"].includes(s)?Number(p):p,N(),["seed","prompt"].includes(s)||O()};for(let s of i("aspect").children)s.onclick=()=>{D().aspect=s.dataset.v,O(),N()};i("roll").onclick=()=>{i("seed").value=D().seed=$(),N()},i("copy").onclick=()=>K({...D(),title:D().title.slice(0,66)+" \xB7 copy",seed:$()}),i("new").onclick=()=>K({title:"New shot",prompt:"",engine:D().engine,aspect:D().aspect,size:"draft",seconds:3,seed:$()}),i("remove").onclick=()=>{M.length<2||!confirm("Remove this shot from the list? Saved takes will remain.")||(M.splice(y,1),y=Math.min(y,M.length-1),z(),N())};function Y(s,p){let u=k("a");u.href=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:"application/json"})),u.download=p,u.click(),setTimeout(()=>URL.revokeObjectURL(u.href),1e3)}i("export").onclick=()=>{Y(M,"studio24-shots.json"),M.some(s=>s.image)&&v("Starting images stay in this browser. Save each image separately for another computer.")},i("workflow").onclick=async()=>{Y(await T("workflow",D()),"shot-"+o(y+1)+"-api.json"),D().image&&v("The graph references "+D().image+". Download the starting image and add it to ComfyUI before manual use.")},i("import").onclick=()=>i("loadList").click(),i("loadList").onchange=async s=>{let p=s.target.files[0];if(s.target.value="",!p)return;if(p.size>524288)throw Error("Choose a JSON list under 512 KB.");let u;try{u=JSON.parse(await p.text())}catch{throw Error("This file is not a JSON shot list.")}if(confirm("Replace the shot list with "+p.name+"? Existing takes will stay in the library.")){clearTimeout(R),B++,await Q.catch(()=>{});try{M=await T("draft",u)}catch(U){throw j(),U}y=0,z(),i("saved").textContent="Saved in this browser"}};async function st(s,p){let u=Math.min(1,1920/Math.max(s.videoWidth||s.width,s.videoHeight||s.height)),U=document.createElement("canvas");U.width=Math.round((s.videoWidth||s.width)*u),U.height=Math.round((s.videoHeight||s.height)*u),U.getContext("2d").drawImage(s,0,0,U.width,U.height);let H=await new Promise(J=>U.toBlob(J,"image/png"));if(!H)throw Error("Could not decode image.");let{image:V}=await T("frame",H);p.image=V}i("frame").onclick=()=>{D().image?(delete D().image,O(),N()):i("loadFrame").click()},i("loadFrame").onchange=async s=>{let p=D(),u=s.target.files[0];if(s.target.value="",!u)return;if(u.size>24*1024*1024||!["image/jpeg","image/webp","image/png"].includes(u.type))throw Error("Use a PNG, JPEG or WebP up to 24 MB.");let U=await createImageBitmap(u);try{await st(U,p)}finally{U.close()}O(),N()};function xt(s,p,u,U,H=!1){let V=++Z;i("heading").textContent=s,i("details").innerHTML=p,i("report").textContent="",i("review").hidden=!H;let J=i("go");J.disabled=!1,J.textContent=u,J.onclick=async()=>{J.disabled=!0,i("report").textContent="Working\u2026";try{await U(V)}catch(dt){V===Z&&(i("report").textContent=dt.message)}finally{V===Z&&(J.disabled=!1)}},i("modal").showModal()}i("close").onclick=()=>i("modal").close(),i("modal").onclose=()=>{Z++},i("codex").onclick=()=>xt("Prepare with Codex","<p>Copy this request into Codex, add your concept and ask for a shot list. Import the resulting JSON here. You can edit every shot before sending it to a GPU.</p>","Copy shot list request",async()=>{await navigator.clipboard.writeText("Prepare a Studio 24 JSON array for the project below. Use one continuous action per shot. Each object has title, prompt, engine (wan for silent video or ltx for video with audio), size (draft), aspect (wide, tall or square), seconds (2, 3, 4 or 5), seed (integer from 0 to 4294967295). Describe subject, motion, camera, setting and light. Keep wardrobe and props consistent. Include specific sound cues only for ltx. Save a JSON file for import. Do not send renders. Project: "),i("report").textContent="Copied to the clipboard."}),i("suggest").onclick=async()=>{let s=D();await navigator.clipboard.writeText("Write one production-ready paragraph for "+(s.engine==="wan"?"Wan 2.2 TI2V 5B, silent":"LTX-2.5, including timed sound cues")+", "+s.seconds+" seconds, "+s.aspect+" framing. "+(s.image?"Use the supplied starting image for visual continuity. ":"")+"Use one action, camera move, consistent light and clear end pose. Return only the prompt. Starting idea: "+s.prompt),v("Prompt brief copied for Codex.")};async function pe(s,p){let u;try{u=await T("check",s)}catch(U){throw i("status").textContent="Check connection",i("connection").classList.remove("ready"),U}if(p===Z)return i("status").textContent=u.problems.length?"Check models":"ComfyUI ready",i("connection").classList.toggle("ready",!u.problems.length),i("report").textContent=u.device+`
`+(u.problems.join(`
`)||"Required nodes and model names found."),!u.problems.length}function ni(){let s=E.cloud||{};if(!s.phase)return"No managed GPU session yet.";if(s.providerStatus&&s.elapsed&&s.rate){let u=Math.floor(s.elapsed/60)+"m "+s.elapsed%60+"s";return[s.gpu,s.message,u,"Est. $"+(s.elapsed*s.rate/3600).toFixed(2)+" GPU cost"].filter(Boolean).join("  \u2022  ")}let p=s.providerStatus?"  \u2022  "+(s.elapsed||0)+"s elapsed":s.stopAt?"  \u2022  Stop set for "+new Date(s.stopAt).toLocaleTimeString():"";return[s.gpu,s.rate?"$"+s.rate.toFixed(2)+"/hr":"",s.phase,s.message].filter(Boolean).join("  \u2022  ")+p}i("connection").onclick=()=>{if(!et())return t(!0);xt("RunPod & ComfyUI",'<p id="cloudStatus"></p><p>For automatic shutdown choose <strong>Review shot \u2192 RunPod</strong>. Check the current GPU price, then confirm the batch. Each managed session uses one dedicated Pod. No other Pods are changed.</p><p>For LTX or a machine you already manage, use a manual connection on port '+E.comfyPort+'. Stop manual Pods separately in <a href="https://console.runpod.io/pods" rel="noreferrer" target="_blank">RunPod \u2197</a>.</p>',"Check manual connection",s=>pe([D()],s)),i("cloudStatus").textContent=ni(),i("go").disabled=E.busy};function Ni(s){let p=structuredClone(s);if(!et()){xt("Review "+p.length+(p.length===1?" shot":" shots"),"<p>Connect a computer to request a RunPod quote or use an existing ComfyUI connection. Keep the local worker running through download and shutdown. You can also export a workflow for manual use.</p>","Open Connections",()=>{i("modal").close(),t(!0)});return}let u=!1,U=null,H=p.every(V=>V.engine==="wan");if(p.some(V=>!V.prompt.trim()))return v("Add direction to each selected shot first.");xt("Review "+p.length+(p.length===1?" shot":" shots"),'<p id="reviewSummary"></p><ol id="reviewList"></ol>',"Check GPU price",async V=>{let J=i("route").value==="managed";i("route").disabled=!0;try{if(!u){if(J){i("report").textContent="Checking your RunPod account. Approve the Mac Keychain request if prompted.";let dt=await T("cloud/quote",{});if(V!==Z)return;U=dt,u=!0,i("report").textContent=dt.gpu+" \xB7 "+dt.vram+" GB \xB7 $"+dt.rate.toFixed(2)+"/hr. About $"+(dt.minutes*dt.rate/60).toFixed(2)+" compute for "+dt.minutes+" minutes, plus temporary disk and any shutdown delay. The quote expires in 3 minutes.",i("go").textContent="Rent GPU & render"}else u=await pe(p,V),u&&(i("go").textContent="Send to ComfyUI");return}i("go").textContent="Sending\u2026",J?await T("cloud/render",{shots:p,token:U.token,confirm:"rent-and-render"}):await T("render",{shots:p,minutes:Number(i("minutes").value),confirm:"render"}),i("modal").close(),bt(!0),await le()}catch(dt){throw u=!1,U=null,i("go").textContent=J?"Check GPU price":"Check requirements",dt}finally{i("route").disabled=!1}},!0),i("route").options[0].disabled=!H,i("route").value=H?"managed":"local",i("route").onchange=()=>{u=!1,U=null;let V=i("route").value==="managed";i("localNote").hidden=V,i("cloudNote").hidden=!V,i("go").textContent=V?"Check GPU price":"Check requirements",i("report").textContent=""},i("route").onchange(),i("reviewSummary").textContent=p.reduce((V,J)=>V+J.seconds,0)+" seconds of footage."+(H?"":" LTX requires a manually connected machine."),i("reviewList").append(...p.map(V=>k("li",V.title+" \xB7 "+V.seconds+"s \xB7 "+V.engine.toUpperCase()+" \xB7 "+L(V,V.size)+(V.image?" \xB7 image":""))))}i("render").onclick=()=>Ni([D()]),i("batch").onclick=()=>Ni(M);let Ut=[],nt=i("screen"),Oi=s=>Math.floor(s/60)+":"+o(Math.floor(s%60));function Fi(){let s=Ut[i("edition").selectedIndex];if(!s)return;nt.pause(),i("credit").textContent=s.artist,i("filmTitle").textContent=s.title,i("premise").textContent=s.description,i("technical").textContent=s.edition,nt.setAttribute("aria-label",s.title+" \xB7 "+s.edition),nt.onloadedmetadata=()=>{i("technical").textContent=Oi(Math.round(nt.duration))+"  \xB7  "+nt.videoWidth+" \xD7 "+nt.videoHeight+"  \xB7  "+s.edition},nt.onerror=()=>v("This video is unavailable. Check the local film library."),delete nt.dataset.poster,s.poster?C(nt,s.poster+".png",null,"poster"):nt.removeAttribute("poster"),i("saveFilm").removeAttribute("href"),C(nt,s.video+".mp4",i("saveFilm")),i("editFilm").hidden=!s.edit,i("editFilm").onclick=async()=>{s.edit&&((i("saved").textContent==="Editing\u2026"||i("saved").textContent.startsWith("Unsaved"))&&await j(),await Q,await Gi({project:s.edit}))},i("saveFilm").download=s.title+" - "+s.edition+".mp4";let p=s.chapters.map(({at:U,label:H})=>{let V=w(H,()=>{nt.currentTime=U,nt.play().catch(()=>v("Select Play to begin."))});return V.prepend(k("span",Oi(U))),V});i("chapterBox").hidden=!p.length&&!s.description,i("chapters").replaceChildren(...p);let u=()=>{let U=s.chapters.findLastIndex(H=>H.at<=nt.currentTime+.001);p.forEach((H,V)=>H.setAttribute("aria-current",String(U===V)))};nt.ontimeupdate=u,u()}let Di=Er(i,k);function bt(s,p=!1,u=!1){i("meter").hidden=!u,i("meterTab").classList.toggle("active",u),u&&Di.tick(),p=p&&!!Ut.length,i("board").hidden=s||p||u,i("takes").hidden=!s,i("film").hidden=!p,i("takesTab").classList.toggle("active",s),i("filmTab").classList.toggle("active",p),i("boardTab").classList.toggle("active",!s&&!p&&!u),s&&zi(),p&&!nt.getAttribute("src")&&Fi(),p||nt.pause(),r.scrollTo(0,0)}i("takesTab").onclick=()=>bt(!0),i("boardTab").onclick=()=>bt(!1),i("meterTab").onclick=()=>bt(!1,!1,!0),i("filmTab").onclick=()=>bt(!1,!0),i("edition").onchange=Fi,i("hold").onclick=async()=>{await T("hold",{}),await le()};function zi(){i("hold").disabled=!E.jobs.some(p=>p.status==="Waiting"),i("progress").textContent=E.managed||!E.busy&&E.cloud?.phase?ni():E.busy?"Manual queue active until "+new Date(E.until).toLocaleTimeString()+". Stop the GPU separately.":E.jobs.length?"Clips saved to Library on this Mac.":"No takes yet. Review a shot to render your first clip.";let s=i("results");for(let[p,u]of E.jobs.entries()){let U=u.id+"-"+u.status;if(s.children[p]?.id===U)continue;let H=k("div",void 0,"take");H.id=U,H.append(k("h2",u.shot.title),k("p",u.status+" \xB7 "+u.shot.engine.toUpperCase()+" \xB7 "+u.shot.seconds+"s \xB7 Seed "+u.shot.seed));let V=k("div",void 0,"actions");if(u.message&&H.append(k("p",u.message)),u.status==="Ready"){let J=k("video");J.controls=!0,J.preload=p===0?"auto":"metadata",J.playsInline=!0,H.append(J);let dt=k("a","Save MP4","button");dt.hidden=!0;let Vi=()=>C(J,u.id+".mp4",dt);if(p===0)Vi();else{let ue=w("Load clip",()=>{Vi(),ue.remove()});V.append(ue)}dt.download=u.shot.title+".mp4",V.append(dt,w("Add to editor",()=>ai(u.id)),w("Continue shot",async()=>{if(!J.duration||!Number.isFinite(J.duration))return v("Play the clip first so its last frame can load.");if(M.length>=40)return v("Make space in the shot list first.");J.pause();let ue=Math.max(0,J.duration-1/48);Math.abs(J.currentTime-ue)>.001&&await new Promise((en,rn)=>{J.onseeked=en,J.onerror=()=>rn(Error("Unable to seek.")),J.currentTime=ue});let Hi={...u.shot,title:u.shot.title.slice(0,60)+" \xB7 next",seed:$(),prompt:"Continue from the supplied last frame. "+u.shot.prompt.slice(0,3940)};await st(J,Hi),bt(!1),K(Hi),v("Last frame attached. Describe what happens next.")}))}u.status==="Detached"&&V.append(w("Check for output",async()=>{await T("recover",{id:u.id}),await le()})),V.append(w("Copy to board",async()=>{bt(!1),K(await P(u.shot))})),H.append(V),s.children[p]?s.children[p].replaceWith(H):s.append(H)}}async function le(){E=await T("status"),Di.refresh(E),i("count").textContent=E.jobs.length,E.cloud?.phase&&(i("status").textContent="RunPod \xB7 "+E.cloud.phase,i("connection").classList.toggle("ready",E.managed||["EXITED","TERMINATED","REMOVED"].includes(E.cloud.providerStatus))),i("cloudStatus")&&(i("cloudStatus").textContent=ni()),i("render").disabled=i("batch").disabled=E.busy,i("takes").hidden||zi()}async function ai(s,p=""){(i("saved").textContent==="Editing\u2026"||i("saved").textContent.startsWith("Unsaved"))&&await j(),await Q,await Gi({take:s,section:p})}function Yr(s){return s.length===jt.length&&s.every((p,u)=>!p.image&&p.title===jt[u].title&&p.prompt===jt[u].prompt&&p.seconds===jt[u].seconds&&p.aspect===jt[u].aspect&&p.engine===jt[u].engine&&p.size===jt[u].size&&p.seed===jt[u].seed)}async function tn(s){let p=Yr(M);if((p?0:M.length)+s.length>40)throw Error("This storyboard holds 40 shots. Save the shot list or make space first.");let u=M.slice(),U=p?0:M.length;p?M=structuredClone(s):M.push(...structuredClone(s));try{await j()}catch(H){throw M=u,H}y=U,bt(!1),z(),i("list").children[y]?.scrollIntoView({block:"nearest"}),v((p?"Replaced starter shots with ":"Added ")+s.length+(s.length===1?" shot":" shots")+". Review a shot when you\u2019re ready to render.")}i("cutTab").onclick=()=>ai(),i("projectsTab").onclick=()=>ai(null,"#projects"),i("directTab").innerHTML=Me+" AI Director",i("directTab").onclick=()=>t(),i("linksTab").innerHTML=Se+" Connections",i("linksTab").onclick=()=>t(!0);let li=()=>a.querySelectorAll("video").forEach(s=>s.pause());function Bi(){return!r.hidden}async function Gi(s){li(),await e(s),r.hidden=!0,document.body.classList.remove("boardOpen"),document.querySelector("header").inert=!1,document.getElementById("workspace").inert=!1,document.getElementById("desk").focus()}i("localBoard").onclick=async()=>{if(!confirm("Replace this browser shot list with a copy from the connected computer? The local list stays unchanged."))return;i("saved").textContent==="Editing\u2026"&&await j(),await Q;let s=B,p=[];for(let u of await it("/api/board"))p.push(await P(u));if(B!==s)throw Error("The board changed. Import again when you finish editing.");M=await T("draft",p),y=0,z(),v("Imported the local storyboard.")};async function qi(){l.clear();for(let p of g)URL.revokeObjectURL(p);g.clear(),li(),i("modal").close(),i("results").replaceChildren(),nt.removeAttribute("src"),nt.removeAttribute("poster"),nt.load(),i("edition").replaceChildren(),i("localBoard").hidden=!et(),i("status").textContent=et()?"Connected":"Connect computer",i("connection").classList.toggle("ready",et()),Ut=et()?await it("/api/films").catch(()=>[]):[],i("filmTab").hidden=!Ut.length;let s=new Set(Ut.map(p=>p.title)).size>1;for(let p of Ut)i("edition").append(k("option",(s?p.title+" \xB7 ":"")+p.edition));i("edition").hidden=Ut.length<2,!Ut.length&&!i("film").hidden&&bt(!1),await le()}return window.addEventListener("studio-link",()=>qi().catch(s=>v(s.message))),setInterval(()=>{!r.hidden&&et()&&le().catch(()=>{i("status").textContent="Studio offline"})},3500),window.addEventListener("beforeunload",s=>{(i("saved").textContent==="Editing\u2026"||i("saved").textContent.startsWith("Unsaved"))&&(s.preventDefault(),s.returnValue=!0)}),M=await T("board"),z(),await qi(),bt(!1),{visible:Bi,pause:li,aspect:()=>D()?.aspect,async open(s){Bi()||(M=await T("board"),y=Math.min(y,M.length-1),z(),bt(!1),await le()),s&&(await m(s),await tn(s)),r.hidden=!1,document.body.classList.add("boardOpen"),document.querySelector("header").inert=!0,document.getElementById("workspace").inert=!0,i("boardTab").focus(),s&&i("list").children[y]?.scrollIntoView({block:"nearest"})}}}Ot();Ot();var mn={folder:"M3 6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18",history:"M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2",archive:"M3 4h18v4H3zM5 8v12h14V8M10 12h4",close:"M6 6l12 12M6 18 18 6",left:"M10 5l-7 7 7 7M3 12h18",edit:"M14 6l4 4M4 20l5-1L21 7l-4-4L5 15z",plus:"M12 5v14M5 12h14",minus:"M5 12h14",down:"M6 9l6 6 6-6",export:"M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6",upload:"M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8M12 21V11m-4 4 4-4 4 4",play:"M7 4l12 8-12 8z",pause:"M6 5h4v14H6zm8 0h4v14h-4z",prev:"M5 5v14m14-14L8 12l11 7z",next:"M19 5v14M5 5l11 7-11 7z",full:"M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",video:"M3 5h13v14H3zm13 5 5-3v10l-5-3",music:"M9 18V6l11-3v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-3a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 10l11-3",undo:"M4 10h10a6 6 0 0 1 0 12M4 10l6-6m-6 6 6 6",redo:"M20 10H10a6 6 0 0 0 0 12M20 10l-6-6m6 6-6 6",split:"M4 5h5v14H4zm11 0h5v14h-5zM12 2v20",duplicate:"M8 8h12v12H8zM4 16V4h12",remove:"M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",pulse:"M2 12h4m3-5v10m3-14v18m3-15v12m3-8v4m3-3v2"},ie=t=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="'+(["play","pause"].includes(t)?"currentColor":"none")+'" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+mn[t]+'"/></svg>';for(let t of document.querySelectorAll("[data-icon]"))t.insertAdjacentHTML("afterbegin",ie(t.dataset.icon));St();var G=t=>document.getElementById(t);function ht(t,e,r){let a=document.createElement(t);return r&&(a.className=r),e!=null&&(a.textContent=e),a}var bn=new Intl.DateTimeFormat(void 0,{dateStyle:"medium",timeStyle:"medium"}),vn={wide:"16:9",tall:"9:16",square:"1:1"},jr=(t,e)=>t.slice(0,80-e.length)+e;async function Ye(t){return mi(await it("/files/"+t+".studio24"))}function Rr({desktop:t,pause:e,current:r,ready:a,retry:n,switchTo:i,backup:c,rename:l}){let g=G("projectDialog"),h=G("projectList"),x=[],m=[],f=[],P="recent",A=null,C=!1;function k(b){G("openingProject").hidden=!b,G("openingProject").textContent=b}function w(){for(let b of x.splice(0))URL.revokeObjectURL(b)}function y(b="",L=!1){G("projectAlert").hidden=!b,G("projectAlert").querySelector("span").textContent=b,G("retrySave").hidden=!L}function M(b){return async L=>{if(L?.preventDefault(),!C){C=!0,g.setAttribute("aria-busy","true");try{await b()}catch(O){y(O.name==="QuotaExceededError"?"Storage full. Download a backup and free space.":O.message,!G("retrySave").hidden)}finally{k(""),C=!1,g.removeAttribute("aria-busy")}}}}function E(b,L,O,z=""){let K=ht("button",b,"ghost "+z);return O&&K.insertAdjacentHTML("afterbegin",ie(O)),K.onclick=M(L),K}function I(b,L,O){let z=E("",O,L,"icon");return z.title=b,z.setAttribute("aria-label",b),z}async function R(b,L){if(!b)throw Error("Project unavailable. Reopen Projects to refresh the list.");k("Opening "+b.name+"\u2026"),await i(b,L),g.close()}function B(b,L,O){let z=ht("div",null,"projectRow"),K=ht("div",null,"projectFrame");if(b.cover||b.poster){let xt=ht("img");b.cover?x.push(xt.src=URL.createObjectURL(b.cover)):Ki(xt,b.poster+".png").then(pe=>{pe&&x.push(pe)}).catch(()=>{}),xt.alt="",K.append(xt)}else K.innerHTML=ie("video");b.frames&&K.append(ht("small",wt(b.frames)));let $=ht("div",null,"projectInfo"),Y=ht("strong",L);Y.title=L,$.append(Y,ht("small",O));let st=ht("div",null,"projectTools");return z.append(K,$,st),{card:z,info:$,tools:st}}let Q=b=>[vn[b.aspect],b.clips+(b.clips===1?" clip":" clips"),bn.format(b.updated)].join("  \xB7  ");async function Z(b){let L=await Ve(b.id);if(!L.length)throw Error("No saved versions found.");w(),G("createProject").hidden=G("projectNav").hidden=!0,G("versionNav").hidden=!1,g.classList.add("showingHistory"),G("versionName").textContent=b.name,G("projectsTitle").textContent="Version history",h.replaceChildren(ht("p","Studio keeps the latest save, up to "+fi+" recent edits, and any pinned checkpoints (including your first cut). Restoring opens a separate project."));for(let[O,z]of L.entries()){let K=Be(z),$=ir(z,L[O+1]),{card:Y,info:st,tools:xt}=B(K,"v"+K.revision+" \xB7 "+$,K.name+"  \xB7  "+wt(K.frames)+"  \xB7  "+Q(K));Y.classList.add("versionRow"),z.checkpoint&&st.append(ht("span","Pinned \xB7 "+z.checkpoint,"projectBadge")),xt.append(E(z.checkpoint?"Unpin":"Keep",async()=>{await or(z.id,z.revision,z.checkpoint?"":$),await Z(b)}),K.revision===b.revision?ht("span","Latest","projectBadge"):E("Restore copy",()=>R({...z.project,name:jr(K.name," \xB7 Restored")}),"history")),h.append(Y)}h.scrollTop=0}function D(b=null){A=b,G("createProject").hidden=!1,G("newName").value=b?jr(b.name," \xB7 Copy"):"Untitled film",G("create").textContent=b?"Duplicate":"Create",G("newName").focus(),G("newName").select()}async function o(b,L=!1){L&&!confirm("Permanently delete \u201C"+b.name+"\u201D and all its saved versions from this browser? Media used by other projects will stay.")||(await hr(b,L),await j())}function v(b){h.replaceChildren(ht("p","These timelines are on this Mac. Open a copy to edit in this browser. The original film and project file stay unchanged."));for(let L of f){if(!(L.title+" "+L.edition).toLowerCase().includes(b))continue;let{card:O,tools:z}=B(L,L.title,L.edition);z.append(E("Open as copy",async()=>{k("Reading "+L.edition+" from this Mac\u2026"),await R(await Ye(L.edit))},"duplicate","openRow")),h.append(O)}h.childElementCount===1&&h.append(ht("p","No films match your search.","noProjects"))}function T(){g.classList.remove("showingHistory"),w(),G("projectNav").hidden=!1,G("versionNav").hidden=G("createProject").hidden=!0,G("projectsTitle").textContent="Projects";let b=P==="archived";G("localFilms").hidden=!f.length;for(let O of["recent","archived","localFilms"])G(O).setAttribute("aria-pressed",String(P===O));let L=G("findProject").value.trim().toLowerCase();if(h.replaceChildren(),h.scrollTop=0,P==="localFilms")return v(L);for(let O of m){if(O.archived!==b||!O.name.toLowerCase().includes(L))continue;let{card:z,info:K,tools:$}=B(O,O.name,Q(O)),Y=Ge(O,r());O.recovered&&K.append(ht("span","Recovered copy","projectBadge")),b?$.append(E("Unarchive",()=>o(O)),I("Delete permanently","remove",()=>o(O,!0))):(Y?(z.classList.add("editing"),$.append(ht("span","Editing","projectBadge"),I("Rename project","edit",()=>{g.close(),l()}))):$.append(E("Open",async()=>{let st=await ce(O.id);await R(st?.project,st?.row)},null,"openRow")),$.append(I("Duplicate project","duplicate",()=>D(O))),$.append(E("Versions",()=>Z(O),"history")),Y||$.append(I("Archive project","archive",()=>o(O)))),h.append(z)}h.childElementCount||h.append(ht("p",L?"No projects match your search.":b?"Archived projects appear here. You can bring them back any time.":"Create a project or open a .studio24 file to get started.","noProjects")),h.scrollTop=0}async function j(){m=(await qe()).sort((b,L)=>L.updated-b.updated),T()}async function N(){let b=G("storageInfo");if(b){b.textContent="";try{let L=await navigator.storage?.estimate?.(),O=await navigator.storage?.persisted?.();if(!L||!Number.isFinite(L.usage))return;let z=(L.usage/(1024*1024)).toFixed(L.usage<10*1024*1024?1:0);b.textContent="Browser storage: "+z+" MB used \xB7 "+(O?"Protected from automatic cleanup.":"Best-effort (some browsers clear inactive sites after 7 days \u2014 download a .studio24 backup for important work).")}catch{}}}let W=(b=!1,L="")=>M(async()=>{e(),P="recent",G("findProject").value="",G("backupName").textContent=G("name").value,G("archive").title="Download "+G("name").value+".studio24",y(L),m=[],T(),h.replaceChildren(ht("p","Opening projects\u2026")),g.showModal(),N();try{await a()}catch{y("Unsaved changes. Download a backup or retry before switching projects.",!0)}f=[],t&&et()&&(f=await it("/api/films").then(O=>O.filter(z=>z.edit)).catch(()=>[])),await j(),b?D():f.length&&!m.length&&!L&&(P="localFilms",T())})();G("projects").onclick=()=>W(),G("closeProjects").onclick=()=>{C||g.close()},g.oncancel=b=>{C&&b.preventDefault()},g.onclose=()=>{w(),h.replaceChildren(),m=[],A=null};for(let b of["recent","archived","localFilms"])G(b).onclick=M(async()=>{P=b,G("findProject").value="",await j()});return G("allProjects").onclick=G("recent").onclick,G("findProject").oninput=T,G("new").onclick=()=>D(),G("cancelCreate").onclick=()=>{G("createProject").hidden=!0},G("createProject").onsubmit=M(async()=>{let b=G("newName").value.trim();if(!b)throw Error("Enter a project name.");let L=A?(await ce(A.id))?.project:Yt();if(!L)throw Error("The original project is unavailable.");await R({...L,name:b})}),G("retrySave").onclick=M(async()=>{await n(),y(),await j()}),G("demo").onclick=M(()=>R(_e())),G("archive").onclick=M(()=>{c(),g.close()}),G("readProject").onclick=()=>G("projectFile").click(),G("projectFile").onchange=M(async()=>{let b=G("projectFile").files[0];G("projectFile").value="",b&&await R(await mi(b))}),{show:W,progress:k}}Ot();St();St();function kn(t,e){let r=t.getChannelData(0),a=t.sampleRate;function n(c){let l=Math.round((e+c/24)*a),g=Math.round(a*.065),h=0;for(let x=l;x<Math.min(r.length,l+g);x+=4)x>=0&&(h+=r[x]**2);return Math.sqrt(h/g)}let i=new Map;return c=>(i.has(c)||i.set(c,Math.min(1,12*Math.max(0,n(c)-n(c-2)))),i.get(c))}function Ar(t,e,r,{lead:a=0,bpm:n=t.bpm,pace:i="story"}={}){if(!r||r.duration<=t.offset)throw Error("Add a soundtrack first.");if(!(n>=40&&n<=240))throw Error("Check the tempo.");let c=Math.ceil((r.duration-t.offset)*24-1e-5),l=Math.round(a*24),g=new Map,h=t.clips.filter(C=>!C.skip).map(C=>{let k=t.cast?.find(M=>M.seed===C.actor);if(!k||k.takes.includes(C.id))return C;let w=k.takes.filter(M=>e.has(M));if(!w.length)throw Error("Approve a reference for "+k.name+".");let y=g.get(C.actor)||0;return g.set(C.actor,y+1),{...C,id:w[y%w.length],in:0}});if(!h.length)throw Error("Include at least one shot.");if(l<0||l>=c)throw Error("Set the first beat inside the song.");let x=1440/n,m=kn(r,t.offset),f=[],P=C=>e.get(C.id).still?1440:e.get(C.id).frames-C.in,A=[];for(let C=0;C<h.length;C++){let k=h[C].pin;if(C===0||k!=null){let w=k==null?0:Math.round(k*24);if(!C&&w!==0||w<0||w>=c||!Number.isFinite(w)||C&&w<=A.at(-1).frame)throw Error("Check pin order at shot "+(C+1)+". The first shot must start at zero.");A.push({i:C,frame:w})}}A.push({i:h.length,frame:c});for(let C=1;C<A.length;C++){let{i:k,frame:w}=A[C-1],y=A[C].frame,M=y-w,E=h.slice(k,A[C].i);if(M<E.length)throw Error("Too many shots between pins.");let I=E.slice(),R=I.reduce((o,v)=>o+P(v),0),B=x*({story:8,flow:4,fast:2}[i]||8),Q=i==="story"?I.length:Math.max(I.length,Math.round(M/B)),Z=0;for(;R<M||I.length<Q;){if(I.length>2e3)throw Error("Use longer footage or a shorter song.");let o=E[Z++%E.length];if(P(o)<1)throw Error("A source is too short.");I.push({...o,pin:null}),R+=P(o)}let D=w;for(let o=0;o<I.length;o++){let v=I[o],T=P(v),j=I.length-o;R-=T;let N=(y-D)/j,W=Math.max(1,Math.min(T,Math.floor(N*.48))),b=Math.max(D+W,y-R),L=Math.min(y-(j-1),D+T),O=D+N;if(L<b)throw Error("Not enough footage between pins.");let z=at(Math.round(O),b,L);if(j>1){let K=1/0;for(let $=Math.ceil((b-l-.49)/x);$<=(L-l+.49)/x;$++){let Y=Math.round(l+$*x);if(Y<b||Y>L)continue;let st=Math.abs(Y-O)/Math.max(1,N)-m(Y)*.32-($%4===0?.11:$%2===0?.055:0);st<K&&(K=st,z=Y)}}else z=y;f.push({...v,frames:z-D,volume:0}),D=z}}if(gt(f)!==c)throw Error("Could not fit the soundtrack.");return f}ti();var F=t=>document.getElementById(t),Dr=t=>wt(Math.round(t*24)),Sn=(t,e)=>{let r=document.createElement("a");r.href=URL.createObjectURL(t),r.download=e,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),3e4)};function zr({project:t,assets:e,music:r,stop:a,change:n,desktop:i,toast:c}){let l=document.createElement("dialog");l.id="maker",l.setAttribute("aria-label","Music video studio"),l.innerHTML=`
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
 <div class="mfoot"><span id="makerStatus" role="status"></span><button id="saveSetup">Save</button><button id="createCut" class="primary">Make music video</button></div>`,document.body.append(l);let g=!1,h,x,m=!1,f=-1,P="make",A,C=o=>F("makerStatus").textContent=o;function k(o){g=o;for(let v of l.children)v.inert=o}l.oncancel=o=>{g&&o.preventDefault()},F("dismiss").onclick=()=>l.close();function w(o){o==="make"&&M();for(let v of["make","cast","sync"])F(v+"View").hidden=o!==v,F(v+"Page").classList.toggle("chosen",v===o);F("createCut").hidden=o!=="make",F("saveSetup").textContent=o==="make"?"Save settings":"Save & close",F("formBody").scrollTop=0,P=o,C(o==="cast"?"Cast choices stay with this project.":o==="sync"?"Review timing before export.":"No GPU required.")}for(let o of["make","cast","sync"])F(o+"Page").onclick=()=>w(o);function y(){let o=h.clips.filter(T=>!T.skip);F("montage").replaceChildren();let v=Math.min(o.length,5);for(let T=0;T<v;T++){let j=new Image;j.src=e.get(o[Math.round(T*(o.length-1)/Math.max(1,v-1))].id).thumb,j.alt="",F("montage").append(j)}F("overview").textContent=(x?x.name+"  \xB7  "+Dr(x.audio.duration-h.offset):"Add a soundtrack in Media")+"  /  "+o.length+" shots  /  "+h.cast.length+" characters",F("createCut").disabled=!o.length||!x}function M(){F("cueRows").replaceChildren(),h.clips.forEach((o,v)=>{let T=e.get(o.id),j=document.createElement("div");j.className="mline mshot",j.innerHTML='<input type="checkbox" aria-label="Include shot"><img alt=""><span></span><input type="number" min="0" step="0.001" placeholder="Auto" aria-label="Pin time">';let[N,W]=j.querySelectorAll("input");if(N.checked=!o.skip,W.value=o.pin??"",W.disabled=!!o.skip,j.querySelector("span").textContent=v+1+" \xB7 "+T.name,j.querySelector("img").src=T.thumb,W.oninput=()=>o.pin=W.value===""?null:Number(W.value),N.onchange=()=>{o.skip=!N.checked,W.disabled=o.skip,y()},h.cast.length){let b=document.createElement("select");b.ariaLabel="Character for shot "+(v+1),b.append(new Option("Keep take",""),...h.cast.map(L=>new Option(L.name,L.seed))),b.value=o.actor??"",b.onchange=()=>o.actor=b.value===""?null:Number(b.value),j.insertBefore(b,W)}F("cueRows").append(j)})}function E(){let o=h.cast[f];if(F("roleEditor").hidden=!o,F("roles").hidden=!h.cast.length,F("roles").replaceChildren(...h.cast.map((T,j)=>new Option(T.name||"New character",j))),F("roles").value=f,!o)return;F("roleName").value=o.name,F("traits").value=o.description,F("reference").replaceChildren(...h.library.map(T=>new Option(e.get(T).name,T))),F("reference").value=o.reference,F("hero").src=e.get(o.reference).thumb,F("casting").replaceChildren();let v=()=>F("castCount").textContent=o.takes.length+" approved takes \xB7 Seed "+o.seed;v();for(let T of h.library){let j=e.get(T),N=document.createElement("button");N.className="castTake",N.title=j.name,N.innerHTML='<img alt=""><span></span>',N.querySelector("img").src=j.thumb,N.querySelector("span").textContent=j.name,N.setAttribute("aria-pressed",o.takes.includes(T)),N.onclick=()=>{if(T===o.reference)return C("Choose another reference before removing this take.");o.takes.includes(T)?o.takes=o.takes.filter(W=>W!==T):o.takes.push(T),N.setAttribute("aria-pressed",o.takes.includes(T)),v()},F("casting").append(N)}}F("roles").onchange=()=>{f=+F("roles").value,E()},F("newRole").onclick=()=>{if(!h.library.length)return C("Import a video or photo first.");if(h.cast.length>=12)return C("This project supports twelve characters.");let o=h.library[0];h.cast.push({name:"",description:"",seed:crypto.getRandomValues(new Uint32Array(1))[0],reference:o,takes:[o]}),f=h.cast.length-1,E(),y(),F("roleName").focus()},F("roleName").oninput=()=>{h.cast[f].name=F("roleName").value,F("roles").selectedOptions[0].textContent=F("roleName").value},F("traits").oninput=()=>h.cast[f].description=F("traits").value,F("reference").onchange=()=>{let o=h.cast[f];o.takes.length===1&&o.takes[0]===o.reference&&(o.takes=[]),o.reference=F("reference").value,o.takes.includes(o.reference)||o.takes.push(o.reference),E()},F("forgetRole").onclick=()=>{h.cast.splice(f,1),f=h.cast.length-1,E(),y()};let I=()=>{if(h.lead=+F("lead").value,h.bpm=+F("tempo").value,h.pace=F("pace").value,h.delay=+F("delay").value,h.style=F("subStyle").value,!Number.isFinite(h.delay)||Math.abs(h.delay)>60)throw Error("Check the subtitle shift.")};function R(){F("subtitle").disabled=F("clearLines").disabled=!h.lyrics.length,F("phrases").replaceChildren(),h.lyrics.forEach((o,v)=>{let T=document.createElement("div");T.className="mline phrase",T.innerHTML='<input type="number" min="0" step="0.01" aria-label="Start seconds"><input aria-label="Line" maxlength="500"><input type="number" min="0" step="0.01" aria-label="End seconds"><button class="ghost" title="Remove line">\u2715</button>';let[j,N,W]=T.querySelectorAll("input");j.value=o.a,W.value=o.b,N.value=o.text,N.oninput=()=>{o.text=N.value,delete o.words},j.onchange=()=>{o.a=+j.value,delete o.words},W.onchange=()=>{o.b=+W.value,delete o.words},T.querySelector("button").onclick=()=>{h.lyrics.splice(v,1),R()},F("phrases").append(T)})}async function B(){if(!x)throw Error("Choose a soundtrack first.");let o=F("script").value.trim(),v=o.startsWith("[");if(!v&&!m)throw Error("Use timed [mm:ss.xx] lines or the desktop speech engine.");C(v?"Reading timings\u2026":"Listening locally\u2026");let T=v?Or(o,x.audio.duration):Nr(o,await Ur(x.audio));if(T.length)C(T.length+" lines synced. Review the timing below.");else{if(h.lyrics.length)throw Error("No matching vocals. Existing captions kept.");C("No matching vocals. The soundtrack will play without captions.")}h.lyrics=T,h.script=o,A=!1,R()}F("scan").onclick=async()=>{k(!0);try{await B()}catch(o){C(o.message)}finally{k(!1)}},F("clearLines").onclick=()=>{h.lyrics=[],h.script="",F("script").value="",A=!1,R()},F("script").oninput=()=>{A=!0},F("subtitle").onclick=()=>{try{I(),Q(),Sn(new Blob([Fr(h,x.audio.duration-h.offset)],{type:"text/plain"}),h.name+".srt")}catch(o){C(o.message)}};function Q(){if(h.cast.some(o=>!o.name.trim()||!o.description.trim()))throw Error("Give each character a name and description.");if(h.lyrics.some((o,v)=>!o.text.trim()||o.a<0||o.a>=o.b||v&&o.a<h.lyrics[v-1].b))throw Error("Check the caption times and remove overlaps.")}async function Z(o){k(!0);try{I(),A&&await B(),Q(),o&&(h.clips=Ar(h,e,x.audio,{bpm:h.bpm,lead:h.lead,pace:h.pace}),h.volume=100),n(h,o),l.close(),c(o?"Music video ready \xB7 "+h.clips.length+" shots \xB7 "+Dr(gt(h.clips)/24):"Project settings saved.")}catch(v){C(v.message)}finally{k(!1)}}F("saveSetup").onclick=()=>Z(!1),F("createCut").onclick=()=>Z(!0);async function D(o){a(),h=structuredClone(t()),x=r(),h.cast??=[],h.lyrics??=[],A=!1,F("lead").value=h.lead??Math.max(0,h.phase||0),F("tempo").value=h.bpm,F("pace").value=h.pace||"story",F("cueList").open=!1,F("script").value=h.script||"",F("delay").value=h.delay||0,F("subStyle").value=h.style||"follow",y(),f=h.cast.length-1,E(),R(),w(o),m=!1,F("speechNote").textContent="Timed lyrics work offline. Paste one [mm:ss.xx] line per phrase. For automatic English word timing, connect this computer in Connections.",l.showModal(),i&&et()&&(m=await it("/api/vocals").then(v=>!!v.available).catch(()=>!1),F("speechNote").textContent=m?"Local English vocal sync \xB7 Match supplied lines to recorded words, or leave blank for automatic transcription. Instrumentals can stay caption-free.":"Run Install vocal sync.command for local English transcription, or paste timed [mm:ss.xx] lines.")}F("openMaker").onclick=()=>D("make"),F("castButton").onclick=()=>D("cast"),F("lyricButton").onclick=()=>D("sync")}ti();St();He();var d=t=>document.getElementById(t),yt=d("monitor"),Ae=!0,It=matchMedia("(max-width: 740px), (max-height: 590px) and (pointer: coarse)"),Ie=t=>{d("workspace").dataset.mobilePane=t;for(let e of document.querySelectorAll(".mobileTabs button"))e.setAttribute("aria-pressed",String(e.dataset.pane===t))},tt=new Map,de=new Map,qt=[],Ue=[],S=Yt(),X=0,_=0,Qt=1,Vt=!1,Rt=null,ei,Pi,Hr,qr,zt=Promise.resolve(),Ti=0,Ht=!1,_t=!1,je=!1,At=null,ii=!1,Vr=!1,Le=0;function Ln(){Vr||(Vr=!0,navigator.storage?.persist?.().catch(()=>{}))}var mt=()=>S.clips[X],kt=()=>de.get(S.sound),rt=()=>gt(S.clips),re=t=>gt(S.clips.slice(0,t));function ft(t){d("toast").textContent=t,d("toast").hidden=!1,clearTimeout(qr),qr=setTimeout(()=>d("toast").hidden=!0,4500)}window.onunhandledrejection=t=>ft(t.reason?.message||"Could not complete this action.");window.addEventListener("error",t=>{t.error?.message&&ft(t.error.message)});function Lt(){let t=d("saved");t.classList.toggle("warning",_t),t.textContent=_t?"Unsaved \xB7 Open Projects":je?"Saving\u2026":At?"Saved in this browser":"Not saved yet",t.title=_t?"Open Projects to retry or download a backup.":At?"Version "+At.revision+" \xB7 "+new Date(At.updated).toLocaleString():""}var _r=(t,e)=>e.get(t.clips[0]?.id??t.library[0])?.cover||null;function Ne(){let t=++Ti,e=structuredClone(S),r=_r(e,tt);return je=!0,Lt(),zt=zt.catch(()=>{}).then(async()=>{let a=await gi(e,At,ui,r);At=a.row,a.conflict&&ft("Another tab changed this project. Your edit was saved as a recovered copy.")}),zt.then(()=>{t===Ti&&(je=_t=!1,Lt(),Ln())},()=>{t===Ti&&(je=!1,_t=!0,Lt(),ft("Could not save locally. Open Projects to retry or save a file with media."))}),zt}var ne;async function Qr(t){ot(),_t?await Ne():await zt,ne??=await Pr({hub:e=>Oe(e),back:async({take:e,project:r,section:a})=>{if(e){let n=await it("/files/"+e+".mp4");await ri([new File([n],"Take "+e.slice(0,6)+".mp4",{type:"video/mp4"})])}r&&await fe(await Ye(r),null,!0),a==="#projects"&&await ae.show()}}),await ne.open(t)}document.querySelector("header a.brand")?.addEventListener("click",t=>{t.preventDefault(),ot(),(_t?Ne():zt).then(()=>location.assign("/")).catch(()=>ft("Save your project before leaving. Open Projects to retry or download a copy."))});var Oe=Cr({desktop:Ae,onOpen:()=>{ot(),ne?.pause()},people:()=>S.cast||[],getReference:t=>tt.get(t),aspect:()=>ne?.visible()?ne.aspect():S.aspect,onAdd:Qr});d("desk").hidden=!1;d("desk").onclick=()=>Qr();d("direct").insertAdjacentHTML("afterbegin",Me);d("links").insertAdjacentHTML("afterbegin",Se);d("direct").onclick=()=>Oe();d("links").onclick=()=>Oe(!0);function Pn(){ot(),qt.push({p:structuredClone(S),selected:X,head:_}),qt.length>40&&qt.shift(),Ue.length=0}function Wr(t,e){t.length&&(ot(),e.push({p:S,selected:X,head:_}),{p:S,selected:X,head:_}=t.pop(),Gt(),Ne())}d("undo").onclick=()=>Wr(qt,Ue);d("redo").onclick=()=>Wr(Ue,qt);function ct(t,e=!1){Pn();try{t()}catch(r){throw{p:S,selected:X,head:_}=qt.pop(),Gt(),r}ii=!1,e&&(_=re(X)),Gt(),Ne()}var Pe=0,ji=!1,Jr=()=>ji?ei.currentTime:performance.now()/1e3;function ot(){++Pe,Vt=!1,Rt?.pause(),Rt=null,Pi?.(),Pi=null,d("play").innerHTML=ie("play"),d("play").ariaLabel="Play"}function jn(){let t=ut(S.clips,_);if(!t)return Zt(yt,null);let{clip:e,local:r}=t,a=tt.get(e.id),n=a.el;if(Rt&&Rt!==n&&(Rt.pause(),Rt=null),!a.still){let i=(e.in+r)/24;if((Rt!==n||!Vt||Math.abs(n.currentTime-i)>.12)&&Math.abs(n.currentTime-i)>.006&&(n.onseeked=()=>{!Vt&&ut(S.clips,_)?.clip===e&&(Zt(yt,n,e),se(yt,S,_))},n.currentTime=i),Vt&&Rt!==n&&(Rt=n,n.play().catch(()=>{})),n.readyState<2)return}Zt(yt,n,e),se(yt,S,_)}function Wt(){let t=wt(_),e=rt();d("current").textContent=t;let r=d("ruler");r.setAttribute("aria-valuemax",String(e)),r.setAttribute("aria-valuenow",String(_)),r.setAttribute("aria-valuetext",t);let a=5+_/Math.max(1,e)*(d("timeline").clientWidth-10);d("head").style.left=a+"px";let n=d("scroll");Vt&&(a>n.scrollLeft+n.clientWidth-8||a<n.scrollLeft)&&(n.scrollLeft=Math.max(0,a-40)),d("split").disabled=!ut(S.clips,_)?.local||_>=e,jn()}function Kr(){if(!Vt)return;let t=Math.floor((Jr()-Hr)*24);if(t>=rt()){_=rt(),ot(),Wt();return}if(t!==_){let e=ut(S.clips,t)?.index;_=t,e!==void 0&&e!==X&&(X=e,Ui(),Ii()),Wt()}requestAnimationFrame(Kr)}async function Xr(){if(Vt){ot();return}if(!rt()||Ht)return;let t=++Pe;_>=rt()&&(_=0);let e=ve(S,tt,kt()?.audio);ji=e.length>0;try{if(ji){let r=window.AudioContext||window.webkitAudioContext;if(!r)throw Error("Audio playback is not supported in this browser.");if(ei??=new r,await ei.resume(),t!==Pe||Ht)return;Pi=pi(ei,e,_/24)}if(t!==Pe||Ht)return;Vt=!0,Hr=Jr()-_/24,d("play").innerHTML=ie("pause"),d("play").ariaLabel="Pause",Wt(),requestAnimationFrame(Kr)}catch(r){t===Pe&&(ot(),ft(r.message||"Could not start playback. Tap Play to retry."))}}d("play").onclick=yt.onclick=Xr;var Bt=d("screen");function Ri(t){Bt.classList.toggle("expanded",t),document.body.classList.toggle("preview-expanded",t),d("exitPreview").hidden=!t&&document.fullscreenElement!==Bt}async function Ai(){document.fullscreenElement===Bt&&await document.exitFullscreen().catch(()=>{}),Ri(!1)}d("exitPreview").onclick=Ai;d("full").onclick=async()=>{if(document.fullscreenElement===Bt||Bt.classList.contains("expanded"))return Ai();if(Bt.requestFullscreen&&document.fullscreenEnabled)try{await Bt.requestFullscreen(),d("exitPreview").hidden=!1;return}catch{}Ri(!0)};document.addEventListener("fullscreenchange",()=>{document.fullscreenElement||Ri(!1)});document.addEventListener("visibilitychange",()=>{document.hidden&&ot()});function Ct(t){d("clipPanel").hidden=t,d("soundPanel").hidden=!t,d("clipTab").classList.toggle("active",!t),d("soundTab").classList.toggle("active",t),d("inspector").scrollTop=0,d("workspace").dataset.mobilePane!=="media"&&Ie(t?"music":"clip")}d("clipTab").onclick=()=>Ct(!1);d("soundTab").onclick=()=>Ct(!0);for(let t of document.querySelectorAll(".mobileTabs button"))t.onclick=()=>{let e=t.dataset.pane;Ie(e),e!=="media"&&Ct(e==="music")};function ge(t,e=re(t)){ot(),X=at(t,0,Math.max(0,S.clips.length-1)),_=at(e,0,rt()),Ct(!1),Ui(),Ii(),Wt()}d("back").onclick=()=>{let t=ut(S.clips,_);t&&ge(t.local>5?t.index:Math.max(0,t.index-1))};d("next").onclick=()=>{let t=ut(S.clips,_);t&&t.index<S.clips.length-1&&ge(t.index+1)};var Re=()=>Math.max(1,d("timeline").clientWidth-10);function Fe(t){return at(Math.round((t.clientX-d("timeline").getBoundingClientRect().left-5)*rt()/Re()),0,rt())}d("ruler").onpointerdown=t=>{ot(),d("ruler").setPointerCapture(t.pointerId),_=Fe(t),Wt()};d("ruler").onpointermove=t=>{d("ruler").hasPointerCapture(t.pointerId)&&(_=Fe(t),Wt())};d("ruler").onpointerup=t=>{let e=Fe(t);ge(ut(S.clips,e)?.index||0,e)};d("ruler").onkeydown=t=>{if(!rt())return;let e=null,r=t.shiftKey?24:1;if(t.key==="ArrowLeft"?e=_-r:t.key==="ArrowRight"?e=_+r:t.key==="PageDown"?e=_+24:t.key==="PageUp"?e=_-24:t.key==="Home"?e=0:t.key==="End"&&(e=rt()),e===null)return;t.preventDefault(),t.stopPropagation();let a=at(e,0,rt());ge(ut(S.clips,a)?.index||0,a)};function Rn(){let t=kt(),e=d("waveform"),r=e.getContext("2d");if(d("trackLabel").textContent=t?t.name+"   \xB7   "+S.bpm+" BPM":"+ Add music",e.width=Math.min(9200,Re()*1.5),e.height=90,e.style.width="100%",!t)return;let a=t.audio.getChannelData(0),n=t.audio.sampleRate,i=n*(rt()/24||t.audio.duration)/e.width;r.fillStyle="#53bd9f";let c=e.width;for(let l=0;l<c;l+=3){let g=Math.floor(S.offset*n+l*i);if(g>=a.length)break;let h=0;for(let m=0;m<i*3&&g+m<a.length;m+=Math.max(1,Math.floor(i/36)))h=Math.max(h,Math.abs(a[g+m]));let x=at(h*50,1,43);r.fillRect(l,45-x,2,2*x)}}d("wave").onclick=t=>{if(!kt())return d("audioFile").click();ot(),Ct(!0),It.matches&&Ie("music"),_=Fe(t),Wt()};function Ii(){[...d("clips").children].forEach((t,e)=>t.classList.toggle("chosen",X===e)),d("moveEarlier").disabled=!mt()||X===0,d("moveLater").disabled=!mt()||X>=S.clips.length-1}function De(){d("timeline").style.width=Qt*100+"%";let t=rt()||192,e=1;for(;t/24/e*74>Re();)e*=2;let r=d("ruler");r.replaceChildren(),r.style.setProperty("--tick",Re()*24*e/t/4+"px");for(let a=0;a<t/24&&!(a&&Re()*(1-a*24/t)<35);a+=e){let n=document.createElement("span");n.style.left=a*24/t*100+"%",n.textContent=wt(a*24).slice(0,5),r.append(n)}d("clips").replaceChildren(),S.clips.forEach((a,n)=>{let i=tt.get(a.id),c=document.createElement("button"),l=document.createElement("span");c.style.width=a.frames/t*100+"%",c.style.backgroundImage='url("'+i.thumb+'")';let g=(S.cast||[]).filter(h=>h.takes.includes(a.id)).map(h=>h.name);g.length&&c.classList.add("marked"),c.title=(g.length?g.join(", ")+" \xB7 ":"")+i.name+" \xB7 "+wt(a.frames)+" \xB7 Drag to reorder",l.textContent=String(n+1).padStart(2,"0")+"  "+(g.length?g.join(" / "):i.name),c.append(l),c.draggable=!0,c.onclick=h=>{ge(n,h.detail?at(Fe(h),re(n),re(n)+a.frames-1):re(n)),It.matches&&Ie("clip")},c.ondragstart=h=>{ot(),h.dataTransfer.setData("text/clip",String(n)),h.dataTransfer.effectAllowed="move"},c.ondragover=h=>{h.dataTransfer.types.includes("text/clip")&&(h.preventDefault(),c.classList.add("over"))},c.ondragleave=()=>c.classList.remove("over"),c.ondrop=h=>{c.classList.remove("over");let x=h.dataTransfer.getData("text/clip");if(!x)return;h.preventDefault();let m=+x;!Number.isInteger(m)||!S.clips[m]||m===n||ct(()=>{S.clips.splice(n,0,S.clips.splice(m,1)[0]),X=n},!0)},d("clips").append(c)}),Ii(),Rn(),Wt()}new ResizeObserver(()=>{Ht||De()}).observe(d("scroll"));d("plus").onclick=()=>{Qt=Math.min(16,Qt*2),De()};d("minus").onclick=()=>{Qt=Math.max(1,Qt/2),De()};d("fit").onclick=()=>{Qt=1,De()};function $r(t){let e=X+t;!mt()||e<0||e>=S.clips.length||ct(()=>{S.clips.splice(e,0,S.clips.splice(X,1)[0]),X=e},!0)}d("moveEarlier").onclick=()=>$r(-1);d("moveLater").onclick=()=>$r(1);function Ui(){let t=mt(),e=tt.get(t?.id);if(d("clipName").textContent=e?.name||"Choose a clip",d("details").disabled=!t,t){d("trim").disabled=e.still,d("trim").max=(e.frames-1)/24,d("trim").value=+(t.in/24).toFixed(3),d("len").max=e.still?60:(e.frames-t.in)/24,d("len").value=+(t.frames/24).toFixed(3),d("caption").value=t.text,d("positionLabel").hidden=!t.text,d("position").value=t.align,d("look").value=t.grade;for(let n of["zoom","pan","tilt"])d(n).value=t[n];d("zoomValue").textContent=t.zoom+"%";let a=yt.width/yt.height;d("panLabel").hidden=t.zoom===100&&e.w/e.h<=a,d("tiltLabel").hidden=t.zoom===100&&e.w/e.h>=a,d("clipVolumeLabel").hidden=!e.audio,d("clipVolume").value=t.volume,d("clipVolumeValue").textContent=t.volume+"%"}let r=kt();if(d("musicName").textContent=r?.name||"No music selected",d("musicFields").hidden=!r,r){for(let n of["volume","offset","bpm","beats"])d(n).value=S[n];d("offset").max=Math.max(0,r.audio.duration-.1),d("volumeValue").textContent=S.volume+"%";let a=r.audio.duration-S.offset-rt()/24;d("musicInfo").textContent=(a<-.04?"Music ends "+(-a).toFixed(1)+"s before the last frame. ":"")+"Cut to beat aligns cuts to the beat grid (it may extend trimmed clips up to their source end). Music stays at its original speed."}}function Gt(){_=at(_,0,rt()),d("name").value=S.name,d("undo").disabled=!qt.length,d("redo").disabled=!Ue.length,d("duplicate").disabled=d("remove").disabled=d("export").disabled=d("play").disabled=!rt(),d("empty").hidden=!!rt(),d("fresh").hidden=!1,d("dropHint").hidden=S.library.length>0,d("quickDemo").hidden=S.library.length>0||!!kt(),d("ratio").value=S.aspect,[yt.width,yt.height]=ye(S.aspect,It.matches?540:720),d("duration").textContent=wt(rt()),d("total").textContent=S.library.length,d("stats").textContent=S.clips.length+" clips   /   24 fps",d("assets").replaceChildren();for(let t of S.library){let e=tt.get(t),r=document.createElement("button");r.className="thumb",r.title="Add "+e.name,r.innerHTML='<span><img alt=""><em></em><b>+</b></span><small></small>',r.querySelector("img").src=e.thumb,r.querySelector("em").textContent=e.still?"Still":wt(e.frames).slice(0,5),r.querySelector("small").textContent=e.name,r.onclick=()=>{Ct(!1),ct(()=>{X=S.clips.length,S.clips.push(ke(e))},!0)},d("assets").append(r)}d("song").lastChild.textContent=kt()?"Replace music":"Add soundtrack",Ui(),De()}d("split").onclick=()=>{ct(()=>X=Zi(S.clips,_)),Ct(!1)};d("duplicate").onclick=()=>ct(()=>{S.clips.splice(X+1,0,{...mt(),pin:null}),X++},!0);d("remove").onclick=()=>ct(()=>{S.clips.splice(X,1),X=Math.max(0,Math.min(X,S.clips.length-1))},!0);d("ratio").onchange=()=>ct(()=>S.aspect=d("ratio").value);d("reset").onclick=()=>ct(()=>S.clips[X]=ke(tt.get(mt().id)),!0);d("name").onchange=()=>ct(()=>S.name=d("name").value.trim()||"Untitled film");d("trim").onchange=()=>ct(()=>{let t=mt(),e=tt.get(t.id);t.in=at(Math.round(+d("trim").value*24),0,e.frames-1),t.frames=Math.min(t.frames,e.frames-t.in)},!0);d("len").onchange=()=>ct(()=>{let t=mt(),e=tt.get(t.id);t.frames=at(Math.round(+d("len").value*24),1,e.still?1440:e.frames-t.in)},!0);for(let[t,e]of[["look","grade"],["position","align"],["zoom","zoom"],["pan","pan"],["tilt","tilt"],["clipVolume","volume"],["caption","text"]]){let r=d(t);(r.type==="range"||t==="caption")&&(r.oninput=()=>{ot(),ut(S.clips,_)?.index!==X&&(_=re(X)),Zt(yt,tt.get(mt().id).el,{...mt(),[e]:t==="caption"?r.value:+r.value}),se(yt,S,_),t==="caption"&&(d("positionLabel").hidden=!r.value.trim()),d(t+"Value")&&(d(t+"Value").textContent=r.value+"%")}),r.onchange=()=>ct(()=>{mt()[e]=r.type==="range"?+r.value:r.value,ut(S.clips,_)?.index!==X&&(_=re(X))})}for(let t of["offset","volume","bpm","beats"])d(t).onchange=()=>ct(()=>{let e=d(t),r=at(+e.value,+e.min,+e.max)-S.offset;if(S[t]=t==="beats"?+e.value:at(+e.value,+e.min,+e.max),t==="bpm"&&(S.phase=0),t==="offset"){let a=60/S.bpm;S.phase=(S.phase-r)%a,Math.abs(S.phase)>a/2&&(S.phase-=Math.sign(S.phase)*a)}});d("removeMusic").onclick=()=>ct(()=>{S.sound=null,S.lyrics=[],S.script="",S.lead=null,S.delay=0,S.offset=0});d("cutBeat").onclick=d("sync").onclick=()=>{if(Ct(!0),It.matches&&Ie("music"),!kt())return d("audioFile").click();if(!rt())return ft("Add a clip first.");let t=0;try{ct(()=>{let e=Yi(S.clips,tt,S.bpm,S.beats,S.phase);t=e.keptShort||0,S.clips=e,_=0,X=0})}catch(e){return ft(e.message||"Could not align cuts to the beat.")}ft("Cuts aligned to "+S.bpm+" BPM \xB7 up to "+S.beats+" beats per clip"+(t?" ("+t+(t===1?" short clip":" short clips")+" kept as-is)":""))};function Te(t,e){for(let r of t.values())e.get(r.id)!==r&&(r.still||(r.el.pause(),r.el.removeAttribute("src"),r.el.load()),URL.revokeObjectURL(r.url),URL.revokeObjectURL(r.thumb))}async function fe(t,e=null,r=!1,{background:a=!1}={}){let n=++Le,i=new Map,c;try{let l=It.matches?2:4;for(let h=0;h<t.library.length;h+=l){if(a&&n!==Le)return Te(i,tt),!1;d("saved").textContent=(a?"Loading demo ":"Opening ")+Math.min(h+l,t.library.length)+" / "+t.library.length,d("projectDialog").open&&ae.progress(d("saved").textContent+" media files\u2026");let m=(await Promise.allSettled(t.library.slice(h,h+l).map(async f=>i.set(f,tt.get(f)||await Ce(f))))).find(f=>f.status==="rejected");if(m)throw m.reason}if(a&&n!==Le)return Te(i,tt),!1;for(let h of t.clips){let x=i.get(h.id);if(!x||!x.still&&h.in+h.frames>x.frames+1)throw Error("Check the media length for this project.")}if(d("projectDialog").open&&ae.progress("Preparing "+t.name+"\u2026"),c=de.get(t.sound)||await wi(t.sound),a&&n!==Le)return Te(i,tt),!1;let g=_r(t,i);e?await nr(e,g):r&&(e=(await gi(t,null,ui,g)).row)}catch(l){throw Te(i,tt),yi(new Set([...tt.keys(),...de.keys()])),Lt(),l}Te(tt,i),tt.clear(),de.clear();for(let[l,g]of i)tt.set(l,g);return c&&de.set(t.sound,c),yi(new Set([...t.library,t.sound])),S=t,At=e,ii=!1,_=X=0,qt.length=Ue.length=0,Qt=1,d("scroll").scrollLeft=0,Gt(),Ct(!1),Lt(),!0}function Tt(t){Ht=t,d("workspace").inert=t,document.querySelector("header").inert=t}async function ri(t){if(!t.length||Ht)return;Le++,ot(),Tt(!0),d("saved").textContent="Importing\u2026";let e=[],r=[],a=null,n=null;try{for(let i of t)try{let c=Qe(i,i.name);if(i.type.startsWith("audio/")||/\.(wav|aiff|aif|flac|mp3|m4a|ogg)$/i.test(i.name)){if(a){r.push("One soundtrack at a time.");continue}let l=await wi(c);de.set(c,l),a=c,n=tr(l.audio.getChannelData(0),l.audio.sampleRate)}else{let l=await Ce(c);tt.set(c,l),e.push(l)}}catch(c){r.push(c.message)}if(e.length||a){let i=ii&&e.length>0;ct(()=>{i?(S=Yt(),S.name=e[0].name.replace(/\.[^.]+$/,"").trim().slice(0,80)||"Untitled film",At=null,X=0):e.length&&(X=S.clips.length);for(let c of e)S.library.push(c.id),S.clips.push(ke(c));a&&(S.sound=a,S.lyrics=[],S.script="",S.lead=null,S.delay=0,S.phase=n?.phase||0,S.bpm=n?.bpm||120,S.offset=0)},!!e.length),Ct(!!a),a?ft(n?"Estimated "+n.bpm+" BPM. Adjust the tempo before cutting if needed.":"Set the tempo manually before cutting."):e.some(c=>!c.still&&!c.audio)?ft((i?"Started a new project. ":"")+"No playable audio detected on one or more clips. You can add music."):i&&ft("Started a new project with your media. Reopen Afterglow anytime in Projects.")}else d("saved").textContent="Import failed";r.length&&ft(r.join(" "))}finally{Tt(!1)}}d("import").onclick=d("empty").onclick=d("drop").onclick=()=>d("files").click();d("song").onclick=d("replaceMusic").onclick=()=>d("audioFile").click();for(let t of["files","audioFile"])d(t).onchange=e=>{let r=Array.from(e.target.files);e.target.value="",ri(r)};document.ondragover=t=>{t.dataTransfer.types.includes("Files")&&(t.preventDefault(),document.body.classList.add("dragging"))};document.ondragleave=t=>{t.relatedTarget||document.body.classList.remove("dragging")};document.ondrop=t=>{t.preventDefault(),document.body.classList.remove("dragging"),!ne?.visible()&&!document.querySelector("dialog[open]")&&ri(Array.from(t.dataTransfer.files))};function An(){d("name").focus(),d("name").select()}var ae=Rr({desktop:Ae,pause:ot,current:()=>At,ready:()=>zt,retry:Ne,rename:An,switchTo:async(t,e)=>{ot(),Tt(!0);try{await zt.catch(()=>{throw Error("Retry the current save before switching projects.")}),await fe(t,e,!0)}finally{Tt(!1)}},backup:()=>{let t=document.createElement("a");t.href=URL.createObjectURL(We(S,tt,kt()));let e=S.name.replace(/[^\p{L}\p{N} _-]/gu,"").trim().slice(0,80);t.download=(e||"studio24-project")+".studio24",t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),3e4)}});d("fresh").onclick=()=>ae.show(!0);d("quickDemo").onclick=async()=>{await ae.show(),d("projectDialog").open&&d("demo").click()};var xe=d("output"),vt,Li=0;async function Zr(){let t=++Li,e=+d("size").value,r=ve(S,tt,kt()?.audio).length>0;d("render").disabled=!0,d("result").textContent="Checking browser export support\u2026";try{let{checkExportSupport:a}=await Promise.resolve().then(()=>(Ei(),Si)),n=await a(S.aspect,e,r);if(t!==Li||!xe.open||vt)return;d("render").disabled=!n.ok,d("result").textContent=n.ok?It.matches?"720p is recommended on phones. Encoded locally as "+n.format.toUpperCase()+".":"Encoded on this device as "+n.format.toUpperCase()+".":n.message}catch(a){if(t!==Li||!xe.open||vt)return;d("render").disabled=!0,d("result").textContent=a.message||"Could not verify export support in this browser."}}d("size").onchange=()=>{xe.open&&!vt&&Zr()};d("export").onclick=()=>{ot(),d("info").textContent=S.name+" \xB7 "+wt(rt())+" \xB7 24 fps",It.matches&&(d("size").value="720"),d("download").hidden=d("progress").hidden=!0,xe.showModal(),Zr()};d("closeOutput").onclick=()=>xe.close();xe.oncancel=t=>{vt&&t.preventDefault()};d("cancel").onclick=()=>vt?.abort();d("render").onclick=async()=>{if(!vt){vt=new AbortController,d("progress").value=0,d("progress").hidden=d("cancel").hidden=!1,d("closeOutput").disabled=d("size").disabled=d("render").hidden=d("download").hidden=!0,d("result").textContent="Preparing video\u2026";try{let{encode:t}=await Promise.resolve().then(()=>(Ei(),Si)),{blob:e,ext:r}=await t(S,tt,kt()?.audio,+d("size").value,vt.signal,(i,c)=>{d("progress").value=i,d("result").textContent=c.toUpperCase()+" \xB7 "+Math.round(i*100)+"% complete"}),a=d("download");a.href&&URL.revokeObjectURL(a.href),a.href=URL.createObjectURL(e);let n=S.name.replace(/[^\p{L}\p{N} _-]/gu,"").trim().slice(0,80);a.download=(n||"studio24-video")+"."+r,a.hidden=!1,It.matches?a.textContent="Save video":a.click(),d("result").textContent="Ready \xB7 "+r.toUpperCase()+" \xB7 "+(e.size/1e6).toFixed(1)+" MB"}catch(t){d("result").textContent=vt.signal.aborted?"Export canceled.":t.message}finally{vt=null,d("closeOutput").disabled=d("size").disabled=d("render").hidden=!1,d("cancel").hidden=!0}}};document.onkeydown=t=>{if(!ne?.visible()){if(t.key==="Escape"&&Bt.classList.contains("expanded")){Ai();return}if(!(Ht||document.querySelector("dialog[open]")||t.target.matches("input,textarea,select"))){if((t.metaKey||t.ctrlKey)&&t.key.toLowerCase()==="z"){t.preventDefault(),d(t.shiftKey?"redo":"undo").click();return}if(!(t.metaKey||t.altKey||t.ctrlKey)){if(t.code==="Space"){if(t.target.closest('button, a, summary, [role="button"], [role="slider"]'))return;t.preventDefault(),Xr()}if(t.key.toLowerCase()==="s"&&d("split").click(),(t.key==="Delete"||t.key==="Backspace")&&d("remove").click(),t.key==="ArrowLeft"||t.key==="ArrowRight"){t.preventDefault();let e=t.shiftKey?24:1,r=at(_+(t.key==="ArrowLeft"?-e:e),0,rt());ge(ut(S.clips,r)?.index||0,r)}}}}};window.addEventListener("beforeunload",t=>{let e=d("name")===document.activeElement&&d("name").value!==S.name||d("caption")===document.activeElement&&d("caption").value!==mt()?.text;(_t||vt||je||e)&&(t.preventDefault(),t.returnValue=!0)});window.addEventListener("hashchange",()=>{Ht||document.querySelector("dialog[open]:not(#studioHub)")||(location.hash==="#connections"||location.hash==="#director"?Oe(location.hash==="#connections"):location.hash==="#projects"&&!document.querySelector("dialog[open]")&&(history.replaceState(null,"",location.pathname+location.search),ae.show()))});window.addEventListener("studio-storage-blocked",()=>{d("saved").textContent="Close old Studio tabs",ft("Save and close other Studio 24 tabs to finish upgrading your drafts. This tab will continue automatically.")});async function In(){let t=new URLSearchParams(location.search),e=Ae&&t.get("project"),r=Ae&&t.get("take"),a=t.get("demo")==="1",n=/^[a-f0-9-]{36}$/.test(r),i=location.hash,c=i==="#projects",l=i==="#connections"||i==="#director",g="",h=!1;l?(Gt(),Lt(),Tt(!1),Oe(i==="#connections")):Tt(!0);try{let x=await ce();if(e&&/^[a-f0-9-]{36}$/.test(e))try{await fe(await Ye(e),null,!0);return}catch(m){g="Could not import this film. "+m.message}if(a?(Gt(),Lt(),Tt(!1),h=!0):x?await fe(x.project,x.row):l||n||It.matches||navigator.connection?.saveData?await fe(Yt()):(Gt(),Lt(),Tt(!1),h=!0),n){let m=await it("/files/"+r+".mp4"),f=new File([m],"Take "+r.slice(0,6)+".mp4",{type:"video/mp4"});Tt(!1),await ri([f])}}catch(x){g="Could not open the edit. "+x.message+" Try another project or an earlier version.",Gt(),Lt()}finally{Tt(!1),(c||n||e||a)&&history.replaceState(null,"",location.pathname+(l?i:""))}(c||g)&&await ae.show(!1,g),h&&fe(_e(),null,!1,{background:!0}).then(x=>{x&&(ii=!0)}).catch(()=>{Lt()})}zr({project:()=>S,assets:tt,music:kt,stop:ot,desktop:Ae,toast:ft,change:(t,e)=>ct(()=>{S=t,e&&(_=0,X=0,Qt=1,Ct(!1))})});ur();In();

import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const R=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(s){
const t=[];let m,i=0;R.lastIndex=0;
while(R.lastIndex<s.length&&(m=R.exec(s)))t.push([...m]);
const op=v=>t[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5]))a=['b',t[i++][5],a,n()];return a};
const prim=()=>{
const x=t[i++];
if(x[1])return['l',+x[1]];
if(x[2])return['l',x[2].slice(1,-1).replaceAll('""','"')];
if(x[3]){const[p,q=p]=x[3].replaceAll('$','').split(':').map(y=>[y.charCodeAt(0)-64,+y.slice(1)]);return p===q?['r',p[0],p[1]]:['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]];}
if(x[4]){const w=x[4].toUpperCase();if(!op('('))return w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['n',w];const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a];}
const e=cmp();i++;return e;
};
const un=()=>{let a=op('-')||op('+')?['u',t[i++][5],un()]:prim();for(;op('%');i++)a=['p',a];return a;};
const cmp=bin(bin(bin(bin(bin(un,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp();
}
const V={e:'#VALUE!'},D={e:'#DIV/0!'},R2={e:'#REF!'},A={e:'#N/A'},U={e:'#NUM!'},M={e:'#NAME?'},C={e:'#CIRC!'};
const isE=v=>v&&v.e;
const fin=x=>isFinite(x)?x:U;
const NR=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v==='number'?v:v===null?0:isE(v)?v:typeof v==='boolean'?(v?1:0):(m=NR.exec(v))?m[2]?+m[1]/100:+m[1]:V;
const T=v=>typeof v==='string'?v:v===null?'':isE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):v===0?'0':String(Number(v.toPrecision(15)));
const B=v=>typeof v==='boolean'?v:isE(v)?v:v===null?false:typeof v==='number'?v!==0:(u=v.toUpperCase())==='TRUE'?true:u==='FALSE'?false:V;
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const ord=(a,b)=>{
if(a===null)a=b===null?0:typeof b==='number'?0:typeof b==='string'?'':false;
if(b===null)b=typeof a==='number'?0:typeof a==='string'?'':false;
const x=rk(a),y=rk(b);
if(x!==y)return x<y?-1:1;
if(x===1){a=a.toLowerCase();b=b.toLowerCase();}
return a<b?-1:a>b?1:0;
};
const IA=(a,i)=>{const v=N(ev(a[i]));return isE(v)?v:Math.trunc(v);};
const rect=n=>n[0]==='g'?n[1]:n[0]==='r'?[n[1],n[2],n[1],n[2]]:null;
const cells=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const nums=a=>{
const o=[];
for(const n of a){
const q=rect(n);
if(q){for(const v of cells(q)){if(isE(v))return v;if(typeof v==='number')o.push(v);}}
else{const v=N(ev(n));if(isE(v))return v;o.push(v);}
}
return o;
};
const sm=a=>a.reduce((s,y)=>s+y,0);
const ag=(a,f,d)=>{const x=nums(a);return isE(x)?x:x.length?f(x):d;};
const look=(v,l,t)=>{
let f=-1;
for(let k=0;k<l.length;k++){
const x=l[k];
if(x===null||isE(x)||rk(x)!==rk(v))continue;
const o=ord(x,v);
if(t===0){if(o===0)return k;}
else if(t===1?o<=0:o>=0)f=k;
else break;
}
return f;
};
const side=(a,l)=>{
if(a.length<1||a.length>2)return V;
const t=T(ev(a[0]));
if(isE(t))return t;
const n=a.length===2?IA(a,1):1;
if(isE(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n);
};
const part=(a,k)=>{
if(a.length!==1)return V;
let n=N(ev(a[0]));
if(isE(n))return n;
n=Math.floor(n);
if(n<61||n>2958465)return U;
const d=new Date((n-25569)*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];
};
const F={
SUM:a=>ag(a,x=>fin(sm(x)),0),
AVERAGE:a=>ag(a,x=>fin(sm(x)/x.length),D),
MIN:a=>ag(a,x=>Math.min(...x),0),
MAX:a=>ag(a,x=>Math.max(...x),0),
COUNT:a=>{let n=0;for(const t of a){const q=rect(t);if(q){for(const v of cells(q))if(typeof v==='number')n++;}else{const v=ev(t);if(v!==null&&!isE(N(v)))n++;}}return n;},
IF:a=>{if(a.length<2||a.length>3)return V;const c=B(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{
if(a.length<3||a.length>4)return V;
const v=ev(a[0]);
if(isE(v))return v;
if(v===null)return A;
const q=rect(a[1]);
if(!q)return V;
const c=IA(a,2);
if(isE(c))return c;
const p=a.length===4?B(ev(a[3])):true;
if(isE(p))return p;
if(c<1)return V;
if(c>q[2]-q[0]+1)return R2;
const k=look(v,cells([q[0],q[1],q[0],q[3]]),p?1:0);
return k<0?A:get(q[0]+c-1,q[1]+k);
},
INDEX:a=>{
if(a.length<2||a.length>3)return V;
const q=rect(a[0]);
if(!q)return V;
let r=IA(a,1);
if(isE(r))return r;
let c=1;
if(a.length===3){c=IA(a,2);if(isE(c))return c;}
else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}
if(r<1||c<1)return V;
if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R2;
return get(q[0]+c-1,q[1]+r-1);
},
MATCH:a=>{
if(a.length<2||a.length>3)return V;
const v=ev(a[0]);
if(isE(v))return v;
if(v===null)return A;
const q=rect(a[1]);
if(!q)return V;
let t=1;
if(a.length===3){t=IA(a,2);if(isE(t))return t;t=Math.sign(t);}
if(q[1]!==q[3]&&q[0]!==q[2])return A;
const k=look(v,cells(q),t);
return k<0?A:k+1;
},
CONCAT:a=>{let s='';for(const t of a){const q=rect(t);for(const v of q?cells(q):[ev(t)]){const x=T(v);if(isE(x))return x;s+=x;}}return s;},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(a.length!==1)return V;const t=T(ev(a[0]));return isE(t)?t:t.length;},
DATE:a=>{
if(a.length!==3)return V;
const p=[];
for(let i=0;i<3;i++){const x=IA(a,i);if(isE(x))return x;p.push(x);}
const y=p[0],m=p[1],d=p[2];
if(y<1900||y>9999)return U;
const s=Date.UTC(y+400,m-1,d)/864e5-120528;
return Number.isFinite(s)&&s>=61&&s<=2958465?s:U;
},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='r')return get(n[1],n[2]);
if(k==='g'||k==='n')return k==='g'?V:M;
if(k==='u'){if(n[1]==='+')return ev(n[2]);const x=N(ev(n[2]));return isE(x)?x:x===0?0:-x;}
if(k==='p'){const x=N(ev(n[1]));return isE(x)?x:x/100;}
if(k==='f')return(F[n[1]]||(_=>M))(n[2]);
return bin(n[1],ev(n[2]),ev(n[3]));
}
const OP={'+':(x,y)=>fin(x+y),'-':(x,y)=>fin(x-y),'*':(x,y)=>fin(x*y),'/':(x,y)=>y===0?D:fin(x/y),'^':(x,y)=>x===0?(y===0?U:y<0?D:0):isNaN(Math.pow(x,y))?U:fin(Math.pow(x,y))};
const bin=(o,a,b)=>o==='&'?(s=T(a),isE(s)?s:(t=T(b),isE(t)?t:s+t)):'+-*/^'.includes(o)?(x=N(a),isE(x)?x:(y=N(b),isE(y)?y:OP[o](x,y))):isE(a)?a:isE(b)?b:(r=ord(a,b),{'=':r===0,'<>':r!==0,'<':r<0,'>':r>0,'<=':r<=0,'>=':r>=0}[o]);
let CM,CC,FS,u,m,s,t,x,y,r;
const nm=(n,o)=>{
if(n[0]==='r'){const x=CM[n[2]*32+n[1]];if(x?.ast)o.add(x);return;}
if(n[0]==='g'){for(const x of FS)if(x.c>=n[1][0]&&x.c<=n[1][2]&&x.r>=n[1][1]&&x.r<=n[1][3])o.add(x);return;}
for(const a of n[0]==='b'?[n[2],n[3]]:n[0]==='f'?n[2]:n[0]==='u'?[n[2]]:n[0]==='p'?[n[1]]:[])nm(a,o);
};
const get=(c,r)=>{const x=CM[r*32+c];return!x?null:!x.ast?x.v:CC.has(x)?C:x.v===undefined?x.v=ev(x.ast)??0:x.v;};
const fmt=v=>isE(v)?v.e:typeof v==='string'?JSON.stringify(v):v===true?'TRUE':v===false?'FALSE':String(v||0);
function workbook(t){
const cells=[];
for(const l of t.split('\n')){
if(!l)continue;
const i=l.indexOf('\t'),ref=l.slice(0,i),s=l.slice(i+1);
const c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={ref,c,r};
if(s[0]==='=')x.ast=parse(s.slice(1));
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+\.?\d*$/.test(s)?+s:s;
cells[r*32+c]=x;
}
CM=cells;
FS=cells.filter(x=>x&&x.ast);const DP=new Map();
for(const f of FS){
const o=new Set();nm(f.ast,o);DP.set(f,[...o]);
}
CC=new Set();
const cyc=(f,t,s)=>{for(const x of DP.get(f)){if(x===t)return 1;if(!s.has(x)){s.add(x);if(cyc(x,t,s))return 1;}}return 0;};
for(const f of FS)if(cyc(f,f,new Set([f])))CC.add(f);
return FS.map(f=>f.ref+'\t'+fmt(get(f.c,f.r))+'\n').join('');
}
for(const id of readdirSync(I).sort()){
mkdirSync(O+'/'+id,{recursive:true});
writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}

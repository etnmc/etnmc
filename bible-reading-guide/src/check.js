// Validate the data and the layout, count line crossings, write a preview SVG.
const fs=require('fs');
const src=fs.readFileSync(__dirname+'/data.js','utf8');
const {BOOKS,STAGES}=new Function(src+';return {BOOKS,STAGES};')();
const {POS,HINTS}=require('./layout.js');
const {makeRouter}=require('./route.js');
const G={PX:160,PY:112,CW:140,CH:64,ML:36,MT:96};
const R=makeRouter(G);
let ok=true;const err=m=>{ok=false;console.log('ERROR',m);};const warn=m=>console.log('warn ',m);
const ids=BOOKS.map(b=>b.id);const by={};BOOKS.forEach(b=>by[b.id]=b);
if(BOOKS.length!==73)err('book count '+BOOKS.length);
if(new Set(ids).size!==ids.length)err('duplicate ids');
console.log('OT',BOOKS.filter(b=>b.t==='OT').length,'NT',BOOKS.filter(b=>b.t==='NT').length);
// refs
for(const b of BOOKS){for(const [p] of b.req.concat(b.rec))if(!by[p])err(b.id+' refs unknown '+p);
  const toks=(b.d+' '+b.req.concat(b.rec).map(r=>r[1]).join(' ')).match(/\{([a-z0-9]+)[^}]*\}/g)||[];
  for(const t of toks){const id=t.slice(1).split(/[ }]/)[0];if(!by[id])err(b.id+' token '+t);}
}
// cycle check on req+rec
const adj={};BOOKS.forEach(b=>adj[b.id]=[]);
BOOKS.forEach(b=>b.req.concat(b.rec).forEach(([p])=>adj[p].push(b.id)));
const st={};let cyc=false;
const dfs=u=>{st[u]=1;for(const v of adj[u]){if(st[v]===1){cyc=true;err('cycle via '+u+'>'+v);}else if(!st[v])dfs(v);}st[u]=2;};
ids.forEach(i=>{if(!st[i])dfs(i);});
// tiers and ancestors (req only)
const tier={},anc={};
const T=id=>{if(tier[id]!=null)return tier[id];const b=by[id];tier[id]=b.req.length?1+Math.max(...b.req.map(([p])=>T(p))):0;return tier[id];};
const A=id=>{if(anc[id])return anc[id];const s=new Set();for(const [p] of by[id].req){s.add(p);A(p).forEach(x=>s.add(x));}return anc[id]=s;};
ids.forEach(i=>{T(i);A(i);});
// redundant req (an ancestor through another req) and rec pointing at ancestors
for(const b of BOOKS){
  for(const [p] of b.req){for(const [q] of b.req)if(q!==p&&A(q).has(p))warn(b.id+': req '+p+' is implied by '+q);}
  for(const [p] of b.rec){if(A(b.id).has(p))warn(b.id+': rec '+p+' is already an ancestor');}
}
const byTier={};ids.forEach(i=>(byTier[tier[i]]=byTier[tier[i]]||[]).push(i));
Object.keys(byTier).forEach(t=>console.log('tier',t,byTier[t].join(' ')));
console.log('chain sizes:',ids.map(i=>i+':'+anc[i].size).filter((x,k)=>anc[ids[k]].size>=12).join(' '));
// stages
const order=STAGES.flatMap(s=>s.b);
if(order.length!==73||new Set(order).size!==73)err('route has '+order.length+' entries, '+new Set(order).size+' unique; missing: '+ids.filter(i=>!order.includes(i)).join(','));
const at={};order.forEach((id,k)=>at[id]=k);
for(const b of BOOKS){for(const [p] of b.req)if(!(at[p]<at[b.id]))err('route: '+b.id+' before its req '+p);
  for(const [p] of b.rec)if(!(at[p]<at[b.id]))warn('route: '+b.id+' before rec '+p);}
// layout
const nodes=BOOKS.map(b=>{const p=POS[b.id];if(!p)err('no position '+b.id);return {id:b.id,x:p[0],y:p[1]};});
const cell={};nodes.forEach(n=>{const k=n.x+','+n.y;if(cell[k])err('cell clash '+k+' '+cell[k]+' '+n.id);cell[k]=n.id;});
const np={};nodes.forEach(n=>np[n.id]=n);
const E=[],H=[];
for(const b of BOOKS){for(const [p] of b.req){E.push({from:p,to:b.id,k:'req',...(HINTS[p+'>'+b.id]||{})});if(np[b.id].y<=np[p].y)warn('req '+p+'>'+b.id+' not downward');}
  for(const [p] of b.rec)H.push({from:p,to:b.id,k:'rec',...(HINTS[p+'>'+b.id]||{})});}
const routes=R.plan(nodes,E);const hroutes=R.plan(nodes,H);
const cr0=R.crossings(routes);const seen=new Set();const cr=cr0.filter(c=>{const k=Math.round(c[2])+","+Math.round(c[3]);if(seen.has(k))return false;seen.add(k);return true;});
console.log('E edges',E.length,'H edges',H.length,'crossings',cr.length);
cr.forEach(c=>console.log('  x',c[0].from+'>'+c[0].to,'|',c[1].from+'>'+c[1].to));
// card overlap check for lines: any segment passing through a card it does not belong to
const boxes=nodes.map(n=>({id:n.id,x1:R.cx(n)-G.CW/2,x2:R.cx(n)+G.CW/2,y1:R.cy(n)-G.CH/2,y2:R.cy(n)+G.CH/2}));
let hits=0;
for(const r of routes.concat(hroutes)){const p=r.pts;for(let i=0;i<p.length-1;i++){const [a,b]=[p[i],p[i+1]];
  const sx1=Math.min(a[0],b[0]),sx2=Math.max(a[0],b[0]),sy1=Math.min(a[1],b[1]),sy2=Math.max(a[1],b[1]);
  for(const q of boxes){if(q.id===r.e.from||q.id===r.e.to)continue;
    if(sx2>q.x1+1&&sx1<q.x2-1&&sy2>q.y1+1&&sy1<q.y2-1){hits++;console.log('  through card',q.id,'by',r.e.from+'>'+r.e.to);}}}}
console.log('lines through cards',hits);
// collinear vertical pieces of unrelated lines (would look connected)
const vs=[];for(const r of routes){const p=r.pts;for(let i=0;i<p.length-1;i++){if(p[i][0]===p[i+1][0])vs.push({r,x:p[i][0],a:Math.min(p[i][1],p[i+1][1]),b:Math.max(p[i][1],p[i+1][1])});}}
let ncol=0;for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++){const u=vs[i],v=vs[j];if(u.r===v.r||u.r.e.from===v.r.e.from||u.r.e.to===v.r.e.to)continue;
 if(Math.abs(u.x-v.x)<2&&u.a<v.b+6&&v.a<u.b+6){ncol++;console.log('  collinear',u.r.e.from+'>'+u.r.e.to,'|',v.r.e.from+'>'+v.r.e.to);}}
console.log("collinear pairs",ncol);
// preview
const W=G.ML+12*G.PX+40,Hh=G.MT+15*G.PY+40;
const col={law:'#d9b44a',hist:'#c98a4b',wis:'#8fae6b',proph:'#c8665a',gosp:'#6f9bd8',epis:'#9a8fd8',apoc:'#c77dc0'};
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" style="background:#111"><g fill="none">`;
for(const r of routes)s+=`<polyline points="${r.pts.map(p=>p.join(',')).join(' ')}" stroke="#111" stroke-width="6"/><polyline points="${r.pts.map(p=>p.join(',')).join(' ')}" stroke="#d9b44a" stroke-width="2"/>`;
s+='</g>';
for(const n of nodes){const b=by[n.id];s+=`<rect x="${R.cx(n)-G.CW/2}" y="${R.cy(n)-G.CH/2}" width="${G.CW}" height="${G.CH}" rx="6" fill="#1b1b1e" stroke="${col[b.s]}"/><text x="${R.cx(n)}" y="${R.cy(n)+5}" fill="#eee" font-family="Georgia" font-size="15" text-anchor="middle">${b.n} (${tier[n.id]})</text>`;}
for(const c of cr)s+=`<circle cx="${c[2]}" cy="${c[3]}" r="7" fill="none" stroke="#f33" stroke-width="2"/>`;
s+='</svg>';
fs.writeFileSync(__dirname+'/preview.svg',s);
console.log(ok?'OK':'FAILED');

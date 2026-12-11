// Orthogonal edge routing on a grid. Shared by the checker (Node) and the page.
// Cards sit in grid cells; lines run in the gutters between rows and columns,
// so no line passes through a card. Parallel lines in one gutter get separate tracks.
function makeRouter(G){
  const {PX,PY,CW,CH,ML,MT}=G;
  const cx=n=>ML+n.x*PX+PX/2, cy=n=>MT+n.y*PY+PY/2;
  const colB=c=>ML+c*PX;          // gutter centre between column c-1 and c
  const rowB=r=>MT+r*PY;          // gutter centre between row r-1 and r
  const HT=[0,-8,8,-16,16]; // track offsets in a row gutter
  const VT=[0,-6,6,-11,11];        // track offsets in a column gutter

  function plan(nodes,edges){
    const byId={};nodes.forEach(n=>byId[n.id]=n);
    const routes=[];
    for(const e of edges){
      const P=byId[e.from],C=byId[e.to];
      if(!P||!C)continue;
      const r={e,P,C,pts:null,h:[],v:[]};
      const down=C.y>P.y;
      if(C.y===P.y&&Math.abs(C.x-P.x)===1){ // neighbours in one row
        const s=C.x>P.x?1:-1;
        r.side=true;r.sy=cy(P);r.sx1=cx(P)+s*CW/2;r.sx2=cx(C)-s*CW/2;
      }else if(C.y===P.y){ // same row, not neighbours: under both cards
        r.under=true;r.ya=P.y+1;
      }else{
        const sgn=down?1:-1;
        r.down=down;
        r.ya=e.ya!=null?e.ya:(down?P.y+1:P.y);      // gutter leaving the parent
        r.yb=e.yb!=null?e.yb:(down?C.y:C.y+1);      // gutter entering the child
        const adj=(Math.abs(C.y-P.y)===1||(e.straight&&P.x===C.x))&&e.gx==null&&e.ya==null&&e.yb==null;
        if(adj){r.gx=null;}
        else{
          if(e.gx!=null)r.gx=e.gx;
          else if(P.x<C.x)r.gx=C.x;          // left side of the child's column
          else r.gx=C.x+1;                   // right side
        }
        r.sgn=sgn;
      }
      routes.push(r);
    }
    // ---- track assignment ----
    const hG={},vG={};
    const addH=(r,key,group,a,b,fix)=>{(hG[key]=hG[key]||[]).push({r,group,a:Math.min(a,b),b:Math.max(a,b),fix});};
    const addV=(r,key,group,a,b,fix)=>{(vG[key]=vG[key]||[]).push({r,group,a:Math.min(a,b),b:Math.max(a,b),fix});};
    for(const r of routes){
      if(r.side)continue;
      if(r.under){addH(r,r.ya,'under:'+r.e.from+'>'+r.e.to,cx(r.P),cx(r.C));continue;}
      const px=cx(r.P),qx=cx(r.C);
      if(r.gx==null){
        if(px!==qx){addH(r,r.ya,'bus:'+r.P.id+':'+r.ya+':'+r.sgn,px,qx,r.e.oa);r.hA=true;}
      }else{
        const gx=colB(r.gx);
        addH(r,r.ya,'bus:'+r.P.id+':'+r.ya+':'+r.sgn,px,gx,r.e.oa);r.hA=true;
        addV(r,r.gx,'run:'+r.e.from+':'+r.gx,rowB(r.ya),rowB(r.yb),r.e.ov);
        addH(r,r.yb,'in:'+r.C.id+':'+r.yb+':'+r.sgn,gx,qx,r.e.ob);r.hB=true;
      }
    }
    const assign=(G,T)=>{
      const out={};
      for(const k in G){
        // merge segments of one group (a shared bus, run or entry) into one interval
        const grp={};
        for(const s of G[k]){const g=grp[s.group]||(grp[s.group]={a:s.a,b:s.b,items:[],fix:null});g.a=Math.min(g.a,s.a);g.b=Math.max(g.b,s.b);g.items.push(s);if(s.fix!=null)g.fix=s.fix;}
        const list=Object.values(grp).sort((p,q)=>(p.fix==null)-(q.fix==null)||p.a-q.a||(q.b-q.a)-(p.b-p.a));
        const placed=[];
        for(const g of list){
          let off=g.fix;
          if(off==null){off=T[T.length-1];for(const o of T){if(!placed.some(q=>q.off===o&&q.a<g.b+10&&g.a<q.b+10)){off=o;break;}}}
          g.off=off;placed.push(g);
          for(const s of g.items)out[s.r.e.from+'>'+s.r.e.to+'@'+k]=off;
        }
      }
      return out;
    };
    const hOff=assign(hG,HT),vOff=assign(vG,VT);
    // ---- build polylines ----
    for(const r of routes){
      const key=r.e.from+'>'+r.e.to;
      if(r.side){r.pts=[[r.sx1,r.sy],[r.sx2,r.sy]];continue;}
      if(r.under){const y=rowB(r.ya)+(hOff[key+'@'+r.ya]||0),b=cy(r.P)+CH/2;r.pts=[[cx(r.P),b],[cx(r.P),y],[cx(r.C),y],[cx(r.C),b]];continue;}
      const px=cx(r.P),qx=cx(r.C);
      const sy=r.down?cy(r.P)+CH/2:cy(r.P)-CH/2;
      const ey=r.down?cy(r.C)-CH/2:cy(r.C)+CH/2;
      const ya=rowB(r.ya)+(hOff[key+'@'+r.ya]||0);
      if(r.gx==null){
        r.pts=px===qx?[[px,sy],[qx,ey]]:[[px,sy],[px,ya],[qx,ya],[qx,ey]];
      }else{
        const gx=colB(r.gx)+(vOff[key+'@'+r.gx]||0);
        const yb=rowB(r.yb)+(hOff[key+'@'+r.yb]||0);
        r.pts=[[px,sy],[px,ya],[gx,ya],[gx,yb],[qx,yb],[qx,ey]];
      }
    }
    return routes;
  }

  // count crossings between lines that do not share a parent bus or a child entry
  function crossings(routes,filter){
    const segs=[];
    for(const r of routes){
      if(filter&&!filter(r))continue;
      const p=r.pts;
      for(let i=0;i<p.length-1;i++){
        const [x1,y1]=p[i],[x2,y2]=p[i+1];
        if(x1===x2&&y1===y2)continue;
        segs.push({r,h:y1===y2,x1:Math.min(x1,x2),x2:Math.max(x1,x2),y1:Math.min(y1,y2),y2:Math.max(y1,y2)});
      }
    }
    const H=segs.filter(s=>s.h),V=segs.filter(s=>!s.h);
    const out=[];
    for(const h of H)for(const v of V){
      if(h.r===v.r)continue;
      if(h.r.e.from===v.r.e.from)continue; // same parent: shared bus
      if(h.r.e.to===v.r.e.to)continue;     // same child: converging lines
      if(v.x1>h.x1+0.5&&v.x1<h.x2-0.5&&h.y1>v.y1+0.5&&h.y1<v.y2-0.5)out.push([h.r.e,v.r.e,v.x1,h.y1]);
    }
    return out;
  }
  return {plan,crossings,cx,cy,colB,rowB};
}
if(typeof module!=='undefined')module.exports={makeRouter};

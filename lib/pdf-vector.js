// PDF 1.4 en puntos. La ficha y el informe comparten fuentes, geometría y datos del sitio.
(function(){
  'use strict';
  const wine='921b31', ink='302525', soft='71615b', rule='e2d7d0', blue='326e9c';
  const num=x=>String(Math.round(x*100)/100);
  const hex=x=>x.toString(16).padStart(4,'0');
  const color=c=>c.match(/../g).map(h=>(parseInt(h,16)/255).toFixed(3)).join(' ');
  const all=(el,s)=>Array.from(el.querySelectorAll(s));
  const clean=s=>s.normalize('NFC').replace(/\s+/g,' ').trim();
  const txt=(el,s)=>clean((s?el.querySelector(s):el)?.textContent||'');
  const fonts=()=>window.mapaPdfFonts;
  const gid=(f,c)=>f.ids[c]??f.ids['?'];
  function width(t,size,b=0){
    const f=fonts()[b];
    return Array.from(t).reduce((n,c)=>n+f.widths[gid(f,c)],0)*size/1000;
  }
  function lines(t,w,size,b=0){
    const out=[];let line='';
    for(const word of t.split(' ')){
      const next=line?line+' '+word:word;
      if(line && width(next,size,b)>w){out.push(line);line=word;}
      else line=next;
    }
    return [...out,line];
  }
  class Page {
    constructor(w,h){this.w=w;this.h=h;this.ops=['1 J 1 j'];this.used=[new Map(),new Map()];}
    text(t,x,y,size,b=0,c=ink,max=Infinity,align='left'){
      if(!t)return;
      const f=fonts()[b], n=width(t,size,b);
      if(n>max)size*=max/n;
      const len=Math.min(max,n);
      if(align==='right')x-=len;
      if(align==='center')x-=len/2;
      const str=Array.from(t,ch=>{
        const id=gid(f,ch);
        this.used[b].set(id,ch.charCodeAt(0));
        return hex(id);
      }).join('');
      this.ops.push('BT /F'+b+' '+num(size)+' Tf '+color(c)+' rg '+num(x)+' '+num(this.h-y)+' Td <'+str+'> Tj ET');
    }
    box(x,y,w,h,c){this.ops.push(color(c)+' rg '+[x,this.h-y-h,w,h].map(num).join(' ')+' re f');}
    line(x,y,u,v,c=rule,l=.55){this.ops.push(color(c)+' RG '+num(l)+' w '+num(x)+' '+num(this.h-y)+' m '+num(u)+' '+num(this.h-v)+' l S');}
    path(points,fill,stroke,l=.5){
      const cmd=points.map(([x,y,m],i)=>num(x)+' '+num(this.h-y)+(m||!i?' m':' l')).join('\n');
      this.ops.push((fill?color(fill)+' rg ':'')+(stroke?color(stroke)+' RG '+num(l)+' w ':'')+cmd+(fill?(stroke?' b*':' f*'):' S'));
    }
  }
  // Los contornos actuales solo usan segmentos rectos SVG. Se acumulan antes de redondear.
  function outline(el,root){
    let matrix=new DOMMatrix();
    for(let node=el;node!==root;node=node.parentElement){
      const list=node.transform.baseVal;
      for(let j=list.numberOfItems-1;j>=0;j--)matrix.preMultiplySelf(list.getItem(j).matrix);
    }
    const a=el.getAttribute('d').match(/[a-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/ig);
    let x=0,y=0,i=0,op;const pts=[];
    while(i<a.length){
      if(/[a-z]/i.test(a[i]))op=a[i++];
      if(!/^[MLHV]$/i.test(op))throw Error('Contorno del mapa no compatible');
      const rel=op===op.toLowerCase(),kind=op.toUpperCase();
      if(kind!=='V')x=(rel?x:0)+Number(a[i++]);
      if(kind!=='H')y=(rel?y:0)+Number(a[i++]);
      const p=matrix.transformPoint({x,y});
      pts.push([p.x,p.y,kind==='M']);
      if(kind==='M')op=rel?'l':'L';
    }
    return pts;
  }
  function map(p,slug,x,y,w,h){
    const root=document.getElementById('cordoba-map');
    const shapes=all(root,'path.depto').map(el=>({on:el.dataset.slug===slug,pts:outline(el,root)}));
    if(!shapes.some(s=>s.on))throw Error('Falta el departamento en el mapa');
    let l=Infinity,t=Infinity,r=-Infinity,d=-Infinity;
    for(const s of shapes)for(const [a,b] of s.pts){l=Math.min(l,a);r=Math.max(r,a);t=Math.min(t,b);d=Math.max(d,b);}
    const k=Math.min(w/(r-l),h/(d-t));
    shapes.sort((a,b)=>a.on-b.on).forEach(s=>{
      p.path(s.pts.map(([u,v,m])=>[x+w/2+(u-(r+l)/2)*k,y+h/2+(v-(t+d)/2)*k,m]),s.on?wine:'f0e7de',s.on?'651225':'ab9188',.42);
    });
  }
  function chart(p,el,x,y,w,h){
    const svg=el.querySelector('svg'), vb=svg.viewBox.baseVal;
    const X=u=>x+u*w/vb.width,Y=v=>y+v*h/vb.height;
    const pts=svg.querySelector('polyline').getAttribute('points').trim().split(/\s+/).map(v=>v.split(',').map(Number)).map(([a,b])=>[X(a),Y(b)]);
    const bottom=Y(vb.height-24);
    p.path([...pts,[pts[pts.length-1][0],bottom],[pts[0][0],bottom]],'f8eef0');
    all(svg,'line').forEach(e=>{
      const a=k=>Number(e.getAttribute(k));
      p.line(X(a('x1')),Y(a('y1')),X(a('x2')),Y(a('y2')),e.hasAttribute('stroke-dasharray')?rule:'c27080',.5);
    });
    p.path(pts,null,wine,1.4);
    all(svg,'circle').forEach(e=>{
      const u=X(+e.getAttribute('cx')),v=Y(+e.getAttribute('cy'));
      p.path(Array.from({length:32},(_,i)=>[u+3*Math.cos(i*Math.PI/16),v+3*Math.sin(i*Math.PI/16)]),wine,'ffffff',1);
    });
    all(svg,'text').forEach(e=>{
      const left=e.getAttribute('text-anchor')==='end';
      p.text(txt(e),X(+e.getAttribute('x')),Y(+e.getAttribute('y')),7.6,0,soft,left?30:24,left?'right':'center');
    });
  }
  function tone(t){return t.includes('▲')?blue:t.includes('▼')?wine:ink;}
  function report(doc,slug,name){
    const pages=[],w=595.28,h=841.89,margin=33,end=w-margin,span=end-margin;
    let p,y;
    function next(){
      p=new Page(w,h);pages.push(p);y=42;
      if(pages.length>1){
        p.text(name+'   ·   Informe departamental',margin,y,10,1,wine,360);
        p.text('PROVINCIA DE CÓRDOBA',end,y,8,1,soft,140,'right');
        p.line(margin,y+9,end,y+9);y+=31;
      }
    }
    next();
    p.text(txt(doc,'.pdf-kicker').toUpperCase(),margin,y,9,1,wine);
    p.text(name,margin,y+30,24,1,ink,385);
    lines(txt(doc,'.pdf-date'),390,8.5).forEach((s,i)=>p.text(s,margin,y+49+i*11,8.5,0,soft));
    map(p,slug,426,y-10,132,145);
    all(doc,'.pf').forEach((fact,i)=>{
      const x=margin+i%2*196,base=y+76+Math.floor(i/2)*18;
      p.text(txt(fact,'span'),x,base,8.5,0,soft,96);
      p.text(txt(fact,'b'),x+185,base,8.5,1,ink,87,'right');
      p.line(x,base+5,x+185,base+5);
    });
    y+=151;p.line(margin,y,end,y,wine,1.3);y+=24;
    const cols=[margin+5,345,415,end-4],limits=[208,90,65,138];
    const limit=790;
    for(const sec of all(doc,'.pdf-sec')){
      const title=txt(sec,'h2'),desc=lines(txt(sec,'p'),span,9),graph=sec.querySelector('.pdf-chart');
      if(y+75+desc.length*12+(graph?132:0)>limit)next();
      p.text(title,margin,y,15,1,wine);y+=16;
      for(const line of desc){p.text(line,margin,y,9,0,soft,span);y+=12;}
      if(graph){
        p.text(txt(graph,'.pdf-ch-t'),margin,y+7,8.6,1,soft,span);
        chart(p,graph,margin,y+14,span,106);y+=130;
      }
      function headings(){
        p.box(margin,y,span,18,'f5eeea');
        all(sec,'th').forEach((e,i)=>p.text(txt(e).toUpperCase(),cols[i],y+12,7.7,1,wine,limits[i],i?'right':'left'));
        y+=18;
      }
      headings();
      for(const row of all(sec,'tr.pdf-row')){
        const cells=all(row,'td').map(e=>txt(e));
        const label=lines(cells[0],limits[0],9),rh=18+(label.length-1)*11;
        if(y+rh>limit){next();p.text(title+' · continuación',margin,y,12,1,wine);y+=10;headings();}
        label.forEach((s,i)=>p.text(s,cols[0],y+12+i*11,9,0,ink,limits[0]));
        for(let i=1;i<4;i++)p.text(cells[i],cols[i],y+12,8.8,i===1?1:0,tone(cells[i]),limits[i],'right');
        y+=rh;p.line(margin,y,end,y);
      }
      y+=25;
    }
    const note=lines(txt(doc,'.pdf-note'),span,8.5);
    if(y+note.length*12>limit)next();
    for(const s of note){p.text(s,margin,y,8.5,0,soft,span);y+=12;}
    pages.forEach((page,i)=>{
      page.line(margin,803,end,803);
      page.text(name+' · gsagarraga.github.io/mapa.cordoba',margin,819,8,0,soft,400);
      page.text('Página '+(i+1)+' de '+pages.length,end,819,8,0,soft,100,'right');
    });
    return pages;
  }
  function ficha(doc,slug,name,date){
    const p=new Page(841.89,595.28);
    p.text(name,30,42,23,1,wine,550);
    p.text(txt(doc,'.depto-sub').toUpperCase(),30,59,9.5,1,soft,770);
    p.line(30,70,812,70,wine,1.3);
    map(p,slug,40,82,164,157);
    p.text('DATOS GENERALES',30,257,9,1,wine);
    all(doc,'.fx-fact').forEach((el,i)=>{
      const y=274+i*16;
      p.text(txt(el,'span'),30,y,8.6,0,soft,92);
      p.text(txt(el,'b'),215,y,8.6,1,ink,90,'right');
      p.line(30,y+4,215,y+4);
    });
    all(doc,'.fx-tile').forEach((el,i)=>{
      const x=238+i*195;
      p.box(x,86,184,76,i?'f8f6f2':'f8edeb');
      p.text(txt(el,'.k').toUpperCase(),x+10,103,8,1,soft,164);
      p.text(txt(el,'.v'),x+10,131,18,1,wine,164);
      p.text(txt(el,'.d'),x+10,150,8,0,soft,164);
    });
    const graph=doc.querySelector('.fx-chart');
    if(graph){
      p.text(txt(graph,'.fx-h'),238,185,9.5,1,ink,570);
      chart(p,graph,238,195,566,105);
    }
    const bar=doc.querySelector('.comp-bar');
    if(bar){
      const y=graph?320:206;
      p.text(txt(bar.parentElement,'.fx-h'),238,y,9.5,1,ink,570);
      let left=238;
      all(bar,'span').forEach((e,i)=>{
        const len=parseFloat(e.style.width)*5.74;
        const rgb=e.style.backgroundColor.match(/\d+/g).map(n=>(+n).toString(16).padStart(2,'0')).join('');
        p.box(left,y+10,len,9,rgb);left+=len;
        p.box(238+i*288,y+30,6,6,rgb);
        p.text(txt(doc.querySelector('.comp-legend').children[i]),250+i*288,y+36,8.7,0,ink,266);
      });
    }
    p.text(name.toUpperCase()+' EN LAS OTRAS CATEGORÍAS',30,394,9,1,wine,777);
    all(doc,'.fx-card').forEach((el,i)=>{
      const x=30+i%4*198,y=405+Math.floor(i/4)*74;
      p.line(x,y,x+187,y);
      p.text(txt(el,'.c').toUpperCase(),x,y+14,8.5,1,wine,186);
      p.text(txt(el,'.l'),x,y+27,8.2,0,soft,186);
      p.text(txt(el,'.v'),x,y+46,12,1,ink,186);
      p.text(txt(el,'.r'),x,y+59,8,0,soft,186);
    });
    p.line(30,555,812,555);
    p.text('Mapa interactivo de Córdoba · gsagarraga.github.io/mapa.cordoba',30,572,8.5,0,soft);
    p.text(date,812,572,8.5,0,soft,196,'right');
    return [p];
  }

  // Las referencias se cuentan en bytes. Los glifos conservan su correspondencia Unicode.
  async function encode(pages){
    const enc=new TextEncoder(),objects=[null,null,null];
    const add=obj=>objects.push(obj)-1;
    async function stream(data,extra=''){
      let bytes=typeof data==='string'?enc.encode(data):data;
      if(window.CompressionStream){
        const compressed=new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));
        bytes=new Uint8Array(await new Response(compressed).arrayBuffer());
        extra+=' /Filter /FlateDecode';
      }
      return add(['<< /Length '+bytes.length+' '+extra+' >>\nstream\n',bytes,'\nendstream']);
    }
    const refs=[];
    for(const [i,f] of fonts().entries()){
      const raw=Uint8Array.from(atob(f.ttf),ch=>ch.charCodeAt(0));
      const file=await stream(raw,'/Length1 '+raw.length);
      const desc=add('<< /Type /FontDescriptor /FontName /'+f.name+' /Flags 32 /FontBBox [-500 -400 1800 1300] /ItalicAngle 0 /Ascent 935 /Descent -250 /CapHeight 700 /StemV '+(i?135:85)+' /FontFile2 '+file+' 0 R >>');
      const cid=add('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /'+f.name+' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /CIDToGIDMap /Identity /FontDescriptor '+desc+' 0 R /W [0 ['+f.widths.join(' ')+']] >>');
      const chars=Array.from(new Map(pages.flatMap(p=>Array.from(p.used[i]))));
      let cmap='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /MapaUnicode'+i+' def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
      for(let j=0;j<chars.length;j+=90){
        const chunk=chars.slice(j,j+90);
        cmap+=chunk.length+' beginbfchar\n'+chunk.map(([a,b])=>'<'+hex(a)+'> <'+hex(b)+'>').join('\n')+'\nendbfchar\n';
      }
      const uni=await stream(cmap+'endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend');
      refs.push(add('<< /Type /Font /Subtype /Type0 /BaseFont /'+f.name+' /Encoding /Identity-H /DescendantFonts ['+cid+' 0 R] /ToUnicode '+uni+' 0 R >>'));
    }
    const kids=[];
    for(const p of pages){
      const content=await stream(p.ops.join('\n'));
      kids.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+p.w+' '+p.h+'] /Resources << /Font << /F0 '+refs[0]+' 0 R /F1 '+refs[1]+' 0 R >> >> /Contents '+content+' 0 R >>')+' 0 R');
    }
    objects[1]='<< /Type /Catalog /Pages 2 0 R /Lang (es-AR) >>';
    objects[2]='<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.join(' ')+'] >>';
    const parts=[];let len=0;
    function push(a){const bytes=typeof a==='string'?enc.encode(a):a;parts.push(bytes);len+=bytes.length;}
    push('%PDF-1.4\n%âãÏÓ\n');
    let xref='xref\n0 '+objects.length+'\n0000000000 65535 f \n';
    for(let i=1;i<objects.length;i++){
      xref+=String(len).padStart(10,'0')+' 00000 n \n';
      push(i+' 0 obj\n');
      const obj=objects[i];
      if(Array.isArray(obj))obj.forEach(push);else push(obj);
      push('\nendobj\n');
    }
    const offset=len;
    push(xref+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+offset+'\n%%EOF');
    return new Blob(parts,{type:'application/pdf'});
  }
  window.mapaVectorPDF={
    ficha:(...args)=>encode(ficha(...args)),
    informe:(...args)=>encode(report(...args))
  };
})();

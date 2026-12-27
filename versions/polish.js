/* The second pass after tune.js, with other pretend players and bigger samples: finds the fights that are more than 6 points off target
   and corrects only those. Prints every fight. Run it once more to check: nothing should change any more.
   node versions/polish.js [level] */
const fs=require('fs'),path=require('path'),FILE=path.join(__dirname,'adventure/tuning.js'),U=require('./tune.js'),J=require('./journey.js'),Loot=require('./loot.js'),{X,A}=U,lv=process.argv[2],N=160,med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
const all=Array.from({length:N},(_,k)=>J.walk(lv,40000+k)),off=20000;
const rate=(i,W,foe,n)=>{let w=0;for(let k=0;k<n;k++)if(U.fight(i,lv,W[k%W.length],foe,off+k).over==='win')w++;return w/n;};
A.steps.forEach((q,i)=>{if(q.cloud)return;const W=all.map(a=>q.row||q.boss?a[q.row][q.boss?1:0]:Loot.plain()),want=U.WANT[lv][q.boss?1:0],r0=rate(i,W,X.foe[lv][i],N);let note='';const f0=X.foe[lv][i],m0=X.more[lv][i];
 if(Math.abs(r0-want)>0.06&&!(r0>want&&m0>=1.95)){const big=U.biggest(i,lv),cap=0.44*med(W.map(w=>Loot.effects(w).hp))/big;let lo=f0*0.65,hi=Math.max(f0,Math.min(f0*1.5,cap));const f=(()=>{for(let k=0;k<5;k++){const m=Math.sqrt(lo*hi);rate(i,W,m,N)>want?lo=m:hi=m;}return Math.sqrt(lo*hi);})();X.foe[lv][i]=+f.toFixed(2);let r=rate(i,W,f,N);
  if(r>want+0.06){let a=m0,b=Math.min(2,m0*1.6);for(let k=0;k<5;k++){const m=(a+b)/2;X.more[lv][i]=m;rate(i,W,f,N)>want?a=m:b=m;}X.more[lv][i]=+((a+b)/2).toFixed(2);r=rate(i,W,f,N);}
  const T=med(Array.from({length:30},(_,k)=>U.fight(i,lv,W[k],X.foe[lv][i],off+900+k).t));note=` foe ${f0}->${X.foe[lv][i]} more ${m0}->${X.more[lv][i]} now ${Math.round(r*100)}% ${Math.round(T)}s`;}
 console.log(lv,q.name.padEnd(17),Math.round(r0*100)+'% want',Math.round(want*100)+'%'+note);});
const t = fs.readFileSync(FILE, 'utf8'), a = t.indexOf('const T = ') + 10, b = t.indexOf('; root.SSTuning'); fs.writeFileSync(FILE, t.slice(0, a) + JSON.stringify(X) + t.slice(b));

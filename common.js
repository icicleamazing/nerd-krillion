/* Krillion: Deep Lore: shared helpers */
const TIERS = ["Plankton","Too clever","Schooler","Rare","Deep cut","One in a krillion"];
const METERS = [100,150,300,600,850,1000]; // sink 10m per point
const SECS = 25;

// ---------- HELPERS ----------
const $ = id => document.getElementById(id);
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim().replace(/^the /,"");
function lev(a,b){const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++){d[i]=[i];}for(let j=1;j<=n;j++)d[0][j]=j;
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n];}
function find(prompt,input){
  const x=norm(input); if(!x) return null;
  let best=null,bd=99;
  for(const ans of prompt.a){
    const keys=ans[0].split("|").map(norm);
    for(const k of keys){
      if(k===x) return ans;
      const tol=k.length>=11?2:k.length>=7?1:0; if(tol&&k[0]!==x[0])continue;   // short names must match exactly; longer ones forgive a typo (same first letter)
      const dd=lev(k,x); if(dd<=tol&&dd<bd){bd=dd;best=ans;}
    }
  }
  return best;
}
const zoneOf = m => m<200?"Sunlight Zone":m<1000?"Twilight Zone":m<4000?"Midnight Zone":m<6000?"Abyssal Zone":"Hadal Trench";
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };


const PTS=[10,15,30,60,85,100];   // points: plankton, too clever, schooler, rare, deep cut, one in a krillion


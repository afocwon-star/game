/* NEVERENDING QROOM public demonstration verifier. Production signing keys and private generators are NOT included. */
const TurnProof = (()=>{
 const opts={'1':['same','opp'],'2':['Z','X'],'3':['0','pi'],'4':['on','off'],'5':['L','R'],'6t':['stay','past3','past4'],'6':['thin','thick'],'7':['L','R'],'7w':['walk','jump'],'8':['Z','X'],'9':['00','01','10','11'],'10':['exit']};
 const start=()=>({step:'1',s:{},past:false,done:false,error:0});
 const phase=(c)=>c.mode==='daily'?(Number(c.day.replaceAll('-',''))%2?'pi':'0'):((c.seed>>>2)&1?'pi':'0');
 function power(s){return s.detector!=='off'?4:s.port!==(s.phase==='0'?'L':'R')?3:s.barrier!=='thin'?6:s.mirror===s.port?7:0}
 function measure(s,v,c){s.basisB=v;s.b=v===s.basisA?(s.pair==='opp'?1-s.a:s.a):((c.seed>>>1)&1)}
 function check(s,c){return s.pair!=='opp'?1:s.basisA!=='Z'?2:(c.mode==='daily'||c.tier>=2)&&s.initialPhase!==phase(c)?3:power(s)||(s.basisB!=='Z'||s.a===s.b?8:s.code!==String(s.a)+String(s.b)?9:0)||(c.tier===3&&!!s.warp!==!!((c.seed>>>3)&1)?7:c.tier===4&&!s.repaired?6:c.tier===4&&!s.warp?7:0)}
 function step(p,v,c){const n=p.step,s={...p.s},q={...p,s};if(p.done||p.error||!opts[n]?.includes(v))return {...q,error:-1};
  if(p.past){s.repaired=(n==='3'?s.phase:s.detector)!==v;if(n==='3')s.phase=v;else s.detector=v;q.past=false;q.step='6';return q}
  switch(n){case '1':s.pair=v;q.step='2';break;case '2':s.basisA=v;s.a=c.seed&1;q.step='3';break;case '3':s.phase=s.initialPhase=v;q.step='4';break;case '4':s.detector=v;q.step='5';break;case '5':s.port=v;q.step='6t';break;case '6t':if(v==='stay')q.step='6';else{q.past=true;s.usedTime=true;q.step=v==='past3'?'3':'4'}break;case '6':s.barrier=v;q.step='7';break;case '7':s.mirror=v;q.step='7w';break;case '7w':if(v==='jump'){q.error=power(s);if(!q.error){s.warp=true;measure(s,'Z',c);q.step='9'}}else q.step='8';break;case '8':measure(s,v,c);q.step='9';break;case '9':s.code=v;q.step='10';break;case '10':q.error=check(s,c);q.done=!q.error;break;}return q}
 function replay(c,actions){let p=start();if(!Array.isArray(actions)||actions.length>20||!Number.isInteger(c.seed)||!Number.isInteger(c.tier)||c.tier<0||c.tier>4)return {ok:false,error:-1};for(const a of actions){p=step(p,a,c);if(p.error)return {ok:false,error:p.error}}return {ok:p.done,error:p.done?0:-1,route:(p.s.warp?'W':'N')+(p.s.repaired?'T':'S'),state:p.s}}
 function solve(c){let queue=[[start(),[]]],i=0,solutions=0,min=null,witness=null,routes=new Set();while(i<queue.length){const [p,a]=queue[i++];if(p.error)continue;if(p.done){solutions++;routes.add((p.s.warp?'W':'N')+(p.s.repaired?'T':'S'));if(min===null||a.length<min){min=a.length;witness=a}continue}for(const v of opts[p.step]||[])queue.push([step(p,v,c),[...a,v]])}return {solutions,min,witness,routes:[...routes].sort()}}
 return {replay,solve};
})();
if(typeof module!=='undefined')module.exports=TurnProof;

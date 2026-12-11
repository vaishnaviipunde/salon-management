/* Demo storage layer: seeded localStorage + optional Google Apps Script sync */
window.Store=(function(){
  const K='salon_demo_bookings',SKEY='salon_demo_seeded',U='salon_demo_sheet_url';
  const p2=n=>String(n).padStart(2,'0');
  const toMin=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
  const toTime=m=>p2(Math.floor(m/60))+':'+p2(m%60);
  const today=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
  const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
  const label=t=>{let m=toMin(t),h=Math.floor(m/60);return (h%12||12)+':'+p2(m%60)+' '+(h<12?'AM':'PM')};

  function seed(){
    const d=today();
    const sample=[
      {id:'SLN-1041',branch:'kp',stylist:'aarav',stylistName:'Aarav Kulkarni',date:d,time:'10:30',start:630,mins:150,
        services:[{id:'balayage',name:'Signature Balayage / Airtouch',price:5499}],total:5499,length:'shoulder',
        name:'Aditi Rao',phone:'+919822011122',status:'completed',created:Date.now()-7200000},
      {id:'SLN-1042',branch:'kp',stylist:'dev',stylistName:'Dev Patel',date:d,time:'11:30',start:690,mins:45,
        services:[{id:'men-cut',name:"Men's Precision Haircut / Fade",price:499},{id:'beard',name:'Beard Trim & Detox',price:299}],total:798,length:'short',
        name:'Vikram Joshi',phone:'+919823044556',status:'completed',created:Date.now()-5400000},
      {id:'SLN-1043',branch:'baner',stylist:'meera',stylistName:'Meera Deshmukh',date:d,time:'13:00',start:780,mins:120,
        services:[{id:'hilite',name:'Highlights / Babylights',price:3999}],total:3999,length:'shoulder',
        name:'Sneha Kapoor',phone:'+919765488990',status:'inchair',created:Date.now()-3600000},
      {id:'SLN-1044',branch:'kp',stylist:'riya',stylistName:'Riya Sharma',date:d,time:'16:00',start:960,mins:60,
        services:[{id:'sig-cut',name:'Signature Haircut & Blow-Dry',price:999}],total:999,length:'shoulder',
        name:'Neha Kulkarni',phone:'+919890122334',status:'booked',created:Date.now()-1800000},
      {id:'SLN-1045',branch:'baner',stylist:'rohan',stylistName:'Rohan Nair',date:d,time:'17:30',start:1050,mins:60,
        services:[{id:'spa',name:'Nourishing Hair Spa',price:1499}],total:1499,length:'shoulder',
        name:'Rohan Bhave',phone:'+919823077881',status:'booked',created:Date.now()-900000}
    ];
    localStorage.setItem(K,JSON.stringify(sample));
    localStorage.setItem(SKEY,'1');
    return sample;
  }

  const load=()=>{
    if(!localStorage.getItem(SKEY))return seed();
    try{return JSON.parse(localStorage.getItem(K))||[]}catch(e){return[]}
  };
  const save=a=>localStorage.setItem(K,JSON.stringify(a));
  const free=(sid,date,start,mins)=>!load().some(b=>b.stylist===sid&&b.date===date&&b.status!=='cancelled'&&start<b.start+b.mins&&b.start<start+mins);
  const sheetUrl=()=>localStorage.getItem(U)||'';

  function slots(branchId,stylistId,date,mins){
    const br=SALON_DEMO.BRANCHES.find(b=>b.id===branchId);
    const pool=stylistId==='any'?SALON_DEMO.TEAM.filter(t=>t.branch===branchId).map(t=>t.id):[stylistId];
    const out=[],close=toMin(br.close),isToday=date===today();
    for(let s=toMin(br.open);s+mins<=close;s+=30){
      const past=isToday&&s<=nowMin();
      const who=past?null:pool.find(id=>free(id,date,s,mins));
      out.push({time:toTime(s),start:s,ok:!!who,stylist:who||null});
    }
    return out;
  }
  const newId=()=>{const all=load().map(b=>b.id);let id;
    do{id='SLN-'+Math.random().toString(36).slice(2,6).toUpperCase()}while(all.includes(id));return id};

  const SN={booked:'Booked',inchair:'In-Chair',completed:'Completed',cancelled:'Cancelled'};
  async function post(o){const u=sheetUrl();if(!u)return{ok:false,error:'No Sheet URL saved'};
    try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)});
      const txt=await r.text();try{return JSON.parse(txt)}catch(e){return{ok:false,error:'Apps Script did not return JSON (check Deploy -> Anyone)'}}}
    catch(e){return{ok:false,error:e.message||'Network error'}}}
  const row=(b,act)=>({action:act||'createBooking',sheet:'Bookings',bookingId:b.id,branch:SALON_DEMO.BRANCHES.find(x=>x.id===b.branch).name,
    customerName:b.name,phone:b.phone,stylistId:b.stylist,stylist:b.stylistName,services:b.services.map(s=>s.name).join(', '),
    date:b.date,time:b.time,endTime:toTime(b.start+b.mins),total:b.total,status:SN[b.status]});
  async function add(b){
    if(!free(b.stylist,b.date,b.start,b.mins))return{error:'SLOT_TAKEN'};
    b.id=newId();b.status='booked';b.created=Date.now();
    const a=load();a.push(b);save(a);
    const r=await post(row(b));
    if(r&&r.error==='SLOT_TAKEN'){save(load().filter(x=>x.id!==b.id));return{error:'SLOT_TAKEN'}}
    return{booking:b,synced:!!(r&&(r.ok||r.success)),syncError:r&&r.error};
  }
  async function update(id,patch){
    const a=load(),b=a.find(x=>x.id===id);if(!b)return;Object.assign(b,patch);save(a);
    return post(row(b,'updateBooking'));
  }
  async function pull(){
    const u=sheetUrl();if(!u)return false;
    try{
      const r=await fetch(u+(u.includes('?')?'&':'?')+'action=getBookings&sheet=Bookings');
      const j=await r.json();if(!j||!j.bookings)return false;
      const a=load(),idx={};a.forEach(b=>idx[b.id]=b);
      j.bookings.forEach(x=>{
        const id=String(x.BookingID||'');if(!id)return;
        const bNorm=String(x.Branch||'').trim().toLowerCase();
        const br=SALON_DEMO.BRANCHES.find(b=>b.id===bNorm||b.name.toLowerCase()===bNorm);if(!br)return;
        let st=String(x.Status||'booked').toLowerCase().replace('-','');if(st==='noshow')st='cancelled';
        const o=idx[id];
        if(o){o.status=st;o.total=+x.TotalINR||0;return}
        const start=toMin(String(x.StartTime||'0:0')),end=toMin(String(x.EndTime||'0:0'));
        a.push({id,branch:br.id,stylist:String(x.StylistID),stylistName:String(x.Stylist),date:String(x.Date),time:toTime(start),start,
          mins:Math.max(15,end-start),services:String(x.Services||'').split(', ').filter(Boolean).map(n=>({id:'',name:n,price:0})),
          total:+x.TotalINR||0,name:String(x.CustomerName||''),phone:String(x.Phone||'').replace(/^'/,''),status:st,created:Date.now()});
      });
      save(a);return true;
    }catch(e){return false}
  }
  async function syncAll(){
    const u=sheetUrl();if(!u)return{ok:false,error:'Paste your Apps Script /exec URL first.'};
    const a=load();let pushed=0;
    for(const b of a){
      const r=await post(row(b,b.status==='booked'?'createBooking':'updateBooking'));
      if(!r||(!r.ok&&!r.success&&r.error!=='SLOT_TAKEN'))return{ok:false,error:(r&&r.error)||'Could not write to Google Sheet'};
      pushed++;
    }
    const pulled=await pull();
    if(!pulled&&pushed===0)return{ok:false,error:'Could not reach Apps Script URL (check URL & Deploy -> Anyone)'};
    return{ok:true,pushed,pulled};
  }
  const syncClient=c=>post({action:'upsert',sheet:'Clients',payload:c});
  return{load,save,seed,slots,add,update,pull,syncAll,syncClient,free,toMin,toTime,today,nowMin,label,sheetUrl,
    setSheetUrl:v=>v.trim()?localStorage.setItem(U,v.trim()):localStorage.removeItem(U)};
})();

// شاشة ميقاتي — المزامنة مع Firebase (التحكم من الجوال)
'use strict';
const FB = 'https://shasha-6764f-default-rtdb.firebaseio.com';
const Sync = {
  id: null, sources: {},
  url(path){ return FB+'/screens/'+this.id+(path||'')+'.json'; },
  put(path, data){ if(!this.id) return Promise.reject(); return fetch(this.url(path), {method:'PUT', body:JSON.stringify(data)}).then(r=>{ if(!r.ok) throw new Error(r.status); return r; }); },
  get(path){ if(!this.id) return Promise.reject(); return fetch(this.url(path)).then(r=>r.ok?r.json():null); },
  del(id){ return fetch(FB+'/screens/'+id+'.json', {method:'DELETE'}).catch(()=>{}); },
  // الاستماع لعقدة: cb(data كاملة) عند كل تغيّر
  listen(path, cb){
    const old=this.sources[path]; if(old){ old.close(); }
    if(!this.id || !window.EventSource) return;
    let mirror=null;
    const es=new EventSource(this.url(path));
    const apply=(ev, patch)=>{ try{
      const m=JSON.parse(ev.data); if(!m) return;
      if(m.path==='/'){ mirror = patch ? Object.assign(mirror||{}, m.data) : m.data; }
      else { const ks=m.path.split('/').filter(Boolean); if(mirror==null||typeof mirror!=='object') mirror={}; let o=mirror; ks.slice(0,-1).forEach(k=>{ if(o[k]==null||typeof o[k]!=='object') o[k]={}; o=o[k]; });
        if(patch) o[ks[ks.length-1]]=Object.assign(o[ks[ks.length-1]]||{}, m.data); else if(m.data==null) delete o[ks[ks.length-1]]; else o[ks[ks.length-1]]=m.data; }
      cb(mirror);
    }catch(e){} };
    es.addEventListener('put', e=>apply(e,false));
    es.addEventListener('patch', e=>apply(e,true));
    this.sources[path]=es;
  },
  stop(){ Object.values(this.sources).forEach(s=>s.close()); this.sources={}; },
  newId(){ const a='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; const r=new Uint8Array(32); (window.crypto||{}).getRandomValues?crypto.getRandomValues(r):r.forEach((_,i)=>r[i]=Math.random()*256); r.forEach(x=>s+=a[x%a.length]); return s; }
};
const REMOTE_URL = 'https://p1435h-maker.github.io/shasha-web/remote.html';

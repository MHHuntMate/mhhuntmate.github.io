(() => {
  const repo = 'Xin121424/MH4G-Release';
  const prefix = 'https://github.com/' + repo + '/releases/download/';
  const label = document.getElementById('version');
  const link = document.getElementById('apk');
  function parse(v) {
    const m = /^v?(\d+)\.(\d+)(?:\.(\d+))?(?:r(\d+))?$/.exec(v);
    return m && m.slice(1).map(x => Number(x || 0));
  }
  function compare(a,b) {
    for (let i=0;i<a.length;i++) if(a[i]!==b[i]) return a[i]-b[i];
    return 0;
  }
  function use(tag,file) {
    const v=parse(tag), name=/^HuntMate4G-(v[0-9.r]+)\.apk$/.exec(file);
    const apk=name && parse(name[1]);
    if(!v || !apk || compare(v,apk) || compare(v,parse(label.textContent))<0) return;
    link.href=prefix+tag+'/'+file;
    label.textContent=tag;
  }
  async function load(url) {
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),5000);
    try {
      const r=await fetch(url,{cache:'no-store',signal:controller.signal});
      if(!r.ok) throw Error();
      return await r.json();
    } finally {clearTimeout(timer)}
  }
  if(location.protocol==='file:') return;
  load('./version.json').then(r=>use(r.tag,r.apk)).catch(()=>{});
  load('https://api.github.com/repos/'+repo+'/releases/latest').then(r=>{
    if(r.draft || r.prerelease) return;
    for(const a of r.assets || []) {
      if(a.browser_download_url===prefix+r.tag_name+'/'+a.name) use(r.tag_name,a.name);
    }
  }).catch(()=>{});
})();

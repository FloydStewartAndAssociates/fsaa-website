// Start the download while the reviewer enters their code. Never cache the code.
function preparePreview(url, input) {
  let download;
  async function load() {
    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 60000);
      try {
        const response = await fetch(url, {signal: controller.signal});
        if (!response.ok) {
          if (response.status < 500) return null;
          throw new Error('Preview unavailable');
        }
        return new Uint8Array(await response.arrayBuffer());
      } catch {
        if (attempt) return null;
      } finally {
        clearTimeout(timer);
      }
    }
  }
  function start() {
    return download ??= load().then(data => {
      if (!data) download = null;
      return data;
    });
  }
  if (!navigator.connection?.saveData) input.addEventListener('input', start, {once:true});
  return async () => {
    const data = await start();
    if (!data) throw new Error('Download failed');
    return data;
  };
}

// Keep the opaque preview sandbox. Only forward the two public subscription requests.
function connectSubscription(frame, brand) {
  window.addEventListener('message', async event => {
    if(event.source!==frame.contentWindow || event.origin!=='null'||event.data?.type!=='subscription')return
    const port=event.ports[0],{path,body}=event.data
    if(!port||!(path==='/config'||(path==='/signup'&&body?.brand===brand)))return
    try{
      const r=await fetch('https://fsaa-subscriptions.loydie319.workers.dev'+path,{
        signal:AbortSignal.timeout(14000),
        ...(path==='/signup'?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
      })
      port.postMessage(await r.json())
    }catch{port.postMessage(null)}
  })
}

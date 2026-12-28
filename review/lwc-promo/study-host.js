// Keep the private promo sandboxed. The public study runs on its own origin path.
function connectStudy(promo) {
  const dialog = document.getElementById('study');
  const frame = dialog.querySelector('iframe');
  const room = () => /^#room=[0-9a-f]{32}$/.test(location.hash) ? location.hash : '';
  window.foodStudyHost = {
    frame,
    close: () => dialog.close(),
    invite(id) {
      if (id && !/^[0-9a-f]{32}$/.test(id)) throw new Error('Invalid room');
      const url = new URL(location.href);
      url.hash = id ? 'room=' + id : '';
      if (url.href !== location.href) history.replaceState(null, '', url);
      return url.href;
    }
  };
  function openStudy() {
    if (dialog.open) return;
    frame.src = '/everyday-food-study/' + room();
    dialog.showModal();
  }
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclose = () => {
    const outcome = frame.contentWindow.getStudyOutcome?.();
    frame.removeAttribute('src');
    if (room()) window.foodStudyHost.invite(null);
    // The sandbox has an opaque origin. Address only its own window.
    if (outcome) promo.contentWindow.postMessage({type:'study-result', outcome}, '*');
  };
  window.addEventListener('message', event => {
    if (event.source !== promo.contentWindow) return;
    if (event.data === 'open-study' || (event.data === 'study-ready' && room())) openStudy();
  });
}

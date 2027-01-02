(() => {
  const links = document.querySelectorAll('.training[data-certificate-alt]');
  const viewer = document.querySelector('#certificate');
  if (!viewer?.showModal) return;
  const fullSize = viewer.querySelector('form a');
  const image = viewer.querySelector('img');
  links.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      fullSize.href = link.href;
      image.alt = link.dataset.certificateAlt;
      image.width = Number(link.dataset.certificateWidth);
      image.height = Number(link.dataset.certificateHeight);
      image.src = link.href;
      viewer.showModal();
    });
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
})();

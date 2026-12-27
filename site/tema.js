// Roda antes de a página aparecer, para não piscar clara em quem escolheu a versão escura.
try {document.documentElement.dataset.tema = localStorage.getItem('tema') || ''} catch {}

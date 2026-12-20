// ============ CONFIGURAÇÃO ============
// Se mudar o endereço do servidor, altere só aqui.
const API_BASE = 'https://bsmotores-esquemas.onrender.com/api';
const API_URL = `${API_BASE}/motores`;

// ============ UTILITÁRIOS ============
// Evita injeção de HTML (XSS) ao mostrar dados vindos do banco
const escapeHtml = (valor) =>
  String(valor ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

// Só aceita links https (imagens/PDFs do Cloudinary)
const urlSegura = (url) => (/^https:\/\//i.test(url) ? url : '#');

// ============ LOADING (com aviso de servidor acordando) ============
let timerAviso = null;
const toggleLoading = (show) => {
  const loading = document.getElementById('loading');
  if (!loading) return;
  const texto = loading.querySelector('p');
  loading.style.display = show ? 'flex' : 'none';
  clearTimeout(timerAviso);
  if (texto) texto.textContent = 'Carregando...';
  if (show && texto) {
    timerAviso = setTimeout(() => {
      texto.textContent = 'Acordando o servidor, pode levar até 1 minuto...';
    }, 4000);
  }
};

// ============ SENHA DE ACESSO (cadastrar/editar/apagar) ============
const getChave = () => localStorage.getItem('adminKey') || '';
const pedirChave = () => {
  const chave = prompt('Digite a senha de acesso para alterar esquemas:');
  if (chave) localStorage.setItem('adminKey', chave);
  return chave;
};

// fetch que envia a senha e pede de novo se for recusada
async function fetchAutenticado(url, opcoes = {}) {
  if (!getChave() && !pedirChave()) {
    throw new Error('Senha não informada.');
  }
  const enviar = () => fetch(url, {
    ...opcoes,
    headers: { ...(opcoes.headers || {}), 'x-admin-key': getChave() }
  });
  let resp = await enviar();
  if (resp.status === 401) {
    localStorage.removeItem('adminKey');
    if (!pedirChave()) throw new Error('Senha não informada.');
    resp = await enviar();
    if (resp.status === 401) localStorage.removeItem('adminKey');
  }
  return resp;
}

// ============ PWA: service worker ============
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

// "Acorda" o servidor do Render assim que o app abre
fetch(`${API_BASE}/ping`).catch(() => {});

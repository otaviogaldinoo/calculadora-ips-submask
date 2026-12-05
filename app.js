/**
 * Subnet Calc - Lógica de cálculo de rede
 * Funciona 100% no cliente, sem dependências externas
 */

// ========================================
// Utilitários de IP
// ========================================

function ipToInt(ip) {
  return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
}

function intToIp(int) {
  return [
    (int >>> 24) & 255,
    (int >>> 16) & 255,
    (int >>> 8) & 255,
    int & 255
  ].join('.');
}

function intToBinary(int) {
  return [
    ((int >>> 24) & 255).toString(2).padStart(8, '0'),
    ((int >>> 16) & 255).toString(2).padStart(8, '0'),
    ((int >>> 8) & 255).toString(2).padStart(8, '0'),
    (int & 255).toString(2).padStart(8, '0')
  ].join('.');
}

function parseMask(maskStr) {
  // Aceita: "255.255.255.0", "/24", "24"
  maskStr = maskStr.trim();
  if (maskStr.startsWith('/')) maskStr = maskStr.slice(1);
  if (!maskStr.includes('.')) {
    const cidr = parseInt(maskStr, 10);
    if (cidr < 0 || cidr > 32) throw new Error('CIDR inválido (0-32)');
    return (~0 << (32 - cidr)) >>> 0;
  }
  return ipToInt(maskStr);
}

function cidrFromMask(mask) {
  let count = 0;
  for (let i = 31; i >= 0; i--) {
    if (mask & (1 << i)) count++;
    else break;
  }
  // Verifica se é máscara contígua
  const inverted = ~mask & 0xFFFFFFFF;
  if (inverted & (inverted + 1)) {
    // Não é contígua (ex: 255.0.255.0)
    return null;
  }
  return count;
}

function validateIp(ipStr) {
  const parts = ipStr.split('.');
  if (parts.length !== 4) return false;
  return parts.every(p => {
    const n = parseInt(p, 10);
    return n >= 0 && n <= 255 && String(n) === p; // sem leading zeros
  });
}

// ========================================
// Cálculo principal
// ========================================

function calculateNetwork(ipStr, maskStr) {
  // Parse IP (pode vir com CIDR: "192.168.1.45/24")
  let ip = ipStr.trim();
  let mask = maskStr?.trim() || '';

  if (ip.includes('/') && !mask) {
    [ip, mask] = ip.split('/');
    mask = '/' + mask;
  }

  if (!validateIp(ip)) {
    throw new Error('IP inválido. Use formato: 192.168.1.45');
  }

  const ipInt = ipToInt(ip);
  const maskInt = parseMask(mask || '255.255.255.0');
  const cidr = cidrFromMask(maskInt);

  const networkInt = ipInt & maskInt;
  const broadcastInt = networkInt | (~maskInt & 0xFFFFFFFF);
  const firstHostInt = networkInt + 1;
  const lastHostInt = broadcastInt - 1;
  const totalHosts = broadcastInt - networkInt - 1;
  const usableHosts = Math.max(0, totalHosts);
  const wildcardInt = ~maskInt & 0xFFFFFFFF;

  // Classe do IP (histórico, mas útil para estudo)
  const firstOctet = (ipInt >>> 24) & 255;
  let ipClass = '', ipType = '';

  if (firstOctet <= 127) ipClass = 'A';
  else if (firstOctet <= 191) ipClass = 'B';
  else if (firstOctet <= 223) ipClass = 'C';
  else if (firstOctet <= 239) ipClass = 'D (Multicast)';
  else ipClass = 'E (Experimental)';

  // Tipo: Privada (RFC 1918), Loopback, Link-local, Pública
  const isPrivate =
    (firstOctet === 10) ||
    (firstOctet === 172 && ((ipInt >>> 16) & 255) >= 16 && ((ipInt >>> 16) & 255) <= 31) ||
    (firstOctet === 192 && ((ipInt >>> 16) & 255) === 168);
  const isLoopback = firstOctet === 127;
  const isLinkLocal = firstOctet === 169 && ((ipInt >>> 16) & 255) === 254;

  if (isLoopback) ipType = 'Loopback';
  else if (isLinkLocal) ipType = 'Link-local (APIPA)';
  else if (isPrivate) ipType = 'Privada (RFC 1918)';
  else if (ipClass.startsWith('D') || ipClass.startsWith('E')) ipType = 'Reservada';
  else ipType = 'Pública';

  return {
    ip: ip,
    ipInt,
    mask: intToIp(maskInt),
    maskInt,
    cidr: cidr !== null ? `/${cidr}` : 'Inválida',
    network: intToIp(networkInt),
    broadcast: intToIp(broadcastInt),
    firstHost: usableHosts > 0 ? intToIp(firstHostInt) : 'N/A',
    lastHost: usableHosts > 0 ? intToIp(lastHostInt) : 'N/A',
    totalHosts,
    usableHosts,
    wildcard: intToIp(wildcardInt),
    binary: {
      ip: intToBinary(ipInt),
      mask: intToBinary(maskInt),
      network: intToBinary(networkInt),
      broadcast: intToBinary(broadcastInt)
    },
    ipClass,
    ipType,
    isPrivate,
    isLoopback,
    isLinkLocal
  };
}

// ========================================
// UI - Renderização
// ========================================

const form = document.getElementById('calc-form');
const ipInput = document.getElementById('ip-input');
const maskInput = document.getElementById('mask-input');
const resultsSection = document.getElementById('results');
const resultsGrid = document.getElementById('results-grid');
const binaryGrid = document.getElementById('binary-grid');
const classInfo = document.getElementById('class-info');
const errorToast = document.getElementById('error-toast');
const themeToggle = document.getElementById('theme-toggle');
const shareBtn = document.getElementById('share-btn');
const clearBtn = document.getElementById('clear-btn');

const RESULT_FIELDS = [
  { key: 'network', label: 'Rede', icon: '🌐' },
  { key: 'broadcast', label: 'Broadcast', icon: '📡' },
  { key: 'firstHost', label: 'Primeiro Host', icon: '▶️' },
  { key: 'lastHost', label: 'Último Host', icon: '⏹️' },
  { key: 'usableHosts', label: 'Hosts Úteis', icon: '👥' },
  { key: 'mask', label: 'Máscara', icon: '🎭' },
  { key: 'cidr', label: 'CIDR', icon: '📏' },
  { key: 'wildcard', label: 'Wildcard', icon: '🔄' }
];

function showToast(message, isError = true) {
  errorToast.textContent = message;
  errorToast.className = 'toast ' + (isError ? 'toast-error' : '');
  errorToast.classList.remove('hidden');
  setTimeout(() => errorToast.classList.add('hidden'), 4000);
}

function renderResults(data) {
  resultsGrid.innerHTML = '';

  RESULT_FIELDS.forEach(field => {
    const value = data[field.key];
    const div = document.createElement('div');
    div.className = 'result-item' + (field.key === 'usableHosts' ? ' full-width' : '');
    div.innerHTML = `
      <span class="result-label">${field.icon} ${field.label}</span>
      <span class="result-value">
        <span>${value}</span>
        <button class="copy-btn" data-copy="${value}" aria-label="Copiar ${field.label}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
        </button>
      </span>
    `;
    resultsGrid.appendChild(div);
  });

  // Binary
  binaryGrid.innerHTML = '';
  const binaryItems = [
    { key: 'ip', label: 'IP' },
    { key: 'mask', label: 'Máscara' },
    { key: 'network', label: 'Rede' },
    { key: 'broadcast', label: 'Broadcast' }
  ];
  binaryItems.forEach(item => {
    const div = document.createElement('div');
    div.className = 'binary-row';
    div.innerHTML = `
      <span class="binary-label">${item.label}</span>
      <span class="binary-value">${data.binary[item.key]}</span>
    `;
    binaryGrid.appendChild(div);
  });

  // Class info
  const typeClass = data.isPrivate ? 'badge-private' : (data.isLoopback || data.isLinkLocal ? 'badge-special' : 'badge-public');
  classInfo.innerHTML = `
    <div class="class-badge">
      <span>Classe: <span class="badge-class">${data.ipClass}</span></span>
      <span>Tipo: <span class="${typeClass}">${data.ipType}</span></span>
    </div>
  `;
  classInfo.classList.remove('hidden');

  resultsSection.classList.remove('hidden');
  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function copyToClipboard(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    btn.classList.add('copied');
    const svg = btn.querySelector('svg');
    svg.innerHTML = '<polyline points="20 6 9 17 4 12"></polyline>';
    setTimeout(() => {
      btn.classList.remove('copied');
      svg.innerHTML = '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>';
    }, 1500);
  });
}

function shareResult(data) {
  const url = new URL(window.location.href);
  url.searchParams.set('ip', data.ip);
  url.searchParams.set('mask', data.mask.replace('/', ''));
  navigator.clipboard.writeText(url.toString()).then(() => {
    const originalText = shareBtn.innerHTML;
    shareBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
      Copiado!
    `;
    setTimeout(() => shareBtn.innerHTML = originalText, 2000);
  });
}

function loadFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const ip = params.get('ip');
  const mask = params.get('mask');
  if (ip && mask) {
    ipInput.value = ip;
    maskInput.value = '/' + mask;
    calculate();
  }
}

function calculate() {
  const ip = ipInput.value.trim();
  const mask = maskInput.value.trim();

  if (!ip) {
    showToast('Digite um endereço IP');
    ipInput.focus();
    return;
  }

  try {
    const data = calculateNetwork(ip, mask);
    renderResults(data);
  } catch (e) {
    showToast(e.message);
  }
}

function clearForm() {
  ipInput.value = '';
  maskInput.value = '';
  resultsSection.classList.add('hidden');
  errorToast.classList.add('hidden');
  ipInput.focus();
}

// ========================================
// Theme
// ========================================

function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
}

// ========================================
// Event Listeners
// ========================================

form.addEventListener('submit', (e) => {
  e.preventDefault();
  calculate();
});

clearBtn.addEventListener('click', clearForm);

themeToggle.addEventListener('click', toggleTheme);

shareBtn.addEventListener('click', () => {
  const ip = ipInput.value.trim();
  const mask = maskInput.value.trim();
  if (ip) {
    try {
      const data = calculateNetwork(ip, mask);
      shareResult(data);
    } catch (e) {
      showToast('Calcule primeiro antes de compartilhar');
    }
  }
});

// Delegação para botões de copiar
resultsGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.copy-btn');
  if (btn) {
    copyToClipboard(btn.dataset.copy, btn);
  }
});

// Enter no input também calcula
[ipInput, maskInput].forEach(input => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      calculate();
    }
  });
});

// ========================================
// Init
// ========================================

initTheme();
loadFromUrl();

// Foco automático no IP ao carregar
if (!ipInput.value) {
  ipInput.focus();
}

// Service Worker para offline (opcional)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      // SW opcional, ignora erro
    });
  });
}
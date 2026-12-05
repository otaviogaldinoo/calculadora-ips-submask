# Subnet Calc

Calculadora de sub-rede CIDR/VLSM **100% client-side**, responsiva, funciona offline e no celular. Ideal para estudantes de redes, técnicos e engenheiros.

![Demo](https://img.shields.io/badge/status-functional-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-ready-success)

## ✨ Funcionalidades

- **Cálculo completo**: Rede, Broadcast, Primeiro/Último Host, Hosts úteis, Máscara, Wildcard, CIDR
- **Representação binária** de IP, Máscara, Rede e Broadcast
- **Identificação de classe** (A, B, C, D, E) e tipo (Privada RFC 1918, Pública, Loopback, Link-local)
- **Input flexível**: IP + Máscara separados **ou** notação CIDR (`192.168.1.45/24`)
- **Copiar com um toque** cada resultado
- **Compartilhar link** com parâmetros preenchidos (`?ip=192.168.1.45&mask=24`)
- **Tema claro/escuro** (salva preferência)
- **Funciona offline** após primeiro carregamento (Service Worker)
- **PWA ready** — instala no celular como app
- **Acessível** — semântico, foco visível, ARIA labels

## 🚀 Demo Online

👉 **https://otaviogaldinoo.github.io/calculadora-ips-submask/**

## 📱 Como usar no celular

1. Acesse o link acima pelo navegador do celular
2. Toque no menu do navegador (⋮ ou □) → **"Adicionar à tela inicial"** / **"Instalar app"**
3. Use como app nativo, inclusive offline

## 🛠️ Desenvolvimento Local

```bash
# Clone o repositório
git clone https://github.com/otaviogaldinoo/calculadora-ips-submask.git
cd calculadora-ips-submask

# Sirva localmente (qualquer static server)
# Opção 1: Python
python -m http.server 8000

# Opção 2: Node (npx serve)
npx serve .

# Opção 3: VS Code Live Server
# Clique com botão direito no index.html → "Open with Live Server"
```

Acesse `http://localhost:8000`

## 📦 Deploy no GitHub Pages

1. Crie um repositório público chamado `calculadora-ips-submask`
2. Faça push dos arquivos:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/calculadora-ips-submask.git
   git push -u origin main
   ```
3. No GitHub: **Settings** → **Pages** → Source: `Deploy from a branch` → Branch: `main` / `/ (root)` → Save
4. Aguarde ~1 min → seu site estará em `https://SEU_USUARIO.github.io/calculadora-ips-submask/`

## 📁 Estrutura

```
calculadora-ips-submask/
├── index.html      # Estrutura HTML semântica
├── style.css       # Mobile-first, CSS custom properties, dark mode
├── app.js          # Lógica pura (sem dependências) + UI
├── manifest.json   # PWA manifest
├── sw.js           # Service Worker (offline)
├── README.md
└── .gitignore
```

## 🧮 Exemplos de Cálculo

| Entrada | Rede | Broadcast | Hosts Úteis | CIDR |
|---------|------|-----------|-------------|------|
| `192.168.1.45 / 255.255.255.0` | 192.168.1.0 | 192.168.1.255 | 254 | /24 |
| `10.0.0.1 / 255.255.0.0` | 10.0.0.0 | 10.0.255.255 | 65.534 | /16 |
| `172.16.10.50/20` | 172.16.0.0 | 172.16.15.255 | 4.094 | /20 |
| `192.168.1.1/30` | 192.168.1.0 | 192.168.1.3 | 2 | /30 |

## 🎯 Casos de Uso

- **Sala de aula**: Consulta rápida no celular durante aula de redes
- **Prova/Certificação**: CCNA, CompTIA Network+, cursos técnicos
- **Trabalho de campo**: Técnico de campo, ISP, suporte NOC
- **Estudo**: Verificação manual de cálculos de sub-rede/VLSM

## 🔧 Tecnologias

- **HTML5** semântico + **CSS3** (Custom Properties, Grid, Flexbox)
- **Vanilla JS** (ES6+) — zero dependências, ~3KB gzipped
- **Service Worker** + **Web App Manifest** (PWA)
- **GitHub Pages** (hospedagem gratuita)

## 📚 Referências de Estudo

- [RFC 791 - IP](https://tools.ietf.org/html/rfc791)
- [RFC 1918 - Private Address Space](https://tools.ietf.org/html/rfc1918)
- [RFC 4632 - CIDR](https://tools.ietf.org/html/rfc4632)
- [Subnetting Made Easy (YouTube)](https://www.youtube.com/results?search_query=subnetting+made+easy)

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'feat: adiciona X'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

## 📄 Licença

MIT License — veja [LICENSE](LICENSE) para detalhes.

---

Desenvolvido por **Otávio Galdino** — Técnico em Redes de Computadores
[GitHub](https://github.com/otaviogaldinoo) • [LinkedIn](https://linkedin.com/in/otaviogaldinoo)
• [Demo](https://otaviogaldinoo.github.io/calculadora-ips-submask/)
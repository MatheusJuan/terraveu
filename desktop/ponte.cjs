// Roda isolada do jogo. Entrega à página só cinco funções; nada de Node ou Electron.
const { contextBridge, ipcRenderer } = require('electron');
const pedir = (op, ...a) => { const r = ipcRenderer.sendSync('armazem', op, ...a); if (r.erro) throw new Error(r.erro); return r.v; };

contextBridge.executeInMainWorld({
  args: [{ ler: k => pedir('ler', k), gravar: (k, v) => pedir('gravar', k, v), apagar: k => pedir('apagar', k), janela: op => ipcRenderer.invoke('janela', op) }],
  func: api => {
    // O jogo continua usando localStorage; aqui ele passa a ser um arquivo por mundo. Erro de disco vira exceção, que o jogo já trata.
    const loja = { getItem: k => api.ler(String(k)) ?? null, setItem: (k, v) => api.gravar(String(k), String(v)), removeItem: k => api.apagar(String(k)) };
    Object.defineProperty(window, 'localStorage', { value: loja });
    // Tela cheia da janela, não da página: assim o Esc só solta o mouse.
    Element.prototype.requestFullscreen = () => api.janela('cheia');
    addEventListener('DOMContentLoaded', () => {
      const botao = (texto, op, depois) => { const b = document.createElement('button'); b.className = 'op'; b.textContent = texto; b.onclick = async () => { const r = await api.janela(op); if (r) depois?.(r); }; return b; };
      const aviso = document.createElement('p'); aviso.setAttribute('role', 'status'); aviso.style.margin = '0 0 8px';
      const mundos = document.querySelector('#mundos'), voltar = mundos.querySelector('[data-ir=inicio]');
      const dizer = t => { document.querySelector('[data-ir=mundos]').click(); aviso.textContent = t; };
      voltar.before(botao('Importar mundos', 'importar', dizer), botao('Exportar mundos', 'exportar', dizer), aviso);
      // Grava antes de fechar: numa máquina lenta, o pagehide do fechamento pode não terminar a tempo (falhou no CI).
      const sair = botao('Sair do jogo', 'sair'), fechar = sair.onclick; sair.onclick = () => { dispatchEvent(new Event('pagehide')); return fechar(); };
      document.querySelector('#versao').before(sair);
      // Sem navegador nem internet: os links viram texto.
      const css = document.createElement('style'); css.textContent = '#github{display:none!important}.creditos a{pointer-events:none}'; document.head.append(css);
    });
  },
});

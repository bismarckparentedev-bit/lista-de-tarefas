// Lista de tarefas com categorias, prioridades, prazos e painel de produtividade.
const { fmt, esc } = Painel;

const CATEGORIAS = [
  { nome: 'Trabalho', cor: 'var(--s1)' },
  { nome: 'Estudos', cor: 'var(--s2)' },
  { nome: 'Casa', cor: 'var(--s3)' },
  { nome: 'Pessoal', cor: 'var(--s7)' },
];
const PRIORIDADES = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };
const corCat = (n) => CATEGORIAS.find((c) => c.nome === n)?.cor ?? 'var(--texto-2)';
const hoje = () => Painel.hojeISO();

// Tarefas de exemplo espalhadas pelas últimas duas semanas
function exemplo() {
  const r = Painel.aleatorio(31);
  const textos = [
    ['Revisar pull request do colega', 'Trabalho'], ['Preparar apresentação da sprint', 'Trabalho'], ['Responder e-mails do cliente', 'Trabalho'],
    ['Atualizar documentação da API', 'Trabalho'], ['Estudar CSS Grid', 'Estudos'], ['Fazer exercícios de JavaScript', 'Estudos'],
    ['Ler capítulo de algoritmos', 'Estudos'], ['Curso de testes automatizados', 'Estudos'], ['Pagar conta de luz', 'Casa'],
    ['Fazer compras do mês', 'Casa'], ['Consertar a torneira', 'Casa'], ['Marcar consulta no dentista', 'Pessoal'],
    ['Academia', 'Pessoal'], ['Ligar para a família', 'Pessoal'], ['Organizar fotos', 'Pessoal'], ['Configurar backup do notebook', 'Trabalho'],
    ['Deploy no GitHub Pages', 'Estudos'], ['Revisar orçamento', 'Casa'], ['Planejar a semana', 'Pessoal'], ['Corrigir bug do formulário', 'Trabalho'],
    ['Refatorar componente de tabela', 'Trabalho'], ['Assistir aula de Git', 'Estudos'],
  ];
  return textos.map(([texto, categoria], i) => {
    const criada = Painel.hojeISO(-Math.floor(r() * 14));
    const feita = r() < 0.6;
    const diasAteConcluir = Math.floor(r() * 4);
    let concluida = null;
    if (feita) {
      const d = new Date(criada + 'T12:00');
      d.setDate(d.getDate() + diasAteConcluir);
      const iso = d.toISOString().slice(0, 10);
      concluida = iso > hoje() ? hoje() : iso;
    }
    const prazo = r() < 0.75 ? Painel.hojeISO(Math.floor(r() * 12) - 3) : '';
    return { id: 't' + i, texto, categoria, prioridade: ['alta', 'media', 'media', 'baixa'][Math.floor(r() * 4)], prazo, criada, concluida };
  });
}

const banco = Painel.armazem('tarefas-v2', exemplo);
let tarefas = banco.ler();
let filtro = 'pendentes';
const salvar = () => banco.salvar(tarefas);
const atrasada = (t) => !t.concluida && t.prazo && t.prazo < hoje();

// ---------- Lista ----------
const lista = document.querySelector('.lista');
const vazia = document.querySelector('.vazio');

function visiveis() {
  const f = {
    pendentes: (t) => !t.concluida, hoje: (t) => !t.concluida && t.prazo && t.prazo <= hoje(),
    atrasadas: atrasada, concluidas: (t) => t.concluida, todas: () => true,
  }[filtro];
  return tarefas.filter(f).sort((a, b) => (a.prazo || '9999').localeCompare(b.prazo || '9999'));
}

function seloPrazo(t) {
  if (!t.prazo) return '';
  if (t.concluida) return `<span>prazo ${Painel.diaCurto(t.prazo)}</span>`;
  if (t.prazo < hoje()) return `<span class="selo critico">Atrasada · ${Painel.diaCurto(t.prazo)}</span>`;
  if (t.prazo === hoje()) return '<span class="selo alerta">Hoje</span>';
  return `<span class="selo">${Painel.diaCurto(t.prazo)}</span>`;
}

function desenharLista() {
  lista.innerHTML = visiveis().map((t) => `
    <li class="tarefa${t.concluida ? ' feita' : ''}" data-id="${t.id}">
      <input type="checkbox" ${t.concluida ? 'checked' : ''} aria-label="Concluir: ${esc(t.texto)}">
      <div>
        <div class="texto">${esc(t.texto)}</div>
        <div class="meta"><span><i class="cat" style="background:${corCat(t.categoria)}"></i>${esc(t.categoria)}</span> · <span>${PRIORIDADES[t.prioridade]}</span></div>
      </div>
      <div class="meta">${seloPrazo(t)}</div>
      <button type="button" class="remover" aria-label="Remover: ${esc(t.texto)}">✕</button>
    </li>`).join('');
  vazia.hidden = visiveis().length > 0;
  const pend = tarefas.filter((t) => !t.concluida).length;
  document.querySelector('#resumo').textContent = `${pend} pendente${pend === 1 ? '' : 's'} · ${tarefas.filter(atrasada).length} atrasada(s) · ${tarefas.length - pend} concluída(s)`;
  document.querySelector('#limpar').hidden = !tarefas.some((t) => t.concluida);
}

const formulario = document.querySelector('.nova');
formulario.elements.categoria.innerHTML = CATEGORIAS.map((c) => `<option>${c.nome}</option>`).join('');

formulario.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = formulario.elements;
  const texto = f.texto.value.trim();
  if (!texto) return;
  tarefas.push({ id: Date.now().toString(36), texto, categoria: f.categoria.value, prioridade: f.prioridade.value, prazo: f.prazo.value, criada: hoje(), concluida: null });
  f.texto.value = '';
  f.prazo.value = '';
  salvar();
  desenharLista();
  f.texto.focus();
});

lista.addEventListener('change', (e) => {
  if (e.target.type !== 'checkbox') return;
  const t = tarefas.find((x) => x.id === e.target.closest('li').dataset.id);
  t.concluida = e.target.checked ? hoje() : null;
  salvar();
  desenharLista();
});

lista.addEventListener('click', (e) => {
  if (!e.target.classList.contains('remover')) return;
  const id = e.target.closest('li').dataset.id;
  tarefas = tarefas.filter((t) => t.id !== id);
  salvar();
  desenharLista();
});

// Edição com duplo clique (Enter salva, Esc cancela)
lista.addEventListener('dblclick', (e) => {
  if (!e.target.classList.contains('texto')) return;
  const t = tarefas.find((x) => x.id === e.target.closest('li').dataset.id);
  const editor = Object.assign(document.createElement('input'), { className: 'editar', value: t.texto, maxLength: 120 });
  e.target.replaceWith(editor);
  editor.focus();
  let fim = false;
  const concluir = (gravar) => {
    if (fim) return;
    fim = true;
    if (gravar && editor.value.trim()) t.texto = editor.value.trim();
    salvar();
    desenharLista();
  };
  editor.addEventListener('keydown', (k) => { if (k.key === 'Enter') concluir(true); if (k.key === 'Escape') concluir(false); });
  editor.addEventListener('blur', () => concluir(true));
});

document.querySelectorAll('[data-filtro]').forEach((b) => b.addEventListener('click', () => {
  filtro = b.dataset.filtro;
  document.querySelectorAll('[data-filtro]').forEach((x) => x.classList.toggle('ativo', x === b));
  desenharLista();
}));

document.querySelector('#limpar').addEventListener('click', () => {
  tarefas = tarefas.filter((t) => !t.concluida);
  salvar();
  desenharLista();
});

document.querySelector('#restaurar').addEventListener('click', () => {
  if (confirm('Apagar suas tarefas e voltar às de exemplo?')) { tarefas = banco.restaurar(); atualizar(); }
});

// ---------- Painel ----------
function desenharPainel() {
  const pend = tarefas.filter((t) => !t.concluida);
  const dias = Array.from({ length: 14 }, (_, i) => Painel.hojeISO(i - 13));
  const criadas = dias.map((d) => tarefas.filter((t) => t.criada === d).length);
  const feitas = dias.map((d) => tarefas.filter((t) => t.concluida === d).length);
  const semana = feitas.slice(7).reduce((a, b) => a + b, 0);
  const semanaAnt = feitas.slice(0, 7).reduce((a, b) => a + b, 0);
  const comPrazo = tarefas.filter((t) => t.concluida && t.prazo);
  const noPrazo = comPrazo.filter((t) => t.concluida <= t.prazo).length;

  Painel.kpi(document.querySelector('#k-pendentes'), { rotulo: 'Pendentes', valor: fmt.num(pend.length), nota: `${pend.filter((t) => t.prioridade === 'alta').length} de prioridade alta` });
  Painel.kpi(document.querySelector('#k-semana'), {
    rotulo: 'Concluídas nesta semana', valor: fmt.num(semana),
    delta: semanaAnt ? ((semana - semanaAnt) / semanaAnt) * 100 : null, comparacao: 'vs. semana anterior', serie: feitas,
  });
  Painel.kpi(document.querySelector('#k-atrasadas'), { rotulo: 'Atrasadas', valor: fmt.num(tarefas.filter(atrasada).length), nota: 'prazo já passou' });
  Painel.kpi(document.querySelector('#k-taxa'), {
    rotulo: 'Concluídas no prazo', valor: comPrazo.length ? fmt.pct((noPrazo / comPrazo.length) * 100) : '—',
    nota: `${noPrazo} de ${comPrazo.length} com prazo`,
  });

  Painel.colunas(document.querySelector('#g-dias'), {
    titulo: 'Tarefas criadas e concluídas por dia', altura: 260,
    rotulos: dias.map(Painel.diaCurto),
    series: [{ nome: 'Criadas', valores: criadas, cor: 'var(--s7)' }, { nome: 'Concluídas', valores: feitas, cor: 'var(--s3)' }],
  });
  Painel.segmentos(document.querySelector('#g-categorias'), {
    partes: CATEGORIAS.map((c) => ({ nome: c.nome, cor: c.cor, valor: pend.filter((t) => t.categoria === c.nome).length })),
  });
  Painel.barrasH(document.querySelector('#g-prioridades'), {
    itens: Object.entries(PRIORIDADES).map(([k, nome]) => ({ rotulo: nome, valor: pend.filter((t) => t.prioridade === k).length })),
    cor: 'var(--marca)',
  });
  const proximos = pend.filter((t) => t.prazo).sort((a, b) => a.prazo.localeCompare(b.prazo)).slice(0, 6);
  document.querySelector('#t-prazos').innerHTML = proximos.map((t) => `<tr><td>${esc(t.texto)}</td>
    <td><i class="cat" style="background:${corCat(t.categoria)}"></i>${esc(t.categoria)}</td><td>${PRIORIDADES[t.prioridade]}</td>
    <td>${seloPrazo(t) || Painel.dataBR(t.prazo)}</td></tr>`).join('') || '<tr><td colspan="4" class="vazio">Nenhuma tarefa pendente com prazo.</td></tr>';
}

let viewAtual = 'tarefas';
const atualizar = () => (viewAtual === 'painel' ? desenharPainel() : desenharLista());
Painel.tema(document.querySelector('.botao-tema'));
Painel.navegacao((v) => { viewAtual = v; atualizar(); });

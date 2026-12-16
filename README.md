# Lista de Tarefas

Lista de tarefas com categorias, prioridades e prazos, edição com dois cliques e um painel de produtividade.

**▶ Demonstração:** https://bismarckparentedev-bit.github.io/lista-de-tarefas/

![Painel de produtividade](docs/tela.png)

## Como usar

1. Abra a demonstração. Ela vem com algumas tarefas de exemplo das últimas duas semanas.
2. Em **Minhas tarefas**, escreva a tarefa, escolha categoria, prioridade e prazo (opcional) e clique em **Adicionar**.
3. Marque a caixa para concluir. Dê **dois cliques** no texto para editar (Enter salva, Esc cancela). O ✕ remove.
4. Use as abas para ver pendentes, para hoje, atrasadas, concluídas ou todas.
5. No **Painel**, veja quantas tarefas você criou e concluiu por dia, o que está pendente por categoria e prioridade e os próximos prazos.

## O que tem dentro

- Texto digitado nunca vira HTML (textContent / escape)
- Delegação de eventos: um ouvinte para a lista toda
- Dados salvos no localStorage
- Painel com tarefas criadas x concluídas
- Tema claro e escuro, funciona no celular

## Tecnologias

HTML, CSS e JavaScript puro, sem framework, sem build e sem dependências. Os gráficos são SVG desenhados pelo próprio código. Os dados ficam no `localStorage` do navegador.

### Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | Estrutura das telas e dos formulários |
| `script.js` | Regras do sistema, dados de exemplo e desenho das telas |
| `painel.css` | Visual comum a todos os painéis do portfólio (claro e escuro, responsivo) |
| `painel.js` | Gráficos em SVG feitos à mão (colunas, linha, barras, barra segmentada), indicadores e utilidades |

## Como rodar no seu computador

```bash
git clone https://github.com/bismarckparentedev-bit/lista-de-tarefas.git
cd lista-de-tarefas
python -m http.server 8000
```

Depois abra http://localhost:8000. Qualquer servidor estático serve (`npx serve .`, extensão Live Server do VS Code).

---

Projeto de portfólio de [Bismarck Parente](https://bismarckparentedev-bit.github.io/). Empresas, nomes e números são fictícios.

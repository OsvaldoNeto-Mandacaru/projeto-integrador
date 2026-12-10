# Detector de Notícias Falsas — protótipo

Protótipo educacional que faz uma **análise de indícios** de desinformação em
textos jornalísticos. O programa **não** afirma se uma notícia é verdadeira ou
falsa: ele aponta características observáveis no texto e mostra onde elas
aparecem.

Projeto Integrador — 3º ano do Ensino Médio — 2026.

---

## 1. Como abrir

1. Localize a pasta `prototipo`.
2. Dê **duplo clique** no arquivo `index.html`.
3. O navegador padrão abrirá o programa.

Não é necessário instalar nada, conectar-se à internet, usar servidor, webcam
ou câmera. Todos os arquivos são locais.

> Navegadores testados: Google Chrome, Microsoft Edge e Mozilla Firefox
> (versões atuais). O layout também se adapta a telas menores.

---

## 2. O que o programa faz

O usuário informa o **título** e o **texto** da notícia. O analisador aplica
12 regras simples e calcula uma pontuação de 0 a 100.

| Pontuação | Classificação | Interpretação |
|-----------|---------------|---------------|
| 80 a 100 | Baixo risco | Poucos indícios encontrados |
| 50 a 79 | Atenção | Há sinais que merecem verificação |
| 0 a 49 | Alto risco | Muitos sinais de alerta |

A pontuação começa em 100 e perde pontos conforme os sinais encontrados. Cada
sinal tem um peso e uma explicação em linguagem simples.

### Sinais verificados

1. Título em caixa alta.
2. Título sensacionalista.
3. Excesso de exclamações.
4. Apelo para compartilhar.
5. Ausência de fonte.
6. Ausência de autor.
7. Ausência de data.
8. Linguagem absoluta ou exagerada.
9. Números sem fonte.
10. Ausência de citações verificáveis.
11. Fonte vaga ou anônima.
12. Linguagem emocional.

Além disso, o programa:

- destaca no texto os trechos que ativaram cada sinal;
- mostra o peso de cada sinal;
- exibe estatísticas simples (palavras, caracteres e frases);
- recomenda consultar a fonte original e agências de checagem;
- oferece três exemplos prontos para demonstração;
- possui o botão **Limpar**, que apaga os campos e o resultado.

---

## 3. Limitações (importantes)

- A ferramenta analisa **forma**, não **conteúdo**. Um texto bem escrito pode
  conter informação falsa, e um texto com muitos sinais pode conter informação
  verdadeira.
- As regras são palavras-chave e padrões simples. Ironia, contexto e imagens
  não são avaliados.
- O programa não acessa a internet e não consulta bancos de dados.
- O resultado é um **indicador educacional**, não um laudo.
- A decisão final é sempre humana: procure a fonte primária e agências de
  checagem como Lupa, Aos Fatos e Projeto Comprova.

---

## 4. Arquivos do protótipo

| Arquivo | Função |
|---------|--------|
| `index.html` | Estrutura da interface |
| `styles.css` | Aparência, cores, responsividade e impressão |
| `analisador.js` | Motor de análise (regras, pontuação e destaques) |
| `exemplos.js` | Textos fictícios dos botões de demonstração |
| `app.js` | Liga a interface ao motor de análise |
| `README.md` | Este arquivo |

---

## 5. Como executar os testes

Os testes usam os mesmos 10 textos fictícios e podem ser rodados no terminal,
sem navegador:

```bash
node ../testes/executar_testes.js
```

O comando gera:

- `testes/resultados.json` — dados completos da execução;
- `testes/relatorio_testes.md` — relatório legível com a tabela de resultados.

Resultado esperado: **10 de 10 textos classificados como previsto**.

---

## 6. Acessibilidade e projeção

- Contraste alto e fontes grandes, adequados a projetor.
- Navegação por teclado e texto alternativo nos ícones.
- Atalho **Ctrl + Enter** para analisar.
- Estilos de impressão para gerar uma versão em papel do resultado.

---

## 7. Aviso educativo

Este material foi produzido para fins de aprendizagem. Não use o resultado
como prova de que alguém publicou informação falsa. Em caso de dúvida,
consulte veículos profissionais de checagem e as fontes oficiais do fato.

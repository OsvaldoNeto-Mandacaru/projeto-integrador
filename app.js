/*
 * app.js
 * ------------------------------------------------------------------
 * Liga a interface ao motor de análise (analisador.js).
 *
 * Responsabilidades:
 *  - preencher os campos com os exemplos;
 *  - contar palavras e caracteres enquanto o usuário digita;
 *  - executar a análise e montar o painel de resultado;
 *  - permitir limpar os campos.
 * ------------------------------------------------------------------
 */
(function () {
  "use strict";

  var Analisador = window.AnalisadorNoticias;
  var exemplos = window.ExemplosNoticias || [];

  var formulario = document.getElementById("formulario-analise");
  var campoTitulo = document.getElementById("titulo-noticia");
  var campoTexto = document.getElementById("texto-noticia");
  var botaoLimpar = document.getElementById("botao-limpar");
  var mensagemErro = document.getElementById("mensagem-erro");
  var contadorPalavras = document.getElementById("contador-palavras");
  var contadorCaracteres = document.getElementById("contador-caracteres");

  var estadoVazio = document.getElementById("estado-vazio");
  var painelResultado = document.getElementById("painel-resultado");
  var medidor = document.getElementById("medidor");
  var pontuacao = document.getElementById("pontuacao");
  var classificacao = document.getElementById("classificacao");
  var resumoClassificacao = document.getElementById("resumo-classificacao");
  var penalidade = document.getElementById("penalidade");
  var estatisticas = document.getElementById("estatisticas");
  var observacoes = document.getElementById("observacoes");
  var listaSinais = document.getElementById("lista-sinais");
  var totalSinais = document.getElementById("total-sinais");
  var textoTituloDestacado = document.getElementById("texto-titulo-destacado");
  var textoCorpoDestacado = document.getElementById("texto-corpo-destacado");

  var botoesExemplo = document.querySelectorAll(".botao-exemplo");

  if (!Analisador) {
    mostrarErro("Não foi possível carregar o motor de análise. Verifique se o arquivo analisador.js está na mesma pasta.");
    return;
  }

  /* ================================================================
   * 1. Contadores
   * ================================================================ */

  function atualizarContadores() {
    var titulo = campoTitulo.value || "";
    var texto = campoTexto.value || "";
    var palavras = Analisador.utilitarios.contarPalavras(titulo + " " + texto);

    contadorPalavras.textContent = palavras + (palavras === 1 ? " palavra" : " palavras");
    contadorCaracteres.textContent = texto.length + (texto.length === 1 ? " caractere" : " caracteres");
  }

  /* ================================================================
   * 2. Mensagens de erro
   * ================================================================ */

  function mostrarErro(mensagem) {
    mensagemErro.textContent = mensagem;
    mensagemErro.hidden = false;
  }

  function limparErro() {
    mensagemErro.textContent = "";
    mensagemErro.hidden = true;
  }

  /* ================================================================
   * 3. Exemplos
   * ================================================================ */

  function carregarExemplo(indice) {
    var exemplo = exemplos[indice];
    if (!exemplo) return;

    campoTitulo.value = exemplo.titulo;
    campoTexto.value = exemplo.texto;

    limparErro();
    atualizarContadores();
    analisar();

    botoesExemplo.forEach(function (botao) {
      botao.classList.toggle("ativo", Number(botao.dataset.exemplo) === indice);
    });

    painelResultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ================================================================
   * 4. Montagem do resultado
   * ================================================================ */

  function corDoRisco(risco) {
    if (risco === "baixo") return "#157347";
    if (risco === "atencao") return "#a85b08";
    return "#b42318";
  }

  function montarEstatisticas(resultado) {
    var dados = [
      { valor: resultado.estatisticas.palavras, rotulo: "palavras" },
      { valor: resultado.estatisticas.caracteres, rotulo: "caracteres" },
      { valor: resultado.estatisticas.frases, rotulo: "frases" }
    ];

    estatisticas.innerHTML = "";

    dados.forEach(function (item) {
      var caixa = document.createElement("div");
      caixa.className = "estatistica";

      var forte = document.createElement("strong");
      forte.textContent = item.valor;

      var rotulo = document.createElement("span");
      rotulo.textContent = item.rotulo;

      caixa.appendChild(forte);
      caixa.appendChild(rotulo);
      estatisticas.appendChild(caixa);
    });
  }

  function montarObservacoes(resultado) {
    observacoes.innerHTML = "";

    if (!resultado.observacoes || resultado.observacoes.length === 0) {
      observacoes.hidden = true;
      return;
    }

    resultado.observacoes.forEach(function (texto) {
      var paragrafo = document.createElement("p");
      paragrafo.textContent = texto;
      observacoes.appendChild(paragrafo);
    });

    observacoes.hidden = false;
  }

  function montarSinais(resultado) {
    listaSinais.innerHTML = "";

    totalSinais.textContent = resultado.totalSinais === 0
      ? "nenhum sinal"
      : resultado.totalSinais + (resultado.totalSinais === 1 ? " sinal" : " sinais");

    if (resultado.sinais.length === 0) {
      var vazio = document.createElement("div");
      vazio.className = "sem-sinais";
      vazio.textContent = "Nenhum dos sinais observados pela ferramenta foi encontrado neste texto. Isso não confirma que a notícia seja verdadeira: confira a fonte original.";
      listaSinais.appendChild(vazio);
      return;
    }

    resultado.sinais.forEach(function (sinal) {
      var artigo = document.createElement("article");
      artigo.className = "sinal sinal-" + sinal.categoria;

      var topo = document.createElement("div");
      topo.className = "sinal-topo";

      var titulo = document.createElement("h4");
      titulo.textContent = sinal.titulo;

      var peso = document.createElement("span");
      peso.className = "sinal-peso";
      peso.textContent = "-" + sinal.peso + " pts";

      topo.appendChild(titulo);
      topo.appendChild(peso);
      artigo.appendChild(topo);

      var descricao = document.createElement("p");
      descricao.textContent = sinal.descricao;
      artigo.appendChild(descricao);

      var comoVerificar = document.createElement("p");
      comoVerificar.className = "sinal-como";
      comoVerificar.textContent = "Como verificar: " + sinal.comoVerificar;
      artigo.appendChild(comoVerificar);

      if (sinal.evidencias && sinal.evidencias.length > 0) {
        var evidencias = document.createElement("div");
        evidencias.className = "sinal-evidencias";

        sinal.evidencias.slice(0, 6).forEach(function (evidencia) {
          var etiqueta = document.createElement("span");
          etiqueta.textContent = evidencia;
          evidencias.appendChild(etiqueta);
        });

        artigo.appendChild(evidencias);
      }

      listaSinais.appendChild(artigo);
    });
  }

  function analisar() {
    limparErro();

    var titulo = campoTitulo.value.trim();
    var texto = campoTexto.value.trim();

    if (!titulo && !texto) {
      mostrarErro("Preencha pelo menos o título ou o texto da notícia para iniciar a análise.");
      campoTitulo.focus();
      return;
    }

    var resultado = Analisador.analisarNoticia(titulo, texto);

    estadoVazio.hidden = true;
    painelResultado.hidden = false;

    pontuacao.textContent = resultado.pontuacao;
    medidor.style.setProperty("--score", resultado.pontuacao);
    medidor.style.setProperty("--cor-risco", corDoRisco(resultado.risco));
    medidor.setAttribute(
      "aria-label",
      "Pontuação de confiabilidade: " + resultado.pontuacao + " de 100. Classificação: " + resultado.classificacao + "."
    );

    classificacao.textContent = resultado.classificacao;
    classificacao.className = "selo-risco risco-" + resultado.risco;

    resumoClassificacao.textContent = resultado.resumo;

    penalidade.textContent = resultado.penalidade === 0
      ? "Nenhum ponto descontado."
      : "Desconto total: " + resultado.penalidade + " pontos em " + resultado.totalSinais + " sinal(is).";

    montarEstatisticas(resultado);
    montarObservacoes(resultado);
    montarSinais(resultado);

    textoTituloDestacado.innerHTML = resultado.htmlTitulo || "<em class=\"texto-vazio\">(título não informado)</em>";
    textoCorpoDestacado.innerHTML = resultado.htmlTexto || "<em class=\"texto-vazio\">(texto não informado)</em>";
  }

  /* ================================================================
   * 5. Limpeza
   * ================================================================ */

  function limparTudo() {
    campoTitulo.value = "";
    campoTexto.value = "";

    limparErro();
    atualizarContadores();

    painelResultado.hidden = true;
    estadoVazio.hidden = false;

    botoesExemplo.forEach(function (botao) {
      botao.classList.remove("ativo");
    });

    campoTitulo.focus();
  }

  /* ================================================================
   * 6. Eventos
   * ================================================================ */

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    analisar();
  });

  botaoLimpar.addEventListener("click", limparTudo);

  campoTitulo.addEventListener("input", function () {
    atualizarContadores();
    limparErro();
  });

  campoTexto.addEventListener("input", function () {
    atualizarContadores();
    limparErro();
  });

  campoTexto.addEventListener("keydown", function (evento) {
    if ((evento.ctrlKey || evento.metaKey) && evento.key === "Enter") {
      evento.preventDefault();
      analisar();
    }
  });

  botoesExemplo.forEach(function (botao) {
    botao.addEventListener("click", function () {
      carregarExemplo(Number(botao.dataset.exemplo));
    });
  });

  atualizarContadores();
})();

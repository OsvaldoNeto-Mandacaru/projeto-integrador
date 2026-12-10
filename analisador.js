/*
 * analisador.js
 * ------------------------------------------------------------------
 * Motor de análise do Detector de Notícias Falsas.
 *
 * O arquivo funciona tanto no navegador (window.AnalisadorNoticias)
 * quanto no Node.js (module.exports), para que os mesmos testes possam
 * ser executados no terminal.
 *
 * A análise é baseada em regras transparentes. Ela NÃO consulta bancos
 * de dados, NÃO usa inteligência artificial externa e NÃO afirma se uma
 * notícia é verdadeira ou falsa: apenas levanta indícios no texto.
 * ------------------------------------------------------------------
 */
(function (raiz) {
  "use strict";

  /* ================================================================
   * 1. Definição dos sinais, pesos e explicações
   * ================================================================ */

  var DEFINICOES = {
    titulo_caixa_alta: {
      titulo: "Título em caixa alta",
      peso: 10,
      categoria: "titulo",
      descricao:
        "O título usa letras maiúsculas em quase toda a extensão. Esse recurso costuma ser usado para chamar a atenção e pode indicar sensacionalismo.",
      comoVerificar:
        "Confira se o título original realmente está assim e procure a mesma notícia em outro veículo."
    },
    titulo_sensacionalista: {
      titulo: "Título sensacionalista",
      peso: 15,
      categoria: "titulo",
      descricao:
        "O título usa palavras ou expressões de impacto, como “urgente”, “bomba” ou “você não vai acreditar”. Esse tipo de formulação apela à emoção antes de informar.",
      comoVerificar:
        "Busque o mesmo fato em veículos diferentes e desconfie de títulos que prometem emoção em vez de informação."
    },
    exclamacoes: {
      titulo: "Excesso de exclamações",
      peso: 8,
      categoria: "conteudo",
      descricao:
        "Há muitas exclamações no título ou no texto. A pontuação excessiva é usada para aumentar a emoção e a urgência da mensagem.",
      comoVerificar:
        "Compare com a versão publicada na fonte original e observe se o tom é o mesmo."
    },
    apelo_compartilhamento: {
      titulo: "Apelo para compartilhar",
      peso: 12,
      categoria: "conteudo",
      descricao:
        "O texto pede que o leitor compartilhe, repasse ou espalhe a mensagem antes de verificar. Pedidos de compartilhamento imediato são um sinal de alerta.",
      comoVerificar:
        "Não compartilhe antes de confirmar a informação em uma fonte confiável."
    },
    sem_fonte: {
      titulo: "Ausência de fonte",
      peso: 12,
      categoria: "ausencia",
      descricao:
        "Não foi encontrada menção a uma fonte, instituição, estudo, documento ou link que permita conferir a informação.",
      comoVerificar:
        "Procure a fonte primária: site oficial, documento, estudo ou veículo responsável pela publicação."
    },
    sem_autor: {
      titulo: "Ausência de autor",
      peso: 10,
      categoria: "ausencia",
      descricao:
        "O texto não identifica quem escreveu ou publicou a informação. A falta de assinatura dificulta a responsabilização pelo conteúdo.",
      comoVerificar:
        "Verifique se há assinatura, nome da redação ou perfil do autor na página original."
    },
    sem_data: {
      titulo: "Ausência de data",
      peso: 8,
      categoria: "ausencia",
      descricao:
        "Não foi encontrada data de publicação ou de atualização. Informações sem data podem estar desatualizadas ou fora de contexto.",
      comoVerificar:
        "Localize a data no topo ou no rodapé da página original e confira se o fato ainda é atual."
    },
    linguagem_absoluta: {
      titulo: "Linguagem absoluta ou exagerada",
      peso: 10,
      categoria: "conteudo",
      descricao:
        "O texto usa termos como “todos”, “nunca”, “100% comprovado” ou “cura garantida”. Afirmações absolutas costumam ignorar exceções e evidências.",
      comoVerificar:
        "Prefira textos que apresentem evidências, condições e limitações. Desconfie de soluções milagrosas."
    },
    numeros_sem_fonte: {
      titulo: "Números sem fonte",
      peso: 8,
      categoria: "conteudo",
      descricao:
        "Há números, porcentagens ou quantidades sem indicação de onde vieram. Dados sem origem não podem ser conferidos.",
      comoVerificar:
        "Procure o estudo, relatório ou instituição que produziu o número citado."
    },
    sem_citacoes: {
      titulo: "Ausência de citações verificáveis",
      peso: 10,
      categoria: "ausencia",
      descricao:
        "Não há falas atribuídas a pessoas ou instituições identificáveis. Citações com nome, cargo e contexto ajudam a conferir a informação.",
      comoVerificar:
        "Veja se a matéria original apresenta entrevistados, documentos ou trechos de declarações."
    },
    fonte_anonima: {
      titulo: "Fonte vaga ou anônima",
      peso: 8,
      categoria: "conteudo",
      descricao:
        "O texto atribui a informação a “fontes anônimas”, “um especialista” ou “um estudo secreto” sem identificar quem falou. Fontes vagas não podem ser conferidas.",
      comoVerificar:
        "Desconfie de informações que não podem ser rastreadas até uma fonte identificável."
    },
    linguagem_emocional: {
      titulo: "Linguagem emocional",
      peso: 8,
      categoria: "conteudo",
      descricao:
        "O texto usa palavras de forte apelo emocional, como “chocante”, “surreal” ou “absurdo”. O objetivo pode ser provocar reação antes da reflexão.",
      comoVerificar:
        "Separe o fato da opinião e procure uma versão mais objetiva da mesma informação."
    }
  };

  /* ================================================================
   * 2. Listas de termos observados
   * ================================================================ */

  var TERMOS = {
    tituloSensacionalista: [
      "urgente", "bomba", "chocante", "chocantes", "inacreditavel",
      "inacreditaveis", "revelado", "revelam", "revelacao", "revelacoes",
      "escandalo", "escandalos", "vai acabar", "todo mundo", "ninguem",
      "a verdade que", "bizarro", "bizarros", "cuidado", "alerta", "proibido",
      "proibidos", "milagre", "milagroso", "explosivo", "explosivos", "viral",
      "virais", "nao vai acreditar", "voce precisa ver", "ultima hora",
      "exclusivo", "segredo", "segredos", "revolta", "panico", "catastrofe",
      "tragedia", "surreal", "revolucionario", "revolucionarios", "imperdivel",
      "imperdiveis", "socorro", "desespero", "descobriram", "esconde",
      "escondem", "verdade oculta", "verdades ocultas", "ninguem te conta",
      "o que ninguem", "isto e serio"
    ],
    apeloCompartilhamento: [
      "compartilhe", "compartilha", "compartilhem", "repasse", "repassa",
      "repassem", "espalhe", "espalha", "espalhem", "envie para", "envie aos",
      "mande para", "mande aos", "divulgue", "divulga", "passe adiante",
      "copie e cole", "salve este post", "nao deixe", "antes que apaguem",
      "antes que seja removido", "vai sair do ar", "corrente", "ajude a divulgar"
    ],
    linguagemAbsoluta: [
      "sempre", "nunca", "jamais", "todos", "todas", "todo mundo", "ninguem",
      "nenhum", "nenhuma", "100%", "comprovado", "comprovada", "comprovados",
      "comprovadas", "comprovam", "comprova", "definitivo", "definitiva",
      "definitivos", "definitivas", "indiscutivel", "obvio", "obvia", "obvios",
      "obvias", "certamente", "completamente", "totalmente", "milagroso",
      "milagrosa", "milagrosos", "milagrosas", "cura tudo",
      "cura todas as doencas", "extermina", "explode", "acabou", "sem duvida",
      "garantido", "garantida", "garantidos", "garantidas", "infalivel",
      "infaliveis", "cientistas provaram", "esta provado", "ninguem pode negar",
      "e fato", "sempre foi", "nunca falha", "resultados garantidos",
      "em todos os casos", "todos os casos", "todos os participantes",
      "todos os dias"
    ],
    linguagemEmocional: [
      "chocante", "chocantes", "surreal", "inacreditavel", "inacreditaveis",
      "absurdo", "absurda", "absurdos", "absurdas", "revoltante", "revoltantes",
      "imperdivel", "imperdiveis", "aterrorizante", "aterrorizantes",
      "assustador", "assustadora", "assustadores", "assustadoras", "escandalo",
      "escandalos", "panico", "desespero", "vergonha", "monstruoso",
      "monstruosa", "monstruosos", "monstruosas", "de arrepiar",
      "de cair o queixo", "sem palavras"
    ],
    fonteAnonima: [
      "especialista que preferiu nao se identificar",
      "preferiu nao se identificar",
      "preferiram nao se identificar",
      "nao quis se identificar",
      "nao quiseram se identificar",
      "fontes anonimas", "fonte anonima", "fontes sigilosas", "fonte sigilosa",
      "pessoas proximas", "pessoas ligadas", "fontes ligadas",
      "estudo secreto", "informacao exclusiva", "fonte nao identificada",
      "fontes nao identificadas", "um informante"
    ],
    fonte: [
      "fonte", "fontes", "segundo", "de acordo com", "conforme", "divulgado",
      "publicado", "agencia", "instituto", "universidade", "ministerio",
      "secretaria", "prefeitura", "relatorio", "estudo", "pesquisa",
      "levantamento", "dados", "nota oficial", "boletim", "entrevista",
      "declarou", "afirmou", "disse", "informou", "explicou", "site", "portal",
      "jornal", "revista", "governo", "orgao", "fundacao", "conselho",
      "associacao", "sindicato", "hospital", "clinica", "escola", "empresa"
    ],
    fonteNumero: [
      "segundo", "de acordo com", "conforme", "dados", "pesquisa", "estudo",
      "levantamento", "relatorio", "instituto", "universidade", "ministerio",
      "secretaria", "prefeitura", "agencia", "ibge", "oms", "opas",
      "banco central", "boletim", "nota oficial", "divulgado", "publicado"
    ],
    autores: [
      "autor", "autora", "reporter", "jornalista", "colunista", "editor",
      "redacao", "assessoria", "setor de comunicacao",
      "departamento de comunicacao", "equipe de", "texto de", "escrito por"
    ]
  };

  var MESES = [
    "janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho",
    "agosto", "setembro", "outubro", "novembro", "dezembro"
  ];

  /* ================================================================
   * 3. Utilitários de texto
   * ================================================================ */

  function normalizar(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  /**
   * Cria uma versão normalizada do texto e um mapa que liga cada
   * posição normalizada à posição correspondente no texto original.
   * Isso permite destacar o trecho original mesmo com acentos.
   */
  function criarMapaNormalizado(texto) {
    var original = String(texto || "");
    var normalizado = "";
    var mapa = [];

    for (var i = 0; i < original.length; i++) {
      var base = original[i]
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

      for (var j = 0; j < base.length; j++) {
        normalizado += base[j];
        mapa.push(i);
      }
    }

    mapa.push(original.length);
    return { normalizado: normalizado, mapa: mapa };
  }

  function escaparRegex(texto) {
    return String(texto).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function criarRegexTermos(termos) {
    var unicos = Array.from(new Set(termos.map(normalizar)))
      .filter(function (t) { return t.length > 0; })
      .sort(function (a, b) { return b.length - a.length; });

    return new RegExp(
      "(?<![a-z0-9])(" + unicos.map(escaparRegex).join("|") + ")(?![a-z0-9])",
      "g"
    );
  }

  function contemTermo(textoNormalizado, termo) {
    var alvo = normalizar(termo);
    if (!alvo) return false;
    var regex = new RegExp(
      "(?<![a-z0-9])" + escaparRegex(alvo) + "(?![a-z0-9])"
    );
    return regex.test(textoNormalizado);
  }

  function encontrarTermos(texto, termos, opcoes) {
    var dados = criarMapaNormalizado(texto);
    var regex = criarRegexTermos(termos);
    var spans = [];
    var achados = [];
    var match;

    while ((match = regex.exec(dados.normalizado)) !== null) {
      if (match[0].length === 0) {
        regex.lastIndex += 1;
        continue;
      }

      if (opcoes && opcoes.ignorarNegacao) {
        var antes = dados.normalizado.slice(Math.max(0, match.index - 12), match.index);
        if (/(^|\s)(nao|nem)\s+$/.test(antes)) {
          continue;
        }
      }

      var inicio = dados.mapa[match.index];
      var fim = dados.mapa[match.index + match[0].length - 1] + 1;
      var trecho = String(texto).slice(inicio, fim);

      spans.push({
        inicio: inicio,
        fim: fim,
        tipo: (opcoes && opcoes.tipo) || "termo",
        explicacao: (opcoes && opcoes.explicacao) || "Expressão observada pelo analisador."
      });

      if (achados.indexOf(trecho) === -1) {
        achados.push(trecho);
      }
    }

    return { spans: spans, achados: achados };
  }

  function contarExclamacoes(texto) {
    var match = String(texto || "").match(/!/g);
    return match ? match.length : 0;
  }

  function spansExclamacoes(texto) {
    var spans = [];
    var regex = /!+/g;
    var match;
    while ((match = regex.exec(String(texto))) !== null) {
      spans.push({
        inicio: match.index,
        fim: match.index + match[0].length,
        tipo: "exclamacao",
        explicacao: "Exclamação usada para aumentar a emoção da mensagem."
      });
    }
    return spans;
  }

  function contarPalavras(texto) {
    var limpo = String(texto || "").trim();
    if (!limpo) return 0;
    return limpo.split(/\s+/).length;
  }

  function unicos(lista) {
    return Array.from(new Set(lista.filter(Boolean)));
  }

  /* ================================================================
   * 4. Verificações específicas
   * ================================================================ */

  function tituloEmCaixaAlta(titulo) {
    var letras = String(titulo || "").match(/[A-Za-zÀ-ÿ]/g) || [];
    if (letras.length < 12) return false;

    var maiusculas = letras.filter(function (letra) {
      return letra === letra.toUpperCase() && letra !== letra.toLowerCase();
    }).length;

    return maiusculas / letras.length >= 0.75;
  }

  function encontrarNumeros(texto) {
    var original = String(texto || "");
    var spans = [];
    var achados = [];
    var ocupados = [];

    function jaCoberto(inicio, fim) {
      return ocupados.some(function (faixa) {
        return inicio < faixa.fim && fim > faixa.inicio;
      });
    }

    function contexto(inicio, fim) {
      return {
        antes: normalizar(original.slice(Math.max(0, inicio - 24), inicio)),
        depois: normalizar(original.slice(fim, Math.min(original.length, fim + 24))),
        janela: normalizar(original.slice(Math.max(0, inicio - 180), Math.min(original.length, fim + 180)))
      };
    }

    function ehFonte(janela) {
      return TERMOS.fonteNumero.some(function (termo) {
        return contemTermo(janela, termo);
      });
    }

    function deveIgnorar(inicio, fim, valor, bruto) {
      var ctx = contexto(inicio, fim);
      var antes = ctx.antes;
      var depois = ctx.depois;

      if (/https?:\/\/|www\./.test(original.slice(Math.max(0, inicio - 30), fim + 30))) {
        return true;
      }

      if (/(^|\s)(artigo|art\.|inciso|paragrafo|lei|pagina|pag\.|capitulo|secao|item|seculo)\s*$/.test(antes)) {
        return true;
      }

      if (/^\s*(h|hs|hora|horas|min|mins|minuto|minutos|segundo|segundos)\b/.test(depois)) {
        return true;
      }

      if (/^\s*de\s+(janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/.test(depois)) {
        return true;
      }

      if (/\d{1,2}\/\d{1,2}\/$/.test(antes)) {
        return true;
      }

      if (/^-\d{3,4}\b/.test(depois) || /\(\d{2}\)\s*$/.test(antes)) {
        return true;
      }

      if (/^[a-z]/.test(depois) && /-$/.test(antes)) {
        return true;
      }

      var numero = Number(String(valor).replace(/\./g, "").replace(",", "."));
      if (/^\d{4}$/.test(bruto) && numero >= 1900 && numero <= 2099) {
        return true;
      }

      if (bruto.length === 1) {
        return true;
      }

      return false;
    }

    function registrar(inicio, fim, bruto, valor) {
      if (jaCoberto(inicio, fim)) return;
      if (deveIgnorar(inicio, fim, valor, bruto)) return;

      var ctx = contexto(inicio, fim);
      if (ehFonte(ctx.janela)) return;

      ocupados.push({ inicio: inicio, fim: fim });
      spans.push({
        inicio: inicio,
        fim: fim,
        tipo: "numero",
        explicacao: "Número ou porcentagem sem indicação clara de fonte."
      });

      if (achados.indexOf(bruto) === -1) {
        achados.push(bruto);
      }
    }

    var regexRatio = /\b\d+\s*(?:em|de|a)\s*cada\s*\d+\b|\b\d+\s*entre\s*\d+\b/gi;
    var match;

    while ((match = regexRatio.exec(original)) !== null) {
      registrar(match.index, match.index + match[0].length, match[0], "ratio");
    }

    var regexForte = /\b\d+(?:[.,]\d+)?\s*%|\bR\$\s*\d+(?:[.,]\d+)?|\b\d+(?:[.,]\d+)?\s*(?:mil|milhao|milhoes|bilhao|bilhoes)\b/gi;

    while ((match = regexForte.exec(original)) !== null) {
      registrar(match.index, match.index + match[0].length, match[0], "forte");
    }

    var regexNumero = /\b\d{2,4}\b/g;

    while ((match = regexNumero.exec(original)) !== null) {
      registrar(match.index, match.index + match[0].length, match[0], match[0]);
    }

    return { spans: spans, achados: unicos(achados) };
  }

  function temFonte(texto) {
    if (/https?:\/\/|www\./i.test(texto)) return true;
    var norm = normalizar(texto);
    return TERMOS.fonte.some(function (termo) {
      return contemTermo(norm, termo);
    });
  }

  function temAutor(texto) {
    var original = String(texto || "");

    // "Por Nome Próprio" no começo de uma linha ou do texto.
    if (/(^|\n)\s*Por\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-zà-ÿ]+/.test(original)) {
      return true;
    }

    var norm = normalizar(original);
    return TERMOS.autores.some(function (termo) {
      if (termo === "autor" || termo === "autora" || termo === "reporter" ||
          termo === "jornalista" || termo === "colunista" || termo === "editor") {
        return new RegExp("\\b" + escaparRegex(termo) + "\\s*:").test(norm);
      }
      return contemTermo(norm, termo);
    });
  }

  function temData(texto) {
    var norm = normalizar(texto);
    var meses = MESES.join("|");

    if (/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/.test(norm)) return true;

    if (new RegExp("\\b\\d{1,2}\\s+de\\s+(" + meses + ")(\\s+de\\s+\\d{4})?\\b").test(norm)) {
      return true;
    }

    if (new RegExp("\\b(" + meses + ")\\s+de\\s+\\d{4}\\b").test(norm)) {
      return true;
    }

    if (/\b(19|20)\d{2}\b/.test(norm)) return true;

    if (/\b(hoje|ontem|anteontem|nesta|neste|na ultima|no ultimo|publicado em|atualizado em)\b/.test(norm)) {
      return true;
    }

    if (/\bha\s+\d+\s+(dia|dias|hora|horas|semana|semanas)\b/.test(norm)) {
      return true;
    }

    return false;
  }

  function temCitacao(texto) {
    var original = String(texto || "");

    if (/[“"]([^”"]{15,})[”"]/.test(original)) {
      return true;
    }

    if (/\b(disse|afirmou|declarou|explicou|informou|relatou|acrescentou|destacou|ponderou|argumentou)\s+(o|a|os|as)?\s*[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-zà-ÿ]+/.test(original)) {
      return true;
    }

    if (/\bsegundo\s+(o|a)\s+(professor|professora|pesquisador|pesquisadora|coordenador|coordenadora|secretario|secretaria|diretor|diretora|especialista|medico|medica|advogado|advogada)\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(original)) {
      return true;
    }

    return false;
  }

  /* ================================================================
   * 5. Destaques visuais
   * ================================================================ */

  function escaparHTML(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function mesclarSpans(spans) {
    var ordenados = spans.slice().sort(function (a, b) {
      return a.inicio - b.inicio || (b.fim - b.inicio) - (a.fim - a.inicio);
    });

    var resultado = [];

    ordenados.forEach(function (span) {
      if (span.fim <= span.inicio) return;

      var ultimo = resultado[resultado.length - 1];
      if (!ultimo || span.inicio >= ultimo.fim) {
        resultado.push({
          inicio: span.inicio,
          fim: span.fim,
          tipo: span.tipo,
          explicacao: span.explicacao
        });
      } else if (span.fim > ultimo.fim) {
        ultimo.fim = span.fim;
      }
    });

    return resultado;
  }

  function aplicarDestaques(texto, spans) {
    var original = String(texto || "");
    var faixas = mesclarSpans(spans || []);

    if (faixas.length === 0) {
      return escaparHTML(original).replace(/\n/g, "<br>");
    }

    var html = "";
    var posicao = 0;

    faixas.forEach(function (faixa) {
      html += escaparHTML(original.slice(posicao, faixa.inicio));
      html += '<mark class="marca marca-' + faixa.tipo + '" title="' +
        escaparHTML(faixa.explicacao) + '">' +
        escaparHTML(original.slice(faixa.inicio, faixa.fim)) +
        "</mark>";
      posicao = faixa.fim;
    });

    html += escaparHTML(original.slice(posicao));
    return html.replace(/\n/g, "<br>");
  }

  /* ================================================================
   * 6. Função principal
   * ================================================================ */

  function analisarNoticia(titulo, texto) {
    var tituloLimpo = String(titulo || "").trim();
    var textoLimpo = String(texto || "").trim();

    var sinais = [];
    var spansTitulo = [];
    var spansTexto = [];
    var observacoes = [];

    function adicionarSinal(id, opcoes) {
      var definicao = DEFINICOES[id];
      if (!definicao) return;

      var evidencias = unicos((opcoes && opcoes.evidencias) || []);
      sinais.push({
        id: id,
        titulo: definicao.titulo,
        peso: definicao.peso,
        categoria: definicao.categoria,
        descricao: definicao.descricao,
        comoVerificar: definicao.comoVerificar,
        evidencias: evidencias
      });

      if (opcoes && opcoes.spansTitulo) {
        spansTitulo = spansTitulo.concat(opcoes.spansTitulo);
      }
      if (opcoes && opcoes.spansTexto) {
        spansTexto = spansTexto.concat(opcoes.spansTexto);
      }
    }

    var tituloNormalizado = normalizar(tituloLimpo);
    var textoNormalizado = normalizar(textoLimpo);

    /* 6.1 Título em caixa alta */
    if (tituloEmCaixaAlta(tituloLimpo)) {
      adicionarSinal("titulo_caixa_alta", {
        evidencias: ["Título inteiro em letras maiúsculas"],
        spansTitulo: [{
          inicio: 0,
          fim: tituloLimpo.length,
          tipo: "caixa-alta",
          explicacao: "Título em caixa alta: recurso de impacto visual."
        }]
      });
    }

    /* 6.2 Título sensacionalista */
    var sensacionalTitulo = encontrarTermos(tituloLimpo, TERMOS.tituloSensacionalista, {
      tipo: "sensacional",
      explicacao: "Palavra ou expressão de forte apelo no título."
    });

    if (sensacionalTitulo.achados.length > 0) {
      adicionarSinal("titulo_sensacionalista", {
        evidencias: sensacionalTitulo.achados,
        spansTitulo: sensacionalTitulo.spans
      });
    }

    /* 6.3 Excesso de exclamações */
    var exclTitulo = contarExclamacoes(tituloLimpo);
    var exclTexto = contarExclamacoes(textoLimpo);
    if (exclTitulo >= 2 || (exclTitulo + exclTexto) >= 4) {
      adicionarSinal("exclamacoes", {
        evidencias: [String(exclTitulo + exclTexto) + " exclamação(ões) no total"],
        spansTitulo: spansExclamacoes(tituloLimpo),
        spansTexto: spansExclamacoes(textoLimpo)
      });
    }

    /* 6.4 Apelo para compartilhar */
    var apelo = encontrarTermos(
      tituloLimpo + "\n" + textoLimpo,
      TERMOS.apeloCompartilhamento,
      {
        tipo: "compartilhamento",
        explicacao: "Pedido para compartilhar ou repassar a mensagem."
      }
    );

    if (apelo.achados.length > 0) {
      var apeloTitulo = encontrarTermos(tituloLimpo, TERMOS.apeloCompartilhamento, {
        tipo: "compartilhamento",
        explicacao: "Pedido para compartilhar ou repassar a mensagem."
      });
      var apeloTexto = encontrarTermos(textoLimpo, TERMOS.apeloCompartilhamento, {
        tipo: "compartilhamento",
        explicacao: "Pedido para compartilhar ou repassar a mensagem."
      });

      adicionarSinal("apelo_compartilhamento", {
        evidencias: apelo.achados,
        spansTitulo: apeloTitulo.spans,
        spansTexto: apeloTexto.spans
      });
    }

    /* 6.5 Ausência de fonte */
    if (!temFonte(tituloLimpo + "\n" + textoLimpo)) {
      adicionarSinal("sem_fonte");
    }

    /* 6.6 Ausência de autor */
    if (!temAutor(tituloLimpo + "\n" + textoLimpo)) {
      adicionarSinal("sem_autor");
    }

    /* 6.7 Ausência de data */
    if (!temData(tituloLimpo + "\n" + textoLimpo)) {
      adicionarSinal("sem_data");
    }

    /* 6.8 Linguagem absoluta */
    var absolutaTitulo = encontrarTermos(tituloLimpo, TERMOS.linguagemAbsoluta, {
      tipo: "absoluto",
      explicacao: "Afirmação absoluta ou exagerada.",
      ignorarNegacao: true
    });
    var absolutaTexto = encontrarTermos(textoLimpo, TERMOS.linguagemAbsoluta, {
      tipo: "absoluto",
      explicacao: "Afirmação absoluta ou exagerada.",
      ignorarNegacao: true
    });

    if (absolutaTitulo.achados.length + absolutaTexto.achados.length > 0) {
      adicionarSinal("linguagem_absoluta", {
        evidencias: unicos(absolutaTitulo.achados.concat(absolutaTexto.achados)),
        spansTitulo: absolutaTitulo.spans,
        spansTexto: absolutaTexto.spans
      });
    }

    /* 6.9 Números sem fonte */
    var numeros = encontrarNumeros(tituloLimpo + "\n" + textoLimpo);
    if (numeros.achados.length > 0) {
      var soTexto = encontrarNumeros(textoLimpo);
      adicionarSinal("numeros_sem_fonte", {
        evidencias: numeros.achados.slice(0, 4),
        spansTexto: soTexto.spans
      });
    }

    /* 6.10 Ausência de citações verificáveis */
    if (!temCitacao(tituloLimpo + "\n" + textoLimpo)) {
      adicionarSinal("sem_citacoes");
    }

    /* 6.11 Fonte vaga ou anônima */
    var anonima = encontrarTermos(
      tituloLimpo + "\n" + textoLimpo,
      TERMOS.fonteAnonima,
      {
        tipo: "fonte-anonima",
        explicacao: "Fonte vaga ou anônima, difícil de conferir."
      }
    );

    if (anonima.achados.length > 0) {
      var anonimaTexto = encontrarTermos(textoLimpo, TERMOS.fonteAnonima, {
        tipo: "fonte-anonima",
        explicacao: "Fonte vaga ou anônima, difícil de conferir."
      });
      adicionarSinal("fonte_anonima", {
        evidencias: anonima.achados,
        spansTexto: anonimaTexto.spans
      });
    }

    /* 6.12 Linguagem emocional */
    var emocionalTexto = encontrarTermos(textoLimpo, TERMOS.linguagemEmocional, {
      tipo: "emocional",
      explicacao: "Palavra de forte apelo emocional."
    });

    if (emocionalTexto.achados.length > 0) {
      adicionarSinal("linguagem_emocional", {
        evidencias: emocionalTexto.achados,
        spansTexto: emocionalTexto.spans
      });
    }

    /* 6.13 Observações de confiabilidade da própria análise */
    var palavras = contarPalavras(textoLimpo);

    if (palavras > 0 && palavras < 60) {
      observacoes.push(
        "O texto tem apenas " + palavras + " palavras. Quanto menos contexto, maior a chance de a análise deixar de perceber informações importantes."
      );
    }

    if (!tituloLimpo || !textoLimpo) {
      observacoes.push(
        "Preencha o título e o texto para uma análise mais completa. A ferramenta considera os dois campos."
      );
    }

    /* 6.14 Pontuação */
    sinais.sort(function (a, b) { return b.peso - a.peso; });

    var penalidade = sinais.reduce(function (total, sinal) {
      return total + sinal.peso;
    }, 0);

    var pontuacao = Math.max(0, Math.min(100, 100 - penalidade));

    var classificacao;
    var risco;
    var resumo;

    if (pontuacao >= 80) {
      classificacao = "Baixo risco";
      risco = "baixo";
      resumo = "Poucos indícios de desinformação foram encontrados. Ainda assim, confirme a fonte original e consulte uma agência de checagem.";
    } else if (pontuacao >= 50) {
      classificacao = "Atenção";
      risco = "atencao";
      resumo = "Foram encontrados sinais que merecem atenção. O texto não é automaticamente falso, mas deve ser verificado antes de ser compartilhado.";
    } else {
      classificacao = "Alto risco";
      risco = "alto";
      resumo = "Muitos sinais de alerta foram encontrados. Evite compartilhar antes de confirmar a informação em fontes confiáveis e agências de checagem.";
    }

    return {
      pontuacao: pontuacao,
      classificacao: classificacao,
      risco: risco,
      resumo: resumo,
      penalidade: penalidade,
      sinais: sinais,
      totalSinais: sinais.length,
      observacoes: observacoes,
      estatisticas: {
        palavras: palavras,
        caracteres: textoLimpo.length,
        frases: (textoLimpo.match(/[.!?]+/g) || []).length || (textoLimpo ? 1 : 0)
      },
      htmlTitulo: aplicarDestaques(tituloLimpo, spansTitulo),
      htmlTexto: aplicarDestaques(textoLimpo, spansTexto)
    };
  }

  var api = {
    analisarNoticia: analisarNoticia,
    definicoes: DEFINICOES,
    termos: TERMOS,
    utilitarios: {
      normalizar: normalizar,
      contarPalavras: contarPalavras,
      aplicarDestaques: aplicarDestaques
    }
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    raiz.AnalisadorNoticias = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

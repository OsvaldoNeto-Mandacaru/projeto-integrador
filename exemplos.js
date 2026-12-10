/*
 * exemplos.js
 * ------------------------------------------------------------------
 * Textos fictícios usados nos botões de demonstração e no relatório
 * de testes. Nenhuma pessoa, empresa ou veículo real é citado.
 * ------------------------------------------------------------------
 */
(function (raiz) {
  "use strict";

  var exemplos = [
    {
      id: "suspeita",
      rotulo: "Notícia suspeita",
      categoriaEsperada: "Alto risco",
      titulo:
        "URGENTE!!! BOMBA: VOCÊ NÃO VAI ACREDITAR NO QUE ESSE ALIMENTO FAZ COM SEU CORPO!!!",
      texto:
        "COMPARTILHE ANTES QUE APAGUEM!!! Todos os médicos estão escondendo a verdade. Nunca viram nada igual. 100% comprovado: esse alimento cura todas as doenças em 3 dias. Ninguém quer que você saiba disso. Repasse para todos os seus contatos agora mesmo!!!"
    },
    {
      id: "confiavel",
      rotulo: "Notícia confiável",
      categoriaEsperada: "Baixo risco",
      titulo:
        "Secretaria de Saúde de Aurora do Norte amplia horário de vacinação",
      texto:
        "A Secretaria Municipal de Saúde de Aurora do Norte informou, nesta segunda-feira (8), que 12 unidades de saúde passarão a atender até as 19h durante a campanha de vacinação. Segundo a pasta, a medida vale até 20 de dezembro e deve atender cerca de 3 mil pessoas. “A ampliação do horário facilita o acesso de quem trabalha durante o dia”, afirmou a coordenadora da campanha, Ana Ribeiro. O cronograma completo está disponível no site oficial da prefeitura. Por Redação Aurora. Publicado em 08/12/2026."
    },
    {
      id: "intermediaria",
      rotulo: "Caso intermediário",
      categoriaEsperada: "Atenção",
      titulo: "Caminhar pode ajudar a memória, diz estudo",
      texto:
        "Uma pesquisa recente acompanhou 200 pessoas durante seis meses e observou melhora em testes de memória. Os resultados comprovam que caminhar 30 minutos por dia ajuda a memória de todos os participantes. O estudo foi divulgado na última semana por uma universidade da região. Publicado em 05/12/2026."
    },
    {
      id: "teste_04",
      rotulo: "Teste 4",
      categoriaEsperada: "Alto risco",
      titulo: "ALERTA: especialistas revelam verdade que a mídia esconde",
      texto:
        "Segundo um estudo secreto, 87% das pessoas sentem os efeitos dessa substância todos os dias. Nunca antes a ciência viu algo assim. O material é 100% natural e cura diversas doenças. Compartilhe com seus amigos antes que apaguem esta reportagem. Publicado em 04/12/2026."
    },
    {
      id: "teste_05",
      rotulo: "Teste 5",
      categoriaEsperada: "Baixo risco",
      titulo:
        "Pesquisa da Universidade de Aurora do Norte avalia qualidade do sono de estudantes",
      texto:
        "Um estudo da Universidade de Aurora do Norte acompanhou 180 estudantes do ensino médio durante quatro meses. Segundo os pesquisadores, os participantes que dormiam menos de sete horas por noite relataram mais dificuldade de concentração. “Os dados mostram uma associação, mas não provam que o sono seja a única causa”, explicou o coordenador do estudo, professor Carlos Menezes. O relatório completo foi publicado no site da universidade. Por Assessoria de Comunicação. Publicado em 02/12/2026."
    },
    {
      id: "teste_06",
      rotulo: "Teste 6",
      categoriaEsperada: "Alto risco",
      titulo: "VOCÊ NÃO VAI ACREDITAR NO QUE ENCONTRARAM NA ESCOLA!!!",
      texto:
        "Isso é surreal!!! Ninguém está falando sobre isso. Compartilhe antes que apaguem. Todos precisam saber. Não deixe essa história morrer. Repasse para todos os grupos."
    },
    {
      id: "teste_07",
      rotulo: "Teste 7",
      categoriaEsperada: "Atenção",
      titulo: "Técnica simples promete resultados chocantes na produtividade",
      texto:
        "Uma empresa de consultoria de Aurora do Norte divulgou um levantamento com 150 profissionais. Segundo o material, a técnica é infalível e garante resultados em todos os casos. Os organizadores afirmam que o método é 100% comprovado. Por Assessoria da Empresa. Publicado em 01/12/2026."
    },
    {
      id: "teste_08",
      rotulo: "Teste 8",
      categoriaEsperada: "Alto risco",
      titulo: "BOMBA! Descobriram o verdadeiro motivo do aumento dos preços",
      texto:
        "Um especialista que preferiu não se identificar revelou que 9 em cada 10 famílias vão perder 40% do salário nos próximos meses. A informação foi confirmada por fontes anônimas. Ninguém quer que isso chegue até você. Espalhe agora."
    },
    {
      id: "teste_09",
      rotulo: "Teste 9",
      categoriaEsperada: "Baixo risco",
      titulo: "Biblioteca municipal muda horário durante o recesso",
      texto:
        "A Biblioteca Municipal de Aurora do Norte informa que, entre 20 de dezembro e 5 de janeiro, o atendimento será das 8h às 13h. A medida foi publicada no site oficial da prefeitura. Dúvidas podem ser esclarecidas pelo telefone (86) 0000-0000. Por Setor de Comunicação. Publicado em 07/12/2026."
    },
    {
      id: "teste_10",
      rotulo: "Teste 10",
      categoriaEsperada: "Atenção",
      titulo:
        "Novo aplicativo revolucionário promete organizar a rotina de estudantes",
      texto:
        "Uma startup de Aurora do Norte lançou um aplicativo que, segundo os desenvolvedores, ajuda a organizar tarefas e horários de estudo. A empresa afirma que 78% dos usuários relatam melhora garantida na organização. O aplicativo é gratuito e está disponível para celulares. Por Assessoria da Startup. Publicado em 03/12/2026."
    }
  ];

  if (typeof module !== "undefined" && module.exports) {
    module.exports = exemplos;
  } else {
    raiz.ExemplosNoticias = exemplos;
  }
})(typeof window !== "undefined" ? window : globalThis);

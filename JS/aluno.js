// Controla filtros, listagem de rotas, detalhes de ida/volta e botões do mapa na visão do aluno
document.addEventListener("DOMContentLoaded", () => {
  const filtroFaculdade = document.getElementById("filtroFaculdade");
  const filtroHorario = document.getElementById("filtroHorario");
  const filtroPonto = document.getElementById("filtroPonto");
  const sugestoesPontos = document.getElementById("sugestoesPontos");
  const selecaoRota = document.getElementById("selecaoRota");
  const listaOnibus = document.getElementById("listaOnibus");
  const botoesSentido = document.querySelectorAll(".btn-sentido");
  const btnAlternarCamadaMapa = document.getElementById("btnAlternarCamadaMapa");

  const statusOnibus = document.getElementById("statusOnibus");
  const motoristaOnibus = document.getElementById("motoristaOnibus");
  const saidaIda = document.getElementById("saidaIda");
  const horarioIda = document.getElementById("horarioIda");
  const pontosIda = document.getElementById("pontosIda");
  const saidaVolta = document.getElementById("saidaVolta");
  const horarioVolta = document.getElementById("horarioVolta");
  const pontosVolta = document.getElementById("pontosVolta");

  let sentidoSelecionado = "todas";

  // Remove acentos e padroniza caixa baixa para buscas textuais
  function normalizarTexto(txt) {
    return String(txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  // Preenche o filtro de faculdades apenas com instituições cadastradas ou presentes nas rotas
  function preencherFaculdades(rotas) {
    const valorAtual = filtroFaculdade.value;
    const cadastradas =
      typeof lerNomesCadastro === "function"
        ? lerNomesCadastro("busview_universidades", [])
        : [];
    const dasRotas = rotas.map((r) => r.faculdade).filter(Boolean);
    const todas = [...new Set([...cadastradas, ...dasRotas])].sort((a, b) =>
      a.localeCompare(b, "pt-BR")
    );

    filtroFaculdade.innerHTML = '<option value="">Todas</option>';
    todas.forEach((fac) => {
      const opt = document.createElement("option");
      opt.value = fac;
      opt.textContent = fac;
      filtroFaculdade.appendChild(opt);
    });

    if (todas.includes(valorAtual)) {
      filtroFaculdade.value = valorAtual;
    }
  }

  // Alimenta o datalist de pontos de embarque com os pontos enumerados e pontos das rotas
  function preencherSugestoesPontos(rotas) {
    if (!sugestoesPontos) return;

    const enumerados =
      typeof obterPontosEnumerados === "function" ? obterPontosEnumerados() : [];
    const pontosRotas = rotas.flatMap((r) => [
      ...(r.ida?.pontos || []),
      ...(r.volta?.pontos || [])
    ]);
    const unicos = [...new Set([...enumerados, ...pontosRotas])];

    sugestoesPontos.innerHTML = "";
    unicos.forEach((ponto) => {
      const opt = document.createElement("option");
      opt.value = ponto;
      sugestoesPontos.appendChild(opt);
    });
  }

  // Atualiza textos de status, motorista, ida e volta e redesenha o mapa no sentido ativo
  function exibirDetalhesRota(rota) {
    if (!rota) {
      statusOnibus.textContent = "Status do ônibus: nenhuma rota disponível";
      motoristaOnibus.textContent = "Motorista designado: a definir";
      saidaIda.textContent = "Saída: a definir";
      horarioIda.textContent = "Horário: a definir";
      pontosIda.textContent = "Pontos de parada: a definir";
      saidaVolta.textContent = "Saída: a definir";
      horarioVolta.textContent = "Horário: a definir";
      pontosVolta.textContent = "Pontos de parada: a definir";

      if (typeof window.desenharRotaNoMapa === "function") {
        window.desenharRotaNoMapa(null, sentidoSelecionado);
      }
      return;
    }

    statusOnibus.textContent = `Status do ônibus: ${rota.status || "Aguardando embarque"}`;
    motoristaOnibus.textContent = `Motorista designado: ${rota.motorista || "a definir"}`;

    saidaIda.textContent = `Saída: ${rota.ida?.saida || "a definir"}`;
    horarioIda.textContent = `Horário: ${rota.ida?.horario || "a definir"}`;
    pontosIda.textContent = `Pontos de parada: ${(rota.ida?.pontos || []).join(" → ") || "a definir"}`;

    saidaVolta.textContent = `Saída: ${rota.volta?.saida || "a definir"}`;
    horarioVolta.textContent = `Horário: ${rota.volta?.horario || "a definir"}`;
    pontosVolta.textContent = `Pontos de parada: ${(rota.volta?.pontos || []).join(" → ") || "a definir"}`;

    if (typeof window.desenharRotaNoMapa === "function") {
      window.desenharRotaNoMapa(rota, sentidoSelecionado);
    }
  }

  // Aplica os filtros ativos e seleciona a rota correspondente
  function aplicarFiltros() {
    const rotas = typeof obterRotas === "function" ? obterRotas() : [];
    preencherFaculdades(rotas);
    preencherSugestoesPontos(rotas);

    const facSel = filtroFaculdade.value;
    const horaSel = filtroHorario.value;
    const pontoBusca = normalizarTexto(filtroPonto.value);

    const filtradas = rotas.filter((r) => {
      if (facSel && r.faculdade !== facSel) return false;
      if (horaSel && (r.ida?.horario || "") < horaSel) return false;

      if (pontoBusca) {
        const todosPontos = [
          r.ida?.saida || "",
          r.volta?.saida || "",
          ...(r.ida?.pontos || []),
          ...(r.volta?.pontos || [])
        ].map(normalizarTexto);

        const encontrou = todosPontos.some((p) => p.includes(pontoBusca));
        if (!encontrou) return false;
      }

      return true;
    });

    const idAnterior = Number(selecaoRota.value);
    selecaoRota.innerHTML = "";

    if (filtradas.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "Nenhuma rota encontrada para esse filtro";
      selecaoRota.appendChild(opt);
      listaOnibus.textContent = "Nenhuma rota encontrada para esse filtro.";
      exibirDetalhesRota(null);
      return;
    }

    filtradas.forEach((r) => {
      const opt = document.createElement("option");
      opt.value = r.id;
      opt.textContent = `${r.onibus || r.faculdade} — ${r.faculdade} (${r.ida?.horario || "--:--"})`;
      selecaoRota.appendChild(opt);
    });

    const rotaEscolhida =
      filtradas.find((r) => r.id === idAnterior) || filtradas[0];

    selecaoRota.value = rotaEscolhida.id;
    listaOnibus.textContent = `${filtradas.length} ${filtradas.length === 1 ? "rota disponível" : "rotas disponíveis"}.`;
    exibirDetalhesRota(rotaEscolhida);
  }

  // Alterna entre Satélite e Mapa normal ao clicar no botão dedicado
  if (btnAlternarCamadaMapa) {
    btnAlternarCamadaMapa.addEventListener("click", () => {
      if (typeof window.alternarCamadaMapa !== "function") return;
      const estaEmSatelite = window.alternarCamadaMapa();

      btnAlternarCamadaMapa.setAttribute("aria-pressed", String(estaEmSatelite));
      btnAlternarCamadaMapa.classList.toggle("mapa-normal", !estaEmSatelite);
      btnAlternarCamadaMapa.textContent = estaEmSatelite
        ? "Visão: Satélite"
        : "Visão: Mapa normal";
    });
  }

  // Listeners dos botões de alternância de sentido no mapa ("Ambas", "Apenas Ida", "Apenas Volta")
  botoesSentido.forEach((btn) => {
    btn.addEventListener("click", () => {
      const sentido = btn.getAttribute("data-sentido");
      if (!sentido) return;

      sentidoSelecionado = sentido;
      botoesSentido.forEach((b) => b.classList.toggle("ativo", b === btn));

      if (typeof window.definirSentidoMapa === "function") {
        window.definirSentidoMapa(sentidoSelecionado);
      }
    });
  });

  // Listeners de filtragem e seleção de rota
  filtroFaculdade.addEventListener("change", aplicarFiltros);
  filtroHorario.addEventListener("input", aplicarFiltros);
  filtroPonto.addEventListener("input", () => {
    aplicarFiltros();
    const termo = filtroPonto.value.trim();
    if (termo.length >= 3 && typeof window.focarPontoNoMapa === "function") {
      window.focarPontoNoMapa(termo);
    }
  });

  selecaoRota.addEventListener("change", () => {
    const idSel = Number(selecaoRota.value);
    const rotas = typeof obterRotas === "function" ? obterRotas() : [];
    const rota = rotas.find((r) => r.id === idSel) || null;
    exibirDetalhesRota(rota);
  });

  // Inicialização da tela do aluno
  aplicarFiltros();
});
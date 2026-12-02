document.addEventListener("DOMContentLoaded", () => {
  const formFiltro = document.getElementById("formFiltroAluno");
  const selectFaculdade = document.getElementById("filtroFaculdade");
  const inputHorario = document.getElementById("filtroHorario");
  const inputPonto = document.getElementById("filtroPonto");
  const selectRota = document.getElementById("selecaoRota");
  const listaOnibusEl = document.getElementById("listaOnibus");
  const datalistPontos = document.getElementById("sugestoesPontos");

  if (!selectRota) return;

  iniciarMapaBusView("mapaBusView");

  const todasRotas = typeof obterRotas === "function" ? obterRotas() : [];
  let rotaSelecionada = todasRotas[0] || null;
  let marcadorPontoBusca = null;
  let timerBuscaPonto = null;

  // Popula Faculdade / Destino unindo universidades cadastradas e faculdades das rotas
  function carregarFaculdades() {
    let unisSalvas = [];
    try {
      const raw = JSON.parse(localStorage.getItem("busview_universidades") || "[]");
      if (Array.isArray(raw)) {
        unisSalvas = raw.map((u) => (typeof u === "string" ? u : u?.nome)).filter(Boolean);
      }
    } catch {
      unisSalvas = [];
    }

    const faculdadesRotas = todasRotas.map((r) => r.faculdade).filter(Boolean);
    const unicas = [...new Set([...unisSalvas, ...faculdadesRotas])];

    selectFaculdade.innerHTML = '<option value="">Todas</option>';
    unicas.forEach((fac) => {
      const opt = document.createElement("option");
      opt.value = fac;
      opt.textContent = fac;
      selectFaculdade.appendChild(opt);
    });
  }

  // Popula sugestões rápidas de pontos conhecidas
  function carregarSugestoesPontos() {
    if (!datalistPontos) return;
    const refKeys = typeof PONTOS_REF === "object" && PONTOS_REF ? Object.keys(PONTOS_REF) : [];
    const pontosRotas = todasRotas.flatMap((r) => [...(r.ida?.pontos || []), r.ida?.saida || ""]);
    const unicos = [...new Set([...refKeys, ...pontosRotas].filter(Boolean))];

    datalistPontos.innerHTML = "";
    unicos.forEach((ponto) => {
      const opt = document.createElement("option");
      opt.value = ponto;
      datalistPontos.appendChild(opt);
    });
  }

  // Atualiza textos da rota selecionada e redesenha o trajeto no mapa
  function exibirDetalhesRota(rota) {
    rotaSelecionada = rota || null;

    const statusEl = document.getElementById("statusOnibus");
    const motoristaEl = document.getElementById("motoristaOnibus");
    const saidaIdaEl = document.getElementById("saidaIda");
    const horarioIdaEl = document.getElementById("horarioIda");
    const pontosIdaEl = document.getElementById("pontosIda");
    const saidaVoltaEl = document.getElementById("saidaVolta");
    const horarioVoltaEl = document.getElementById("horarioVolta");
    const pontosVoltaEl = document.getElementById("pontosVolta");

    if (!rota) {
      if (statusEl) statusEl.textContent = "Status do ônibus: nenhuma rota disponível";
      if (motoristaEl) motoristaEl.textContent = "Motorista designado: a definir";
      if (saidaIdaEl) saidaIdaEl.textContent = "Saída: a definir";
      if (horarioIdaEl) horarioIdaEl.textContent = "Horário: a definir";
      if (pontosIdaEl) pontosIdaEl.textContent = "Pontos de parada: a definir";
      if (saidaVoltaEl) saidaVoltaEl.textContent = "Saída: a definir";
      if (horarioVoltaEl) horarioVoltaEl.textContent = "Horário: a definir";
      if (pontosVoltaEl) pontosVoltaEl.textContent = "Pontos de parada: a definir";
      return;
    }

    if (statusEl) {
      statusEl.textContent = `Status do ônibus (${rota.onibus} - ${rota.faculdade}): ${rota.status || "Disponível"}`;
    }
    if (motoristaEl) {
      motoristaEl.textContent = `Motorista designado: ${rota.motorista || "A definir"}`;
    }

    if (saidaIdaEl) saidaIdaEl.textContent = `Saída: ${rota.ida?.saida || "a definir"}`;
    if (horarioIdaEl) horarioIdaEl.textContent = `Horário: ${rota.ida?.horario || "a definir"}`;
    if (pontosIdaEl) {
      pontosIdaEl.textContent = `Pontos de parada: ${(rota.ida?.pontos || []).join(" → ") || "a definir"}`;
    }

    if (saidaVoltaEl) saidaVoltaEl.textContent = `Saída: ${rota.volta?.saida || "a definir"}`;
    if (horarioVoltaEl) horarioVoltaEl.textContent = `Horário: ${rota.volta?.horario || "a definir"}`;
    if (pontosVoltaEl) {
      pontosVoltaEl.textContent = `Pontos de parada: ${(rota.volta?.pontos || []).join(" → ") || "a definir"}`;
    }

    if (typeof desenharRotaNoMapa === "function") {
      desenharRotaNoMapa(rota);
    }

    // Se já houver um ponto digitado no filtro, ajusta o mapa para ele após desenhar a rota
    const pontoAtual = inputPonto?.value.trim();
    if (pontoAtual) {
      focarMapaNoPonto(pontoAtual);
    }
  }

  // Ajusta o zoom/centro do mapa para o ponto de embarque informado
  async function focarMapaNoPonto(termo) {
    const mapaInstancia = window.mapaBusView || window.map;
    if (!mapaInstancia || typeof L === "undefined") return;

    const limpo = termo.trim();
    if (!limpo) {
      if (marcadorPontoBusca && mapaInstancia.removeLayer) {
        mapaInstancia.removeLayer(marcadorPontoBusca);
        marcadorPontoBusca = null;
      }
      if (rotaSelecionada && typeof desenharRotaNoMapa === "function") {
        desenharRotaNoMapa(rotaSelecionada);
      }
      return;
    }

    // 1. Tenta correspondência exata ou parcial nos pontos conhecidos (Ocara / Quixadá)
    const refs = typeof PONTOS_REF === "object" && PONTOS_REF ? PONTOS_REF : {};
    const chaveExata = Object.keys(refs).find((k) => k.toLowerCase() === limpo.toLowerCase());
    const chaveParcial = chaveExata || Object.keys(refs).find((k) =>
      k.toLowerCase().includes(limpo.toLowerCase()) || limpo.toLowerCase().includes(k.toLowerCase())
    );

    let coords = chaveParcial ? refs[chaveParcial] : null;
    let tituloMarcador = chaveParcial || limpo;

    // 2. Se não estiver nos pontos locais, busca endereço no Nominatim (focado no Ceará)
    if (!coords) {
      try {
        const consulta = encodeURIComponent(`${limpo}, Ceará, Brasil`);
        const resp = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${consulta}`);
        if (resp.ok) {
          const dados = await resp.json();
          if (Array.isArray(dados) && dados.length > 0) {
            coords = [Number(dados[0].lat), Number(dados[0].lon)];
            tituloMarcador = limpo;
          }
        }
      } catch {
        // Ignora falha de rede e mantém sem marcador externo
      }
    }

    if (!coords || Number.isNaN(coords[0]) || Number.isNaN(coords[1])) return;

    if (marcadorPontoBusca && mapaInstancia.removeLayer) {
      mapaInstancia.removeLayer(marcadorPontoBusca);
    }

    marcadorPontoBusca = L.marker(coords)
      .addTo(mapaInstancia)
      .bindPopup(`Ponto de embarque: ${tituloMarcador}`)
      .openPopup();

    mapaInstancia.setView(coords, 15, { animate: true });
    setTimeout(() => mapaInstancia.invalidateSize?.(), 150);
  }

  // Filtra rotas e preenche o <select id="selecaoRota">
  function renderizarSelectRotas() {
    const facFiltro = selectFaculdade.value.trim().toLowerCase();
    const horaFiltro = inputHorario.value.trim();
    const pontoFiltro = inputPonto.value.trim().toLowerCase();

    const filtradas = todasRotas.filter((r) => {
      const bateFac = !facFiltro || (r.faculdade || "").toLowerCase() === facFiltro;
      const bateHora = !horaFiltro || (r.ida?.horario || "") >= horaFiltro;
      const pontosTexto = [...(r.ida?.pontos || []), r.ida?.saida || ""].join(" ").toLowerCase();
      const batePonto = !pontoFiltro || pontosTexto.includes(pontoFiltro);
      return bateFac && bateHora && batePonto;
    });

    selectRota.innerHTML = "";

    if (filtradas.length === 0) {
      const optVazio = document.createElement("option");
      optVazio.value = "";
      optVazio.textContent = "Nenhuma rota encontrada para esse filtro";
      selectRota.appendChild(optVazio);
      if (listaOnibusEl) listaOnibusEl.textContent = "Nenhuma rota encontrada para esse filtro.";
      exibirDetalhesRota(null);
      return;
    }

    filtradas.forEach((rota) => {
      const opt = document.createElement("option");
      opt.value = rota.id;
      opt.textContent = `${rota.onibus} — ${rota.faculdade} | Mot.: ${rota.motorista || "A definir"} (Ida ${rota.ida?.horario || "--:--"}) [${rota.status || "Ativo"}]`;
      selectRota.appendChild(opt);
    });

    const rotaAtiva = filtradas.find((r) => r.id === rotaSelecionada?.id) || filtradas[0];
    selectRota.value = rotaAtiva.id;

    if (listaOnibusEl) {
      listaOnibusEl.textContent = `${filtradas.length} rota(s) encontrada(s). Selecione acima para detalhar no mapa.`;
    }

    exibirDetalhesRota(rotaAtiva);
  }

  selectRota.addEventListener("change", () => {
    const escolhida = todasRotas.find((r) => String(r.id) === String(selectRota.value));
    if (escolhida) {
      exibirDetalhesRota(escolhida);
    }
  });

  [selectFaculdade, inputHorario].forEach((campo) => {
    campo?.addEventListener("input", renderizarSelectRotas);
    campo?.addEventListener("change", renderizarSelectRotas);
  });

  inputPonto?.addEventListener("input", () => {
    renderizarSelectRotas();
    clearTimeout(timerBuscaPonto);
    timerBuscaPonto = setTimeout(() => focarMapaNoPonto(inputPonto.value), 350);
  });

  inputPonto?.addEventListener("change", () => {
    renderizarSelectRotas();
    focarMapaNoPonto(inputPonto.value);
  });

  formFiltro?.addEventListener("submit", (e) => {
    e.preventDefault();
    renderizarSelectRotas();
    if (inputPonto?.value.trim()) {
      focarMapaNoPonto(inputPonto.value);
    }
  });

  carregarFaculdades();
  carregarSugestoesPontos();
  renderizarSelectRotas();
});
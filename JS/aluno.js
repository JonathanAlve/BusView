document.addEventListener("DOMContentLoaded", () => {
  const formFiltro = document.getElementById("formFiltroAluno");
  const selectFaculdade = document.getElementById("filtroFaculdade");
  const inputHorario = document.getElementById("filtroHorario");
  const inputPonto = document.getElementById("filtroPonto");
  const listaOnibusEl = document.getElementById("listaOnibus");

  if (!listaOnibusEl) return;

  iniciarMapaBusView("mapaBusView");

  const todasRotas = obterRotas();
  let rotaSelecionada = todasRotas[0] || null;

  // Preenche o select de faculdades sem duplicar opções
  const faculdadesUnicas = [...new Set(todasRotas.map((r) => r.faculdade).filter(Boolean))];
  faculdadesUnicas.forEach((fac) => {
    const opt = document.createElement("option");
    opt.value = fac;
    opt.textContent = fac;
    selectFaculdade.appendChild(opt);
  });

  // Atualiza os blocos de status, ida e volta e desenha no mapa
  function exibirDetalhesRota(rota) {
    rotaSelecionada = rota;
    const statusEl = document.getElementById("statusOnibus");
    const saidaIdaEl = document.getElementById("saidaIda");
    const horarioIdaEl = document.getElementById("horarioIda");
    const pontosIdaEl = document.getElementById("pontosIda");
    const saidaVoltaEl = document.getElementById("saidaVolta");
    const horarioVoltaEl = document.getElementById("horarioVolta");
    const pontosVoltaEl = document.getElementById("pontosVolta");

    if (!rota) return;

    statusEl.textContent = `Status do ônibus (${rota.onibus} - ${rota.faculdade}): ${rota.status || "Disponível"}`;
    saidaIdaEl.textContent = `Saída: ${rota.ida?.saida || "a definir"}`;
    horarioIdaEl.textContent = `Horário: ${rota.ida?.horario || "a definir"}`;
    pontosIdaEl.textContent = `Pontos de parada: ${(rota.ida?.pontos || []).join(" → ") || "a definir"}`;

    saidaVoltaEl.textContent = `Saída: ${rota.volta?.saida || "a definir"}`;
    horarioVoltaEl.textContent = `Horário: ${rota.volta?.horario || "a definir"}`;
    pontosVoltaEl.textContent = `Pontos de parada: ${(rota.volta?.pontos || []).join(" → ") || "a definir"}`;

    desenharRotaNoMapa(rota);
  }

  // Filtra e renderiza os ônibus disponíveis
  function renderizarLista() {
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

    listaOnibusEl.innerHTML = "";

    if (filtradas.length === 0) {
      listaOnibusEl.innerHTML = "<p>Nenhum ônibus encontrado para esse filtro.</p>";
      return;
    }

    filtradas.forEach((rota) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `${rota.onibus} — ${rota.faculdade} (Ida ${rota.ida?.horario || "--:--"}) [${rota.status || "Ativo"}]`;
      btn.style.margin = "8px 6px 0 0";
      btn.style.padding = "8px 12px";
      btn.style.cursor = "pointer";
      btn.addEventListener("click", () => exibirDetalhesRota(rota));
      listaOnibusEl.appendChild(btn);
    });

    if (!filtradas.some((r) => r.id === rotaSelecionada?.id)) {
      exibirDetalhesRota(filtradas[0]);
    }
  }

  // Eventos de filtro em tempo real
  [selectFaculdade, inputHorario, inputPonto].forEach((campo) => {
    campo?.addEventListener("input", renderizarLista);
    campo?.addEventListener("change", renderizarLista);
  });

  formFiltro?.addEventListener("submit", (e) => {
    e.preventDefault();
    renderizarLista();
  });

  renderizarLista();
  if (rotaSelecionada) exibirDetalhesRota(rotaSelecionada);
});
document.addEventListener("DOMContentLoaded", () => {
  const filtroFaculdade = document.getElementById("filtroFaculdade");
  const filtroHorario = document.getElementById("filtroHorario");
  const filtroPonto = document.getElementById("filtroPonto");
  const sugestoesPontos = document.getElementById("sugestoesPontos");
  const selecaoRota = document.getElementById("selecaoRota");
  const listaOnibus = document.getElementById("listaOnibus");

  const statusOnibus = document.getElementById("statusOnibus");
  const motoristaOnibus = document.getElementById("motoristaOnibus");
  const saidaIda = document.getElementById("saidaIda");
  const horarioIda = document.getElementById("horarioIda");
  const pontosIda = document.getElementById("pontosIda");
  const saidaVolta = document.getElementById("saidaVolta");
  const horarioVolta = document.getElementById("horarioVolta");
  const pontosVolta = document.getElementById("pontosVolta");

  const botoesSentido = document.querySelectorAll(".btn-sentido");
  const btnAlternarCamada = document.getElementById("btnAlternarCamadaMapa");

  const todasRotas = typeof obterRotas === "function" ? obterRotas() : [];

  function popularFiltroFaculdades(rotas) {
    if (!filtroFaculdade) return;
    const destinos = [...new Set(rotas.map((r) => r.faculdade).filter(Boolean))];
    filtroFaculdade.innerHTML = '<option value="">Todas</option>';
    destinos.forEach((destino) => {
      const opt = document.createElement("option");
      opt.value = destino;
      opt.textContent = destino;
      filtroFaculdade.appendChild(opt);
    });
  }

  function popularSugestoesPontos() {
    if (!sugestoesPontos) return;
    const pontos = typeof obterPontosEnumerados === "function" ? obterPontosEnumerados() : [];
    sugestoesPontos.innerHTML = "";
    pontos.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p;
      sugestoesPontos.appendChild(opt);
    });
  }

  function exibirDetalhesRota(rota) {
    if (!rota) {
      if (statusOnibus) statusOnibus.textContent = "Status do ônibus: nenhuma rota encontrada";
      if (motoristaOnibus) motoristaOnibus.textContent = "Motorista designado: a definir";
      if (saidaIda) saidaIda.textContent = "Saída: a definir";
      if (horarioIda) horarioIda.textContent = "Horário: a definir";
      if (pontosIda) pontosIda.textContent = "Pontos de parada: a definir";
      if (saidaVolta) saidaVolta.textContent = "Saída: a definir";
      if (horarioVolta) horarioVolta.textContent = "Horário: a definir";
      if (pontosVolta) pontosVolta.textContent = "Pontos de parada: a definir";

      if (typeof window.desenharRotaNoMapa === "function") {
        window.desenharRotaNoMapa(null);
      }
      return;
    }

    if (statusOnibus) statusOnibus.textContent = `Status do ônibus: ${rota.status || "Aguardando embarque"}`;
    if (motoristaOnibus) motoristaOnibus.textContent = `Motorista designado: ${rota.motorista || "a definir"}`;

    if (saidaIda) saidaIda.textContent = `Saída: ${rota.ida?.saida || "a definir"}`;
    if (horarioIda) horarioIda.textContent = `Horário: ${rota.ida?.horario || "a definir"}`;
    if (pontosIda) pontosIda.textContent = `Pontos de parada: ${(rota.ida?.pontos || []).join(" → ") || "a definir"}`;

    if (saidaVolta) saidaVolta.textContent = `Saída: ${rota.volta?.saida || "a definir"}`;
    if (horarioVolta) horarioVolta.textContent = `Horário: ${rota.volta?.horario || "a definir"}`;
    if (pontosVolta) pontosVolta.textContent = `Pontos de parada: ${(rota.volta?.pontos || []).join(" → ") || "a definir"}`;

    if (typeof window.desenharRotaNoMapa === "function") {
      window.desenharRotaNoMapa(rota);
    }
  }

  function filtrarRotas() {
    const faculdadeSel = filtroFaculdade?.value || "";
    const horarioSel = filtroHorario?.value || "";
    const pontoTexto = (filtroPonto?.value || "").trim().toLowerCase();

    return todasRotas.filter((rota) => {
      if (faculdadeSel && rota.faculdade !== faculdadeSel) {
        return false;
      }

      if (horarioSel) {
        const hIda = rota.ida?.horario || "";
        const hVolta = rota.volta?.horario || "";
        if (hIda !== horarioSel && hVolta !== horarioSel) {
          return false;
        }
      }

      if (pontoTexto) {
        const pontosIdaStr = (rota.ida?.pontos || []).join(" ").toLowerCase();
        const pontosVoltaStr = (rota.volta?.pontos || []).join(" ").toLowerCase();
        const saidasStr = `${rota.ida?.saida || ""} ${rota.volta?.saida || ""}`.toLowerCase();
        if (
          !pontosIdaStr.includes(pontoTexto) &&
          !pontosVoltaStr.includes(pontoTexto) &&
          !saidasStr.includes(pontoTexto)
        ) {
          return false;
        }
      }

      return true;
    });
  }

  function atualizarListaFiltrada() {
    const filtradas = filtrarRotas();

    if (listaOnibus) {
      listaOnibus.textContent = `${filtradas.length} rota(s) encontrada(s)`;
    }

    if (!selecaoRota) return;

    const idAnterior = Number(selecaoRota.value);
    selecaoRota.innerHTML = "";

    if (filtradas.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "Nenhuma rota encontrada para o filtro";
      selecaoRota.appendChild(opt);
      exibirDetalhesRota(null);
      return;
    }

    filtradas.forEach((r) => {
      const opt = document.createElement("option");
      opt.value = r.id;
      opt.textContent = `${r.onibus || r.faculdade} — Mot. ${r.motorista || "A definir"} (${r.ida?.horario || "--:--"})`;
      selecaoRota.appendChild(opt);
    });

    const escolhida = filtradas.find((r) => r.id === idAnterior) || filtradas[0];
    selecaoRota.value = escolhida.id;
    exibirDetalhesRota(escolhida);
  }

  filtroFaculdade?.addEventListener("change", atualizarListaFiltrada);
  filtroHorario?.addEventListener("change", atualizarListaFiltrada);
  filtroPonto?.addEventListener("input", () => {
    atualizarListaFiltrada();
    const valor = (filtroPonto.value || "").trim();
    if (valor.length >= 3 && typeof window.focarPontoNoMapa === "function") {
      window.focarPontoNoMapa(valor);
    }
  });

  selecaoRota?.addEventListener("change", () => {
    const idSel = Number(selecaoRota.value);
    const encontrada = todasRotas.find((r) => r.id === idSel) || null;
    exibirDetalhesRota(encontrada);
  });

  botoesSentido.forEach((btn) => {
    btn.addEventListener("click", () => {
      botoesSentido.forEach((b) => b.classList.remove("ativo"));
      btn.classList.add("ativo");
      const sentido = btn.dataset.sentido || "todas";
      if (typeof window.definirSentidoMapa === "function") {
        window.definirSentidoMapa(sentido);
      }
    });
  });

  btnAlternarCamada?.addEventListener("click", () => {
    if (typeof window.alternarCamadaMapa === "function") {
      const emSatelite = window.alternarCamadaMapa();
      btnAlternarCamada.textContent = emSatelite ? "Visão: Satélite" : "Visão: Mapa normal";
      btnAlternarCamada.setAttribute("aria-pressed", String(emSatelite));
    }
  });

  popularFiltroFaculdades(todasRotas);
  popularSugestoesPontos();
  atualizarListaFiltrada();
});
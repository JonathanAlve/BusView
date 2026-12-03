// Módulo responsável por gerir o mapa interativo (Leaflet), traçado viário (OSRM), raio de 100 m e camadas
(function () {
  // Coordenadas centrais de referência (Ocara - CE)
  const COORD_OCARA = [-4.4909, -38.5965];
  const RAIO_IMPRECISAO_PADRAO = 100;

  // Instância principal do mapa, camadas base e de percurso, e estado atual
  let mapa = null;
  let visaoSateliteCompleta = null;
  let camadaRuas = null;
  let camadaIda = null;
  let camadaVolta = null;
  let marcadorBusca = null;
  let marcadorCoordenada = null;
  let rotaAtual = null;
  let sentidoAtual = "todas"; // Valores aceitos: "todas", "ida" ou "volta"
  let modoSateliteAtivo = true; // true = Satélite (padrão), false = Mapa normal (ruas)

  // Atualiza o aviso textual de imprecisão exibido acima do mapa
  function atualizarAvisoImprecisao(texto) {
    const avisoEl = document.getElementById("avisoImprecisaoMapa");
    if (!avisoEl) return;
    avisoEl.textContent = texto;
  }

  // Inicializa o mapa uma única vez com visão de satélite por padrão e camada normal pronta para alternar
  function inicializarMapa() {
    const container = document.getElementById("mapaBusView");
    if (!container || typeof L === "undefined") return null;

    if (!mapa) {
      mapa = L.map("mapaBusView").setView(COORD_OCARA, 15);

      // Camada de imagens de satélite (Esri World Imagery)
      const camadaSatelite = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
          maxZoom: 19
        }
      );

      // Camada de rótulos e nomes de locais sobre o satélite
      const camadaRotulos = L.tileLayer(
        "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        {
          maxZoom: 19
        }
      );

      visaoSateliteCompleta = L.layerGroup([camadaSatelite, camadaRotulos]);

      // Camada do mapa normal de ruas (OpenStreetMap)
      camadaRuas = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19
      });

      // Aplica a camada base conforme o estado atual (Satélite por padrão)
      if (modoSateliteAtivo) {
        visaoSateliteCompleta.addTo(mapa);
      } else {
        camadaRuas.addTo(mapa);
      }

      // Camadas independentes para exibir Ambas, Apenas Ida ou Apenas Volta
      camadaIda = L.layerGroup().addTo(mapa);
      camadaVolta = L.layerGroup().addTo(mapa);

      // Permite clicar no mapa para ver e copiar a coordenada exata [lat, lng] de um ponto real
      mapa.on("click", (e) => {
        const lat = Number(e.latlng.lat.toFixed(6));
        const lng = Number(e.latlng.lng.toFixed(6));
        const textoCoord = `[${lat}, ${lng}]`;

        if (marcadorCoordenada) {
          mapa.removeLayer(marcadorCoordenada);
        }

        marcadorCoordenada = L.circleMarker([lat, lng], {
          radius: 6,
          fillColor: "#facc15",
          color: "#0f172a",
          weight: 2,
          opacity: 1,
          fillOpacity: 1
        })
          .addTo(mapa)
          .bindPopup(`<strong>Coordenada do ponto:</strong><br><code>${textoCoord}</code>`)
          .openPopup();

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textoCoord).catch(() => {});
        }
      });
    }

    setTimeout(() => {
      if (mapa) mapa.invalidateSize();
    }, 100);

    return mapa;
  }

  // Alterna explicitamente entre visão de satélite e mapa normal (ruas)
  function alternarCamadaMapa() {
    const inst = inicializarMapa();
    if (!inst || !visaoSateliteCompleta || !camadaRuas) return modoSateliteAtivo;

    modoSateliteAtivo = !modoSateliteAtivo;

    if (modoSateliteAtivo) {
      if (inst.hasLayer(camadaRuas)) {
        inst.removeLayer(camadaRuas);
      }
      if (!inst.hasLayer(visaoSateliteCompleta)) {
        visaoSateliteCompleta.addTo(inst);
      }
    } else {
      if (inst.hasLayer(visaoSateliteCompleta)) {
        inst.removeLayer(visaoSateliteCompleta);
      }
      if (!inst.hasLayer(camadaRuas)) {
        camadaRuas.addTo(inst);
      }
    }

    inst.invalidateSize();
    return modoSateliteAtivo;
  }

  // Consulta o serviço OSRM para obter a geometria real pelas ruas e rodovias entre os pontos
  async function obterGeometriaRuas(coords) {
    if (!Array.isArray(coords) || coords.length < 2) return null;

    try {
      const listaLngLat = coords.map(([lat, lng]) => `${lng},${lat}`).join(";");
      const url = `https://router.project-osrm.org/route/v1/driving/${listaLngLat}?overview=full&geometries=geojson&continue_straight=true`;
      const resp = await fetch(url);
      if (!resp.ok) return null;

      const dados = await resp.json();
      const coordenadasGeo = dados?.routes?.[0]?.geometry?.coordinates;
      if (!Array.isArray(coordenadasGeo) || coordenadasGeo.length < 2) return null;

      return coordenadasGeo.map(([lng, lat]) => [lat, lng]);
    } catch {
      return null;
    }
  }

  // Desenha marcadores, círculo de margem de imprecisão de 100 m e linha seguindo as ruas
  async function desenharPercurso(pontos, camada, opcoes) {
    if (!camada) return { coords: [], margemMetros: RAIO_IMPRECISAO_PADRAO };

    const listaPontos = Array.isArray(pontos) ? pontos.filter(Boolean) : [];
    if (listaPontos.length === 0) return { coords: [], margemMetros: RAIO_IMPRECISAO_PADRAO };

    const itens = listaPontos.map((nome, idx) => {
      const coords =
        typeof obterCoordsPonto === "function"
          ? obterCoordsPonto(nome, idx)
          : [-4.4909 - idx * 0.001, -38.5965 - idx * 0.001];

      const margem =
        typeof obterImprecisaoMetros === "function"
          ? obterImprecisaoMetros(nome)
          : RAIO_IMPRECISAO_PADRAO;

      return { nome, coords, margem };
    });

    const coords = itens.map((item) => item.coords);

    itens.forEach(({ nome, coords: [lat, lng], margem }, idx) => {
      const ehInicio = idx === 0;
      const ehFim = idx === itens.length - 1;

      const circuloImprecisao = L.circle([lat, lng], {
        radius: margem,
        color: opcoes.corLinha,
        weight: 1.5,
        opacity: 0.75,
        fillColor: opcoes.corLinha,
        fillOpacity: 0.14,
        dashArray: "4, 4"
      });
      circuloImprecisao.addTo(camada);

      const marcador = L.circleMarker([lat, lng], {
        radius: ehInicio || ehFim ? 8 : 6,
        fillColor: ehFim ? "#22c55e" : opcoes.corPonto,
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95
      });

      const etiqueta = ehInicio ? " (Início)" : ehFim ? " (Destino)" : "";
      marcador.bindPopup(
        `<strong>${opcoes.rotulo} — Parada ${idx + 1}${etiqueta}:</strong><br>` +
          `${nome}<br>` +
          `<small>Imprecisão estimada: ±${margem} m</small>`
      );
      marcador.addTo(camada);
    });

    if (coords.length >= 2) {
      const geometriaViaria = await obterGeometriaRuas(coords);
      const pontosLinha = geometriaViaria || coords;

      const linha = L.polyline(pontosLinha, {
        color: opcoes.corLinha,
        weight: 4,
        opacity: 0.95,
        dashArray: geometriaViaria ? (opcoes.tracejado ? "8, 6" : null) : "4, 8"
      });
      linha.addTo(camada);
    }

    return { coords, margemMetros: RAIO_IMPRECISAO_PADRAO };
  }

  // Alterna a visibilidade das camadas (ida e/ou volta) e ajusta o enquadramento do mapa
  function aplicarVisibilidadeSentido(dadosIda, dadosVolta) {
    if (!mapa || !camadaIda || !camadaVolta) return;

    const mostrarIda = sentidoAtual === "todas" || sentidoAtual === "ida";
    const mostrarVolta = sentidoAtual === "todas" || sentidoAtual === "volta";

    if (mostrarIda && !mapa.hasLayer(camadaIda)) {
      camadaIda.addTo(mapa);
    } else if (!mostrarIda && mapa.hasLayer(camadaIda)) {
      mapa.removeLayer(camadaIda);
    }

    if (mostrarVolta && !mapa.hasLayer(camadaVolta)) {
      camadaVolta.addTo(mapa);
    } else if (!mostrarVolta && mapa.hasLayer(camadaVolta)) {
      mapa.removeLayer(camadaVolta);
    }

    const coordsAtivas = [
      ...(mostrarIda ? dadosIda.coords : []),
      ...(mostrarVolta ? dadosVolta.coords : [])
    ];

    if (!rotaAtual || coordsAtivas.length === 0) {
      atualizarAvisoImprecisao(
        `Aviso de localização: raio e margem de imprecisão estimada de ±${RAIO_IMPRECISAO_PADRAO} m nos pontos do mapa.`
      );
      mapa.setView(COORD_OCARA, 15);
      mapa.invalidateSize();
      return;
    }

    atualizarAvisoImprecisao(
      `Aviso de localização: os círculos tracejados indicam raio e imprecisão estimada de ±${RAIO_IMPRECISAO_PADRAO} m.`
    );

    const bounds = L.latLngBounds(coordsAtivas);
    if (bounds.isValid()) {
      mapa.fitBounds(bounds, { padding: [36, 36], maxZoom: 16 });
    }

    mapa.invalidateSize();
  }

  // Renderiza a rota selecionada nas camadas separadas de Ida e Volta
  async function desenharRotaNoMapa(rota, sentido = sentidoAtual) {
    const inst = inicializarMapa();
    if (!inst || !camadaIda || !camadaVolta) return;

    rotaAtual = rota || null;
    if (sentido) {
      sentidoAtual = sentido;
    }

    camadaIda.clearLayers();
    camadaVolta.clearLayers();

    if (!rotaAtual) {
      aplicarVisibilidadeSentido(
        { coords: [], margemMetros: RAIO_IMPRECISAO_PADRAO },
        { coords: [], margemMetros: RAIO_IMPRECISAO_PADRAO }
      );
      return;
    }

    const dadosIda = await desenharPercurso(rotaAtual.ida?.pontos, camadaIda, {
      rotulo: "Ida",
      corPonto: "#3b82f6",
      corLinha: "#38bdf8",
      tracejado: false
    });

    const dadosVolta = await desenharPercurso(rotaAtual.volta?.pontos, camadaVolta, {
      rotulo: "Volta",
      corPonto: "#f97316",
      corLinha: "#fb923c",
      tracejado: true
    });

    aplicarVisibilidadeSentido(dadosIda, dadosVolta);
  }

  // Altera o modo de exibição ("todas", "ida" ou "volta") ao clicar nos botões
  function definirSentidoMapa(novoSentido) {
    if (!["todas", "ida", "volta"].includes(novoSentido)) return;
    sentidoAtual = novoSentido;

    const inst = inicializarMapa();
    if (!inst || !camadaIda || !camadaVolta) return;

    if (rotaAtual) {
      desenharRotaNoMapa(rotaAtual, sentidoAtual);
    } else {
      aplicarVisibilidadeSentido(
        { coords: [], margemMetros: RAIO_IMPRECISAO_PADRAO },
        { coords: [], margemMetros: RAIO_IMPRECISAO_PADRAO }
      );
    }
  }

  // Centraliza o mapa e coloca um pino no ponto pesquisado pelo aluno
  async function focarPontoNoMapa(nomePonto) {
    const inst = inicializarMapa();
    if (!inst || !nomePonto) return;

    const limpo =
      typeof limparPrefixoPonto === "function"
        ? limparPrefixoPonto(nomePonto)
        : nomePonto.trim();

    let coords =
      typeof obterCoordsPonto === "function" ? obterCoordsPonto(limpo, 0) : null;

    if (!coords) {
      try {
        const q = encodeURIComponent(`${limpo}, Ceará, Brasil`);
        const resp = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${q}`
        );
        const res = await resp.json();
        if (Array.isArray(res) && res[0]) {
          coords = [parseFloat(res[0].lat), parseFloat(res[0].lon)];
        }
      } catch {
        coords = null;
      }
    }

    if (coords) {
      const margem =
        typeof obterImprecisaoMetros === "function"
          ? obterImprecisaoMetros(limpo)
          : RAIO_IMPRECISAO_PADRAO;

      if (marcadorBusca) {
        inst.removeLayer(marcadorBusca);
      }
      marcadorBusca = L.marker(coords)
        .addTo(inst)
        .bindPopup(
          `<strong>${nomePonto}</strong><br><small>Imprecisão estimada: ±${margem} m</small>`
        )
        .openPopup();

      atualizarAvisoImprecisao(
        `Aviso de localização: "${nomePonto}" possui imprecisão estimada de ±${margem} m.`
      );
      inst.setView(coords, 16);
      inst.invalidateSize();
    }
  }

  // Expõe as funções globalmente para integração com aluno.js
  window.desenharRotaNoMapa = desenharRotaNoMapa;
  window.definirSentidoMapa = definirSentidoMapa;
  window.alternarCamadaMapa = alternarCamadaMapa;
  window.focarPontoNoMapa = focarPontoNoMapa;

  document.addEventListener("DOMContentLoaded", () => {
    inicializarMapa();
  });
})();
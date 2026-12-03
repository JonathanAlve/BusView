(function () {
  const COORD_OCARA = [-4.4909, -38.5965];
  const RAIO_IMPRECISAO_PADRAO = 100;

  let mapa = null;
  let visaoSateliteCompleta = null;
  let camadaRuas = null;
  let camadaIda = null;
  let camadaVolta = null;
  let marcadorBusca = null;
  let marcadorCoordenada = null;
  let rotaAtual = null;
  let sentidoAtual = "todas";
  let modoSateliteAtivo = true;

  function atualizarAvisoImprecisao(texto) {
    const avisoEl = document.getElementById("avisoImprecisaoMapa");
    if (!avisoEl) return;
    avisoEl.textContent = texto;
  }

  function obterNomeParada(ponto) {
    if (!ponto) return "";
    if (typeof ponto === "string") return ponto.trim();
    if (typeof ponto === "object") {
      return String(ponto.nome || ponto.label || ponto.titulo || "").trim();
    }
    return String(ponto).trim();
  }

  function parseCoordenadasLocal(entrada) {
    if (typeof interpretarCoordenadas === "function") {
      const viaRotas = interpretarCoordenadas(entrada);
      if (Array.isArray(viaRotas) && viaRotas.length === 2) {
        return viaRotas;
      }
    }

    if (!entrada) return null;

    if (Array.isArray(entrada) && entrada.length === 2) {
      const lat = Number(entrada[0]);
      const lng = Number(entrada[1]);
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) return [lat, lng];
      return null;
    }

    if (typeof entrada === "object") {
      const lat = Number(entrada.lat ?? entrada.latitude);
      const lng = Number(entrada.lng ?? entrada.lon ?? entrada.longitude);
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) return [lat, lng];
      if (entrada.coords) return parseCoordenadasLocal(entrada.coords);
      return null;
    }

    const texto = String(entrada).trim();
    if (!texto) return null;

    const decimalLimpo = texto.replace(/[\[\]]/g, "").trim();
    const partes = decimalLimpo.split(/[\s,;]+/).filter(Boolean);
    if (partes.length === 2) {
      const lat = Number(partes[0].replace(",", "."));
      const lng = Number(partes[1].replace(",", "."));
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
        return [lat, lng];
      }
    }

    const regexDms =
      /(\d+)[°º]\s*(\d+)['’]\s*(\d+(?:[.,]\d+)?)["”]?\s*([NnSs])\s*,?\s*(\d+)[°º]\s*(\d+)['’]\s*(\d+(?:[.,]\d+)?)["”"]?\s*([EeOoWw])/i;
    const match = texto.match(regexDms);
    if (match) {
      let lat = Number(match[1]) + Number(match[2]) / 60 + Number(match[3].replace(",", ".")) / 3600;
      let lng = Number(match[5]) + Number(match[6]) / 60 + Number(match[7].replace(",", ".")) / 3600;
      if (match[4].toUpperCase() === "S") lat = -lat;
      if (["W", "O"].includes(match[8].toUpperCase())) lng = -lng;
      return [Number(lat.toFixed(6)), Number(lng.toFixed(6))];
    }

    return null;
  }

  function resolverCoordenadasParada(ponto, indice = 0) {
    if (ponto && typeof ponto === "object") {
      const coordsDiretas = parseCoordenadasLocal(ponto.coords || ponto);
      if (coordsDiretas) return coordsDiretas;
    }

    if (typeof ponto === "string" && /[|@]/.test(ponto)) {
      const pedacos = ponto.split(/[|@]/);
      for (let i = 1; i < pedacos.length; i++) {
        const coordsEmbutidas = parseCoordenadasLocal(pedacos[i]);
        if (coordsEmbutidas) return coordsEmbutidas;
      }
    }

    const nome = obterNomeParada(ponto);
    if (typeof obterCoordsPonto === "function" && nome) {
      const coordsCadastradas = obterCoordsPonto(nome, indice);
      if (Array.isArray(coordsCadastradas) && coordsCadastradas.length === 2) {
        return coordsCadastradas;
      }
    }

    return [COORD_OCARA[0] - indice * 0.001, COORD_OCARA[1] - indice * 0.001];
  }

  function inicializarMapa() {
    const container = document.getElementById("mapaBusView");
    if (!container || typeof L === "undefined") return null;

    if (!mapa) {
      mapa = L.map("mapaBusView").setView(COORD_OCARA, 15);

      const camadaSatelite = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
          maxZoom: 19
        }
      );

      const camadaRotulos = L.tileLayer(
        "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        {
          maxZoom: 19
        }
      );

      visaoSateliteCompleta = L.layerGroup([camadaSatelite, camadaRotulos]);

      camadaRuas = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19
      });

      if (modoSateliteAtivo) {
        visaoSateliteCompleta.addTo(mapa);
      } else {
        camadaRuas.addTo(mapa);
      }

      camadaIda = L.layerGroup().addTo(mapa);
      camadaVolta = L.layerGroup().addTo(mapa);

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

  function alternarCamadaMapa() {
    const inst = inicializarMapa();
    if (!inst) return modoSateliteAtivo;

    modoSateliteAtivo = !modoSateliteAtivo;

    if (modoSateliteAtivo) {
      if (camadaRuas && inst.hasLayer(camadaRuas)) inst.removeLayer(camadaRuas);
      if (visaoSateliteCompleta && !inst.hasLayer(visaoSateliteCompleta)) {
        visaoSateliteCompleta.addTo(inst);
      }
    } else {
      if (visaoSateliteCompleta && inst.hasLayer(visaoSateliteCompleta)) {
        inst.removeLayer(visaoSateliteCompleta);
      }
      if (camadaRuas && !inst.hasLayer(camadaRuas)) {
        camadaRuas.addTo(inst);
      }
    }

    inst.invalidateSize();
    return modoSateliteAtivo;
  }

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

  async function desenharPercurso(pontos, camada, opcoes) {
    if (!Array.isArray(pontos) || pontos.length === 0 || !camada) return [];

    const coordsLista = [];

    pontos.forEach((ponto, idx) => {
      const nome = obterNomeParada(ponto) || `Ponto ${idx + 1}`;
      const [lat, lng] = resolverCoordenadasParada(ponto, idx);
      coordsLista.push([lat, lng]);

      const margem =
        typeof obterImprecisaoMetros === "function"
          ? obterImprecisaoMetros(nome)
          : RAIO_IMPRECISAO_PADRAO;

      const circuloImprecisao = L.circle([lat, lng], {
        radius: margem,
        color: opcoes.corCirculo,
        weight: 1.5,
        opacity: 0.75,
        fillColor: opcoes.corCirculo,
        fillOpacity: 0.14
      });
      circuloImprecisao.addTo(camada);

      const marcador = L.circleMarker([lat, lng], {
        radius: 7,
        fillColor: opcoes.corPonto,
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95
      });
      marcador.bindPopup(
        `<strong>${opcoes.titulo}:</strong> ${nome}<br><small>Raio e margem de imprecisão: ±${margem} m</small>`
      );
      marcador.addTo(camada);
    });

    if (coordsLista.length >= 2) {
      const geometriaViaria = await obterGeometriaRuas(coordsLista);
      const pontosLinha = geometriaViaria || coordsLista;

      const linha = L.polyline(pontosLinha, {
        color: opcoes.corLinha,
        weight: 4,
        opacity: 0.95,
        dashArray: geometriaViaria ? (opcoes.tracejado ? "8, 6" : null) : "4, 8"
      });
      linha.addTo(camada);
    }

    return coordsLista;
  }

  function aplicarVisibilidadeSentido(coordsIda = [], coordsVolta = []) {
    const inst = inicializarMapa();
    if (!inst || !camadaIda || !camadaVolta) return;

    const mostrarIda = sentidoAtual === "todas" || sentidoAtual === "ida";
    const mostrarVolta = sentidoAtual === "todas" || sentidoAtual === "volta";

    if (mostrarIda) {
      if (!inst.hasLayer(camadaIda)) camadaIda.addTo(inst);
    } else if (inst.hasLayer(camadaIda)) {
      inst.removeLayer(camadaIda);
    }

    if (mostrarVolta) {
      if (!inst.hasLayer(camadaVolta)) camadaVolta.addTo(inst);
    } else if (inst.hasLayer(camadaVolta)) {
      inst.removeLayer(camadaVolta);
    }

    const rotuloSentido =
      sentidoAtual === "ida" ? "Ida" : sentidoAtual === "volta" ? "Volta" : "Ida e Volta";

    atualizarAvisoImprecisao(
      `Aviso de localização (${rotuloSentido}): raio e margem de imprecisão estimada de ±100 m nos pontos do mapa.`
    );

    const ativos = [
      ...(mostrarIda ? coordsIda : []),
      ...(mostrarVolta ? coordsVolta : [])
    ];

    if (ativos.length > 0) {
      const bounds = L.latLngBounds(ativos);
      inst.fitBounds(bounds, { padding: [32, 32], maxZoom: 16 });
    } else {
      inst.setView(COORD_OCARA, 15);
    }
  }

  async function desenharRotaNoMapa(rota, sentido = sentidoAtual) {
    const inst = inicializarMapa();
    if (!inst) return;

    if (sentido === "todas" || sentido === "ida" || sentido === "volta") {
      sentidoAtual = sentido;
    }

    rotaAtual = rota || null;
    camadaIda.clearLayers();
    camadaVolta.clearLayers();

    if (!rotaAtual) {
      aplicarVisibilidadeSentido([], []);
      return;
    }

    const pontosIda = Array.isArray(rotaAtual.ida?.pontos) ? rotaAtual.ida.pontos : [];
    const pontosVolta = Array.isArray(rotaAtual.volta?.pontos) ? rotaAtual.volta.pontos : [];

    const coordsIda = await desenharPercurso(pontosIda, camadaIda, {
      titulo: "Ida",
      corLinha: "#2563eb",
      corPonto: "#1d4ed8",
      corCirculo: "#3b82f6",
      tracejado: false
    });

    const coordsVolta = await desenharPercurso(pontosVolta, camadaVolta, {
      titulo: "Volta",
      corLinha: "#16a34a",
      corPonto: "#15803d",
      corCirculo: "#22c55e",
      tracejado: true
    });

    aplicarVisibilidadeSentido(coordsIda, coordsVolta);
  }

  function definirSentidoMapa(novoSentido) {
    if (!["todas", "ida", "volta"].includes(novoSentido)) return;
    sentidoAtual = novoSentido;
    if (rotaAtual) {
      desenharRotaNoMapa(rotaAtual, sentidoAtual);
    } else {
      aplicarVisibilidadeSentido([], []);
    }
  }

  async function focarPontoNoMapa(nomePonto) {
    const inst = inicializarMapa();
    const limpa = typeof limparPrefixoPonto === "function"
      ? limparPrefixoPonto(nomePonto)
      : String(nomePonto || "").trim();

    if (!inst || !limpa) return;

    let coords = parseCoordenadasLocal(limpa);
    if (!coords && typeof obterCoordsPonto === "function") {
      coords = obterCoordsPonto(limpa, 0);
    }

    if (!coords) {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          `${limpa}, Ceará, Brazil`
        )}&limit=1`;
        const resp = await fetch(url);
        if (resp.ok) {
          const dados = await resp.json();
          if (Array.isArray(dados) && dados.length > 0) {
            coords = [Number(dados[0].lat), Number(dados[0].lon)];
          }
        }
      } catch {
        coords = null;
      }
    }

    if (!coords) return;

    if (marcadorBusca) {
      inst.removeLayer(marcadorBusca);
    }

    const margem =
      typeof obterImprecisaoMetros === "function"
        ? obterImprecisaoMetros(limpa)
        : RAIO_IMPRECISAO_PADRAO;

    marcadorBusca = L.circleMarker(coords, {
      radius: 8,
      fillColor: "#f97316",
      color: "#ffffff",
      weight: 2,
      opacity: 1,
      fillOpacity: 0.95
    })
      .addTo(inst)
      .bindPopup(`<strong>${limpa}</strong><br><small>Raio e margem de imprecisão: ±${margem} m</small>`)
      .openPopup();

    inst.setView(coords, 16);
  }

  window.desenharRotaNoMapa = desenharRotaNoMapa;
  window.definirSentidoMapa = definirSentidoMapa;
  window.alternarCamadaMapa = alternarCamadaMapa;
  window.focarPontoNoMapa = focarPontoNoMapa;

  document.addEventListener("DOMContentLoaded", () => {
    inicializarMapa();
    aplicarVisibilidadeSentido([], []);
  });
})();
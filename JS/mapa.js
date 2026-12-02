// Instâncias globais do mapa e camadas desenhadas
let mapaBusView = null;
let camadaRota = null;
let marcadorAluno = null;

// Inicializa o mapa centrado em Ocara e tenta pegar a posição do aluno
function iniciarMapaBusView(containerId = "mapaBusView") {
  const el = document.getElementById(containerId);
  if (!el || typeof L === "undefined") return;

  mapaBusView = L.map(containerId).setView([-4.4908, -38.5966], 11);

  // Camada gratuita de ruas do OpenStreetMap
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap"
  }).addTo(mapaBusView);

  camadaRota = L.layerGroup().addTo(mapaBusView);

  // Força o Leaflet a recalcular o tamanho real do container
  setTimeout(() => mapaBusView.invalidateSize(), 150);
  window.addEventListener("resize", () => mapaBusView?.invalidateSize());

  // Solicita a localização atual do aluno via navegador
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coordsAluno = [pos.coords.latitude, pos.coords.longitude];
        if (marcadorAluno) mapaBusView.removeLayer(marcadorAluno);

        marcadorAluno = L.circleMarker(coordsAluno, {
          radius: 8,
          color: "#104566",
          fillColor: "#3787ff",
          fillOpacity: 0.9
        })
          .addTo(mapaBusView)
          .bindPopup("Você está aqui");
      },
      () => {
        // Sem permissão ou sem GPS: mantém foco na região de Ocara/Quixadá
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  }
}

// Busca trajeto pelas ruas no OSRM com fallback para linha direta entre paradas
async function trancarLinhaRota(coordsLista) {
  if (coordsLista.length < 2) return;

  try {
    const via = coordsLista.map(([lat, lng]) => `${lng},${lat}`).join(";");
    const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${via}?overview=full&geometries=geojson`);
    const data = await res.json();

    if (data.code === "Ok" && data.routes?.[0]?.geometry?.coordinates) {
      const pontosRua = data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      L.polyline(pontosRua, { color: "#104566", weight: 4 }).addTo(camadaRota);
      return;
    }
  } catch {
    // Fallback offline/rede instável: desenha linha direta entre os pontos
  }

  L.polyline(coordsLista, { color: "#FF8A00", weight: 4, dashArray: "6,6" }).addTo(camadaRota);
}

// Atualiza o mapa com os pontos de ida/volta da rota selecionada
async function desenharRotaNoMapa(rota) {
  if (!mapaBusView || !camadaRota || !rota) return;

  mapaBusView.invalidateSize();
  camadaRota.clearLayers();

  const nomesPontos = rota.ida?.pontos?.length ? rota.ida.pontos : [rota.ida?.saida].filter(Boolean);
  const coordsLista = nomesPontos.map((nome, idx) => obterCoordsPonto(nome, idx));

  coordsLista.forEach((coords, idx) => {
    L.marker(coords)
      .addTo(camadaRota)
      .bindPopup(`${idx + 1}. ${nomesPontos[idx]}`);
  });

  await trancarLinhaRota(coordsLista);

  const boundsPontos = [...coordsLista];
  if (marcadorAluno) boundsPontos.push(marcadorAluno.getLatLng());
  if (boundsPontos.length > 0) {
    mapaBusView.fitBounds(boundsPontos, { padding: [25, 25] });
  }

  setTimeout(() => mapaBusView.invalidateSize(), 150);
}
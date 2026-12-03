const CHAVE_ROTAS = "busview_rotas";
const CHAVE_PONTOS = "busview_pontos";
const CHAVE_COORDS_CUSTOM = "busview_coords_custom";

const PONTOS_REF = {
  "Posto São Marcos": [-4.490694, -38.600250],
  "Bradesco": [-4.490722, -38.598917],
  "Igreja Matriz": [-4.490556, -38.596222],
  "Praça Matriz de Ocara": [-4.490556, -38.596222],
  "UNICATÓLICA": [-4.975000, -39.015917],
  "UFC - Campus Quixadá": [-4.979083, -39.056583],
  "IFCE": [-4.978722, -39.058167]
};

const IMPRECISAO_PADRAO_METROS = 100;
const PONTOS_BASE_INICIAIS = Object.keys(PONTOS_REF);

function limparPrefixoPonto(nome) {
  return String(nome || "").replace(/^\d+\.\s*/, "").trim();
}

function interpretarCoordenadas(entrada) {
  if (!entrada) return null;

  if (Array.isArray(entrada) && entrada.length === 2) {
    const lat = Number(entrada[0]);
    const lng = Number(entrada[1]);
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) return [lat, lng];
    return null;
  }

  const texto = String(entrada).trim();
  if (!texto) return null;

  const limpaDecimal = texto.replace(/[\[\]]/g, "").trim();
  const partesDecimais = limpaDecimal.split(/[\s,;]+/).filter(Boolean);
  if (partesDecimais.length === 2) {
    const lat = Number(partesDecimais[0].replace(",", "."));
    const lng = Number(partesDecimais[1].replace(",", "."));
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
      return [lat, lng];
    }
  }

  const regexDms =
    /(\d+)[°º]\s*(\d+)['’]\s*(\d+(?:[.,]\d+)?)["”]?\s*([NnSs])\s*,?\s*(\d+)[°º]\s*(\d+)['’]\s*(\d+(?:[.,]\d+)?)["”"]?\s*([EeOoWw])/i;
  const match = texto.match(regexDms);
  if (match) {
    const latDeg = Number(match[1]);
    const latMin = Number(match[2]);
    const latSec = Number(match[3].replace(",", "."));
    const latHem = match[4].toUpperCase();

    const lngDeg = Number(match[5]);
    const lngMin = Number(match[6]);
    const lngSec = Number(match[7].replace(",", "."));
    const lngHem = match[8].toUpperCase();

    let lat = latDeg + latMin / 60 + latSec / 3600;
    let lng = lngDeg + lngMin / 60 + lngSec / 3600;

    if (latHem === "S") lat = -lat;
    if (lngHem === "W" || lngHem === "O") lng = -lng;

    return [Number(lat.toFixed(6)), Number(lng.toFixed(6))];
  }

  return null;
}

function obterCoordsCustomizadas() {
  try {
    const raw = localStorage.getItem(CHAVE_COORDS_CUSTOM);
    if (!raw) return {};
    const obj = JSON.parse(raw);
    return obj && typeof obj === "object" ? obj : {};
  } catch {
    return {};
  }
}

function salvarCoordPontoCustomizado(nomePonto, coords) {
  const limpo = limparPrefixoPonto(nomePonto);
  const validas = interpretarCoordenadas(coords);
  if (!limpo || !validas) return;

  const atuais = obterCoordsCustomizadas();
  atuais[limpo] = validas;
  localStorage.setItem(CHAVE_COORDS_CUSTOM, JSON.stringify(atuais));
}

function obterImprecisaoMetros(_nomePonto) {
  return IMPRECISAO_PADRAO_METROS;
}

function obterPontosEnumerados() {
  let base = PONTOS_BASE_INICIAIS;
  try {
    const raw = localStorage.getItem(CHAVE_PONTOS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        base = parsed.map(limparPrefixoPonto).filter(Boolean);
      }
    } else {
      localStorage.setItem(CHAVE_PONTOS, JSON.stringify(PONTOS_BASE_INICIAIS));
    }
  } catch {
    base = PONTOS_BASE_INICIAIS;
  }

  const custom = obterCoordsCustomizadas();
  const todosDefinidos = [...new Set([...base, ...Object.keys(custom)])];
  return todosDefinidos.map((nome, idx) => `${idx + 1}. ${nome}`);
}

function salvarPontosBase(listaNomes) {
  const limpos = [...new Set(listaNomes.map(limparPrefixoPonto).filter(Boolean))];
  localStorage.setItem(CHAVE_PONTOS, JSON.stringify(limpos));
}

const ROTAS_INICIAIS = [];

function obterRotas() {
  try {
    const raw = localStorage.getItem(CHAVE_ROTAS);
    if (!raw) {
      localStorage.setItem(CHAVE_ROTAS, JSON.stringify(ROTAS_INICIAIS));
      return [];
    }
    const lista = JSON.parse(raw);
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function salvarRotas(lista) {
  localStorage.setItem(CHAVE_ROTAS, JSON.stringify(lista));
}

function obterCoordsPonto(nomePonto, indice = 0) {
  const semNumero = limparPrefixoPonto(nomePonto);
  const custom = obterCoordsCustomizadas();

  if (custom[semNumero]) return custom[semNumero];
  if (PONTOS_REF[semNumero]) return PONTOS_REF[semNumero];

  const chaveCustom = Object.keys(custom).find(
    (k) =>
      semNumero.toLowerCase().includes(k.toLowerCase()) ||
      k.toLowerCase().includes(semNumero.toLowerCase())
  );
  if (chaveCustom) return custom[chaveCustom];

  const chaveMatch = Object.keys(PONTOS_REF).find(
    (k) =>
      semNumero.toLowerCase().includes(k.toLowerCase()) ||
      k.toLowerCase().includes(semNumero.toLowerCase())
  );
  if (chaveMatch) return PONTOS_REF[chaveMatch];

  return [-4.4909 - indice * 0.001, -38.5965 - indice * 0.001];
}

function iniciarFormularioRota() {
  const formAdd = document.getElementById("formAdicionarRota");
  if (!formAdd) return;

  if (!localStorage.getItem("busview_admin_sessao")) {
    location.replace("login.html");
    return;
  }

  const selectEdicao = document.getElementById("rotaEditar");
  const tituloForm = document.getElementById("tituloFormRota");
  const btnSalvar = document.getElementById("btnSalvarRota");
  const msgForm = document.getElementById("msgFormRota");

  const faculdadeEl = document.getElementById("faculdade");
  const motoristaEl = document.getElementById("motorista");
  const dataEl = document.getElementById("data");

  const saidaIdaEl = document.getElementById("saida-ida");
  const horarioIdaEl = document.getElementById("horario-ida");
  const selectPontosIda = document.getElementById("select-pontos-ida");
  const listaPontosIdaEl = document.getElementById("lista-pontos-ida");

  const saidaVoltaEl = document.getElementById("saida-volta");
  const horarioVoltaEl = document.getElementById("horario-volta");
  const selectPontosVolta = document.getElementById("select-pontos-volta");
  const listaPontosVoltaEl = document.getElementById("lista-pontos-volta");

  let pontosIdaSelecionados = [];
  let pontosVoltaSelecionados = [];
  let idEdicao = null;

  function renderizarListaPontos(container, lista, aoRemover) {
    if (!container) return;
    container.innerHTML = "";
    lista.forEach((ponto, idx) => {
      const coords = obterCoordsPonto(ponto, idx);
      const li = document.createElement("li");
      li.className = "item-ponto-selecionado";
      li.innerHTML = `
        <span>${ponto} <small style="opacity:0.75;">[${coords[0]}, ${coords[1]}]</small></span>
        <button type="button" class="btn-remover-ponto" title="Remover ponto">×</button>
      `;
      li.querySelector("button").addEventListener("click", () => aoRemover(idx));
      container.appendChild(li);
    });
  }

  function atualizarListasVisual() {
    renderizarListaPontos(listaPontosIdaEl, pontosIdaSelecionados, (idx) => {
      pontosIdaSelecionados.splice(idx, 1);
      atualizarListasVisual();
    });
    renderizarListaPontos(listaPontosVoltaEl, pontosVoltaSelecionados, (idx) => {
      pontosVoltaSelecionados.splice(idx, 1);
      atualizarListasVisual();
    });
  }

  function criarControlePontoComCoordenadas(selectEl, arrayDestino) {
    if (!selectEl || !selectEl.parentNode) return;

    const wrapper = document.createElement("div");
    wrapper.className = "bloco-coord-ponto";
    wrapper.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center;";

    const inputNomeNovo = document.createElement("input");
    inputNomeNovo.type = "text";
    inputNomeNovo.placeholder = "Ou digite um novo ponto";
    inputNomeNovo.style.cssText = "flex:1 1 170px;padding:7px 10px;border-radius:6px;border:1px solid #cbd5e1;";

    const inputCoord = document.createElement("input");
    inputCoord.type = "text";
    inputCoord.placeholder = 'Coord. (ex.: -4.490694, -38.600250 ou 4°29\'26.5"S 38°36\'00.9"W)';
    inputCoord.style.cssText = "flex:1.5 1 220px;padding:7px 10px;border-radius:6px;border:1px solid #cbd5e1;";

    const btnAddPontoCoord = document.createElement("button");
    btnAddPontoCoord.type = "button";
    btnAddPontoCoord.textContent = "+ Adicionar ponto";
    btnAddPontoCoord.style.cssText =
      "padding:7px 12px;border-radius:6px;border:none;background:#0b4f6c;color:#fff;font-weight:600;cursor:pointer;";

    selectEl.addEventListener("change", () => {
      if (!selectEl.value) return;
      const coordsAtuais = obterCoordsPonto(selectEl.value, arrayDestino.length);
      inputCoord.value = `${coordsAtuais[0]}, ${coordsAtuais[1]}`;
    });

    btnAddPontoCoord.addEventListener("click", () => {
      const escolhidoSelect = selectEl.value;
      const digitadoNome = limparPrefixoPonto(inputNomeNovo.value);
      const nomeBase = digitadoNome || limparPrefixoPonto(escolhidoSelect);

      if (!nomeBase) {
        if (msgForm) msgForm.textContent = "Selecione ou digite o nome do ponto de parada.";
        return;
      }

      const coordsParseadas = interpretarCoordenadas(inputCoord.value);
      if (inputCoord.value.trim()) {
        if (!coordsParseadas) {
          if (msgForm) {
            msgForm.textContent =
              'Coordenada inválida. Use decimal (ex.: -4.490694, -38.600250) ou DMS (ex.: 4°29\'26.5"S 38°36\'00.9"W).';
          }
          return;
        }
        salvarCoordPontoCustomizado(nomeBase, coordsParseadas);
      }

      const atuaisBase = obterPontosEnumerados().map(limparPrefixoPonto);
      if (!atuaisBase.includes(nomeBase)) {
        salvarPontosBase([...atuaisBase, nomeBase]);
        popularSelectsCadastros();
      }

      const enumeradosAtualizados = obterPontosEnumerados();
      const itemEnumerado =
        enumeradosAtualizados.find((p) => limparPrefixoPonto(p) === nomeBase) || nomeBase;

      if (!arrayDestino.includes(itemEnumerado)) {
        arrayDestino.push(itemEnumerado);
        atualizarListasVisual();
      }

      inputNomeNovo.value = "";
      inputCoord.value = "";
      selectEl.value = "";
      if (msgForm) msgForm.textContent = "";
    });

    wrapper.appendChild(inputNomeNovo);
    wrapper.appendChild(inputCoord);
    wrapper.appendChild(btnAddPontoCoord);
    selectEl.parentNode.insertBefore(wrapper, selectEl.nextSibling);
  }

  function popularSelectsCadastros() {
    const unis = typeof obterUniversidades === "function" ? obterUniversidades() : [];
    const motoristas = typeof obterMotoristas === "function" ? obterMotoristas() : [];
    const pontosEnum = obterPontosEnumerados();

    if (faculdadeEl) {
      const valorAtual = faculdadeEl.value;
      faculdadeEl.innerHTML = '<option value="">Selecione a faculdade...</option>';
      unis.forEach((u) => {
        const opt = document.createElement("option");
        opt.value = u.nome;
        opt.textContent = u.nome;
        faculdadeEl.appendChild(opt);
      });
      if (valorAtual) faculdadeEl.value = valorAtual;
    }

    if (motoristaEl) {
      const valorAtual = motoristaEl.value;
      motoristaEl.innerHTML = '<option value="">Selecione o motorista...</option>';
      motoristas.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.nome;
        opt.textContent = m.nome;
        motoristaEl.appendChild(opt);
      });
      if (valorAtual) motoristaEl.value = valorAtual;
    }

    [selectPontosIda, selectPontosVolta].forEach((sel) => {
      if (!sel) return;
      sel.innerHTML = '<option value="">Selecione um ponto de parada...</option>';
      pontosEnum.forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p;
        opt.textContent = p;
        sel.appendChild(opt);
      });
    });
  }

  function preencherParaEdicao(rota) {
    if (!rota) {
      idEdicao = null;
      if (tituloForm) tituloForm.textContent = "Adicionar Nova Rota";
      if (btnSalvar) btnSalvar.textContent = "Salvar Rota";
      formAdd.reset();
      pontosIdaSelecionados = [];
      pontosVoltaSelecionados = [];
      atualizarListasVisual();
      return;
    }

    idEdicao = rota.id;
    if (tituloForm) tituloForm.textContent = `Editando Rota #${rota.id}`;
    if (btnSalvar) btnSalvar.textContent = "Atualizar Rota";

    if (faculdadeEl) faculdadeEl.value = rota.faculdade || "";
    if (motoristaEl) motoristaEl.value = rota.motorista || "";
    if (dataEl) dataEl.value = rota.data || "";

    if (saidaIdaEl) saidaIdaEl.value = rota.ida?.saida || "";
    if (horarioIdaEl) horarioIdaEl.value = rota.ida?.horario || "";
    pontosIdaSelecionados = [...(rota.ida?.pontos || [])];

    if (saidaVoltaEl) saidaVoltaEl.value = rota.volta?.saida || "";
    if (horarioVoltaEl) horarioVoltaEl.value = rota.volta?.horario || "";
    pontosVoltaSelecionados = [...(rota.volta?.pontos || [])];

    atualizarListasVisual();
  }

  function popularSelectEdicao() {
    if (!selectEdicao) return;
    const rotas = obterRotas();
    selectEdicao.innerHTML = '<option value="">+ Criar nova rota</option>';
    rotas.forEach((r) => {
      const opt = document.createElement("option");
      opt.value = r.id;
      opt.textContent = `${r.onibus || r.faculdade} (${r.ida?.horario || "--:--"})`;
      selectEdicao.appendChild(opt);
    });

    const params = new URLSearchParams(location.search);
    const editIdParam = params.get("edit");
    if (editIdParam) {
      selectEdicao.value = editIdParam;
      const encontrada = rotas.find((r) => String(r.id) === String(editIdParam));
      if (encontrada) preencherParaEdicao(encontrada);
    }

    selectEdicao.addEventListener("change", () => {
      const idEscolhido = selectEdicao.value;
      if (!idEscolhido) {
        preencherParaEdicao(null);
        return;
      }
      const encontrada = obterRotas().find((r) => String(r.id) === String(idEscolhido));
      preencherParaEdicao(encontrada || null);
    });
  }

  popularSelectsCadastros();
  popularSelectEdicao();
  criarControlePontoComCoordenadas(selectPontosIda, pontosIdaSelecionados);
  criarControlePontoComCoordenadas(selectPontosVolta, pontosVoltaSelecionados);
  atualizarListasVisual();

  formAdd.addEventListener("submit", (e) => {
    e.preventDefault();

    const faculdade = faculdadeEl?.value.trim() || "";
    const motorista = motoristaEl?.value.trim() || "";
    const data = dataEl?.value || "";

    const saidaIda = saidaIdaEl?.value.trim() || "";
    const horarioIda = horarioIdaEl?.value || "";

    const saidaVolta = saidaVoltaEl?.value.trim() || "";
    const horarioVolta = horarioVoltaEl?.value || "";

    if (!faculdade) {
      if (msgForm) msgForm.textContent = "Selecione uma faculdade.";
      return;
    }

    if (pontosIdaSelecionados.length === 0 || pontosVoltaSelecionados.length === 0) {
      if (msgForm) msgForm.textContent = "Adicione pelo menos 1 ponto na ida e 1 na volta.";
      return;
    }

    const rotas = obterRotas();
    const rotaAnterior = idEdicao ? rotas.find((r) => r.id === idEdicao) : null;

    const dadosRota = {
      id: idEdicao || Date.now(),
      onibus: `${faculdade} — ${horarioIda || "Sem horário"}`,
      faculdade,
      motorista,
      status: rotaAnterior?.status || "Aguardando embarque",
      data,
      ida: {
        saida: saidaIda,
        horario: horarioIda,
        pontos: [...pontosIdaSelecionados]
      },
      volta: {
        saida: saidaVolta,
        horario: horarioVolta,
        pontos: [...pontosVoltaSelecionados]
      }
    };

    if (idEdicao) {
      const idx = rotas.findIndex((r) => r.id === idEdicao);
      if (idx !== -1) {
        rotas[idx] = dadosRota;
      } else {
        rotas.push(dadosRota);
      }
    } else {
      rotas.push(dadosRota);
    }

    salvarRotas(rotas);
    if (msgForm) {
      msgForm.textContent = idEdicao
        ? "Rota atualizada com sucesso!"
        : "Rota cadastrada com sucesso!";
    }
    setTimeout(() => (location.href = "administrador.html"), 600);
  });
}

document.addEventListener("DOMContentLoaded", iniciarFormularioRota);
// Módulo de gestão de dados (localStorage), coordenadas definidas e formulário administrativo de rotas
const CHAVE_ROTAS = "busview_rotas";
const CHAVE_PONTOS = "busview_pontos";
const CHAVE_COORDS_CUSTOM = "busview_coords_custom";

// Somente locais com localização definida (em graus decimais [latitude, longitude])
const PONTOS_REF = {
  "Posto São Marcos": [-4.490694, -38.600250],
  "Bradesco": [-4.490722, -38.598917],
  "Igreja Matriz": [-4.490556, -38.596222],
  "Praça Matriz de Ocara": [-4.490556, -38.596222],
  "UNICATÓLICA": [-4.975000, -39.015917],
  "UFC - Campus Quixadá": [-4.979083, -39.056583],
  "IFCE": [-4.978722, -39.058167]
};

// Margem estimada de imprecisão padrão em metros
const IMPRECISAO_PADRAO_METROS = 100;

const PONTOS_BASE_INICIAIS = Object.keys(PONTOS_REF);

// Remove numeração sequencial (ex.: "1. Posto São Marcos" -> "Posto São Marcos")
function limparPrefixoPonto(nome) {
  return String(nome || "").replace(/^\d+\.\s*/, "").trim();
}

// Converte string em decimal ("[lat, lng]" ou "-4.49, -38.60") ou DMS ("4°29'26.5\"S 38°36'00.9\"W") para [lat, lng]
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

  // Tenta formato decimal separado por vírgula ou espaço (com ou sem colchetes)
  const limpaDecimal = texto.replace(/[\[\]]/g, "").trim();
  const partesDecimais = limpaDecimal.split(/[\s,;]+/).filter(Boolean);
  if (partesDecimais.length === 2) {
    const lat = Number(partesDecimais[0].replace(",", "."));
    const lng = Number(partesDecimais[1].replace(",", "."));
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
      return [lat, lng];
    }
  }

  // Tenta formato DMS (ex.: 4°29'26.5"S 38°36'00.9"W)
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

// Lê o dicionário de coordenadas informadas manualmente pelo usuário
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

// Salva ou atualiza a coordenada [lat, lng] de um ponto específico
function salvarCoordPontoCustomizado(nomePonto, coords) {
  const limpo = limparPrefixoPonto(nomePonto);
  const validas = interpretarCoordenadas(coords);
  if (!limpo || !validas) return;

  const atuais = obterCoordsCustomizadas();
  atuais[limpo] = validas;
  localStorage.setItem(CHAVE_COORDS_CUSTOM, JSON.stringify(atuais));
}

// Retorna a margem estimada de imprecisão em metros para um ponto
function obterImprecisaoMetros(_nomePonto) {
  return IMPRECISAO_PADRAO_METROS;
}

// Retorna apenas os pontos com localização definida, numerados sequencialmente
function obterPontosEnumerados() {
  const custom = obterCoordsCustomizadas();
  const base = PONTOS_BASE_INICIAIS;

  try {
    const raw = localStorage.getItem(CHAVE_PONTOS);
    if (!raw) {
      localStorage.setItem(CHAVE_PONTOS, JSON.stringify(PONTOS_BASE_INICIAIS));
    } else {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const filtrados = parsed
          .map((item) => limparPrefixoPonto(typeof item === "string" ? item : item?.nome))
          .filter((nome) => Boolean(PONTOS_REF[nome] || custom[nome]));

        if (filtrados.length > 0) {
          return [...new Set(filtrados)].map((nome, idx) => `${idx + 1}. ${nome}`);
        }
      }
    }
  } catch {
    // Mantém base padrão definida
  }

  const todosDefinidos = [...new Set([...base, ...Object.keys(custom)])];
  return todosDefinidos.map((nome, idx) => `${idx + 1}. ${nome}`);
}

// Persiste a lista base de pontos sem numeração duplicada
function salvarPontosBase(listaNomes) {
  const limpos = [...new Set(listaNomes.map(limparPrefixoPonto).filter(Boolean))];
  localStorage.setItem(CHAVE_PONTOS, JSON.stringify(limpos));
}

// Lista inicial vazia para que o sistema comece sem rotas fictícias
const ROTAS_INICIAIS = [];

// Lê as rotas armazenadas no localStorage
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

// Grava a lista de rotas no localStorage
function salvarRotas(lista) {
  localStorage.setItem(CHAVE_ROTAS, JSON.stringify(lista));
}

// Busca as coordenadas geográficas de um ponto pelo nome (prioriza customizadas, depois PONTOS_REF)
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

  // Fallback de segurança caso um ponto sem coordenada seja lido de uma rota antiga
  return [-4.4909 - indice * 0.001, -38.5965 - indice * 0.001];
}

// Lê listas auxiliares (universidades, motoristas) do localStorage
function lerNomesCadastro(chave, padrao) {
  try {
    const raw = localStorage.getItem(chave);
    if (!raw) return padrao;
    const dados = JSON.parse(raw);
    if (!Array.isArray(dados) || dados.length === 0) return padrao;

    const nomes = dados
      .map((item) => (typeof item === "string" ? item : item?.nome))
      .map((n) => (typeof n === "string" ? n.trim() : ""))
      .filter(Boolean);

    return nomes.length > 0 ? [...new Set(nomes)] : padrao;
  } catch {
    return padrao;
  }
}

// Cria dinamicamente campos para adicionar ponto de parada com coordenadas opcionais/obrigatórias
function criarControlePontoComCoordenadas(selectEl, listaEl, pontosArr, aoAtualizar) {
  const wrapper = document.createElement("div");
  wrapper.className = "bloco-ponto-coord";
  wrapper.style.marginTop = "8px";
  wrapper.style.display = "flex";
  wrapper.style.gap = "8px";
  wrapper.style.flexWrap = "wrap";

  const inputNomeManual = document.createElement("input");
  inputNomeManual.type = "text";
  inputNomeManual.placeholder = "Nome do novo ponto (opcional se usar lista)";
  inputNomeManual.style.flex = "1 1 180px";
  inputNomeManual.style.padding = "7px 10px";

  const inputCoord = document.createElement("input");
  inputCoord.type = "text";
  inputCoord.placeholder = 'Coordenadas do local (ex.: -4.490694, -38.600250 ou 4°29\'26.5"S 38°36\'00.9"W)';
  inputCoord.style.flex = "1 1 240px";
  inputCoord.style.padding = "7px 10px";

  const btnAdicionar = document.createElement("button");
  btnAdicionar.type = "button";
  btnAdicionar.textContent = "Adicionar ponto + coords";
  btnAdicionar.style.padding = "7px 12px";
  btnAdicionar.style.cursor = "pointer";

  function adicionarPonto() {
    const nomeEscolhido = inputNomeManual.value.trim() || selectEl.value.trim();
    if (!nomeEscolhido) return;

    const nomeLimpo = limparPrefixoPonto(nomeEscolhido);
    const coordsInformadas = interpretarCoordenadas(inputCoord.value);

    if (coordsInformadas) {
      salvarCoordPontoCustomizado(nomeLimpo, coordsInformadas);
    }

    if (!pontosArr.includes(nomeEscolhido)) {
      pontosArr.push(nomeEscolhido);
      aoAtualizar();
    }

    selectEl.value = "";
    inputNomeManual.value = "";
    inputCoord.value = "";
  }

  btnAdicionar.addEventListener("click", adicionarPonto);

  selectEl.addEventListener("change", () => {
    const valor = selectEl.value.trim();
    if (!valor) return;

    const limpo = limparPrefixoPonto(valor);
    const coordExistente = obterCoordsPonto(limpo, 0);
    if (coordExistente) {
      inputCoord.value = `${coordExistente[0]}, ${coordExistente[1]}`;
    }
  });

  wrapper.appendChild(inputNomeManual);
  wrapper.appendChild(inputCoord);
  wrapper.appendChild(btnAdicionar);
  listaEl.parentNode.insertBefore(wrapper, listaEl);

  return { inputCoord };
}

// Inicializa o formulário de adição e edição de rotas na área administrativa
function iniciarFormularioRota() {
  const formAdd = document.getElementById("formAdicionarRota");
  if (!formAdd) return;

  if (!localStorage.getItem("busview_admin_sessao")) {
    return location.replace("login.html");
  }

  const selectEditar = document.getElementById("rotaEditar");
  const selectFaculdade = document.getElementById("faculdade");
  const selectMotorista = document.getElementById("motorista");
  const selectPontosIda = document.getElementById("select-pontos-ida");
  const listaPontosIda = document.getElementById("lista-pontos-ida");
  const selectPontosVolta = document.getElementById("select-pontos-volta");
  const listaPontosVolta = document.getElementById("lista-pontos-volta");
  const tituloForm = document.getElementById("tituloFormRota");
  const btnSalvar = document.getElementById("btnSalvarRota");
  const msgForm = document.getElementById("msgFormRota");

  const FACULDADES_PADRAO = [];
  const MOTORISTAS_PADRAO = ["IVO", "ZÉ", "KIM", "ELIAS"];

  let pontosIdaSelecionados = [];
  let pontosVoltaSelecionados = [];

  // Renderiza visualmente a lista ordenada de paradas selecionadas e suas coordenadas
  function renderizarListaPontos(ulEl, pontosArr, aoRemover) {
    ulEl.innerHTML = "";
    pontosArr.forEach((ponto, idx) => {
      const li = document.createElement("li");
      li.className = "item-parada-add";

      const coord = obterCoordsPonto(ponto, idx);
      const span = document.createElement("span");
      span.textContent = `${ponto} (${coord[0]}, ${coord[1]})`;

      const btnRem = document.createElement("button");
      btnRem.type = "button";
      btnRem.className = "btn-remover-parada";
      btnRem.setAttribute("aria-label", `Remover ${ponto}`);
      btnRem.textContent = "×";
      btnRem.addEventListener("click", () => aoRemover(idx));

      li.appendChild(span);
      li.appendChild(btnRem);
      ulEl.appendChild(li);
    });
  }

  function atualizarListasVisual() {
    renderizarListaPontos(listaPontosIda, pontosIdaSelecionados, (idx) => {
      pontosIdaSelecionados.splice(idx, 1);
      atualizarListasVisual();
    });
    renderizarListaPontos(listaPontosVolta, pontosVoltaSelecionados, (idx) => {
      pontosVoltaSelecionados.splice(idx, 1);
      atualizarListasVisual();
    });
  }

  const controleIda = criarControlePontoComCoordenadas(
    selectPontosIda,
    listaPontosIda,
    pontosIdaSelecionados,
    atualizarListasVisual
  );

  const controleVolta = criarControlePontoComCoordenadas(
    selectPontosVolta,
    listaPontosVolta,
    pontosVoltaSelecionados,
    atualizarListasVisual
  );

  // Carrega universidades, motoristas e pontos definidos nos campos de seleção
  function popularSelectsCadastros() {
    const faculdades = lerNomesCadastro("busview_universidades", FACULDADES_PADRAO);
    const motoristas = lerNomesCadastro("busview_motoristas", MOTORISTAS_PADRAO);
    const pontosEnumerados = obterPontosEnumerados();

    selectFaculdade.innerHTML =
      faculdades.length > 0
        ? '<option value="">Selecione a faculdade</option>'
        : '<option value="">Nenhuma faculdade cadastrada</option>';

    faculdades.forEach((nome) => {
      const opt = document.createElement("option");
      opt.value = nome;
      opt.textContent = nome;
      selectFaculdade.appendChild(opt);
    });

    selectMotorista.innerHTML = '<option value="">Selecione o motorista</option>';
    motoristas.forEach((nome) => {
      const opt = document.createElement("option");
      opt.value = nome;
      opt.textContent = nome;
      selectMotorista.appendChild(opt);
    });

    [selectPontosIda, selectPontosVolta].forEach((sel) => {
      sel.innerHTML = '<option value="">Escolha um ponto de parada definido...</option>';
      pontosEnumerados.forEach((ponto) => {
        const opt = document.createElement("option");
        opt.value = ponto;
        opt.textContent = ponto;
        sel.appendChild(opt);
      });
    });
  }

  // Lista rotas existentes no seletor de edição
  function popularSelectEdicao() {
    const rotas = obterRotas();
    selectEditar.innerHTML = '<option value="">+ Cadastrar nova rota</option>';
    rotas.forEach((r) => {
      const opt = document.createElement("option");
      opt.value = r.id;
      opt.textContent = `${r.faculdade} - Mot. ${r.motorista || "A definir"} (${r.ida?.horario || "--:--"})`;
      selectEditar.appendChild(opt);
    });
  }

  popularSelectsCadastros();
  popularSelectEdicao();
  atualizarListasVisual();

  selectEditar.addEventListener("change", () => {
    const idSel = Number(selectEditar.value);
    popularSelectsCadastros();

    if (!idSel) {
      formAdd.reset();
      popularSelectsCadastros();
      pontosIdaSelecionados = [];
      pontosVoltaSelecionados = [];
      controleIda.inputCoord.value = "";
      controleVolta.inputCoord.value = "";
      atualizarListasVisual();
      tituloForm.textContent = "Adicionar ônibus e rotas";
      btnSalvar.textContent = "Cadastrar rota";
      return;
    }

    const rota = obterRotas().find((r) => r.id === idSel);
    if (!rota) return;

    tituloForm.textContent = "Editar ônibus e rota";
    btnSalvar.textContent = "Salvar alterações";

    if (rota.faculdade && ![...selectFaculdade.options].some((o) => o.value === rota.faculdade)) {
      selectFaculdade.innerHTML += `<option value="${rota.faculdade}">${rota.faculdade}</option>`;
    }
    if (rota.motorista && ![...selectMotorista.options].some((o) => o.value === rota.motorista)) {
      selectMotorista.innerHTML += `<option value="${rota.motorista}">${rota.motorista}</option>`;
    }

    selectFaculdade.value = rota.faculdade || "";
    selectMotorista.value = rota.motorista || "";
    document.getElementById("data").value = rota.data || "";
    document.getElementById("saida-ida").value = rota.ida?.saida || "";
    document.getElementById("horario-ida").value = rota.ida?.horario || "";
    pontosIdaSelecionados = [...(rota.ida?.pontos || [])];

    document.getElementById("saida-volta").value = rota.volta?.saida || "";
    document.getElementById("horario-volta").value = rota.volta?.horario || "";
    pontosVoltaSelecionados = [...(rota.volta?.pontos || [])];

    atualizarListasVisual();
  });

  formAdd.addEventListener("submit", (e) => {
    e.preventDefault();

    // Caso o usuário tenha preenchido coordenadas no campo da ida ou da volta e esquecido de clicar em "Adicionar"
    if (controleIda.inputCoord.value.trim()) {
      const coordsIdaExtra = interpretarCoordenadas(controleIda.inputCoord.value);
      const nomeExtra = limparPrefixoPonto(selectPontosIda.value);
      if (coordsIdaExtra && nomeExtra) {
        salvarCoordPontoCustomizado(nomeExtra, coordsIdaExtra);
      }
    }

    if (!selectFaculdade.value) {
      msgForm.textContent = "Cadastre e selecione uma faculdade antes de salvar a rota.";
      return;
    }
    if (pontosIdaSelecionados.length === 0 || pontosVoltaSelecionados.length === 0) {
      msgForm.textContent = "Selecione pelo menos um ponto de parada na ida e na volta.";
      return;
    }

    const rotas = obterRotas();
    const idEdicao = Number(selectEditar.value);
    const rotaAnterior = idEdicao ? rotas.find((r) => r.id === idEdicao) : null;
    const faculdade = selectFaculdade.value;
    const horarioIda = document.getElementById("horario-ida").value;

    const dadosRota = {
      id: idEdicao || Date.now(),
      onibus: rotaAnterior?.onibus || `Rota ${faculdade} (${horarioIda})`,
      faculdade,
      motorista: selectMotorista.value,
      status: rotaAnterior?.status || "Aguardando embarque",
      data: document.getElementById("data").value,
      ida: {
        saida: document.getElementById("saida-ida").value.trim(),
        horario: horarioIda,
        pontos: [...pontosIdaSelecionados]
      },
      volta: {
        saida: document.getElementById("saida-volta").value.trim(),
        horario: document.getElementById("horario-volta").value,
        pontos: [...pontosVoltaSelecionados]
      }
    };

    if (idEdicao) {
      const idx = rotas.findIndex((r) => r.id === idEdicao);
      if (idx !== -1) rotas[idx] = dadosRota;
    } else {
      rotas.push(dadosRota);
    }

    salvarRotas(rotas);
msgForm.textContent = idEdicao ? "Rota atualizada com sucesso!" : "Rota cadastrada com sucesso!";
setTimeout(() => (location.href = "administrador.html"), 600);
  });
}

document.addEventListener("DOMContentLoaded", iniciarFormularioRota);
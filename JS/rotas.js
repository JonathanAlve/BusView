const CHAVE_ROTAS = "busview_rotas";
const CHAVE_PONTOS = "busview_pontos";

const PONTOS_REF = {
  "Posto São Marcos": [-4.4925, -38.5972],
  "Bradesco": [-4.4915, -38.5968],
  "Igreja Matriz": [-4.4908, -38.5966],
  "Praça Matriz de Ocara": [-4.4908, -38.5966],
  "Auto Posto Ocara": [-4.4942, -38.5990],
  "Prainha": [-4.4895, -38.5955],
  "Hospital": [-4.4950, -38.5982],
  "Placa de Ocara": [-4.4965, -38.6015],
  "Placa de Ocara (cajueiro)": [-4.4980, -38.6040],
  "Placa José Pereira": [-4.5020, -38.6095],
  "Escola Raimundo Facó": [-4.4912, -38.5978],
  "Umari do Corregó": [-4.5050, -38.6140],
  "Serragem": [-4.5120, -38.6250],
  "CE-464": [-4.5200, -38.6400],
  "Curupira": [-4.5280, -38.6550],
  "FADAT": [-4.9725, -39.0165],
  "UNICATÓLICA": [-4.9710, -39.0150],
  "FECLESC": [-4.9702, -39.0185],
  "IFCE": [-4.9685, -39.0220],
  "CEP": [-4.9735, -39.0195],
  "SENAC": [-4.9745, -39.0175],
  "UNIPLAN": [-4.9750, -39.0140],
  "UNOPAR": [-4.9760, -39.0130],
  "UNIGRANDE": [-4.9740, -39.0120],
  "UNIASSELVI": [-4.9730, -39.0110],
  "UFC - Campus Quixadá": [-4.9789, -39.0564]
};

const PONTOS_BASE_INICIAIS = Object.keys(PONTOS_REF);

function limparPrefixoPonto(nome) {
  return String(nome || "").replace(/^\d+\.\s*/, "").trim();
}

function obterPontosEnumerados() {
  let base = PONTOS_BASE_INICIAIS;
  try {
    const raw = localStorage.getItem(CHAVE_PONTOS);
    if (!raw) {
      localStorage.setItem(CHAVE_PONTOS, JSON.stringify(PONTOS_BASE_INICIAIS));
    } else {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        base = parsed.map((item) => limparPrefixoPonto(typeof item === "string" ? item : item?.nome)).filter(Boolean);
      }
    }
  } catch {
    base = PONTOS_BASE_INICIAIS;
  }

  const unicos = [...new Set(base)];
  return unicos.map((nome, idx) => `${idx + 1}. ${nome}`);
}

function salvarPontosBase(listaNomes) {
  const limpos = [...new Set(listaNomes.map(limparPrefixoPonto).filter(Boolean))];
  localStorage.setItem(CHAVE_PONTOS, JSON.stringify(limpos));
}

const ROTAS_INICIAIS = [
  {
    id: 1,
    onibus: "RODOVIÁRIO KI (JOT0868) - 17:00",
    faculdade: "FADAT",
    motorista: "IVO",
    status: "Aguardando embarque",
    data: "2026-11-30",
    ida: {
      saida: "3. Igreja Matriz",
      horario: "17:00",
      pontos: [
        "1. Posto São Marcos",
        "2. Bradesco",
        "3. Igreja Matriz",
        "5. Auto Posto Ocara",
        "9. Placa de Ocara (cajueiro)",
        "10. Placa José Pereira",
        "11. Escola Raimundo Facó",
        "16. FADAT"
      ]
    },
    volta: {
      saida: "16. FADAT",
      horario: "22:00",
      pontos: [
        "16. FADAT",
        "11. Escola Raimundo Facó",
        "10. Placa José Pereira",
        "9. Placa de Ocara (cajueiro)",
        "3. Igreja Matriz",
        "1. Posto São Marcos"
      ]
    }
  },
  {
    id: 2,
    onibus: "RODOVIÁRIO IV (LOY6372) - 17:00",
    faculdade: "UNICATÓLICA",
    motorista: "ZÉ",
    status: "Aguardando embarque",
    data: "2026-11-30",
    ida: {
      saida: "1. Posto São Marcos",
      horario: "17:00",
      pontos: [
        "1. Posto São Marcos",
        "3. Igreja Matriz",
        "7. Hospital",
        "8. Placa de Ocara",
        "9. Placa de Ocara (cajueiro)",
        "12. Umari do Corregó",
        "17. UNICATÓLICA"
      ]
    },
    volta: {
      saida: "17. UNICATÓLICA",
      horario: "22:00",
      pontos: [
        "17. UNICATÓLICA",
        "12. Umari do Corregó",
        "9. Placa de Ocara (cajueiro)",
        "8. Placa de Ocara",
        "3. Igreja Matriz",
        "1. Posto São Marcos"
      ]
    }
  },
  {
    id: 3,
    onibus: "RODOVIÁRIO ZI (NQY5H57) - 16:40 / 17:00",
    faculdade: "FECLESC",
    motorista: "KIM",
    status: "Em rota",
    data: "2026-11-30",
    ida: {
      saida: "1. Posto São Marcos",
      horario: "16:40",
      pontos: [
        "1. Posto São Marcos",
        "3. Igreja Matriz",
        "6. Prainha",
        "9. Placa de Ocara (cajueiro)",
        "10. Placa José Pereira",
        "12. Umari do Corregó",
        "18. FECLESC"
      ]
    },
    volta: {
      saida: "18. FECLESC",
      horario: "22:00",
      pontos: [
        "18. FECLESC",
        "12. Umari do Corregó",
        "10. Placa José Pereira",
        "9. Placa de Ocara (cajueiro)",
        "3. Igreja Matriz",
        "1. Posto São Marcos"
      ]
    }
  },
  {
    id: 4,
    onibus: "Rota Complementar - 16:20 / 16:25",
    faculdade: "IFCE",
    motorista: "ELIAS",
    status: "Aguardando embarque",
    data: "2026-11-30",
    ida: {
      saida: "13. Serragem",
      horario: "16:20",
      pontos: [
        "13. Serragem",
        "15. Curupira",
        "14. CE-464",
        "1. Posto São Marcos",
        "3. Igreja Matriz",
        "19. IFCE"
      ]
    },
    volta: {
      saida: "19. IFCE",
      horario: "22:00",
      pontos: [
        "19. IFCE",
        "3. Igreja Matriz",
        "1. Posto São Marcos",
        "14. CE-464",
        "15. Curupira",
        "13. Serragem"
      ]
    }
  }
];

function obterRotas() {
  try {
    const raw = localStorage.getItem(CHAVE_ROTAS);
    if (!raw) {
      localStorage.setItem(CHAVE_ROTAS, JSON.stringify(ROTAS_INICIAIS));
      return ROTAS_INICIAIS;
    }
    const lista = JSON.parse(raw);
    return Array.isArray(lista) ? lista : ROTAS_INICIAIS;
  } catch {
    return ROTAS_INICIAIS;
  }
}

function salvarRotas(lista) {
  localStorage.setItem(CHAVE_ROTAS, JSON.stringify(lista));
}

function obterCoordsPonto(nomePonto, indice = 0) {
  const semNumero = limparPrefixoPonto(nomePonto);
  if (PONTOS_REF[semNumero]) return PONTOS_REF[semNumero];

  const chaveMatch = Object.keys(PONTOS_REF).find(
    (k) =>
      semNumero.toLowerCase().includes(k.toLowerCase()) ||
      k.toLowerCase().includes(semNumero.toLowerCase())
  );
  if (chaveMatch) return PONTOS_REF[chaveMatch];

  return [-4.492 + indice * 0.004, -38.597 - indice * 0.004];
}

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

  const FACULDADES_PADRAO = [
    "FADAT", "UNICATÓLICA", "FECLESC", "IFCE", "CEP",
    "SENAC", "UNIPLAN", "UNOPAR", "UNIGRANDE", "UNIASSELVI", "UFC - Campus Quixadá"
  ];
  const MOTORISTAS_PADRAO = ["IVO", "ZÉ", "KIM", "ELIAS"];

  let pontosIdaSelecionados = [];
  let pontosVoltaSelecionados = [];

  function renderizarListaPontos(ulEl, pontosArr, aoRemover) {
    ulEl.innerHTML = "";
    pontosArr.forEach((ponto, idx) => {
      const li = document.createElement("li");
      li.className = "item-parada-add";

      const span = document.createElement("span");
      span.textContent = ponto;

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

  function configurarSelectAdicao(selectEl, listaArr) {
    selectEl.addEventListener("change", () => {
      const valor = selectEl.value.trim();
      if (!valor) return;
      if (!listaArr.includes(valor)) {
        listaArr.push(valor);
        atualizarListasVisual();
      }
      selectEl.value = "";
    });
  }

  configurarSelectAdicao(selectPontosIda, pontosIdaSelecionados);
  configurarSelectAdicao(selectPontosVolta, pontosVoltaSelecionados);

  function popularSelectsCadastros() {
    const faculdades = lerNomesCadastro("busview_universidades", FACULDADES_PADRAO);
    const motoristas = lerNomesCadastro("busview_motoristas", MOTORISTAS_PADRAO);
    const pontosEnumerados = obterPontosEnumerados();

    selectFaculdade.innerHTML = '<option value="">Selecione a faculdade</option>';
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
      sel.innerHTML = '<option value="">Escolha um ponto de parada...</option>';
      pontosEnumerados.forEach((ponto) => {
        const opt = document.createElement("option");
        opt.value = ponto;
        opt.textContent = ponto;
        sel.appendChild(opt);
      });
    });
  }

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
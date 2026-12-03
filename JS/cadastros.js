const CHAVE_UNIS = "busview_universidades";
const CHAVE_MOTORISTAS = "busview_motoristas";

const UNIS_INICIAIS = [
  { id: 1, nome: "UFC - Campus Quixadá", cidade: "Quixadá - CE" },
  { id: 2, nome: "Faculdade Católica / Quixadá", cidade: "Quixadá - CE" }
];

const MOTORISTAS_INICIAIS = [
  { id: 1, nome: "Carlos Almeida", telefone: "(88) 99999-0001", turno: "Tarde / Noite" },
  { id: 2, nome: "João Batista", telefone: "(88) 99999-0002", turno: "Noite" }
];

function obterUniversidades() {
  try {
    const raw = localStorage.getItem(CHAVE_UNIS);
    if (!raw) {
      localStorage.setItem(CHAVE_UNIS, JSON.stringify(UNIS_INICIAIS));
      return UNIS_INICIAIS;
    }
    const lista = JSON.parse(raw);
    return Array.isArray(lista) ? lista : UNIS_INICIAIS;
  } catch {
    return UNIS_INICIAIS;
  }
}

function salvarUniversidades(lista) {
  localStorage.setItem(CHAVE_UNIS, JSON.stringify(lista));
}

function obterMotoristas() {
  try {
    const raw = localStorage.getItem(CHAVE_MOTORISTAS);
    if (!raw) {
      localStorage.setItem(CHAVE_MOTORISTAS, JSON.stringify(MOTORISTAS_INICIAIS));
      return MOTORISTAS_INICIAIS;
    }
    const lista = JSON.parse(raw);
    return Array.isArray(lista) ? lista : MOTORISTAS_INICIAIS;
  } catch {
    return MOTORISTAS_INICIAIS;
  }
}

function salvarMotoristas(lista) {
  localStorage.setItem(CHAVE_MOTORISTAS, JSON.stringify(lista));
}

function registrarPontoComCoordenadas(nomePonto, entradaCoordenadas) {
  const nomeLimpo =
    typeof limparPrefixoPonto === "function"
      ? limparPrefixoPonto(nomePonto)
      : String(nomePonto || "").trim();

  const coordsValidas =
    typeof interpretarCoordenadas === "function"
      ? interpretarCoordenadas(entradaCoordenadas)
      : null;

  if (!nomeLimpo || !coordsValidas) {
    return {
      ok: false,
      mensagem:
        'Informe o nome do ponto e coordenadas válidas (ex.: -4.490694, -38.600250 ou 4°29\'26.5"S 38°36\'00.9"W).'
    };
  }

  if (typeof salvarCoordPontoCustomizado === "function") {
    salvarCoordPontoCustomizado(nomeLimpo, coordsValidas);
  }

  const enumeradosAtuais =
    typeof obterPontosEnumerados === "function" ? obterPontosEnumerados() : [];
  const nomesAtuais = enumeradosAtuais.map((item) =>
    typeof limparPrefixoPonto === "function" ? limparPrefixoPonto(item) : item
  );

  if (!nomesAtuais.includes(nomeLimpo)) {
    nomesAtuais.push(nomeLimpo);
  }

  if (typeof salvarPontosBase === "function") {
    salvarPontosBase(nomesAtuais);
  }

  if (typeof window.focarPontoNoMapa === "function") {
    window.focarPontoNoMapa(nomeLimpo);
  }

  return {
    ok: true,
    nome: nomeLimpo,
    coords: coordsValidas,
    mensagem: `Ponto "${nomeLimpo}" salvo com coordenadas [${coordsValidas[0]}, ${coordsValidas[1]}].`
  };
}

document.addEventListener("DOMContentLoaded", () => {
  const selecaoRotaAdmin = document.getElementById("selecaoRotaAdmin");
  const btnSairAdmin = document.getElementById("btnSairAdmin");
  const btnNovoAdmin = document.getElementById("btnNovoAdmin");
  const btnAbrirModalPonto = document.getElementById("btnAbrirModalPonto");
  const modalAdicionarPonto = document.getElementById("modalAdicionarPonto");
  const btnFecharModalPonto = document.getElementById("btnFecharModalPonto");
  const formAdicionarPonto = document.getElementById("formAdicionarPonto");
  const inputNomePonto = document.getElementById("inputNomePonto");
  const inputCoordsPonto = document.getElementById("inputCoordsPonto");
  const msgModalPonto = document.getElementById("msgModalPonto");

  if (selecaoRotaAdmin && !localStorage.getItem("busview_admin_sessao")) {
    location.replace("login.html");
    return;
  }

  function renderizarRotaAdmin(rota) {
    const motoristaAdmin = document.getElementById("motoristaAdmin");
    const statusAdmin = document.getElementById("statusAdmin");
    const saidaIdaAdmin = document.getElementById("saidaIdaAdmin");
    const horarioIdaAdmin = document.getElementById("horarioIdaAdmin");
    const pontosIdaAdmin = document.getElementById("pontosIdaAdmin");
    const saidaVoltaAdmin = document.getElementById("saidaVoltaAdmin");
    const horarioVoltaAdmin = document.getElementById("horarioVoltaAdmin");
    const pontosVoltaAdmin = document.getElementById("pontosVoltaAdmin");

    if (!motoristaAdmin) return;

    if (!rota) {
      motoristaAdmin.textContent = "Motorista designado: a definir";
      statusAdmin.textContent = "Status do ônibus: nenhuma rota cadastrada";
      saidaIdaAdmin.textContent = "Saída: a definir";
      horarioIdaAdmin.textContent = "Horário: a definir";
      pontosIdaAdmin.textContent = "Pontos de parada: a definir";
      saidaVoltaAdmin.textContent = "Saída: a definir";
      horarioVoltaAdmin.textContent = "Horário: a definir";
      pontosVoltaAdmin.textContent = "Pontos de parada: a definir";

      if (typeof window.desenharRotaNoMapa === "function") {
        window.desenharRotaNoMapa(null);
      }
      return;
    }

    motoristaAdmin.textContent = `Motorista designado: ${rota.motorista || "a definir"}`;
    statusAdmin.textContent = `Status do ônibus: ${rota.status || "Aguardando embarque"}`;
    saidaIdaAdmin.textContent = `Saída: ${rota.ida?.saida || "a definir"}`;
    horarioIdaAdmin.textContent = `Horário: ${rota.ida?.horario || "a definir"}`;
    pontosIdaAdmin.textContent = `Pontos de parada: ${(rota.ida?.pontos || []).join(" → ") || "a definir"}`;
    saidaVoltaAdmin.textContent = `Saída: ${rota.volta?.saida || "a definir"}`;
    horarioVoltaAdmin.textContent = `Horário: ${rota.volta?.horario || "a definir"}`;
    pontosVoltaAdmin.textContent = `Pontos de parada: ${(rota.volta?.pontos || []).join(" → ") || "a definir"}`;

    if (typeof window.desenharRotaNoMapa === "function") {
      window.desenharRotaNoMapa(rota);
    }
  }

  if (selecaoRotaAdmin && typeof obterRotas === "function") {
    const rotas = obterRotas();
    selecaoRotaAdmin.innerHTML = "";

    if (rotas.length === 0) {
      selecaoRotaAdmin.innerHTML = '<option value="">Nenhuma rota cadastrada</option>';
      renderizarRotaAdmin(null);
    } else {
      rotas.forEach((r) => {
        const opt = document.createElement("option");
        opt.value = r.id;
        opt.textContent = `${r.onibus || r.faculdade} — Mot. ${r.motorista || "A definir"} (${r.ida?.horario || "--:--"})`;
        selecaoRotaAdmin.appendChild(opt);
      });
      renderizarRotaAdmin(rotas[0]);
    }

    selecaoRotaAdmin.addEventListener("change", () => {
      const idSel = Number(selecaoRotaAdmin.value);
      const encontrada = obterRotas().find((r) => r.id === idSel) || null;
      renderizarRotaAdmin(encontrada);
    });
  }

  if (btnNovoAdmin) {
    btnNovoAdmin.addEventListener("click", () => {
      const usuario = prompt("Digite o login do novo administrador:");
      if (!usuario || !usuario.trim()) return;
      const senha = prompt("Digite a senha do novo administrador:");
      if (!senha || !senha.trim()) return;

      const admins = JSON.parse(localStorage.getItem("busview_admins") || "[]");
      admins.push({ usuario: usuario.trim(), senha: senha.trim() });
      localStorage.setItem("busview_admins", JSON.stringify(admins));
      alert(`Administrador "${usuario.trim()}" cadastrado com sucesso!`);
    });
  }

  if (btnSairAdmin) {
    btnSairAdmin.addEventListener("click", () => {
      localStorage.removeItem("busview_admin_sessao");
      location.replace("login.html");
    });
  }

  if (btnAbrirModalPonto && modalAdicionarPonto) {
    btnAbrirModalPonto.addEventListener("click", () => {
      if (msgModalPonto) msgModalPonto.textContent = "";
      if (formAdicionarPonto) formAdicionarPonto.reset();
      modalAdicionarPonto.classList.remove("oculto");
      if (inputNomePonto) inputNomePonto.focus();
    });
  }

  if (btnFecharModalPonto && modalAdicionarPonto) {
    btnFecharModalPonto.addEventListener("click", () => {
      modalAdicionarPonto.classList.add("oculto");
    });
  }

  if (modalAdicionarPonto) {
    modalAdicionarPonto.addEventListener("click", (e) => {
      if (e.target === modalAdicionarPonto) {
        modalAdicionarPonto.classList.add("oculto");
      }
    });
  }

  if (formAdicionarPonto && inputNomePonto && inputCoordsPonto) {
    formAdicionarPonto.addEventListener("submit", (e) => {
      e.preventDefault();
      const resultado = registrarPontoComCoordenadas(inputNomePonto.value, inputCoordsPonto.value);

      if (msgModalPonto) {
        msgModalPonto.textContent = resultado.mensagem;
        msgModalPonto.style.color = resultado.ok ? "#15803d" : "#b91c1c";
      }

      if (resultado.ok) {
        formAdicionarPonto.reset();
        if (modalAdicionarPonto) {
          setTimeout(() => modalAdicionarPonto.classList.add("oculto"), 400);
        }
      }
    });
  }
});
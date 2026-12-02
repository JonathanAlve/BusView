document.addEventListener("DOMContentLoaded", () => {
  // Bloqueia acesso sem sessão ativa de administrador
  if (!localStorage.getItem("busview_admin_sessao")) {
    return location.replace("login.html");
  }

  const formAdd = document.getElementById("formAdicionarRota");
  const selectEditar = document.getElementById("rotaEditar");
  const selectFaculdade = document.getElementById("faculdade");
  const selectMotorista = document.getElementById("motorista");
  const tituloForm = document.getElementById("tituloFormRota");
  const btnSalvar = document.getElementById("btnSalvarRota");
  const msgForm = document.getElementById("msgFormRota");

  // Lê nomes de universidades e motoristas salvos no localStorage
  function lerOpcoesStorage(chave, padrao) {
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

  // Preenche os selects de Faculdade e Motorista
  function popularSelectsCadastros() {
    const faculdades = lerOpcoesStorage("busview_universidades", [
      "UFC - Campus Quixadá",
      "Faculdade Católica / Quixadá"
    ]);

    const motoristas = lerOpcoesStorage("busview_motoristas", [
      "Carlos Almeida",
      "João Batista"
    ]);

    if (selectFaculdade) {
      selectFaculdade.innerHTML = '<option value="">Selecione a faculdade</option>';
      faculdades.forEach((nome) => {
        const opt = document.createElement("option");
        opt.value = nome;
        opt.textContent = nome;
        selectFaculdade.appendChild(opt);
      });
    }

    if (selectMotorista) {
      selectMotorista.innerHTML = '<option value="">Selecione o motorista</option>';
      motoristas.forEach((nome) => {
        const opt = document.createElement("option");
        opt.value = nome;
        opt.textContent = nome;
        selectMotorista.appendChild(opt);
      });
    }
  }

  // Preenche o seletor de rotas para edição
  function popularSelectEdicao() {
    if (!selectEditar || typeof obterRotas !== "function") return;
    const rotas = obterRotas();
    selectEditar.innerHTML = '<option value="">+ Cadastrar nova rota</option>';
    rotas.forEach((r) => {
      const opt = document.createElement("option");
      opt.value = r.id;
      opt.textContent = `${r.onibus} - ${r.faculdade} (${r.data || "Sem data"})`;
      selectEditar.appendChild(opt);
    });
  }

  popularSelectsCadastros();
  popularSelectEdicao();

  // Ao escolher uma rota existente, carrega os dados no formulário
  selectEditar?.addEventListener("change", () => {
    const idSel = Number(selectEditar.value);
    popularSelectsCadastros();

    if (!idSel) {
      formAdd?.reset();
      popularSelectsCadastros();
      if (tituloForm) tituloForm.textContent = "Adicionar ônibus e rotas";
      if (btnSalvar) btnSalvar.textContent = "Cadastrar rota";
      return;
    }

    const rota = obterRotas().find((r) => r.id === idSel);
    if (!rota) return;

    if (tituloForm) tituloForm.textContent = "Editar ônibus e rota";
    if (btnSalvar) btnSalvar.textContent = "Salvar alterações";
    document.getElementById("onibus").value = rota.onibus || "";

    if (rota.faculdade && selectFaculdade && ![...selectFaculdade.options].some((o) => o.value === rota.faculdade)) {
      selectFaculdade.innerHTML += `<option value="${rota.faculdade}">${rota.faculdade}</option>`;
    }
    if (rota.motorista && selectMotorista && ![...selectMotorista.options].some((o) => o.value === rota.motorista)) {
      selectMotorista.innerHTML += `<option value="${rota.motorista}">${rota.motorista}</option>`;
    }

    if (selectFaculdade) selectFaculdade.value = rota.faculdade || "";
    if (selectMotorista) selectMotorista.value = rota.motorista || "";
    document.getElementById("status").value = rota.status || "Aguardando embarque";
    document.getElementById("data").value = rota.data || "";
    document.getElementById("saida-ida").value = rota.ida?.saida || "";
    document.getElementById("horario-ida").value = rota.ida?.horario || "";
    document.getElementById("pontos-ida").value = (rota.ida?.pontos || []).join(", ");
    document.getElementById("saida-volta").value = rota.volta?.saida || "";
    document.getElementById("horario-volta").value = rota.volta?.horario || "";
    document.getElementById("pontos-volta").value = (rota.volta?.pontos || []).join(", ");
  });

  // Salva nova rota ou atualiza a rota existente
  formAdd?.addEventListener("submit", (e) => {
    e.preventDefault();
    const rotas = obterRotas();
    const idEdicao = Number(selectEditar?.value);
    const parsePontos = (txt) => txt.split(/[\n,]+/).map((p) => p.trim()).filter(Boolean);

    const dadosRota = {
      id: idEdicao || Date.now(),
      onibus: document.getElementById("onibus").value.trim(),
      faculdade: selectFaculdade?.value || "",
      motorista: selectMotorista?.value || "",
      status: document.getElementById("status").value,
      data: document.getElementById("data").value,
      ida: {
        saida: document.getElementById("saida-ida").value.trim(),
        horario: document.getElementById("horario-ida").value,
        pontos: parsePontos(document.getElementById("pontos-ida").value)
      },
      volta: {
        saida: document.getElementById("saida-volta").value.trim(),
        horario: document.getElementById("horario-volta").value,
        pontos: parsePontos(document.getElementById("pontos-volta").value)
      }
    };

    if (idEdicao) {
      const idx = rotas.findIndex((r) => r.id === idEdicao);
      if (idx !== -1) rotas[idx] = dadosRota;
    } else {
      rotas.push(dadosRota);
    }

    salvarRotas(rotas);
    if (msgForm) msgForm.textContent = idEdicao ? "Rota atualizada com sucesso!" : "Rota cadastrada com sucesso!";
    setTimeout(() => (location.href = "administrador.html"), 600);
  });
});
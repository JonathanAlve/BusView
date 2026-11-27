// Chaves do localStorage e credencial inicial padrão
const SESSAO = "busview_admin_sessao";
const ADMINS = "busview_admins";
const PADRAO = [{ nome: "Admin", usuario: "admin", senha: "123" }];

// Recupera a lista de administradores salvos
const getAdmins = () => {
  try {
    return JSON.parse(localStorage.getItem(ADMINS)) || PADRAO;
  } catch {
    return PADRAO;
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formLogin");
  if (!form) return;

  // Garante o admin padrão no primeiro acesso
  if (!localStorage.getItem(ADMINS)) {
    localStorage.setItem(ADMINS, JSON.stringify(PADRAO));
  }

  // Redireciona se já houver sessão ativa
  if (localStorage.getItem(SESSAO)) {
    return location.replace("administrador.html");
  }

  // Referências dos elementos do formulário
  let cadastro = false;
  const titulo = document.getElementById("tituloAcesso");
  const boxNome = document.getElementById("campoNomeAdmin");
  const boxConf = document.getElementById("campoConfirmarSenha");
  const nome = document.getElementById("nomeAdmin");
  const usuario = document.getElementById("usuario");
  const senha = document.getElementById("senha");
  const conf = document.getElementById("confirmarSenha");
  const btnEnvio = document.getElementById("btnSubmitAcesso");
  const btnModo = document.getElementById("btnAlternarModo");
  const msg = document.getElementById("mensagemLogin");

  // Alterna entre tela de login e tela de cadastro de admin
  btnModo.addEventListener("click", () => {
    cadastro = !cadastro;
    form.reset();
    msg.textContent = "";
    titulo.textContent = cadastro ? "Cadastrar Novo Admin" : "Login do Administrador";
    boxNome.style.display = boxConf.style.display = cadastro ? "block" : "none";
    nome.required = conf.required = cadastro;
    btnEnvio.textContent = cadastro ? "Cadastrar admin" : "Entrar";
    btnModo.textContent = cadastro ? "Voltar para o login" : "Cadastrar novo admin";
  });

  // Processa o envio do formulário (login ou novo cadastro)
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = usuario.value.trim();
    const s = senha.value;
    const lista = getAdmins();

    // Fluxo de cadastro de novo administrador
    if (cadastro) {
      const n = nome.value.trim();
      if (!n || s.length < 4) return (msg.textContent = "Nome obrigatório e senha com 4+ caracteres.");
      if (s !== conf.value) return (msg.textContent = "As senhas não conferem.");
      if (lista.some((a) => a.usuario.toLowerCase() === u.toLowerCase())) {
        return (msg.textContent = "Usuário já existe.");
      }
      lista.push({ nome: n, usuario: u, senha: s });
      localStorage.setItem(ADMINS, JSON.stringify(lista));
      btnModo.click();
      usuario.value = u;
      msg.textContent = `Admin "${u}" cadastrado! Faça login.`;
      return;
    }

    // Fluxo de validação de login
    const achado = lista.find((a) => a.usuario === u && a.senha === s);
    if (!achado) {
      senha.value = "";
      return (msg.textContent = "Usuário ou senha inválidos.");
    }

    // Salva a sessão ativa e redireciona para o painel
    localStorage.setItem(SESSAO, JSON.stringify({ nome: achado.nome, usuario: achado.usuario }));
    location.replace("administrador.html");
  });
});
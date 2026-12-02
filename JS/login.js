// Chaves do localStorage e admin inicial padrão
const SESSAO = "busview_admin_sessao";
const ADMINS = "busview_admins";
const PADRAO = [{ nome: "Admin", usuario: "admin", senha: "123" }];

// Recupera a lista de administradores cadastrados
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

  // Inicializa o admin padrão no primeiro acesso
  if (!localStorage.getItem(ADMINS)) {
    localStorage.setItem(ADMINS, JSON.stringify(PADRAO));
  }

  // Se já estiver logado, vai direto ao painel
  if (localStorage.getItem(SESSAO)) {
    return location.replace("administrador.html");
  }

  const usuario = document.getElementById("usuario");
  const senha = document.getElementById("senha");
  const msg = document.getElementById("mensagemLogin");

  // Valida usuário e senha ao enviar o formulário
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = usuario.value.trim();
    const s = senha.value;

    const achado = getAdmins().find((a) => a.usuario === u && a.senha === s);
    if (!achado) {
      senha.value = "";
      return (msg.textContent = "Usuário ou senha inválidos.");
    }

    // Cria sessão ativa e redireciona para a área restrita
    localStorage.setItem(SESSAO, JSON.stringify({ nome: achado.nome, usuario: achado.usuario }));
    location.replace("administrador.html");
  });
});
document.addEventListener("DOMContentLoaded", () => {
  const formLogin = document.getElementById("formLoginAdmin");
  const usuarioInput = document.getElementById("usuarioAdmin");
  const senhaInput = document.getElementById("senhaAdmin");
  const msgLogin = document.getElementById("msgLogin");

  if (!formLogin) return;

  formLogin.addEventListener("submit", (e) => {
    e.preventDefault();

    const usuario = (usuarioInput?.value || "").trim();
    const senha = senhaInput?.value || "";

    const adminsCadastrados = JSON.parse(localStorage.getItem("busview_admins") || "[]");
    const credenciaisPadrao = usuario === "admin" && senha === "admin123";
    const credencialExtra = adminsCadastrados.some(
      (a) => a.usuario === usuario && a.senha === senha
    );

    if (credenciaisPadrao || credencialExtra) {
      localStorage.setItem(
        "busview_admin_sessao",
        JSON.stringify({ usuario, loginEm: new Date().toISOString() })
      );
      location.replace("administrador.html");
    } else if (msgLogin) {
      msgLogin.textContent = "Usuário ou senha inválidos.";
    }
  });
});
// Chaves do localStorage para universidades e motoristas
const CHAVE_UNIS = "busview_universidades";
const CHAVE_MOTORISTAS = "busview_motoristas";

// Dados iniciais caso o localStorage ainda esteja vazio
const UNIS_INICIAIS = [
  { id: 1, nome: "UFC - Campus Quixadá", cidade: "Quixadá - CE" },
  { id: 2, nome: "Faculdade Católica / Quixadá", cidade: "Quixadá - CE" }
];

const MOTORISTAS_INICIAIS = [
  { id: 1, nome: "Carlos Almeida", telefone: "(88) 99999-0001", turno: "Tarde / Noite" },
  { id: 2, nome: "João Batista", telefone: "(88) 99999-0002", turno: "Noite" }
];

// Recupera ou inicializa a lista de universidades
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

// Salva a lista de universidades
function salvarUniversidades(lista) {
  localStorage.setItem(CHAVE_UNIS, JSON.stringify(lista));
}

// Recupera ou inicializa a lista de motoristas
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

// Salva a lista de motoristas
function salvarMotoristas(lista) {
  localStorage.setItem(CHAVE_MOTORISTAS, JSON.stringify(lista));
}
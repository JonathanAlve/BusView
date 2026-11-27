// Chave usada para armazenar as rotas no navegador
const CHAVE_ROTAS = "busview_rotas";

// Pontos de referência com coordenadas para desenhar o trajeto
const PONTOS_REF = {
  "Praça Matriz de Ocara": [-4.4908, -38.5966],
  "Centro de Ocara": [-4.4935, -38.5985],
  "Posto CE-060 (Ocara)": [-4.4980, -38.6040],
  "UFC - Campus Quixadá": [-4.9789, -39.0564],
  "Faculdade Católica / Quixadá": [-4.9710, -39.0150]
};

// Rotas iniciais caso o localStorage ainda esteja vazio
const ROTAS_INICIAIS = [
  {
    id: 1,
    onibus: "Ônibus 01 - UFC",
    faculdade: "UFC - Campus Quixadá",
    status: "Em rota",
    data: "2026-11-27",
    ida: {
      saida: "Praça Matriz de Ocara",
      horario: "12:30",
      pontos: ["Praça Matriz de Ocara", "Posto CE-060 (Ocara)", "UFC - Campus Quixadá"]
    },
    volta: {
      saida: "UFC - Campus Quixadá",
      horario: "22:00",
      pontos: ["UFC - Campus Quixadá", "Posto CE-060 (Ocara)", "Praça Matriz de Ocara"]
    }
  },
  {
    id: 2,
    onibus: "Ônibus 02 - Centro/Faculdades",
    faculdade: "Faculdade Católica / Quixadá",
    status: "Aguardando embarque",
    data: "2026-11-27",
    ida: {
      saida: "Centro de Ocara",
      horario: "17:30",
      pontos: ["Centro de Ocara", "Posto CE-060 (Ocara)", "Faculdade Católica / Quixadá"]
    },
    volta: {
      saida: "Faculdade Católica / Quixadá",
      horario: "22:15",
      pontos: ["Faculdade Católica / Quixadá", "Posto CE-060 (Ocara)", "Centro de Ocara"]
    }
  }
];

// Retorna as rotas salvas ou inicializa com os exemplos padrão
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

// Salva a lista atualizada de rotas no localStorage
function salvarRotas(lista) {
  localStorage.setItem(CHAVE_ROTAS, JSON.stringify(lista));
}

// Resolve coordenadas conhecidas ou gera fallback próximo a Ocara/Quixadá
function obterCoordsPonto(nomePonto, indice = 0) {
  if (PONTOS_REF[nomePonto]) return PONTOS_REF[nomePonto];

  const chaveMatch = Object.keys(PONTOS_REF).find((k) =>
    nomePonto.toLowerCase().includes(k.toLowerCase()) ||
    k.toLowerCase().includes(nomePonto.toLowerCase())
  );
  if (chaveMatch) return PONTOS_REF[chaveMatch];

  return [-4.492 + indice * 0.004, -38.597 - indice * 0.004];
}
# BusView

Aplicação web desenvolvida para apoiar a mobilidade estudantil entre **Ocara - CE** e as instituições de ensino superior e técnico em **Quixadá - CE**, centralizando informações de rotas, horários, pontos de embarque e status dos ônibus para os estudantes, além de oferecer um painel administrativo para gestão de itinerários e cadastros.

---

## Integrantes da Equipe

**Instituição:** Universidade Federal do Ceará (UFC) — Campus Quixadá

| Nome Completo | Matrícula | Curso |
| :--- | :--- | :--- |
| JONATHAN ALVES DA SILVA | 564730 | Redes de Computadores |
| JOELLITON DA SILVA COSME | 565348 | Redes de Computadores |
| MIGUEL BARBOSA DOS SANTOS BISNETO | 556630 | Redes de Computadores |
| JOAO EMANOEL MOURA PEREIRA | 564543 | Redes de Computadores |
| RUBENS ERICH MORAIS DE OLIVEIRA | 565689 | Redes de Computadores |

---

## Descrição da Solução

O **BusView** estrutura o acesso às informações do transporte universitário em duas frentes integradas:

* **Portal Público do Aluno (`HTML/index.html`):** Acesso direto, sem necessidade de login ou cadastro, permitindo consultar ônibus disponíveis, filtrar por faculdade/destino, horário de saída ou ponto de embarque, visualizar detalhes de ida e volta e acompanhar o trajeto no mapa.
* **Painel Administrativo (`HTML/login.html` e `HTML/administrador.html`):** Ambiente restrito a usuários autenticados para gerenciar rotas (criar, editar e excluir), cadastros base (universidades, motoristas e pontos de parada enumerados) e contas de administradores.

---

## Funcionalidades

### Visão do Aluno
* **Consulta de Ônibus e Destinos (`RF01`):** Visualização das rotas disponíveis com identificação do veículo, faculdade de destino, motorista e horário.
* **Horários e Pontos de Embarque (`RF02`):** Exibição da saída, horário previsto e sequência enumerada de paradas nos trajetos de ida e volta.
* **Mapa Interativo (`RF03`):** Renderização do itinerário via **Leaflet.js**, **OpenStreetMap** e **OSRM**, com marcadores de paradas e suporte à localização do usuário.
* **Busca e Filtros (`RF04`):** Filtragem dinâmica por faculdade/destino, horário de saída e ponto de embarque (com sugestões e foco no mapa).
* **Status Operacional (`RF05`):** Indicação do status atual do ônibus (ex.: *Aguardando embarque*, *Em rota*) e motorista designado.

### Visão da Administração
* **Autenticação e Controle de Sessão (`RF06`):** Acesso protegido por usuário e senha com gerenciamento de sessão local.
* **Gestão de Cadastros Base (`RF07`):** Adição e exclusão de universidades, motoristas, pontos de parada e novos administradores.
* **Gerenciamento de Rotas (`RF08`):** Cadastro de novas rotas, edição de rotas existentes e exclusão de rotas.

---

## Instruções de Execução

1. **Obtenha o código-fonte:**
   ```bash
   git clone [https://github.com/JonathanAlve/BusView.git](https://github.com/JonathanAlve/BusView.git)
   cd BusView
   ```
2. **Execute localmente:**
   * Abra a pasta do projeto no **Visual Studio Code**.
   * Inicie um servidor local (recomendado: extensão **Live Server** abrindo `HTML/index.html`) ou abra o arquivo `HTML/index.html` diretamente em um navegador moderno com acesso à internet (necessário para carregar o mapa e os serviços de roteamento).
3. **Acesse o painel administrativo (se necessário):**
   * Na tela inicial, clique em **Login** (`HTML/login.html`).
   * **Credenciais padrão iniciais:** usuário `admin` | senha `123`.

---

## Documentação do Projeto

* [Problema, Público Beneficiado, Objetivos e Proposta de Solução](docs/documentacao.md)
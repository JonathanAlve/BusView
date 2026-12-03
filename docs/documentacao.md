# Contexto, Problema, Objetivos e Proposta de Solução — BusView

## 1. Apresentação do Problema Identificado na Comunidade

Nos dias úteis, durante os turnos da tarde e da noite, ônibus são disponibilizados em **Ocara - CE** para transportar estudantes até instituições de ensino em **Quixadá - CE** (incluindo FADAT, UNICATÓLICA, FECLESC, IFCE, CEP, SENAC, UNIPLAN, UNOPAR, UNIGRANDE, UNIASSELVI e UFC - Campus Quixadá) e realizar o retorno após o encerramento das aulas noturnas.

A partir do levantamento e do contato com a comunidade acadêmica (https://drive.google.com/file/d/1NlGBnJ8QIkKb0DrTdoDZShY7j2Yhpsoy/view?usp=drive_link), identificou-se que a comunicação sobre qual ônibus atende cada faculdade, os horários exatos de saída/retorno, os pontos de embarque e o status operacional dos veículos ocorria de forma fragmentada. Isso gerava incerteza para os estudantes no momento do deslocamento e dificultava a organização e atualização rápida das informações pela gestão.

---

## 2. Público Beneficiado

* **Estudantes universitários e de cursos técnicos** residentes em Ocara - CE que dependem do transporte coletivo diário para frequentar aulas em Quixadá - CE e retornar com segurança no período noturno.
* **Equipe gestora / administração do transporte** responsável por organizar itinerários, alocar veículos e motoristas, manter pontos de parada atualizados e comunicar mudanças de rota ou horário.

---

## 3. Objetivos

### Objetivo Geral
Melhorar a transparência, a acessibilidade e a organização das informações do transporte universitário entre Ocara e Quixadá por meio de uma aplicação web que facilite a consulta das rotas pelos alunos e simplifique a gestão de ônibus e itinerários pela administração.

### Objetivos Específicos
* Disponibilizar uma consulta rápida, clara e sem barreiras de login para que o aluno identifique ônibus, destinos, horários, pontos de embarque e status do veículo.
* Permitir a filtragem de rotas por faculdade/destino, horário de saída e ponto de embarque, acompanhada de visualização geográfica do trajeto.
* Oferecer um painel administrativo autenticado para cadastrar, editar e excluir rotas, universidades, motoristas, pontos de parada e contas administrativas.
* Garantir persistência dos dados e organização modular do código front-end para fácil manutenção e evolução.

---

## 4. Proposta de Solução

A proposta consiste no **BusView**, uma aplicação web responsiva construída com HTML5, CSS3 e JavaScript, integrada a **Leaflet.js**, **OpenStreetMap** e **OSRM** para exibição de rotas no mapa e persistência local via `localStorage`.

A solução separa a experiência de uso em dois ambientes complementares:
1. **Interface do Aluno (`HTML/index.html`):** Foco na consulta imediata — reúne filtros de busca, seletor de rotas, status do veículo, motorista designado, mapa interativo e cartões discriminados de **Ida** e **Volta**.
2. **Interface Administrativa (`HTML/login.html` e `HTML/administrador.html`):** Foco na gestão operacional — centraliza o controle de rotas (adição, edição e remoção), o gerenciamento de universidades, motoristas, pontos de parada enumerados e novos administradores, além do retorno seguro para a visão pública ao encerrar a sessão.
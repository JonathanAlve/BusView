# BusView

Sistema web para visualização de rotas, horários, pontos de embarque e status dos ônibus universitários de **Ocara - CE** para as faculdades em **Quixadá - CE**, com painel administrativo para gestão das rotas e cadastros.

## Integrantes da Equipe
* **JONATHAN ALVES DA SILVA** — Matrícula: 564730 — Curso: Redes de Computadores (UFC Quixadá)
* **JOELLITON DA SILVA COSME** — Matrícula: 565348 — Curso: Redes de Computadores (UFC Quixadá)
* **MIGUEL BARBOSA DOS SANTOS BISNETO** — Matrícula: 556630 — Curso: Redes de Computadores (UFC Quixadá)
* **JOAO EMANOEL MOURA PEREIRA** — Matrícula: 564543 — Curso: Redes de Computadores (UFC Quixadá)
* **RUBENS ERICH MORAIS DE OLIVEIRA** — Matrícula: 565689 — Curso: Redes de Computadores (UFC Quixadá)

## Contexto
Durante os dias úteis, ônibus saem de Ocara levando alunos para instituições em Quixadá (como FADAT, UNICATÓLICA, FECLESC, IFCE, CEP, SENAC, UNIPLAN, UNOPAR, UNIGRANDE, UNIASSELVI e UFC - Campus Quixadá) e retornam após as aulas noturnas.

* **Contato comunitário:** https://drive.google.com/file/d/1NlGBnJ8QIkKb0DrTdoDZShY7j2Yhpsoy/view?usp=drive_link

## Diagnóstico e Objetivo
Facilitar a consulta de qual ônibus pegar, horários, pontos e rotas para os alunos, e tornar simples o cadastro e alocação de rotas e veículos pela administração.

## Requisitos
**Aluno**
* **RF01:** Visualizar ônibus disponíveis e faculdade/destino.
* **RF02:** Visualizar pontos de embarque e horários de ida e volta.
* **RF03:** Visualizar a rota no mapa.
* **RF04:** Filtrar ônibus por faculdade, horário ou ponto de embarque.
* **RF05:** Visualizar o status do ônibus.

**Administração**
* **RF06:** Login de administrador.
* **RF07:** Cadastrar, editar e remover ônibus, universidades, motoristas, pontos e admins.
* **RF08:** Alocar ônibus por rota/faculdade e horário.

## Tecnologias
* HTML, CSS e JavaScript
* Leaflet.js, OpenStreetMap e OSRM
* `localStorage` para armazenamento local

## Documentação
* Veja os detalhes em [docs/documentacao.md](docs/documentacao.md).
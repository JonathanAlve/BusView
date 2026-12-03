# Documentação do Projeto — BusView

## Visão Geral
O **BusView** possui duas áreas:
1. **Tela do Aluno (`HTML/index.html`):** aberta, sem login, com filtros de faculdade, horário e ponto de embarque, detalhes de ida/volta e mapa interativo.
2. **Tela do Administrador (`HTML/login.html` e `HTML/administrador.html`):** protegida por login, onde é possível gerenciar rotas, universidades, motoristas, pontos de parada e novos administradores.

## Estrutura de Pastas
* `HTML/`: páginas da aplicação (`index.html`, `login.html`, `administrador.html`, `adicionar-rota.html`, `excluir-rota.html`) e logo.
* `CSS/`: estilos das páginas.
* `JS/`: lógica de rotas/pontos (`rotas.js`), mapa (`mapa.js`), tela do aluno (`aluno.js`) e login (`login.js`).
* `IMG/`: imagens do projeto.
* `docs/`: documentação complementar.

## Armazenamento (`localStorage`)
As informações ficam salvas localmente no navegador nas chaves:
* `busview_rotas`
* `busview_pontos`
* `busview_universidades`
* `busview_motoristas`
* `busview_admins`
* `busview_admin_sessao`
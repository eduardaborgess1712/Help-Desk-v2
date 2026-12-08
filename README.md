# Help Desk Escolar

Sistema web desenvolvido para facilitar o registro, acompanhamento e gerenciamento de chamados relacionados à infraestrutura e aos serviços de uma instituição de ensino.

## Sobre o projeto

O Help Desk Escolar permite que alunos e professores registrem problemas e solicitações, enquanto a equipe de Gestão acompanha os chamados e atualiza seus status.

O projeto foi desenvolvido como trabalho acadêmico, aplicando conhecimentos de desenvolvimento web, banco de dados, autenticação e versionamento de código.

## Funcionalidades

- Cadastro e login de usuários.
- Acesso por perfil: Aluno, Professor e Gestão.
- Registro de chamados com título, categoria, setor, prioridade e descrição.
- Possibilidade de anexar arquivos aos chamados.
- Visualização e acompanhamento dos chamados.
- Pesquisa por informações dos registros.
- Filtros por status.
- Contadores de chamados por situação.
- Gerenciamento de status exclusivo do perfil Gestão.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização e responsividade |
| JavaScript | Funcionalidades e interatividade |
| Supabase Auth | Autenticação de usuários |
| Supabase Database | Armazenamento dos dados |
| Supabase Storage | Armazenamento de anexos |
| Git e GitHub | Versionamento e hospedagem |

## Status dos chamados

- **Aberto:** chamado registrado e aguardando atendimento.
- **Em andamento:** solicitação em atendimento.
- **Resolvido:** problema solucionado.

## Perfis de acesso

**Aluno**
- Registrar chamados.
- Consultar seus registros.

**Professor**
- Registrar chamados.
- Consultar seus registros.

**Gestão**
- Visualizar e gerenciar os chamados.
- Alterar o status das solicitações.
- Acompanhar os indicadores de atendimento.

## Segurança

O sistema utiliza autenticação pelo Supabase e diferencia as permissões de acordo com o perfil do usuário.

As informações inseridas nos chamados são exibidas como texto, evitando que conteúdos digitados sejam interpretados diretamente como código HTML.

## Como acessar

O projeto está publicado no GitHub Pages:

https://eduardaborgess1712.github.io/Help-Desk-v2/

**Observação:** o sistema depende de conexão com a internet para realizar autenticação e operações no Supabase.

## Objetivo acadêmico

O desenvolvimento do Help Desk Escolar teve como objetivo colocar em prática conceitos de análise, desenvolvimento e organização de sistemas, trabalhando com interfaces web, integração com banco de dados, autenticação, controle de acesso e versionamento utilizando Git.

## Desenvolvido por

- Emanuely Souza
- Eduarda Borges
- Sara

**Curso:** Técnico em Análise e Desenvolvimento de Sistemas  
**Ano:** 2026

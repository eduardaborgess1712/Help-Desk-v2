# Help Desk Escolar

## 1. Sobre o projeto

O Help Desk Escolar é uma aplicação web desenvolvida para facilitar o registro, a consulta e o gerenciamento de solicitações de suporte dentro do ambiente escolar.

O sistema permite que alunos e professores registrem chamados, acompanhem seu andamento e consultem solicitações. O perfil de Gestão possui acesso ao gerenciamento dos chamados e à atualização de seus status.

**Aplicação:** https://eduardaborgess1712.github.io/Help-Desk-v2/

## 2. Integrantes

- Emanuelly Souza
- Eduarda Borges
- Sara Luiza 

## 3. Objetivos

- Facilitar a comunicação entre a comunidade escolar e a equipe de suporte.
- Organizar solicitações em um único sistema.
- Permitir o acompanhamento dos chamados.
- Controlar o andamento das solicitações.
- Aplicar conhecimentos de desenvolvimento web, banco de dados e segurança.

## 4. Tecnologias utilizadas

- HTML5: estrutura das páginas.
- CSS3: estilização e responsividade.
- JavaScript: funcionalidades e interações.
- Supabase Auth: autenticação.
- Supabase Database: armazenamento de dados.
- Supabase Storage: armazenamento de anexos.
- Git e GitHub: versionamento e colaboração.
- GitHub Pages: publicação.

## 5. Funcionalidades

### Cadastro e autenticação

- Criação de contas.
- Login de usuários.
- Identificação de perfis.
- Encerramento de sessão.

### Registro de chamados

- Cadastro de solicitações.
- Preenchimento de informações sobre o problema.
- Seleção de categoria e prioridade.
- Descrição do problema.
- Possibilidade de anexar arquivos.

### Consulta e gerenciamento

- Visualização de chamados.
- Filtragem por status.
- Atualização do andamento pelo perfil de Gestão.
- Controle de permissões conforme o tipo de usuário.

### Perfis de acesso

**Aluno:** pode registrar e consultar seus chamados.

**Professor:** pode registrar e consultar seus chamados.

**Gestão:** possui acesso ao gerenciamento e à atualização dos status.

Os status utilizados são:
- Aberto.
- Em andamento.
- Resolvido.

## 6. Melhorias implementadas

### 6.1. Contadores de chamados por status

Foi implementado um painel que apresenta a quantidade de chamados:
- Total de chamados.
- Chamados abertos.
- Chamados em andamento.
- Chamados resolvidos.

O objetivo é facilitar o acompanhamento das solicitações e oferecer uma visão geral do sistema.

### 6.2. Pesquisa de chamados

Foi implementado um campo de pesquisa que permite localizar solicitações por:
- Nome do solicitante.
- Setor.
- Categoria.
- Descrição.

A pesquisa pode ser utilizada em conjunto com o filtro de status.

## 7. Segurança

Uma das correções obrigatórias foi substituir a utilização inadequada de `innerHTML` na exibição de conteúdo fornecido pelos usuários por `textContent`.

Essa alteração evita que textos inseridos pelos usuários sejam interpretados diretamente como código HTML.

Também foi previsto o teste com a entrada:

`<b>teste</b>`

**Resultado esperado:** o sistema deve apresentar o texto literalmente, sem interpretar a marcação HTML.

A chave secreta de serviço do Supabase não deve ser utilizada no código executado pelo navegador. A aplicação deve utilizar uma chave pública apropriada e as permissões devem ser controladas no backend.

## 8. Arquitetura do sistema

O projeto utiliza uma aplicação web integrada ao Supabase.

O funcionamento ocorre da seguinte maneira:

1. O usuário acessa a aplicação pelo navegador.
2. O JavaScript realiza as operações necessárias.
3. O Supabase Auth gerencia a autenticação.
4. O Supabase Database armazena perfis e chamados.
5. O Supabase Storage armazena arquivos anexados.

As principais tabelas utilizadas são:

- `perfis`: informações dos usuários e seus tipos de acesso.
- `chamados`: informações das solicitações registradas.

O armazenamento de anexos utiliza o bucket `chamados-anexos`.

**Observação:** a autenticação e as operações com banco de dados e arquivos dependem de conexão com a internet.

## 9. Casos de uso

### Caso 1: Cadastro de usuário

**Ator:** usuário.

**Objetivo:** criar uma conta para acessar o sistema.

**Fluxo:**
1. O usuário acessa a tela de cadastro.
2. Informa os dados solicitados.
3. Seleciona seu perfil.
4. Confirma o cadastro.
5. O sistema realiza o registro.

**Resultado esperado:** usuário cadastrado.

### Caso 2: Registrar chamado

**Ator:** aluno ou professor.

**Objetivo:** registrar uma solicitação de suporte.

**Fluxo:**
1. O usuário acessa a área de registro.
2. Preenche as informações do chamado.
3. Seleciona categoria e prioridade.
4. Adiciona uma descrição.
5. Opcionalmente, anexa um arquivo.
6. Envia o formulário.

**Resultado esperado:** chamado armazenado com status inicial aberto.

### Caso 3: Consultar e filtrar chamados

**Ator:** usuário autenticado.

**Objetivo:** consultar solicitações registradas.

**Fluxo:**
1. O usuário acessa a listagem.
2. Visualiza os chamados disponíveis conforme suas permissões.
3. Seleciona um filtro de status ou utiliza a pesquisa.
4. O sistema apresenta os resultados correspondentes.

**Resultado esperado:** listagem atualizada conforme os critérios selecionados.

### Caso 4: Atualizar status

**Ator:** Gestão.

**Objetivo:** alterar o andamento de uma solicitação.

**Fluxo:**
1. O responsável acessa a listagem.
2. Localiza o chamado.
3. Seleciona o novo status.
4. O sistema atualiza a informação.

**Resultado esperado:** status atualizado.

### Caso 5: Consultar contadores

**Ator:** usuário com acesso à listagem.

**Objetivo:** acompanhar a quantidade de solicitações por status.

**Fluxo:**
1. O usuário acessa a listagem.
2. O sistema contabiliza os chamados.
3. Os números são apresentados no painel.

**Resultado esperado:** contadores correspondentes aos registros disponíveis.

### Caso 6: Pesquisar chamados

**Ator:** usuário autenticado.

**Objetivo:** localizar uma solicitação específica.

**Fluxo:**
1. O usuário acessa a pesquisa.
2. Digita um termo.
3. O sistema verifica os campos pesquisáveis.
4. Apresenta os resultados correspondentes.

**Resultado esperado:** chamados filtrados pelo termo informado.

## 10. Plano de testes

Os seguintes cenários foram definidos para verificar o funcionamento da aplicação.

| Teste | Procedimento | Resultado esperado |
|---|---|---|
| Cadastro | Criar uma conta | Conta registrada |
| Login | Entrar com uma conta válida | Acesso permitido |
| Registro | Cadastrar um chamado | Chamado salvo |
| Pesquisa | Pesquisar por nome ou descrição | Resultados correspondentes |
| Filtro | Selecionar um status | Lista filtrada |
| Contadores | Conferir os números | Quantidades corretas |
| Gestão | Acessar com perfil de Gestão | Controles disponíveis |
| Permissões | Acessar com perfil de aluno ou professor | Sem permissão para alterar status |
| Logout | Encerrar sessão | Retorno à tela de login |
| Anexos | Enviar um arquivo | Arquivo associado ao chamado |
| Segurança | Inserir `<b>teste</b>` na descrição | Texto exibido literalmente |

Os resultados práticos devem ser registrados após a execução dos testes.

## 11. Teste cruzado entre grupos

A atividade de teste cruzado foi organizada entre o **Grupo da Lívia**, como grupo avaliador, e o **Grupo da Eduarda**, como grupo avaliado.

**Grupo avaliador:** Grupo da Lívia.

**Grupo avaliado:** Grupo da Eduarda.

**Sistema avaliado:** Help Desk Escolar.

Os pontos considerados na avaliação são:

- Acesso e navegação pelo sistema.
- Cadastro e registro de chamados.
- Consulta das solicitações.
- Funcionamento dos filtros.
- Facilidade de utilização.

Teste cruzado realizado, validando o fluxo da aplicação sem pendencias ou problemas encontrados 

## 12. Desenvolvimento do projeto

O desenvolvimento do Help Desk Escolar envolveu a análise da estrutura inicial, a implementação das funcionalidades, a integração com o Supabase e a realização de melhorias na experiência de utilização.

Durante o processo, foram trabalhados:

- Organização dos arquivos e do repositório.
- Implementação dos contadores por status.
- Desenvolvimento da pesquisa de chamados.
- Ajustes na autenticação e nas permissões.
- Correções de segurança.
- Revisão da interface e publicação no GitHub Pages.
- Preparação da documentação.

## 13. Retrospectiva

### O que deu certo?

A implementação das melhorias propostas, a integração das funcionalidades e a organização do sistema permitiram ampliar as possibilidades de consulta e gerenciamento dos chamados.

### O que ficou travado e como foi resolvido?

Durante o desenvolvimento, surgiram desafios relacionados à autenticação, integração com o Supabase, armazenamento de dados e funcionamento das funcionalidades. Os problemas foram tratados por meio da revisão dos códigos e dos ajustes necessários.

### O que faríamos diferente?

O grupo investiria mais tempo no planejamento inicial, na divisão das tarefas e na realização de testes ao longo do desenvolvimento, evitando concentrar verificações e correções no final.

### Como permitir o acesso aos dados em outro computador?

Para permitir que os dados sejam acessados de diferentes computadores, é necessário utilizar uma arquitetura com aplicação cliente, servidor e banco de dados centralizado.

O navegador acessa a aplicação, que se comunica com uma API ou serviço backend. Esse serviço realiza as operações no banco de dados e devolve as informações ao usuário.

No projeto, essa integração é realizada por meio dos serviços do Supabase.

## 14. Publicação

A aplicação está publicada por meio do GitHub Pages.

**Aplicação:** https://eduardaborgess1712.github.io/Help-Desk-v2/

**Repositório:** https://github.com/eduardaborgess1712/Help-Desk-v2

## 15. Considerações finais

O desenvolvimento do Help Desk Escolar possibilitou aplicar conhecimentos de HTML, CSS, JavaScript, integração com banco de dados, autenticação, armazenamento de arquivos e versionamento de código.

As melhorias implementadas contribuem para uma consulta mais organizada e um acompanhamento mais eficiente das solicitações escolares.

O projeto também proporcionou experiência com trabalho em equipe, resolução de problemas, documentação e desenvolvimento de aplicações web.

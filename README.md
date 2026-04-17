# 📝 Laboratório Demonstrativo: SQL Injection

Esta é uma aplicação REST em Node.js com PostgreSQL intencionalmente vulnerável, criada puramente com fins EDUCACIONAIS.
O objetivo é observar como ocorre uma injeção de SQL e como preveni-la usando práticas seguras (Prepared Statements).

> ⚠️ **NUNCA UTILIZE ESSE CÓDIGO VULNERÁVEL EM PRODUÇÃO.**

---

## 1. Como rodar o projeto

### Pré-requisitos
- Node.js (v14+ recomendado)
- PostgreSQL

### Passo a passo

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure o banco de dados:**
   - Crie um banco de dados no PostgreSQL chamado `sqli_demo`.
   - Copie o arquivo `.env.example` para `.env` e ajuste suas credenciais (Usuário, senha).
   ```bash
   cp .env.example .env
   ```

3. **Popule o banco de dados:**
   - Execute o script de criação de tabelas e inserção de dados. Usando a ferramenta `psql` do PostgreSQL via terminal:
   ```bash
   psql -U postgres -d sqli_demo -f database.sql
   ```
   *(Ou execute o conteúdo de `database.sql` usando ferramentas gráficas como DBeaver ou pgAdmin).*

4. **Inicie o servidor (em modo de desenvolvimento, para ver os logs do SQL):**
   ```bash
   npm run dev
   ```

A API estará rodando em: `http://localhost:3000`

---

## 2. Explicação das Vulnerabilidades e Exemplos de Ataque

Todas as rotas defeituosas montam SQL usando **Concatenação de Strings**, o que permite que caracteres de escape informados pelo usuário (como aspas simples `'`) alterem permanentemente a estrutura lógica da consulta SQL.

### 🚨 Rota 1: `POST /login` (Bypass de Autenticação)
- **Código vulnerável:**
  ```javascript
  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
  ```
- **Problema:** Ao passarmos `' OR '1'='1` como username de login e comentarmos o resto ` --`, alteramos a verificação da senha.

- **Exemplo de Ataque (Payload no corpo da requisição):**
  ```json
  {
    "username": "admin' --",
    "password": "qualquer_coisa"
  }
  ```
  **Resultado SQL Final no BD:**
  `SELECT * FROM users WHERE username = 'admin' --' AND password = 'qualquer_coisa'`
  *Efeito: A condição de checar o password foi anulada pelos hifens `--` (comentário de linha do SQL).*

---

### 🚨 Rota 2: `GET /users?username=` (Extração e UNION Based)
- **Código vulnerável:**
  ```javascript
  query += ` WHERE username = '${username}'`;
  ```
- **Problema:** Um invasor pode usar SQL para sempre fazer a query retornar todos os dados, independente de usernames corretos.

- **Exemplo de Ataque:**
  `http://localhost:3000/users?username=' OR '1'='1`
  **Resultado SQL Final:** `SELECT id, username, role FROM users WHERE username = '' OR '1'='1'`
  *Efeito: Retorna **todos** os usuários, mesmo sem sabermos os usernames.*

---

### 🚨 Rota 3: `GET /products?name=` (Pesquisa que vira injeção)
- **Código vulnerável:**
  ```javascript
  query += ` WHERE name LIKE '%${name}%'`;
  ```
- **Problema:** Pode ser usado para injetar lógicas pesadas, sleeps e extrair dados cruzados.

- **Exemplo de Ataque (Listando produtos e mais outra coisa):**
  `http://localhost:3000/products?name=x%' OR '1'='1`

---

### 🚨 Rota 4: `DELETE /users?id=` (Destruição em massa)
- **Código vulnerável:**
  ```javascript
  const query = `DELETE FROM users WHERE id = ${id} RETURNING *`;
  ```
- **Problema:** Sem as aspas e o controle do número, um script pode deletar a tabela inteira.

- **Exemplo de Ataque:**
  `http://localhost:3000/users?id=1 OR 1=1`
  **Resultado SQL Final:** `DELETE FROM users WHERE id = 1 OR 1=1 RETURNING *`
  *Efeito: Trará `TRUE` para cada linha da tabela e apagará **todos** os usuários do banco.*

---

## 3. Correção: Aversão à Concatenação (Prepared Statements)

Para tratar as injeções SQL, não use sanitizações caseiras. Use a abordagem de **Prepared Statements / parameterized queries**, oferecidas pela biblioteca `pg`.

Exemplo na rota `POST /login-safe`:

```javascript
// SEGURO
const query = 'SELECT * FROM users WHERE username = $1 AND password = $2';
const params = [username, password];
```
Nessa abordagem:
1. O banco de dados compila e planeja a Query primeiramente.
2. Em seguida insere os valores (`$1`, `$2`), escapando automaticamente sua semântica.
Se o hacker inserir `' OR '1'='1`, o banco de dados simplesmente vai procurar incansavelmente por um usuário cujo username SEJA DEFINIDO LITERALMENTE pelos caracteres do ataque, sem subverter o comportamento intrínseco do SQL.

Experimente usar os mesmos ataques acima nas rotas:
- **POST** `/login-safe`
- **GET** `/users-safe`
E veja pelos logs que as credenciais falham no login, e nenhum dado inapropriado vaza!

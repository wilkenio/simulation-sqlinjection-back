-- Criação do banco de dados (Opcional, pode criar manualmente e depois rodar o script abaixo)
-- CREATE DATABASE sqli_demo;

-- Conecte-se ao banco de dados sqli_demo antes de rodar os comandos abaixo!

DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

-- Tabela de Usuários
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(50) NOT NULL,
    role VARCHAR(20) DEFAULT 'user'
);

-- Tabela de Produtos
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL
);

-- Tabela de Pedidos
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    product_id INT REFERENCES products(id) ON DELETE CASCADE
);

-- Inserindo Dados Fictícios

-- Usuários (1 admin, 2 comuns)
INSERT INTO users (username, password, role) VALUES 
('admin', '123456', 'admin'),
('joao', 'senha123', 'user'),
('maria', 'secreta', 'user');

-- Produtos (pelo menos 5)
INSERT INTO products (name, price) VALUES 
('Notebook Dell', 4500.00),
('Smartphone Samsung', 2500.00),
('Monitor LG 27"', 1200.00),
('Teclado Mecânico', 350.00),
('Mouse Sem Fio', 150.00);

-- Pedidos Fictícios
INSERT INTO orders (user_id, product_id) VALUES 
(1, 1), -- admin comprou Notebook
(2, 2), -- joao comprou Smartphone
(2, 4), -- joao comprou Teclado
(3, 3), -- maria comprou Monitor
(3, 5); -- maria comprou Mouse

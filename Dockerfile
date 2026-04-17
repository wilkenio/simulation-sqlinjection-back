# Usa a imagem oficial do Node.js (versão leve alpine)
FROM node:18-alpine

# Define o diretório de trabalho dentro do contêiner
WORKDIR /app

# Copia os arquivos de definição de dependências
COPY package*.json ./

# Instala as dependências do projeto (apenas as necessárias para produção)
RUN npm install

# Copia todo o código-fonte para o contêiner
COPY . .

# Expõe a porta que a aplicação vai rodar
EXPOSE 3000

# Comando para iniciar o servidor
CMD ["npm", "start"]

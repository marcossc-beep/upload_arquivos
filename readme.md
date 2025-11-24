### doc

vai ter uma tabela que vai salvar a url final da imagem, então é como um cardápio você quando vai no restaurante não ve os lanches prontos e pega, você pede o lanche então aqui essa foto_url vai salvar o link da url que se tiver apontando pra local vai ser localhost:3000/uploads/nomedaimagem

` bash
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    senha VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    telefone VARCHAR(20),
    foto_url TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    data_criacao TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`

tem o index.html onde está todo o frontend junto de forma bem simples
import Fastify from 'fastify';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import cors from '@fastify/cors';
import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import util from 'node:util';
import { pipeline } from 'node:stream';
import { fileURLToPath } from 'node:url';

// --- AJUSTES PARA O MODO 'IMPORT' (ESM) ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pump = util.promisify(pipeline);
const { Pool } = pg;

const fastify = Fastify({ logger: true });

// 1. Configuração do Banco (Postgres)
const pool = new Pool({
    user: 'local',
    host: 'localhost',
    database: 'arquivos', // Certifique-se que este é o nome do seu banco
    password: '12345',
    port: 5433
});

// 2. Plugins
await fastify.register(cors, { origin: true });
// await fastify.register(multipart);

await fastify.register(multipart, {
    limits: {
        fileSize: 10 * 1024 * 1024,
    }
});

// Configura a pasta de uploads
const UPLOAD_FOLDER = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_FOLDER)) {
    fs.mkdirSync(UPLOAD_FOLDER);
}

// Serve as imagens publicamente
await fastify.register(fastifyStatic, {
    root: UPLOAD_FOLDER,
    prefix: '/imagens/',
});

// 3. Rota de Cadastro
fastify.post('/cadastro', async (req, reply) => {
    try {
        const data = await req.file();

        if (!data) {
            return reply.code(400).send({ error: 'Envie uma foto!' });
        }

        const username = data.fields.username.value;
        
        // --- PASSO A: SALVAR ARQUIVO NO COMPUTADOR ---
        const safeFilename = `${Date.now()}-${data.filename}`;
        const saveTo = path.join(UPLOAD_FOLDER, safeFilename);
        
        // Escreve o arquivo na pasta uploads
        await pump(data.file, fs.createWriteStream(saveTo));

        // Cria o link que o navegador consegue abrir
        const imageUrl = `http://localhost:3000/imagens/${safeFilename}`;

        // --- PASSO B: SALVAR DADOS NO BANCO ---
        // Como email e senha são obrigatórios no seu banco, 
        // vamos criar valores automáticos aqui.
        const senhaPadrao = '123456'; 
        // Gera um email único usando a data para não dar erro de duplicidade
        const emailAutomatico = `mm@email.com`;

        const query = `
            INSERT INTO usuarios (nome, senha, email, foto_url) 
            VALUES ($1, $2, $3, $4) 
            RETURNING nome, foto_url
        `;
        
        const values = [username, senhaPadrao, emailAutomatico, imageUrl];

        const res = await pool.query(query, values);
        const usuarioCriado = res.rows[0];

        // Retorna para o Frontend
        return { 
            message: 'Cadastro realizado com sucesso!',
            user: usuarioCriado.nome,
            avatarUrl: usuarioCriado.foto_url
        };

    } catch (err) {
        console.error(err);
        // Se der erro (ex: email duplicado), avisa o frontend
        return reply.code(500).send({ error: 'Erro no servidor: ' + err.message });
    }
});

// Inicializa o servidor
const start = async () => {
    try {
        await fastify.listen({ port: 3000 });
        console.log('Servidor rodando em http://localhost:3000');
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};
start();
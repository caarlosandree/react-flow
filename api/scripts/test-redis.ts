import Redis from 'ioredis';
import { config } from 'dotenv';

// Carrega variáveis de ambiente
config();

/**
 * Script de teste para verificar conexão com Redis.
 * 
 * Execute: npx ts-node scripts/test-redis.ts
 */
async function testRedisConnection() {
  console.log('🔍 Testando conexão com Redis...\n');

  const redisConfig = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB_DEV || '0', 10),
    retryStrategy: (times: number) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    enableOfflineQueue: false,
  };

  console.log('📋 Configuração:');
  console.log(`   Host: ${redisConfig.host}`);
  console.log(`   Port: ${redisConfig.port}`);
  console.log(`   Database: ${redisConfig.db}`);
  console.log(`   Password: ${redisConfig.password ? '***' : 'não configurada'}\n`);

  const client = new Redis(redisConfig);

  try {
    // Teste de conexão (ioredis conecta automaticamente)
    console.log('⏳ Aguardando conexão...');
    
    // Aguarda a conexão estar pronta
    await new Promise((resolve, reject) => {
      client.once('ready', resolve);
      client.once('error', reject);
      setTimeout(() => reject(new Error('Timeout ao conectar')), 5000);
    });

    // Teste de ping
    console.log('📡 Enviando PING...');
    const pong = await client.ping();
    console.log(`✅ Resposta: ${pong}\n`);

    // Teste de escrita
    console.log('💾 Testando escrita...');
    await client.set('test:connection', JSON.stringify({ timestamp: new Date().toISOString() }), 'EX', 10);
    console.log('✅ Escrita bem-sucedida\n');

    // Teste de leitura
    console.log('📖 Testando leitura...');
    const value = await client.get('test:connection');
    console.log(`✅ Valor lido: ${value}\n`);

    // Teste de informações do servidor
    console.log('ℹ️  Obtendo informações do servidor...');
    const info = await client.info('server');
    const versionMatch = info.match(/redis_version:([^\r\n]+)/);
    const version = versionMatch ? versionMatch[1] : 'desconhecida';
    console.log(`✅ Versão do Redis: ${version}\n`);

    // Teste de database
    const dbInfo = await client.info('keyspace');
    console.log('📊 Informações do database:');
    console.log(dbInfo || '   Nenhuma informação disponível\n');

    // Limpeza
    await client.del('test:connection');
    console.log('🧹 Chave de teste removida\n');

    console.log('✅ Todos os testes passaram! Redis está funcionando corretamente.\n');

    await client.quit();
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao conectar com Redis:');
    console.error(error);
    try {
      await client.quit();
    } catch (e) {
      // Ignora erros ao fechar
    }
    process.exit(1);
  }
}

testRedisConnection();


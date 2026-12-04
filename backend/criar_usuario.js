// Cria um usuário ADMINISTRADOR para entrar no sistema do Instituto Sereia.
// Como usar (dentro da pasta backend):  npm run criar-usuario
//
// ⚠️ Este script cria APENAS admins (acesso total ao sistema).
//    Para criar voluntários comuns, use a tela pública de cadastro (/cadastro).

require('dotenv').config();
const readline = require('readline');
const bcrypt = require('bcryptjs');
const db = require('./src/config/database');

const leitor = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function perguntar(texto) {
    return new Promise((resolve) => leitor.question(texto, resolve));
}

async function criar() {
    console.log('\n==============================================');
    console.log('  Criar ADMINISTRADOR — Instituto Sereia');
    console.log('==============================================\n');

    const nome = (await perguntar('Nome da pessoa: ')).trim();
    const usuario = (await perguntar('Nome de usuário para login (sem espaços): ')).trim();
    const senha = await perguntar('Senha (mínimo 8 caracteres): ');
    leitor.close();

    // Validações
    if (nome.length < 3) {
        console.log('\n❌ Nome inválido. Use ao menos 3 caracteres.');
        process.exit(0);
    }
    if (usuario.length < 3 || /\s/.test(usuario)) {
        console.log('\n❌ Usuário inválido. Use ao menos 3 caracteres e sem espaços.');
        process.exit(0);
    }
    if (senha.length < 8) {
        console.log('\n❌ A senha precisa ter pelo menos 8 caracteres.');
        process.exit(0);
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    try {
        // Insere já como admin
        await db.query(
            "INSERT INTO usuarios (nome, usuario, senha_hash, tipo) VALUES (?, ?, ?, 'admin')",
            [nome, usuario, senhaHash]
        );
        console.log('\n✅ Administrador criado com sucesso!');
        console.log(`   Usuário: ${usuario}`);
        console.log('   Você já pode logar no sistema.\n');
    } catch (erro) {
        if (erro.code === 'ER_DUP_ENTRY') {
            console.log('\n❌ Esse nome de usuário já existe. Escolha outro.');
        } else if (erro.code === 'ER_BAD_FIELD_ERROR') {
            console.log('\n❌ A coluna "tipo" não existe na tabela usuarios.');
            console.log('   Rode o ALTER TABLE que adicionamos no Bloco de Aprovação:');
            console.log("   ALTER TABLE usuarios ADD COLUMN tipo VARCHAR(20) NOT NULL DEFAULT 'voluntario';");
        } else {
            console.log('\n❌ Erro ao criar o usuário:', erro.message);
        }
    } finally {
        process.exit(0);
    }
}

criar();
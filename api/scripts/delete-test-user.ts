import axios from 'axios';

const baseUrl = 'http://localhost:3000';

async function deleteTestUser() {
  try {
    // Login com o usuário de teste
    const loginResponse = await axios.post(`${baseUrl}/api/auth/login`, {
      email: 'teste1762656922077@example.com',
      password: 'senha123',
    });

    const token = loginResponse.data.accessToken;
    console.log('✅ Login realizado');

    // Deleta o usuário
    await axios.delete(`${baseUrl}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log('✅ Usuário de teste deletado');
  } catch (error: any) {
    if (error.response?.status === 401) {
      console.log('⚠️  Usuário não encontrado ou já deletado');
    } else {
      console.error('❌ Erro:', error.response?.data || error.message);
    }
  }
}

deleteTestUser();


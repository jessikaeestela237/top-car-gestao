import React from  'react';
  import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export default function App() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  async function carregarProdutos() {
    setCarregando(true);
    setErro('');

    const { data, error } = await supabase
      .from('produtos')
      .select('*')
      .order('id', { ascending: false });

    if (error) {
      setErro(error.message);
    } else {
      setProdutos(data || []);
    }

    setCarregando(false);
  }

  useEffect(() => {
    carregarProdutos();
  }, []);

  return (
    <div style={{ fontFamily: 'Arial', padding: 25 }}>
      <header style={{ background: '#111827', color: 'white', padding: 25 }}>
        <h1 style={{ color: '#facc15' }}>TOP CAR</h1>
        <p>Auto Peças e Acessórios</p>
        <span>Sistema de Gestão</span>
      </header>

      <main>
        <h2>Painel de Controle</h2>

        <h3>Cadastro e Estoque de Produtos</h3>

        <button onClick={carregarProdutos}>
          Atualizar produtos
        </button>

        {carregando && <p>Carregando produtos...</p>}

        {erro && (
          <p style={{ color: 'red' }}>
            Erro ao carregar produtos: {erro}
          </p>
        )}

        {!carregando && !erro && (
          <>
            <p>Total de produtos cadastrados: {produtos.length}</p>

            {produtos.map((produto, index) => (
              <div
                key={produto.id || index}
                style={{
                  background: '#f1f5f9',
                  padding: 15,
                  marginBottom: 10,
                  borderRadius: 8
                }}
              >
                <strong>{produto.nome || produto.descricao || 'Produto'}</strong>
                <p>Estoque: {produto.quantidade ?? 'Não informado'}</p>
                <p>Preço: {produto.preco_venda ?? 'Não informado'}</p>
              </div>
            ))}
          </>
        )}
      </main>
    </div>
  );
}

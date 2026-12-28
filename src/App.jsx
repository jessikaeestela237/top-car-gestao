import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';

export default function App() {
  const [sessao, setSessao] = useState(null);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [produtos, setProdutos] = useState([]);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSessao(data.session);
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSessao(session);
      });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (sessao) carregarProdutos();
  }, [sessao]);

  async function entrar(e) {
    e.preventDefault();
    setCarregando(true);
    setErro('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha
    });

    if (error) setErro(error.message);
    setCarregando(false);
  }

  async function carregarProdutos() {
    const { data, error } = await supabase
      .from('produtos')
      .select('*')
      .order('id', { ascending: false });

    if (error) {
      setErro(error.message);
    } else {
      setProdutos(data || []);
      setErro('');
    }
  }

  async function sair() {
    await supabase.auth.signOut();
    setProdutos([]);
  }

  if (!sessao) {
    return (
      <div style={{ fontFamily: 'Arial', padding: 30, maxWidth: 400, margin: 'auto' }}>
        <h1 style={{ color: '#ca8a04' }}>TOP CAR</h1>
        <h2>Gestão de Auto Peças</h2>
        <form onSubmit={entrar}>
          <p>E-mail</p>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{ padding: 12, width: '100%', boxSizing: 'border-box' }}
          />
          <p>Senha</p>
          <input
            type="password"
            value={senha}
            onChange={e => setSenha(e.target.value)}
            required
            style={{ padding: 12, width: '100%', boxSizing: 'border-box' }}
          />
          <br /><br />
          <button type="submit" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        {erro && <p style={{ color: 'red' }}>{erro}</p>}
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'Arial', padding: 25 }}>
      <header style={{ background: '#111827', color: 'white', padding: 25 }}>
        <h1 style={{ color: '#facc15' }}>TOP CAR</h1>
        <p>Auto Peças e Acessórios</p>
        <span>Sistema de Gestão</span>
      </header>

      <main>
        <h2>Painel de Controle</h2>
        <p>Bem-vinda ao TOP CAR Gestão!</p>
        <button onClick={carregarProdutos}>Atualizar produtos</button>
        <button onClick={sair} style={{ marginLeft: 10 }}>Sair</button>
        {erro && <p style={{ color: 'red' }}>{erro}</p>}
        <h3>Cadastro e Estoque de Produtos</h3>
        <p>Total de produtos: {produtos.length}</p>
        {produtos.map((produto, index) => (
          <div key={produto.id || index} style={{ background: '#f1f5f9', padding: 15, marginBottom: 10 }}>
            <strong>{produto.nome || produto.descricao || 'Produto'}</strong>
            <p>Estoque: {produto.quantidade ?? 'Não informado'}</p>
            <p>Preço: {produto.preco_venda ?? 'Não informado'}</p>
          </div>
        ))}
      </main>
    </div>
  );
}

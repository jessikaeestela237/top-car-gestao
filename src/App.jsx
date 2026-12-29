import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';

export default function App() {
  const [sessao, setSessao] = useState(null);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [produtos, setProdutos] = useState([]);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);
const [caixa, setCaixa] = useState(null);
const [valorAbertura, setValorAbertura] = useState('');
const [valorMovimento, setValorMovimento] = useState('');
const [tipoMovimento, setTipoMovimento] = useState('entrada');
const [descricaoMovimento, setDescricaoMovimento] = useState('');
const [movimentos, setMovimentos] = useState([]);
const [formaPagamento, setFormaPagamento] = useState('dinheiro');
  const [form, setForm] = useState({
    nome: '',
    codigo: '',
    marca: '',
    categoria: '',
    aplicacao: '',
    quantidade: 0,
    preco_custo: '',
    preco_venda: '',
    estoque_minimo: 0
  });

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
   useEffect(() => {
  if (sessao) {
    carregarProdutos();
    carregarCaixa();
  }
}, [sessao]); 
   async function registrarMovimento(e) {
  e.preventDefault();

  if (!caixa) {
    setErro('Abra o caixa primeiro.');
    return;
  }

  if (!valorMovimento || Number(valorMovimento) <= 0) {
    setErro('Informe um valor válido.');
    return;
  }

  setCarregando(true);
  setErro('');
  setMensagem('');

  const { error } = await supabase
    .from('caixa_movimentos')
    .insert([{
      caixa_id: caixa.id,
      owner_id: sessao.user.id,
      tipo: tipoMovimento,
      valor: Number(valorMovimento),
      forma_pagamento: formaPagamento,
      descricao: descricaoMovimento
    }]);

  if (error) {
    setErro(error.message);
  } else {
    setMensagem('Movimentação registrada com sucesso!');
    setValorMovimento('');
    setDescricaoMovimento('');
    await carregarCaixa();
  }

  setCarregando(false);
} 
   async function fecharCaixa() {
  if (!caixa) {
    setErro('Não existe caixa aberto.');
    return;
  }

  const entradas = movimentos
    .filter(m => m.tipo === 'entrada')
    .reduce((total, m) => total + Number(m.valor), 0);

  const saidas = movimentos
    .filter(m => m.tipo === 'saida')
    .reduce((total, m) => total + Number(m.valor), 0);

  const saldo = Number(caixa.valor_abertura) + entradas - saidas;

  const confirmar = window.confirm(
    `Confirma o fechamento do caixa com saldo de R$ ${saldo.toFixed(2)}?`
  );

  if (!confirmar) return;

  setCarregando(true);
  setErro('');

  const { error } = await supabase
    .from('caixas')
    .update({
      valor_fechamento: saldo,
      status: 'fechado',
      fechado_em: new Date().toISOString()
    })
    .eq('id', caixa.id);

  if (error) {
    setErro(error.message);
  } else {
    setMensagem('Caixa fechado com sucesso!');
    setCaixa(null);
    setMovimentos([]);
    await carregarCaixa();
  }

  setCarregando(false);
} 
  async function entrar(e) {
async function carregarCaixa() {
  const { data, error } = await supabase
    .from('caixas')
    .select('*')
    .eq('owner_id', sessao.user.id)
    .eq('status', 'aberto')
    .maybeSingle();

  if (error) {
    setErro(error.message);
    return;
  }

  setCaixa(data);

  if (data) {
    const { data: lista, error: erroMovimentos } = await supabase
      .from('caixa_movimentos')
      .select('*')
      .eq('caixa_id', data.id)
      .order('criado_em', { ascending: false });

    if (erroMovimentos) {
      setErro(erroMovimentos.message);
    } else {
      setMovimentos(lista || []);
    }
  } else {
    setMovimentos([]);
  }
}

async function abrirCaixa(e) {
  e.preventDefault();

  if (Number(valorAbertura) < 0 || valorAbertura === '') {
    setErro('Informe um valor válido para abertura.');
    return;
  }

  setCarregando(true);
  setErro('');

  const { data, error } = await supabase
    .from('caixas')
    .insert([{
      owner_id: sessao.user.id,
      valor_abertura: Number(valorAbertura),
      status: 'aberto'
    }])
    .select()
    .single();

  if (error) {
    setErro(error.message);
  } else {
    setCaixa(data);
    setValorAbertura('');
    setMensagem('Caixa aberto com sucesso!');
    setMovimentos([]);
  }

  setCarregando(false);
}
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
    setCarregando(true);
    setErro('');

    const { data, error } = await supabase
      .from('produtos')
      .select('*')
      .order('id', { ascending: false });

    if (error) setErro(error.message);
    else setProdutos(data || []);

    setCarregando(false);
  }

  function atualizarCampo(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function cadastrarProduto(e) {
    e.preventDefault();
    setErro('');
    setMensagem('');
    setCarregando(true);

    const produto = {
      ...form,
      quantidade: Number(form.quantidade),
      preco_custo: Number(form.preco_custo),
      preco_venda: Number(form.preco_venda),
      estoque_minimo: Number(form.estoque_minimo),
      owner_id: sessao.user.id
    };

    const { error } = await supabase
      .from('produtos')
      .insert([produto]);

    if (error) {
      setErro(error.message);
    } else {
      setMensagem('Produto cadastrado com sucesso!');
      setForm({
        nome: '',
        codigo: '',
        marca: '',
        categoria: '',
        aplicacao: '',
        quantidade: 0,
        preco_custo: '',
        preco_venda: '',
        estoque_minimo: 0
      });
      await carregarProdutos();
    }

    setCarregando(false);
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
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <p>Senha</p>
          <input type="password" value={senha} onChange={e => setSenha(e.target.value)} required />
          <p><button disabled={carregando}>Entrar</button></p>
        </form>
        {erro && <p style={{ color: 'red' }}>{erro}</p>}
      </div>
    );
  }

  const campo = {
    display: 'block',
    width: '100%',
    padding: 10,
    marginBottom: 12,
    boxSizing: 'border-box'
  };

  return (
    <div style={{ fontFamily: 'Arial', padding: 20, maxWidth: 900, margin: 'auto' }}>
      <header style={{ background: '#111827', color: 'white', padding: 20 }}>
        <h1 style={{ color: '#facc15' }}>TOP CAR</h1>
        <p>Auto Peças e Acessórios</p>
        <button onClick={sair}>Sair</button>
      </header>

      <h2>Painel de Controle</h2>
      <h2>Controle de Caixa</h2>

{!caixa ? (
  <form onSubmit={abrirCaixa}>
    <h3>Abertura de Caixa</h3>
    <input
      style={campo}
      type="number"
      step="0.01"
      min="0"
      placeholder="Valor inicial do caixa"
      value={valorAbertura}
      onChange={e => setValorAbertura(e.target.value)}
      required
    />
    <button type="submit" disabled={carregando}>
      Abrir Caixa
    </button>
  </form>
) : (
  <div style={{ background: '#fef3c7', padding: 15, marginTop: 15, borderRadius: 8 }}>
    <h3>Caixa Aberto</h3>
    <p>Valor inicial: R$ {Number(caixa.valor_abertura).toFixed(2)}</p>

    <form onSubmit={registrarMovimento}>
      <h4>Nova movimentação</h4>
      <select style={campo} value={tipoMovimento} onChange={e => setTipoMovimento(e.target.value)}>
        <option value="entrada">Entrada</option>
        <option value="saida">Saída / Sangria</option>
      </select>

      <input style={campo} type="number" step="0.01" min="0.01" placeholder="Valor" value={valorMovimento} onChange={e => setValorMovimento(e.target.value)} required />

      <select style={campo} value={formaPagamento} onChange={e => setFormaPagamento(e.target.value)}>
        <option value="dinheiro">Dinheiro</option>
        <option value="pix">Pix</option>
        <option value="cartao">Cartão</option>
      </select>

      <input style={campo} placeholder="Descrição" value={descricaoMovimento} onChange={e => setDescricaoMovimento(e.target.value)} />

      <button type="submit" disabled={carregando}>Registrar movimentação</button>
    </form>

    <h4>Movimentações</h4>
    {movimentos.map(m => (
      <p key={m.id}>
        {m.tipo === 'entrada' ? 'Entrada' : 'Saída'}:
        R$ {Number(m.valor).toFixed(2)} - {m.descricao || 'Sem descrição'}
      </p>
    ))}

    <button onClick={fecharCaixa} disabled={carregando}>Fechar Caixa</button>
  </div>
)}
<h2>Controle de Caixa</h2>

{!caixa ? (
  <form onSubmit={abrirCaixa}>
    <h3>Abertura de Caixa</h3>
    <input
      style={campo}
      type="number"
      step="0.01"
      min="0"
      placeholder="Valor inicial do caixa"
      value={valorAbertura}
      onChange={e => setValorAbertura(e.target.value)}
      required
    />
    <button type="submit" disabled={carregando}>
      Abrir Caixa
    </button>
  </form>
) : (
  <div style={{ background: '#fef3c7', padding: 15, marginTop: 15, borderRadius: 8 }}>
    <h3>Caixa Aberto</h3>
    <p>Valor inicial: R$ {Number(caixa.valor_abertura).toFixed(2)}</p>

    <form onSubmit={registrarMovimento}>
      <h4>Nova movimentação</h4>

      <select
        style={campo}
        value={tipoMovimento}
        onChange={e => setTipoMovimento(e.target.value)}
      >
        <option value="entrada">Entrada</option>
        <option value="saida">Saída / Sangria</option>
      </select>

      <input
        style={campo}
        type="number"
        step="0.01"
        min="0.01"
        placeholder="Valor"
        value={valorMovimento}
        onChange={e => setValorMovimento(e.target.value)}
        required
      />

      <select
        style={campo}
        value={formaPagamento}
        onChange={e => setFormaPagamento(e.target.value)}
      >
        <option value="dinheiro">Dinheiro</option>
        <option value="pix">Pix</option>
        <option value="cartao">Cartão</option>
      </select>

      <input
        style={campo}
        placeholder="Descrição"
        value={descricaoMovimento}
        onChange={e => setDescricaoMovimento(e.target.value)}
      />

      <button type="submit" disabled={carregando}>
        Registrar movimentação
      </button>
    </form>

    <h4>Movimentações</h4>

    {movimentos.map(m => (
      <p key={m.id}>
        {m.tipo === 'entrada' ? 'Entrada' : 'Saída'}:
        {' '}R$ {Number(m.valor).toFixed(2)}
        {' '} - {m.descricao || 'Sem descrição'}
      </p>
    ))}

    <button onClick={fecharCaixa} disabled={carregando}>
      Fechar Caixa
    </button>
  </div>
)}
      <h3>Cadastro de Produtos</h3>

      <form onSubmit={cadastrarProduto}>
        <input style={campo} name="nome" placeholder="Nome do produto" value={form.nome} onChange={atualizarCampo} required />
        <input style={campo} name="codigo" placeholder="Código do produto" value={form.codigo} onChange={atualizarCampo} />
        <input style={campo} name="marca" placeholder="Marca" value={form.marca} onChange={atualizarCampo} />
        <input style={campo} name="categoria" placeholder="Categoria" value={form.categoria} onChange={atualizarCampo} />
        <input style={campo} name="aplicacao" placeholder="Aplicação do veículo" value={form.aplicacao} onChange={atualizarCampo} />
        <label>Quantidade em estoque</label>
        <input style={campo} type="number" name="quantidade" value={form.quantidade} onChange={atualizarCampo} min="0" />
        <label>Preço de custo (R$)</label>
        <input style={campo} type="number" step="0.01" name="preco_custo" value={form.preco_custo} onChange={atualizarCampo} required />
        <label>Preço de venda (R$)</label>
        <input style={campo} type="number" step="0.01" name="preco_venda" value={form.preco_venda} onChange={atualizarCampo} required />
        <label>Estoque mínimo</label>
        <input style={campo} type="number" name="estoque_minimo" value={form.estoque_minimo} onChange={atualizarCampo} min="0" />

        <button type="submit" disabled={carregando}>
          {carregando ? 'Salvando...' : 'Cadastrar produto'}
        </button>
      </form>

      {erro && <p style={{ color: 'red' }}>Erro: {erro}</p>}
      {mensagem && <p style={{ color: 'green' }}>{mensagem}</p>}

      <hr />
      <h3>Estoque de Produtos ({produtos.length})</h3>
      <button onClick={carregarProdutos}>Atualizar estoque</button>

      {produtos.map((p, i) => (
        <div key={p.id || i} style={{ background: '#f1f5f9', padding: 15, marginTop: 10, borderRadius: 8 }}>
          <strong>{p.nome}</strong>
          <p>Código: {p.codigo || '-'}</p>
          <p>Marca: {p.marca || '-'}</p>
          <p>Aplicação: {p.aplicacao || '-'}</p>
          <p>Quantidade: {p.quantidade}</p>
          <p>Custo: R$ {p.preco_custo}</p>
          <p>Venda: R$ {p.preco_venda}</p>
        </div>
      ))}
    </div>
  );
}

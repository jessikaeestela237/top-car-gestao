import React from 'react';

export default function App() {
  return (
    <div className="app">
      <header className="topo">
        <h1>TOP CAR</h1>
        <p>Auto Peças e Acessórios</p>
        <span>Sistema de Gestão</span>
      </header>

      <main>
        <h2>Painel de Controle</h2>

        <section className="painel">
          <div className="card">
            <h3>Produtos</h3>
            <p>Controle de estoque</p>
          </div>

          <div className="card">
            <h3>Vendas</h3>
            <p>Frente de caixa</p>
          </div>

          <div className="card">
            <h3>Clientes</h3>
            <p>Cadastro de clientes</p>
          </div>

          <div className="card">
            <h3>Fornecedores</h3>
            <p>Cadastro e compras</p>
          </div>

          <div className="card">
            <h3>Financeiro</h3>
            <p>Contas e pagamentos</p>
          </div>

          <div className="card">
            <h3>Relatórios</h3>
            <p>Vendas e lucros</p>
          </div>
        </section>
      </main>
    </div>
  );
}

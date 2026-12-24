// Oficina de autômatos: só itens e duas receitas. Nenhum bloco: os módulos funcionam dentro da estação de robô livre.
frente({
  nome: 'oficina',
  itens({ item, receita, receitas }) {
    item('modulo_pesquisa', 'Terminal de pesquisa', { max: 4, modulo: 'pesquisa', info: 'Use numa estação de robô livre para estudar os projetos dos autômatos. Volta inteiro para a mochila' });
    item('modulo_montagem', 'Mesa de montagem', { max: 4, modulo: 'montagem', info: 'Use na estação de robô livre do centro da oficina. Volta inteira para a mochila' });
    item('registro_automato', 'Registro de autômato', { max: 4, achado: 'primeiro baú de ruína, mina e vila abandonada', info: 'Anotações de quem montou autômatos antes de você. No terminal, termina na hora o projeto que você escolher' });
    // Mesmo grupo e mesmo reparo da estação. As receitas que já existem ficam como estão.
    const fab = (k, usa) => { receita(k, 1, usa, 'fab', 'Robôs'); receitas.at(-1).estagio = 2; };
    fab('modulo_pesquisa', { tabua: 10, pedra: 6 }); fab('modulo_montagem', { tabua: 8, pedra: 12 }); // só madeira e pedra: o metal fica para os robôs
  },
});

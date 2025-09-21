// Arquivo: adicionar contratos/script-contratos.js

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('new-contract-form');

    if (form) {
        form.addEventListener('submit', function(event) {
            event.preventDefault(); // Impede o envio padrão do formulário

            // 1. Captura os valores dos campos
            const titulo = document.getElementById('titulo-contrato').value;
            const descricao = document.getElementById('descricao-contrato').value;
            const valor = document.getElementById('valor-contrato').value;
            const dataVencimento = document.getElementById('data-vencimento').value;
            const cliente = document.getElementById('cliente').value;

            // 2. Cria um objeto com os dados do contrato
            const novoContrato = {
                id: Date.now(), // ID único baseado no tempo atual
                titulo: titulo,
                descricao: descricao,
                valor: parseFloat(valor),
                dataVencimento: dataVencimento,
                cliente: cliente,
                status: 'to-do' // Define o status inicial como 'A Fazer'
            };

            // 3. Busca a lista de contratos existentes ou cria uma nova
            const contratos = JSON.parse(localStorage.getItem('contratos')) || [];

            // 4. Adiciona o novo contrato à lista
            contratos.push(novoContrato);

            // 5. Salva a lista atualizada de volta no localStorage
            localStorage.setItem('contratos', JSON.stringify(contratos));
            
            // 6. Redireciona para a página do painel para ver o resultado
            alert('Contrato adicionado com sucesso!');
            window.location.href = '../menu/index.html';
        });
    }
});
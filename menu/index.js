// Arquivo: menu/index.js - VERSÃO FINAL CORRIGIDA E COMPLETA

document.addEventListener('DOMContentLoaded', () => {
    const kanbanColumns = document.querySelectorAll('.kanban-column');
    const modal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-contract-form');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const searchBar = document.getElementById('search-bar');

    // --- LÓGICA DA BARRA DE BUSCA ---
    searchBar.addEventListener('input', () => {
        const searchTerm = searchBar.value.toLowerCase();
        document.querySelectorAll('.kanban-card').forEach(card => {
            const title = card.querySelector('h3').textContent.toLowerCase();
            const clientParagraph = Array.from(card.querySelectorAll('p')).find(p => p.textContent.includes('Cliente:'));
            const client = clientParagraph ? clientParagraph.textContent.toLowerCase() : '';
            card.style.display = (title.includes(searchTerm) || client.includes(searchTerm)) ? 'block' : 'none';
        });
    });

    // --- LÓGICA DO MODAL DE EDIÇÃO ---
    function abrirModalEdicao(contrato) {
        document.getElementById('edit-contrato-id').value = contrato.id;
        document.getElementById('edit-titulo-contrato').value = contrato.titulo;
        document.getElementById('edit-cliente').value = contrato.cliente;
        document.getElementById('edit-descricao-contrato').value = contrato.descricao;
        document.getElementById('edit-data-vencimento').value = contrato.dataVencimento;
        document.getElementById('edit-valor-contrato').value = contrato.valor;
        modal.style.display = 'flex';
    }

    function fecharModalEdicao() {
        modal.style.display = 'none';
    }

    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const contratoId = parseInt(document.getElementById('edit-contrato-id').value);
        const dadosAtualizados = {
            id: contratoId,
            titulo: document.getElementById('edit-titulo-contrato').value,
            cliente: document.getElementById('edit-cliente').value,
            descricao: document.getElementById('edit-descricao-contrato').value,
            dataVencimento: document.getElementById('edit-data-vencimento').value,
            valor: parseFloat(document.getElementById('edit-valor-contrato').value),
        };
        let contratos = JSON.parse(localStorage.getItem('contratos')) || [];
        const index = contratos.findIndex(c => c.id === contratoId);
        if (index > -1) {
            dadosAtualizados.status = contratos[index].status;
            contratos[index] = dadosAtualizados;
            localStorage.setItem('contratos', JSON.stringify(contratos));
            fecharModalEdicao();
            document.querySelectorAll('.kanban-card').forEach(card => card.remove());
            carregarContratos();
            updateColumnTotals();
        }
    });

    cancelEditBtn.addEventListener('click', fecharModalEdicao);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) fecharModalEdicao();
    });

    // --- LÓGICA PRINCIPAL DOS CARDS ---
    function deletarContrato(contratoId) {
        let contratos = JSON.parse(localStorage.getItem('contratos')) || [];
        contratos = contratos.filter(contrato => contrato.id !== contratoId);
        localStorage.setItem('contratos', JSON.stringify(contratos));
    }

    function atualizarStatusContrato(contratoId, novoStatus) {
        let contratos = JSON.parse(localStorage.getItem('contratos')) || [];
        const index = contratos.findIndex(c => c.id === contratoId);
        if (index > -1) {
            contratos[index].status = novoStatus;
            localStorage.setItem('contratos', JSON.stringify(contratos));
        }
    }

    // NOVA FUNÇÃO REUTILIZÁVEL PARA APLICAR ESTILOS DE DATA
    function aplicarEstiloDeData(card, contrato) {
        // Primeiro, remove todos os estilos de status para garantir que não haja conflitos
        card.classList.remove('vencido', 'vencendo-em-breve', 'concluido');

        if (contrato.status === 'done') {
            card.classList.add('concluido');
        } else {
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);
            const dataVencimento = new Date(contrato.dataVencimento);
            dataVencimento.setDate(dataVencimento.getDate() + 1);
            dataVencimento.setHours(0, 0, 0, 0);
            const diffTime = dataVencimento - hoje;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays < 0) {
                card.classList.add('vencido');
            } else if (diffDays <= 3) {
                card.classList.add('vencendo-em-breve');
            }
        }
    }

    function createCardElement(contrato) {
        const card = document.createElement('div');
        card.classList.add('kanban-card');
        card.setAttribute('draggable', 'true');
        card.dataset.id = contrato.id;
        card.dataset.value = contrato.valor;

        // Agora chamamos a função centralizada para aplicar o estilo
        aplicarEstiloDeData(card, contrato);

        const dataFormatada = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(contrato.dataVencimento));
        card.innerHTML = `<h3>${contrato.titulo}</h3><p><strong>Cliente:</strong> ${contrato.cliente}</p><p><strong>Descrição:</strong> ${contrato.descricao}</p><p><strong>Vencimento:</strong> ${dataFormatada}</p><p><strong>Valor:</strong> R$ ${contrato.valor.toFixed(2).replace('.', ',')}</p><div class="card-actions"><button class="edit-btn">Editar</button><button class="delete-btn">Excluir</button></div>`;
        
        card.querySelector('.edit-btn').addEventListener('click', () => abrirModalEdicao(contrato));
        card.querySelector('.delete-btn').addEventListener('click', () => {
            if (confirm('Tem certeza que deseja excluir este contrato?')) {
                deletarContrato(contrato.id);
                card.remove();
                updateColumnTotals();
            }
        });

        addCardEventListeners(card);
        return card;
    }

    function carregarContratos() {
        const contratos = JSON.parse(localStorage.getItem('contratos')) || [];
        contratos.forEach(contrato => {
            const card = createCardElement(contrato);
            const column = document.getElementById(contrato.status);
            if (column) column.appendChild(card);
            else document.getElementById('to-do').appendChild(card);
        });
    }
    
    function updateColumnTotals() {
        kanbanColumns.forEach(column => {
            let total = 0;
            const cards = column.querySelectorAll('.kanban-card');
            cards.forEach(card => total += parseFloat(card.dataset.value));
            const totalElement = column.querySelector('.column-total');
            totalElement.textContent = `Total: R$ ${total.toFixed(2).replace('.', ',')}`;
        });
    }

    // FUNÇÃO addCardEventListeners ATUALIZADA
    function addCardEventListeners(card) {
        card.addEventListener('dragstart', () => card.classList.add('dragging'));
        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
            updateColumnTotals();

            const cardId = parseInt(card.dataset.id);
            const novaColunaId = card.parentElement.id;

            // 1. Atualiza o status no localStorage
            atualizarStatusContrato(cardId, novaColunaId);

            // 2. Busca o contrato atualizado do localStorage para ter a data correta
            const contratos = JSON.parse(localStorage.getItem('contratos')) || [];
            const contratoAtualizado = contratos.find(c => c.id === cardId);

            // 3. Reavalia e aplica o estilo visual correto imediatamente
            if (contratoAtualizado) {
                aplicarEstiloDeData(card, contratoAtualizado);
            }
        });
    }

    function getDragAfterElement(column, y) {
        const draggableElements = [...column.querySelectorAll('.kanban-card:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    kanbanColumns.forEach(column => {
        column.addEventListener('dragover', e => {
            e.preventDefault();
            const afterElement = getDragAfterElement(e.currentTarget, e.clientY);
            const dragging = document.querySelector('.dragging');
            if (dragging) {
                if (afterElement == null) {
                    e.currentTarget.appendChild(dragging);
                } else {
                    e.currentTarget.insertBefore(dragging, afterElement);
                }
            }
        });
    });
    
    carregarContratos();
    updateColumnTotals();
});
const formListar = document.getElementById('form-listar');
const resultado = document.getElementById('resultado');
const totalEsquemas = document.getElementById('total-esquemas');

// Função para atualizar o contador de esquemas
const atualizarContador = async () => {
  toggleLoading(true);
  try {
    const response = await fetch(`${API_URL}/contar`);
    const data = await response.json();
    totalEsquemas.textContent = data.total || 0;
  } catch (err) {
    console.error('Erro ao contar esquemas:', err);
    totalEsquemas.textContent = 'Erro';
  } finally {
    toggleLoading(false);
  }
};

formListar.addEventListener('submit', async function (event) {
  event.preventDefault();
  toggleLoading(true);

  const params = new URLSearchParams({
    marca: document.getElementById('marcaBusca').value,
    cv: document.getElementById('cvBusca').value,
    voltagem: document.getElementById('voltagemBusca').value,
    tensao: document.getElementById('tensaoBusca').value,
    tipoLigacao: document.getElementById('tipoLigacaoBusca').value,
    codigo: document.getElementById('codigoBusca').value // Novo campo
  });

  try {
    const response = await fetch(`${API_URL}/buscar?${params.toString()}`);
    const data = await response.json();

    resultado.innerHTML = '';

    if (data.length === 0) {
      resultado.innerHTML = '<p>Nenhum esquema encontrado.</p>';
      return;
    }

    data.forEach(esquema => {
      const div = document.createElement('div');
      div.classList.add('esquema-item');

      let arquivosHtml = '';
      if (esquema.arquivos && esquema.arquivos.length > 0) {
        arquivosHtml = '<p>Arquivos Adicionais:</p><ul>';
        esquema.arquivos.forEach((arquivo, index) => {
          const fileName = `Arquivo ${index + 1}${arquivo.endsWith('.pdf') ? ' (PDF)' : ' (Imagem)'}`;
          arquivosHtml += `<li><a href="${escapeHtml(urlSegura(arquivo))}" target="_blank" rel="noopener">${fileName}</a></li>`;
        });
        arquivosHtml += '</ul>';
      } else {
        arquivosHtml = '<p>Sem arquivos adicionais.</p>';
      }

      div.innerHTML = `
        <h3>Marca: ${escapeHtml(esquema.marca)}</h3>
        <p>CV: ${escapeHtml(esquema.cv)}</p>
        <p>Voltagem: ${escapeHtml(esquema.voltagem)}</p>
        <p>Tensão: ${escapeHtml(esquema.tensao)}</p>
        <p>Tipo de Ligação: ${escapeHtml(esquema.tipoLigacao)}</p>
        <p>Código: ${escapeHtml(esquema.codigo) || '---'}</p>
        <p class="observacoes">Observações: ${esquema.observacoes ? escapeHtml(esquema.observacoes).replace(/\n/g, '<br>') : '---'}</p>
        ${esquema.imagem ? `<img src="${escapeHtml(urlSegura(esquema.imagem))}" alt="Imagem do esquema" style="max-width: 100%; width: 300px;">` : '<p>Sem imagem</p>'}
        ${esquema.imagem ? `<br><a href="${escapeHtml(urlSegura(esquema.imagem))}" target="_blank" rel="noopener">🔎 Abrir / baixar imagem</a>` : ''}
        ${arquivosHtml}
        <button class="btn-editar" data-id="${escapeHtml(esquema._id)}">✏️ Editar</button>
        <button class="btn-deletar" data-id="${escapeHtml(esquema._id)}">🗑️ Deletar</button>
      `;

      resultado.appendChild(div);
    });

    document.querySelectorAll('.btn-editar').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        window.location.href = `index.html?id=${id}`;
      });
    });

    document.querySelectorAll('.btn-deletar').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        if (confirm('Tem certeza que deseja deletar este esquema?')) {
          toggleLoading(true);
          try {
            const deleteResponse = await fetchAutenticado(`${API_URL}/${id}`, {
              method: 'DELETE',
            });

            if (deleteResponse.ok) {
              alert('✅ Esquema deletado com sucesso!');
              formListar.dispatchEvent(new Event('submit'));
              atualizarContador();
            } else {
              alert('❌ Erro ao deletar esquema.');
            }
          } catch (err) {
            console.error('Erro ao deletar:', err);
            alert('❌ ' + (err.message === 'Senha não informada.' ? err.message : 'Erro de conexão com o servidor.'));
          } finally {
            toggleLoading(false);
          }
        }
      });
    });

    atualizarContador();

  } catch (err) {
    console.error('Erro ao buscar:', err);
    alert('❌ Erro ao buscar dados.');
  } finally {
    toggleLoading(false);
  }
});

document.addEventListener('DOMContentLoaded', atualizarContador);
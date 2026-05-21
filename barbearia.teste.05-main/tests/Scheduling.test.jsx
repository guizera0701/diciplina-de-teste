import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Scheduling from '../pages/Scheduling';
import axios from 'axios';

vi.mock('axios');

const renderWithRouter = (ui) => {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
};

describe('Tela de Agendamento', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('token', 'fake-token');
    vi.spyOn(axios, 'get').mockResolvedValue({
      data: [{ id: 1, name: 'Corte', price: 50, category: 'Cabelo', description: 'Corte detalhado' }]
    });
    vi.spyOn(axios, 'post').mockResolvedValue({ data: { message: 'Agendado' } });
  });

  // --- TESTES DE CENÁRIOS (Lógicos/Funcionais) ---
  describe('Cenários de Testes', () => {
    test('1. Sucesso no Agendamento', async () => {
      renderWithRouter(<Scheduling />);
      
      await waitFor(() => {
        expect(screen.getByText('Corte')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Corte'));
      fireEvent.change(screen.getByLabelText(/data/i), { target: { value: '2023-12-01' } });
      fireEvent.change(screen.getByLabelText(/horário/i), { target: { value: '14:00' } });
      
      fireEvent.submit(screen.getByRole('button', { name: /confirmar agendamento/i }).closest('form'));

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalled();
        expect(screen.getByText('Agendamento Confirmado!')).toBeInTheDocument();
      });
    });

    test('2. Erro sem selecionar dados', async () => {
      window.alert = vi.fn();
      renderWithRouter(<Scheduling />);
      
      await waitFor(() => {
        expect(screen.getByText('Corte')).toBeInTheDocument();
      });

      fireEvent.submit(screen.getByRole('button', { name: /confirmar agendamento/i }).closest('form'));

      expect(window.alert).toHaveBeenCalledWith('Preencha todos os campos');
    });

    test('3. Erro usuário não logado', async () => {
      localStorage.removeItem('token');
      window.alert = vi.fn();
      
      renderWithRouter(<Scheduling />);
      
      await waitFor(() => {
        expect(screen.getByText('Corte')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Corte'));
      fireEvent.change(screen.getByLabelText(/data/i), { target: { value: '2023-12-01' } });
      fireEvent.change(screen.getByLabelText(/horário/i), { target: { value: '14:00' } });
      
      fireEvent.submit(screen.getByRole('button', { name: /confirmar agendamento/i }).closest('form'));

      expect(window.alert).toHaveBeenCalledWith('Você precisa estar logado para agendar');
    });
  });

  // --- TESTES ESTRUTURAIS ---
  describe('Testes Estruturais', () => {
    test('1. Renderização da Tela (Interface)', async () => {
      renderWithRouter(<Scheduling />);
      
      // Textos informativos
      expect(screen.getByText('Agende sua Visita')).toBeInTheDocument();
      expect(screen.getByText(/1. Escolha o Serviço/i)).toBeInTheDocument();
      expect(screen.getByText(/2. Data e Horário/i)).toBeInTheDocument();

      // Campos de entrada (inputs)
      expect(screen.getByLabelText(/DATA/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/HORÁRIO/i)).toBeInTheDocument();

      // Botão
      expect(screen.getByRole('button', { name: /CONFIRMAR AGENDAMENTO/i })).toBeInTheDocument();
      
      // Exibição de dados recebidos (Serviços carregados do backend)
      await waitFor(() => {
        expect(screen.getByText('Corte')).toBeInTheDocument();
      });
    });

    test('2. Interação do Usuário (Eventos)', async () => {
      renderWithRouter(<Scheduling />);
      
      await waitFor(() => {
        expect(screen.getByText('Corte')).toBeInTheDocument();
      });

      // Clique no serviço
      fireEvent.click(screen.getByText('Corte'));
      
      // Preenchimento de inputs
      const dateInput = screen.getByLabelText(/DATA/i);
      fireEvent.change(dateInput, { target: { value: '2023-12-01' } });
      expect(dateInput.value).toBe('2023-12-01');

      const timeInput = screen.getByLabelText(/HORÁRIO/i);
      fireEvent.change(timeInput, { target: { value: '14:00' } });

      // Clique em botão de envio
      fireEvent.submit(screen.getByRole('button', { name: /CONFIRMAR AGENDAMENTO/i }).closest('form'));
      
      await waitFor(() => {
        expect(axios.post).toHaveBeenCalled();
      });
    });

    test('3. Estados da Aplicação (Loading, Dados Recebidos e Sucesso)', async () => {
      // Mock do POST com delay para testar estado de loading
      vi.spyOn(axios, 'post').mockImplementation(() => {
        return new Promise(resolve => setTimeout(() => resolve({ data: { message: 'Agendado' } }), 100));
      });

      renderWithRouter(<Scheduling />);
      
      await waitFor(() => {
        // Exibição de dados recebidos da API (Serviço renderizado)
        expect(screen.getByText('Corte')).toBeInTheDocument();
      });

      // Interação
      fireEvent.click(screen.getByText('Corte'));
      fireEvent.change(screen.getByLabelText(/DATA/i), { target: { value: '2023-12-01' } });
      fireEvent.change(screen.getByLabelText(/HORÁRIO/i), { target: { value: '14:00' } });
      
      // Submete form
      fireEvent.submit(screen.getByRole('button', { name: /CONFIRMAR AGENDAMENTO/i }).closest('form'));
      
      // Validar LOADING (estado da aplicação)
      expect(screen.getByRole('button', { name: /PROCESSANDO.../i })).toBeInTheDocument();

      // Validar SUCESSO
      await waitFor(() => {
        expect(screen.getByText('Agendamento Confirmado!')).toBeInTheDocument();
      });
    });
  });
});

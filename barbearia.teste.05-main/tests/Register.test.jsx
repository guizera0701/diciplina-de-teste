import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Register from '../pages/Register';
import axios from 'axios';

vi.mock('axios');

// Mock para testar navegação entre telas
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderWithRouter = (ui) => {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
};

describe('Tela de Cadastro', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // --- TESTES DE CENÁRIOS (Lógicos/Funcionais) ---
  describe('Cenários de Testes', () => {
    test('1. Sucesso no Cadastro', async () => {
      axios.post.mockResolvedValueOnce({ data: { message: 'Criado' } });
      window.alert = vi.fn();

      renderWithRouter(<Register />);
      
      fireEvent.change(screen.getByPlaceholderText(/nome completo/i), { target: { value: 'João Silva' } });
      fireEvent.change(screen.getByPlaceholderText(/e-mail/i), { target: { value: 'joao@teste.com' } });
      fireEvent.change(screen.getByPlaceholderText(/senha/i), { target: { value: '123456' } });
      
      fireEvent.submit(screen.getByRole('button', { name: /registrar/i }).closest('form'));

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalled();
        expect(window.alert).toHaveBeenCalledWith('Cadastro realizado! Faça login.');
      });
    });

    test('2. Tratamento de Erro de Cadastro', async () => {
      axios.post.mockRejectedValueOnce({
        response: { data: { message: 'E-mail já existe' } }
      });
      window.alert = vi.fn();

      renderWithRouter(<Register />);
      
      fireEvent.change(screen.getByPlaceholderText(/nome completo/i), { target: { value: 'João' } });
      fireEvent.change(screen.getByPlaceholderText(/e-mail/i), { target: { value: 'existe@teste.com' } });
      fireEvent.change(screen.getByPlaceholderText(/senha/i), { target: { value: '123' } });
      
      fireEvent.submit(screen.getByRole('button', { name: /registrar/i }).closest('form'));

      await waitFor(() => {
        expect(window.alert).toHaveBeenCalledWith('E-mail já existe');
      });
    });

    test('3. Validação de Campos', () => {
      renderWithRouter(<Register />);
      expect(screen.getByPlaceholderText(/nome completo/i)).toBeRequired();
      expect(screen.getByPlaceholderText(/e-mail/i)).toBeRequired();
      expect(screen.getByPlaceholderText(/senha/i)).toBeRequired();
    });
  });

  // --- TESTES ESTRUTURAIS ---
  describe('Testes Estruturais', () => {
    test('1. Renderização da Tela (Interface)', () => {
      renderWithRouter(<Register />);
      
      // Botão principal
      expect(screen.getByRole('button', { name: /registrar/i })).toBeInTheDocument();
      // Campos de entrada
      expect(screen.getByPlaceholderText(/nome completo/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/e-mail/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/senha/i)).toBeInTheDocument();
      // Textos informativos
      expect(screen.getByText(/CADASTRO/i)).toBeInTheDocument();
      expect(screen.getByText(/Já tem conta\?/i)).toBeInTheDocument();
    });

    test('2. Interação do Usuário (Eventos e Navegação)', async () => {
      axios.post.mockResolvedValueOnce({ data: { message: 'Criado' } });
      window.alert = vi.fn();
      renderWithRouter(<Register />);
      
      // Preenchimento de inputs
      const nameInput = screen.getByPlaceholderText(/nome completo/i);
      fireEvent.change(nameInput, { target: { value: 'Teste' } });
      expect(nameInput.value).toBe('Teste');

      fireEvent.change(screen.getByPlaceholderText(/e-mail/i), { target: { value: 't@t.com' } });
      fireEvent.change(screen.getByPlaceholderText(/senha/i), { target: { value: '123' } });

      // Clique em botão
      fireEvent.submit(screen.getByRole('button', { name: /registrar/i }).closest('form'));

      // Navegação entre telas (após sucesso vai pro login)
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/login');
      });
    });

    test('3. Estados da Aplicação (Mensagens de erro)', async () => {
      axios.post.mockRejectedValueOnce({ response: { data: { message: 'Erro no servidor' } } });
      window.alert = vi.fn();
      
      renderWithRouter(<Register />);
      fireEvent.change(screen.getByPlaceholderText(/nome completo/i), { target: { value: 'Teste' } });
      fireEvent.change(screen.getByPlaceholderText(/e-mail/i), { target: { value: 't@t.com' } });
      fireEvent.change(screen.getByPlaceholderText(/senha/i), { target: { value: '123' } });
      
      fireEvent.submit(screen.getByRole('button', { name: /registrar/i }).closest('form'));

      // Exibição de estado de erro (Alert de erro)
      await waitFor(() => {
        expect(window.alert).toHaveBeenCalledWith('Erro no servidor');
      });
    });
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Register from './Register';

const signUp = vi.fn();
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ signUp }),
}));

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<div>Dashboard</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Register page', () => {
  beforeEach(() => {
    signUp.mockReset();
  });

  it('submits name, email and password then redirects on success', async () => {
    signUp.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText('Name'), 'Ada Traveler');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(signUp).toHaveBeenCalledWith('ada@example.com', 'secret123', {
      name: 'Ada Traveler',
    });
    await waitFor(() =>
      expect(screen.getByText('Dashboard')).toBeInTheDocument(),
    );
  });

  it('shows an error message when sign up fails', async () => {
    signUp.mockRejectedValue(new Error('Email already registered'));
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText('Name'), 'Ada Traveler');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(
      await screen.findByText('Email already registered'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
  });
});

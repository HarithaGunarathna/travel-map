import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from './Login';

const signIn = vi.fn();
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ signIn }),
}));

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<div>Dashboard</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Login page', () => {
  beforeEach(() => {
    signIn.mockReset();
  });

  it('submits credentials and redirects on success', async () => {
    signIn.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Email'), 'traveler@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(signIn).toHaveBeenCalledWith('traveler@example.com', 'secret123');
    await waitFor(() =>
      expect(screen.getByText('Dashboard')).toBeInTheDocument(),
    );
  });

  it('shows an error message when sign in fails', async () => {
    signIn.mockRejectedValue(new Error('Invalid login credentials'));
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Email'), 'traveler@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByText('Invalid login credentials'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
  });

  it('shows a loading state while submitting', async () => {
    let resolveSignIn: () => void = () => {};
    signIn.mockReturnValue(
      new Promise<void>((resolve) => {
        resolveSignIn = resolve;
      }),
    );
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Email'), 'traveler@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      screen.getByRole('button', { name: 'Signing in…' }),
    ).toBeDisabled();

    // Resolve and let the redirect settle so no state update escapes act().
    resolveSignIn();
    await waitFor(() =>
      expect(screen.getByText('Dashboard')).toBeInTheDocument(),
    );
  });
});

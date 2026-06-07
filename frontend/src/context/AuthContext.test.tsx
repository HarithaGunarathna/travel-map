import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from './AuthContext';

const getSession = vi.fn();
const onAuthStateChange = vi.fn();
const signInWithPassword = vi.fn();
const signUp = vi.fn();
const signOut = vi.fn();
const unsubscribe = vi.fn();

vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: () => getSession(),
      onAuthStateChange: (cb: unknown) => onAuthStateChange(cb),
      signInWithPassword: (args: unknown) => signInWithPassword(args),
      signUp: (args: unknown) => signUp(args),
      signOut: () => signOut(),
    },
  },
}));

function Consumer() {
  const { user, loading, signIn, signUp: doSignUp, signOut: doSignOut } =
    useAuth();
  if (loading) return <p>loading</p>;
  return (
    <div>
      <span data-testid="email">{user?.email ?? 'anonymous'}</span>
      <button onClick={() => signIn('a@b.com', 'pw')}>signin</button>
      <button onClick={() => doSignUp('a@b.com', 'pw', { name: 'Ada' })}>
        signup
      </button>
      <button onClick={() => doSignOut()}>signout</button>
    </div>
  );
}

function renderProvider() {
  return render(
    <AuthProvider>
      <Consumer />
    </AuthProvider>,
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    getSession.mockReset();
    onAuthStateChange.mockReset();
    signInWithPassword.mockReset();
    signUp.mockReset();
    signOut.mockReset();
    unsubscribe.mockReset();

    onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe } },
    });
    signInWithPassword.mockResolvedValue({ error: null });
    signUp.mockResolvedValue({ error: null });
    signOut.mockResolvedValue({ error: null });
  });

  it('exposes the user from the initial session', async () => {
    getSession.mockResolvedValue({
      data: { session: { user: { email: 'traveler@example.com' } } },
    });

    renderProvider();

    expect(await screen.findByTestId('email')).toHaveTextContent(
      'traveler@example.com',
    );
    expect(onAuthStateChange).toHaveBeenCalled();
  });

  it('calls supabase signInWithPassword from signIn', async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    const user = userEvent.setup();
    renderProvider();
    await screen.findByText('anonymous');

    await user.click(screen.getByText('signin'));

    expect(signInWithPassword).toHaveBeenCalledWith({
      email: 'a@b.com',
      password: 'pw',
    });
  });

  it('passes the name as metadata from signUp', async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    const user = userEvent.setup();
    renderProvider();
    await screen.findByText('anonymous');

    await user.click(screen.getByText('signup'));

    expect(signUp).toHaveBeenCalledWith({
      email: 'a@b.com',
      password: 'pw',
      options: { data: { name: 'Ada' } },
    });
  });

  it('calls supabase signOut from signOut', async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    const user = userEvent.setup();
    renderProvider();
    await screen.findByText('anonymous');

    await user.click(screen.getByText('signout'));

    expect(signOut).toHaveBeenCalled();
  });
});

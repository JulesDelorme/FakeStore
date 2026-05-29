import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '@/context/AuthContext';

// Mock next/navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush }),
}));

// ── Helper component ──────────────────────────────────────────────────────────
function AuthConsumer() {
    const { user, loading, login, register, logout } = useAuth();
    if (loading) return <div>loading</div>;
    return (
        <div>
            <span data-testid="user">{user ? user.email : 'none'}</span>
            <span data-testid="role">{user?.role || ''}</span>
            <button onClick={() => login('user@test.com', 'pass123')}>login</button>
            <button onClick={() => register('Test', 'new@test.com', 'pass123')}>register</button>
            <button onClick={() => logout()}>logout</button>
        </div>
    );
}

function renderAuth() {
    return render(
        <AuthProvider>
            <AuthConsumer />
        </AuthProvider>
    );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('AuthContext', () => {
    beforeEach(() => {
        localStorage.clear();
        jest.clearAllMocks();
    });

    test('starts unauthenticated', async () => {
        renderAuth();
        await waitFor(() => expect(screen.queryByText('loading')).toBeNull());
        expect(screen.getByTestId('user').textContent).toBe('none');
    });

    test('hydrates user from localStorage on mount', async () => {
        localStorage.setItem('user', JSON.stringify({ id: 1, email: 'stored@test.com', name: 'Stored', role: 'USER', emailVerified: true }));
        renderAuth();
        await waitFor(() => expect(screen.queryByText('loading')).toBeNull());
        expect(screen.getByTestId('user').textContent).toBe('stored@test.com');
    });

    test('login stores user on successful response', async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ user: { id: 2, email: 'user@test.com', name: 'User', role: 'USER', emailVerified: true } }),
        });

        renderAuth();
        await waitFor(() => expect(screen.queryByText('loading')).toBeNull());
        await userEvent.click(screen.getByText('login'));

        await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('user@test.com'));
        expect(JSON.parse(localStorage.getItem('user')).email).toBe('user@test.com');
    });

    test('login returns false and leaves user null on error', async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: false,
            json: async () => ({ error: 'Invalid credentials' }),
        });

        renderAuth();
        await waitFor(() => expect(screen.queryByText('loading')).toBeNull());
        await userEvent.click(screen.getByText('login'));

        await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('none'));
    });

    test('register stores user on successful response', async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ user: { id: 3, email: 'new@test.com', name: 'Test', role: 'USER', emailVerified: false } }),
        });

        renderAuth();
        await waitFor(() => expect(screen.queryByText('loading')).toBeNull());
        await userEvent.click(screen.getByText('register'));

        await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('new@test.com'));
    });

    test('logout clears user, localStorage and redirects to /', async () => {
        localStorage.setItem('user', JSON.stringify({ id: 1, email: 'u@test.com', name: 'U', role: 'USER', emailVerified: true }));
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) });

        renderAuth();
        await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('u@test.com'));

        await userEvent.click(screen.getByText('logout'));

        await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('none'));
        expect(localStorage.getItem('user')).toBeNull();
        expect(mockPush).toHaveBeenCalledWith('/');
    });
});

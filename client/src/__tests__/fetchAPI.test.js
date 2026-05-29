import { fetchAPI } from '@/lib/api';

// Restore fetch after each test
beforeEach(() => {
    global.fetch = jest.fn();
});
afterEach(() => {
    jest.restoreAllMocks();
});

describe('fetchAPI', () => {
    test('returns parsed JSON on 200', async () => {
        global.fetch.mockResolvedValue({
            ok: true,
            json: async () => ({ id: 1, name: 'Test' }),
        });

        const data = await fetchAPI('/products/1');
        expect(data).toEqual({ id: 1, name: 'Test' });
        expect(global.fetch).toHaveBeenCalledWith(
            '/api/products/1',
            expect.objectContaining({ credentials: 'include' })
        );
    });

    test('throws with server error message on non-ok response', async () => {
        global.fetch.mockResolvedValue({
            ok: false,
            status: 404,
            json: async () => ({ error: 'Produit introuvable' }),
        });

        await expect(fetchAPI('/products/999')).rejects.toThrow('Produit introuvable');
    });

    test('thrown error has .status equal to HTTP status code', async () => {
        global.fetch.mockResolvedValue({
            ok: false,
            status: 401,
            json: async () => ({ error: 'Access denied' }),
        });

        try {
            await fetchAPI('/orders/1');
        } catch (err) {
            expect(err.status).toBe(401);
        }
    });

    test('falls back to "Erreur <status>" when body has no message', async () => {
        global.fetch.mockResolvedValue({
            ok: false,
            status: 500,
            json: async () => ({}),
        });

        await expect(fetchAPI('/broken')).rejects.toThrow('Erreur 500');
    });

    test('falls back gracefully when response body is not JSON', async () => {
        global.fetch.mockResolvedValue({
            ok: false,
            status: 503,
            json: async () => { throw new SyntaxError('not JSON'); },
        });

        await expect(fetchAPI('/broken')).rejects.toThrow('Erreur 503');
    });

    test('forwards Content-Type and credentials on every request', async () => {
        global.fetch.mockResolvedValue({
            ok: true,
            json: async () => ({}),
        });

        await fetchAPI('/products', { method: 'POST', body: '{}' });

        expect(global.fetch).toHaveBeenCalledWith(
            expect.any(String),
            expect.objectContaining({
                credentials: 'include',
                headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
            })
        );
    });
});

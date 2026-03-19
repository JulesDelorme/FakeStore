'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cart, setCart] = useState([]);

    // Load from local storage on mount
    useEffect(() => {
        const saved = localStorage.getItem('althea-cart');
        if (saved) {
            try { setCart(JSON.parse(saved)); } catch (e) { }
        }
    }, []);

    // Save to local storage on change
    useEffect(() => {
        localStorage.setItem('althea-cart', JSON.stringify(cart));
    }, [cart]);

    const addToCart = (product) => {
        setCart(current => {
            const existing = current.find(item => item.id === product.id);
            if (existing) {
                return current.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...current, { ...product, quantity: 1 }];
        });
    };

    const removeFromCart = (productId) => {
        setCart(current => current.filter(item => item.id !== productId));
    };

    const updateQuantity = (productId, qty) => {
        if (qty < 1) return;
        setCart(current => current.map(item =>
            item.id === productId ? { ...item, quantity: qty } : item
        ));
    };

    const clearCart = () => setCart([]);

    const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);

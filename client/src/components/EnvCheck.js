'use client';
import { useEffect } from 'react';
import { validateEnv } from '@/lib/env';

/** Invisible component — runs env validation once on the client at startup. */
export default function EnvCheck() {
    useEffect(() => { validateEnv(); }, []);
    return null;
}

'use client';
import { useEffect } from 'react';

/**
 * SpeechReader — lit à voix haute l'élément survolé ou focalisé
 * quand le mode accessible est actif (body.accessible-mode).
 * Utilise l'API Web Speech intégrée aux navigateurs (aucune dépendance).
 */

function getLabel(el) {
    // Priorité : aria-label > aria-labelledby > alt > title > textContent
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    const labelledBy = el.getAttribute('aria-labelledby');
    if (labelledBy) {
        const target = document.getElementById(labelledBy);
        if (target) return target.textContent.trim();
    }
    if (el.tagName === 'IMG' && el.getAttribute('alt')) return el.getAttribute('alt');
    if (el.getAttribute('title')) return el.getAttribute('title');
    // Pour les inputs : lire le label associé
    if ((el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') && el.id) {
        const label = document.querySelector(`label[for="${el.id}"]`);
        if (label) return label.textContent.trim() + (el.value ? `, valeur actuelle : ${el.value}` : '');
    }
    const text = el.textContent?.trim();
    return text && text.length < 200 ? text : null;
}

function speak(text) {
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'fr-FR';
    utt.rate = 1;
    utt.pitch = 1;
    window.speechSynthesis.speak(utt);
}

function stop() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
}

const SELECTORS = [
    'a', 'button', 'input', 'select', 'textarea',
    'label', 'h1', 'h2', 'h3', 'p', 'li',
    '[role="tab"]', '[role="button"]', '[role="alert"]',
    'img[alt]',
].join(', ');

export default function SpeechReader() {
    useEffect(() => {
        let enabled = document.body.classList.contains('accessible-mode');

        const handleEnter = (e) => {
            if (!document.body.classList.contains('accessible-mode')) return;
            const el = e.target.closest(SELECTORS);
            if (el) speak(getLabel(el));
        };

        const handleFocus = (e) => {
            if (!document.body.classList.contains('accessible-mode')) return;
            const el = e.target;
            if (el.matches(SELECTORS)) speak(getLabel(el));
        };

        const handleLeave = () => stop();

        // Observer pour détecter l'activation/désactivation du mode accessible
        const observer = new MutationObserver(() => {
            const isNowEnabled = document.body.classList.contains('accessible-mode');
            if (!isNowEnabled) stop();
        });
        observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

        document.addEventListener('mouseover', handleEnter);
        document.addEventListener('mouseout', handleLeave);
        document.addEventListener('focusin', handleFocus);

        return () => {
            observer.disconnect();
            document.removeEventListener('mouseover', handleEnter);
            document.removeEventListener('mouseout', handleLeave);
            document.removeEventListener('focusin', handleFocus);
            stop();
        };
    }, []);

    return null;
}

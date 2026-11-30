import '../mainstyle.css';
import '../styles/header.css';

import { useState, useEffect, useRef } from 'react';

import type { FormEvent } from 'react';

import { subscribeToUpdates, applyAvailableUpdate } from '../pwaUpdates';

import CharCard from './Card';
import BrandInitials from './BrandInitials';

import type { Card, RerollField } from '../models/Card';

import { characterTypes, generateCharacter, rerollCharacter } from '../characterGenerator';

import AppLogo from '../media/AppLogo.png';

const encounterPrompts: Record<string, string> = {
    Character: 'Who is that I see yonder?',
    Villain: 'What manner of darkness approaches?',
    Lackey: 'Whose bidding does this one serve?',
    Hero: 'Who shall rise to meet the hour?',
    Sidekick: 'Who might accompany us on our travels?'
};

export default function Main() {
    const [charType, setCharType] = useState<string>('Character');

    const [charList, setCharList] = useState<Card[]>([]);

    const [deletedCard, setDeletedCard] = useState<Card | null>(null);

    const nextId = useRef(0);

    const [updateAvailable, setUpdateAvailable] = useState(false);

    useEffect(() => {
        return subscribeToUpdates(setUpdateAvailable);
    }, []);

    useEffect(() => {
        if (updateAvailable && charList.length === 0 && deletedCard === null && navigator.onLine) {
            applyAvailableUpdate();
        }
    }, [updateAvailable, charList.length, deletedCard]);

    useEffect(() => {
        if (!deletedCard) return;

        const timeout = window.setTimeout(() => setDeletedCard(null), 10000);

        return () => window.clearTimeout(timeout);
    }, [deletedCard]);

    function generateNewChar(event: FormEvent) {
        event.preventDefault();

        const card = generateCharacter(nextId.current++, charType);

        setCharList(previous => [card, ...previous]);
    }

    function rerollField(cardId: number, field: RerollField) {
        const current = charList.find(card => card.id === cardId);

        if (!current) return;

        const replacement = rerollCharacter(current, field);

        setCharList(previous => previous.map(card => (card.id === cardId ? replacement : card)));
    }

    function deleteCharacter(cardId: number) {
        const card = charList.find(entry => entry.id === cardId);

        if (!card) return;

        setDeletedCard(card);

        setCharList(previous => previous.filter(entry => entry.id !== cardId));
    }

    function undoDelete() {
        if (!deletedCard) return;

        const restored = deletedCard;

        setCharList(previous => [...previous, restored].sort((a, b) => b.id - a.id));

        setDeletedCard(null);
    }

    return (
        <main className="main">
            <header className="encounter-header">
                <div className="brand-plaque">
                    <div className="brand-identity">
                        <img
                            src={AppLogo}
                            alt="Theatrical comedy and drama mask"
                            className="brand-logo"
                        />

                        <div className="brand-wordmark">
                            <h1 className="brand-title" aria-label="NPCinator">
                                <BrandInitials />
                                <span className="brand-suffix">inator</span>
                            </h1>

                            <p className="brand-tagline">Strangers in Fiction</p>
                        </div>
                    </div>
                </div>

                {updateAvailable && (charList.length > 0 || deletedCard !== null) && (
                    <button
                        type="button"
                        className="update-button"
                        onClick={applyAvailableUpdate}
                        title="Install the latest version of NPCinator"
                    >
                        Update available
                    </button>
                )}

                <form className="encounter-form" onSubmit={generateNewChar}>
                    <p className="encounter-prompt" aria-live="polite">
                        {encounterPrompts[charType] ?? encounterPrompts.Character}
                    </p>

                    <div className="encounter-controls">
                        <select
                            id="charlist"
                            className="encounter-select"
                            aria-label="Character type"
                            value={charType}
                            onChange={event => setCharType(event.target.value)}
                        >
                            {characterTypes.map(type => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>

                        <button type="submit" className="scry-button">
                            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                            <span>Scry</span>
                        </button>
                    </div>
                </form>
            </header>

            <div id="CardList" className="cardlist">
                {charList.length === 0 ? (
                    <p>Make a character by pressing the button</p>
                ) : (
                    charList.map(card => (
                        <CharCard
                            key={card.id}
                            char={card}
                            onReroll={field => rerollField(card.id, field)}
                            onDelete={() => deleteCharacter(card.id)}
                        />
                    ))
                )}
            </div>

            {deletedCard && (
                <div className="undo-notification">
                    <span role="status">
                        {deletedCard.firstName} {deletedCard.lastName} deleted.
                    </span>

                    <button type="button" onClick={undoDelete}>
                        Undo
                    </button>

                    <button
                        type="button"
                        className="undo-dismiss"
                        aria-label="Dismiss notification"
                        onClick={() => setDeletedCard(null)}
                    >
                        ×
                    </button>
                </div>
            )}
        </main>
    );
}

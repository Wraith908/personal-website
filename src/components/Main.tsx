import '../mainstyle.css';
import '../styles/header.css';

import { useState, useEffect, useRef } from 'react';

import type { FormEvent } from 'react';
import { applyAvailableUpdate } from '../pwaUpdates';
import { usePWAUpdates } from '../hooks/usePWAUpdates';

import CharCard from './Card';
import BrandInitials from './BrandInitials';
import { useScryMotion } from '../hooks/useScryMotion';
import type { Card, RerollField } from '../models/Card';
import { recordDiagnostic } from '../services/diagnostics';
import { useCollectionSession } from '../hooks/useCollectionSession';
import CollectionRecoveryNotice from './CollectionRecoveryNotice';
import { characterTypes, generateCharacter, rerollCharacter } from '../characterGenerator';

import AppLogo from '../media/AppLogo.png';

const encounterPrompts: Record<string, string> = {
    Character: 'Who is that I see yonder?',
    Villain: 'What manner of darkness approaches?',
    Lackey: 'Whose bidding does this one serve?',
    Hero: 'Who shall rise to meet the hour?',
    Sidekick: 'Who might accompany us on our travels?'
};

const rerollLabels: Record<RerollField, string> = {
    firstName: 'First name',
    lastName: 'Surname',
    genderPres: 'Gender',
    race: 'Ancestry',
    charClass: 'Class',
    background: 'Background',
    goal: 'Goal',
    challenge: 'Challenge',
    patron: 'Patron'
};

export default function Main() {
    const {
        charType,
        setCharType,
        charList,
        setCharList,
        deletedCard,
        setDeletedCard,
        nextId,
        storageWarning,
        saveCollection,
        conflict,
        resolveConflict,
        recoveryNotice,
        dismissRecoveryNotice
    } = useCollectionSession();

    const pwa = usePWAUpdates();
    const { beStill, setBeStill, systemReduced, motionEnabled } = useScryMotion();

    const [revealingIds, setRevealingIds] = useState<number[]>([]);
    const [banishingCards, setBanishingCards] = useState<Card[]>([]);
    const [announcement, setAnnouncement] = useState('');
    const [restoredCardId, setRestoredCardId] = useState<number | null>(null);

    if (!motionEnabled && revealingIds.length > 0) {
        setRevealingIds([]);
    }

    if (!motionEnabled && banishingCards.length > 0) {
        setBanishingCards([]);
    }

    const banishing = banishingCards.length > 0;

    useEffect(() => {
        if (!banishing) return;

        const timeout = window.setTimeout(() => {
            setBanishingCards([]);
        }, 1500);

        return () => window.clearTimeout(timeout);
    }, [banishing]);
    const scryButtonRef = useRef<HTMLButtonElement>(null);

    const undoButtonRef = useRef<HTMLButtonElement>(null);

    const pendingFocus = useRef<'undo' | 'scry' | number | null>(null);

    useEffect(() => {
        const target = pendingFocus.current;

        if (target === null) return;
        if (banishing) return;

        pendingFocus.current = null;

        if (target === 'undo') {
            undoButtonRef.current?.focus();
        } else if (target === 'scry') {
            scryButtonRef.current?.focus();
        } else {
            const button = document.getElementById(`npc-${target}-delete`);

            if (button) {
                button.focus();
            } else {
                scryButtonRef.current?.focus();
            }
        }
    }, [charList, deletedCard, banishing]);

    function generateNewChar(event: FormEvent) {
        event.preventDefault();

        if (conflict || banishing || pwa.applying) return;

        const card = generateCharacter(nextId.current++, charType);

        if (motionEnabled) {
            setRevealingIds(previous => [...previous, card.id]);
        }

        setCharList(previous => [card, ...previous]);

        setAnnouncement(`${card.charType} generated: ` + `${card.firstName} ${card.lastName}.`);
        scryButtonRef.current?.focus({
            preventScroll: true
        });
    }

    function finishReveal(cardId: number) {
        setRevealingIds(previous => previous.filter(id => id !== cardId));
    }

    function rerollField(cardId: number, field: RerollField) {
        if (conflict) return;
        const current = charList.find(card => card.id === cardId);

        if (!current) return;

        finishReveal(cardId);

        const replacement = rerollCharacter(current, field);

        setCharList(previous => previous.map(card => (card.id === cardId ? replacement : card)));

        const entry = replacement[field];

        const value = typeof entry === 'string' ? entry : entry.text;

        setAnnouncement(`${rerollLabels[field]} re-rolled: ${value}`);
    }

    function deleteCharacter(cardId: number) {
        if (conflict) return;
        const card = charList.find(entry => entry.id === cardId);

        if (!card) return;

        finishReveal(cardId);

        pendingFocus.current = 'undo';
        setRestoredCardId(null);

        setDeletedCard(card);

        setCharList(previous => previous.filter(entry => entry.id !== cardId));

        setAnnouncement(`${card.firstName} ${card.lastName} deleted. ` + 'Undo available.');
    }

    function undoDelete() {
        if (conflict) return;
        if (!deletedCard) return;

        const restored = deletedCard;

        pendingFocus.current = restored.id;
        setRestoredCardId(restored.id);
        setAnnouncement('');
        setCharList(previous => [...previous, restored].sort((a, b) => b.id - a.id));

        setDeletedCard(null);
    }

    function dismissUndo() {
        if (conflict) return;
        pendingFocus.current = 'scry';

        setDeletedCard(null);

        setAnnouncement('Undo dismissed.');
    }
    function banishAll() {
        if (conflict || banishing || pwa.applying || charList.length < 2) {
            return;
        }

        const count = charList.length;
        const recoveryPending = deletedCard !== null;

        const confirmation =
            `Banish all ${count} NPCs` +
            (recoveryPending ? ', plus the NPC awaiting Revivify' : '') +
            '? This cannot be undone.';

        if (!window.confirm(confirmation)) return;

        if (saveCollection() === 'conflict') return;

        pendingFocus.current = 'scry';

        scryButtonRef.current?.focus({
            preventScroll: true
        });

        setRevealingIds([]);

        if (motionEnabled) {
            setBanishingCards(charList);
        }

        setCharList([]);
        setDeletedCard(null);
        dismissRecoveryNotice();

        setAnnouncement('All NPCs banished.');

        recordDiagnostic('collection-banished', {
            cards: count,
            recoveryPending,
            nextId: nextId.current
        });
    }

    function finishBanish(cardId: number) {
        setBanishingCards(previous => previous.filter(card => card.id !== cardId));
    }

    function requestUpdate() {
        if (!pwa.online || pwa.applying || conflict || banishing) return;

        const result = saveCollection();

        if (result === 'conflict') return;

        if (
            result === 'unsaved' &&
            !window.confirm(
                'Session saving is unavailable. ' +
                    'Updating may clear your current characters. ' +
                    'Continue?'
            )
        ) {
            return;
        }

        void applyAvailableUpdate();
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
                <form className="encounter-form" onSubmit={generateNewChar}>
                    <div className="encounter-controls">
                        <p className="encounter-prompt" aria-live="polite">
                            {encounterPrompts[charType] ?? encounterPrompts.Character}
                        </p>

                        {charList.length >= 2 && (
                            <button
                                type="button"
                                className="banish-button"
                                onClick={banishAll}
                                disabled={Boolean(conflict) || banishing || pwa.applying}
                                title="Clear the entire NPC collection"
                            >
                                Banish All
                            </button>
                        )}

                        <select
                            id="charlist"
                            className="encounter-select"
                            aria-label="Character type"
                            value={charType}
                            disabled={Boolean(conflict) || banishing || pwa.applying}
                            onPointerDown={event => {
                                event.currentTarget.focus({
                                    preventScroll: true
                                });
                            }}
                            onChange={event => setCharType(event.target.value)}
                        >
                            {characterTypes.map(type => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            className="scry-button"
                            ref={scryButtonRef}
                            disabled={Boolean(conflict) || banishing || pwa.applying}
                            autoFocus
                        >
                            {' '}
                            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                            <span>Scry</span>
                        </button>

                        {deletedCard && (
                            <div className="undo-notification">
                                <button
                                    type="button"
                                    className="undo-button"
                                    ref={undoButtonRef}
                                    onClick={undoDelete}
                                    disabled={Boolean(conflict)}

                                    aria-label={`Revivify ${deletedCard.firstName} — undo deletion of ${deletedCard.firstName} ${deletedCard.lastName}`}
                                    title={`Undo deletion of ${deletedCard.firstName} ${deletedCard.lastName}`}
                                >
                                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                        <path d="M9 14 4 9l5-5" />
                                        <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
                                    </svg>
                                    <span>Revivify</span>
                                </button>

                                <span className="undo-name">{deletedCard.firstName}</span>

                                <button
                                    type="button"
                                    className="undo-dismiss"
                                    aria-label={`Dismiss recovery of ${deletedCard.firstName} ${deletedCard.lastName}`}
                                    onClick={dismissUndo}
                                    disabled={Boolean(conflict)}
                                >
                                    ×
                                </button>
                            </div>
                        )}
                        <label
                            className="motion-preference"
                            title={
                                systemReduced
                                    ? 'Reduced motion is enabled on your device'
                                    : 'Disable the scrying reveal animation'
                            }
                        >
                            <input
                                type="checkbox"
                                checked={beStill || systemReduced}
                                disabled={systemReduced}
                                onChange={event => setBeStill(event.target.checked)}
                                aria-label="Be still! Disable reveal animation"
                            />
                            <span>Be still!</span>
                        </label>
                    </div>
                </form>

                {pwa.available && (
                    <div className="update-notification">
                        <button
                            type="button"
                            className="update-button"
                            onClick={requestUpdate}
                            disabled={!pwa.online || pwa.applying || Boolean(conflict) || banishing}
                            title="Install the latest version of NPCinator"
                        >
                            {pwa.applying ? 'Updating…' : 'Update available'}
                        </button>

                        <p role="status">
                            {pwa.applying
                                ? pwa.message
                                : !pwa.online
                                  ? 'Reconnect to install the update.'
                                  : pwa.error ||
                                    'Install the update when you are ready. Copy important characters before updating.'}{' '}
                        </p>
                    </div>
                )}
            </header>

            <CollectionRecoveryNotice
                notice={recoveryNotice}
                conflict={conflict}
                currentCount={charList.length}
                currentRevivify={deletedCard !== null}
                currentFirstName={charList[0]?.firstName}
                currentRevivifyName={deletedCard?.firstName}
                onDismiss={dismissRecoveryNotice}
                onResolve={choice => {
                    setRevealingIds([]);
                    resolveConflict(choice);
                }}
            />

            {storageWarning && (
                <p className="storage-warning" role="status">
                    {storageWarning}
                </p>
            )}
            <div className="visually-hidden" role="status" aria-atomic="true" id="npc-announcement">
                {announcement}
            </div>

            <div id="CardList" className="cardlist">
                {charList.map(card => (
                    <CharCard
                        key={card.id}
                        char={card}
                        justRestored={restoredCardId === card.id}
                        onDeleteBlur={() => setRestoredCardId(null)}
                        mutationsDisabled={Boolean(conflict)}

                        reveal={motionEnabled && revealingIds.includes(card.id)}
                        onRevealComplete={() => finishReveal(card.id)}
                        onReroll={field => rerollField(card.id, field)}
                        onDelete={() => deleteCharacter(card.id)}
                    />
                ))}
                {banishingCards.map(card => (
                    <CharCard
                        key={card.id}
                        char={card}
                        mutationsDisabled
                        banishing
                        onRevealComplete={() => finishBanish(card.id)}
                        onReroll={() => {}}
                        onDelete={() => {}}
                    />
                ))}
            </div>
        </main>
    );
}

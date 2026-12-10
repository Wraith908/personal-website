import '../mainstyle.css';

import { useState, useEffect } from 'react';
import { patronPrefix } from '../patronSelection';
import ScryReveal from './ScryReveal';
import type { Card, RerollField } from '../models/Card';

import { cardReferences, cardToText } from '../models/Card';

interface CardProps {
    char: Card;
    onReroll: (field: RerollField) => void;
    onDelete: () => void;
    justRestored?: boolean;
    onDeleteBlur?: () => void;
    mutationsDisabled?: boolean;
    reveal?: boolean;
    banishing?: boolean;
    onRevealComplete?: () => void;
}

interface FieldProps {
    field: RerollField;
    label: string;
    value: string;
    punctuation?: string;
    onReroll: (field: RerollField) => void;
    disabled?: boolean;
}

function RerollableField({
    field,
    label,
    value,
    punctuation = '',
    onReroll,
    disabled = false
}: FieldProps) {
    const words = value.trim().split(/\s+/);
    const lastWord = words.pop() ?? '';
    const prefix = words.join(' ');

    const ending = /[.!?]$/.test(lastWord) ? '' : punctuation;

    return (
        <span className="rerollable-field">
            <span data-field={field}>
                {prefix && `${prefix} `}
                <span className="field-ending">
                    {lastWord}
                    {ending}
                    <button
                        type="button"
                        className="reroll-button"
                        aria-label={`Re-roll ${label}`}
                        title={`Re-roll ${label}`}
                        onClick={() => onReroll(field)}
                        disabled={disabled}
                    />
                </span>
            </span>
        </span>
    );
}

export default function CharCard({
    char,
    onReroll,
    onDelete,
    justRestored = false,
    onDeleteBlur,
    mutationsDisabled = false,
    reveal = false,
    banishing = false,
    onRevealComplete
}: CardProps) {
    const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

    useEffect(() => {
        if (copyStatus === 'idle') return;

        const timeout = window.setTimeout(() => setCopyStatus('idle'), 2500);

        return () => window.clearTimeout(timeout);
    }, [copyStatus]);

    async function copyCharacter() {
        try {
            await navigator.clipboard.writeText(cardToText(char));

            setCopyStatus('copied');
        } catch {
            setCopyStatus('error');
        }
    }

    function field(key: RerollField, label: string, value: string, punctuation = '') {
        return (
            <RerollableField
                field={key}
                label={label}
                value={value}
                punctuation={punctuation}
                onReroll={onReroll}
                disabled={mutationsDisabled}
            />
        );
    }

    return (
        <article
            className={`card${banishing ? ' card-banishing' : ''}`}
            aria-labelledby={`npc-${char.id}-name`}
            aria-hidden={banishing || undefined}
        >
            <header className="cardHeader">
                <h2
                    className="cardName"
                    id={`npc-${char.id}-name`}
                    aria-label={`${char.firstName} ${char.lastName}`}
                >
                    {' '}
                    {field('firstName', 'first name', char.firstName)}{' '}
                    {field('lastName', 'surname', char.lastName)}
                </h2>

                <div className="cardToolbar">
                    <span className="cardType">{char.charType}</span>

                    <div className="cardActions">
                        <button
                            type="button"

                            className={`card-action${copyStatus === 'copied' ? ' copy-success' : ''}`}
                            aria-label="Copy NPC"
                            title={copyStatus === 'copied' ? 'NPC copied' : 'Copy NPC'}
                            onClick={copyCharacter}
                            disabled={banishing}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                {copyStatus === 'copied' ? (
                                    <path d="M5 12L10 17L19 7" />
                                ) : (
                                    <>
                                        <rect x="8" y="8" width="12" height="12" rx="2" />
                                        <path d="M16 8V4H4V16H8" />
                                    </>
                                )}
                            </svg>
                        </button>

                        <button
                            type="button"
                            className="card-action delete-action"
                            id={`npc-${char.id}-delete`}
                            aria-label={
                                justRestored
                                    ? `Delete NPC. ${char.firstName} ${char.lastName} restored.`
                                    : 'Delete NPC'
                            }
                            title="Delete NPC"
                            onClick={onDelete}
                            onBlur={justRestored ? onDeleteBlur : undefined}

                            disabled={mutationsDisabled}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M3 6H21M9 6V3H15V6" />
                                <path d="M5 6L6 21H18L19 6" />
                                <path d="M10 10V17M14 10V17" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="copy-feedback" role="status">
                    {copyStatus === 'copied' && '✓ Copied'}
                    {copyStatus === 'error' && 'Copy failed. Select and copy the text manually.'}
                </div>
            </header>

            <p className="cardIdentity">
                {field('genderPres', 'gender', char.genderPres)}{' '}
                {field('race', 'ancestry', char.race.text)}
                {' and '}
                {field('charClass', 'class', char.charClass.text, '.')}
            </p>

            <p className="cardNarrative">
                {'They were '}
                {field('background', 'background', char.background.text, '.')}
                {' They are '}
                {field('goal', 'goal', char.goal.text, '.')}
                {' They '}
                {field('challenge', 'challenge', char.challenge.text, '.')}{' '}
                {patronPrefix(char.patron, char.charClass.text)}
                {field('patron', 'patron', char.patron.text, '.')}
            </p>

            <p className="cardReferences">References: {cardReferences(char)}</p>
            {(reveal || banishing) && onRevealComplete && (
                <ScryReveal
                    key={banishing ? 'banish' : 'reveal'}
                    reverse={banishing}
                    onComplete={onRevealComplete}
                />
            )}
        </article>
    );
}

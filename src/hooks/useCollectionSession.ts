import { useState, useLayoutEffect, useRef, useCallback } from 'react';

import type { Card } from '../models/Card';
import type { Collection } from '../models/Collection';

import { readLocalBackup, writeLocalBackup, backupsMatch } from '../services/collectionBackup';

import type { CollectionBackup, BackupWriteResult } from '../services/collectionBackup';

import { readCollectionRecovery, collectionsMatch } from '../services/collectionRecovery';

import { writeSessionCollection } from '../services/collectionStorage';

import { initialiseDiagnostics, recordDiagnostic } from '../services/diagnostics';

export type CollectionSaveResult = 'saved' | 'unsaved' | 'conflict';

export function useCollectionSession() {
    const [initial] = useState(readCollectionRecovery);

    const [charType, setCharType] = useState(initial.collection.charType);

    const [charList, setCharList] = useState<Card[]>(initial.collection.cards);

    const [deletedCard, setDeletedCard] = useState<Card | null>(initial.collection.deletedCard);

    const nextId = useRef(initial.collection.nextId);

    const expectedBackup = useRef<CollectionBackup | null>(initial.backup.backup);

    const backupWritable = useRef(initial.backupWritable);

    const [conflict, setConflict] = useState<CollectionBackup | null>(
        initial.status === 'conflict' ? initial.backup.backup : null
    );

    const [storageAvailable, setStorageAvailable] = useState(initial.sessionWritable);

    const [backupAvailable, setBackupAvailable] = useState(initial.backupWritable);

    const [backupWarning, setBackupWarning] = useState('');

    const [recoveryNotice, setRecoveryNotice] = useState(
        initial.status === 'recovered' &&
            (initial.collection.cards.length > 0 || initial.collection.deletedCard !== null)
            ? 'Your collection has been restored. ' +
                  `${initial.collection.cards.length} NPCs recovered` +
                  (initial.collection.deletedCard ? ', plus one awaiting Revivify.' : '.')
            : ''
    );

    const restorationRecorded = useRef(false);

    useLayoutEffect(() => {
        initialiseDiagnostics();

        if (restorationRecorded.current) return;

        restorationRecorded.current = true;

        recordDiagnostic('collection-restoration', {
            status: initial.session.status,
            cards: initial.collection.cards.length,
            recoveryPending: initial.collection.deletedCard !== null,
            nextId: initial.collection.nextId,
            savingBlocked: !initial.sessionWritable
        });

        recordDiagnostic('backup-restoration', {
            status: initial.status,
            backupStatus: initial.backup.status,
            cards: initial.collection.cards.length,
            recoveryPending: initial.collection.deletedCard !== null
        });
    }, [initial]);

    const saveCollection = useCallback((): CollectionSaveResult => {
        if (conflict) return 'conflict';

        let conflictDetected = false;

        const collection: Collection = {
            charType,
            cards: charList,
            deletedCard,
            nextId: nextId.current
        };

        let backupSaved = false;

        if (backupWritable.current) {
            const current = readLocalBackup();
            const expected = expectedBackup.current;

            const unchanged =
                current.status === 'restored' &&
                expected !== null &&
                backupsMatch(current.backup, expected) &&
                collectionsMatch(current.backup.collection, collection);

            let result: BackupWriteResult | 'unchanged';

            if (unchanged) {
                result = 'unchanged';
            } else {
                result = writeLocalBackup(collection, {
                    replaceExisting: expected !== null,
                    expectedBackup: expected,
                    allowEmpty: true,
                    onSaved: saved => {
                        expectedBackup.current = saved;
                    }
                });
            }

            backupSaved = result === 'saved' || result === 'unchanged';

            setBackupAvailable(backupSaved);

            recordDiagnostic('backup-save', {
                status: result,
                cards: collection.cards.length,
                recoveryPending: collection.deletedCard !== null,
                nextId: collection.nextId
            });

            if (result === 'protected') {
                const latest = readLocalBackup();

                backupWritable.current = false;

                if (latest.status === 'restored') {
                    conflictDetected = true;
                    setConflict(latest.backup);

                    recordDiagnostic('backup-conflict', {
                        cards: collection.cards.length,
                        savedCards: latest.backup.collection.cards.length
                    });
                } else {
                    setBackupWarning(
                        'The saved collection has changed or ' +
                            'cannot be read. It has not been overwritten.'
                    );
                }
            } else if (!backupSaved) {
                setBackupWarning('Durable collection saving is unavailable.');
            } else {
                setBackupWarning('');
            }
        }

        const sessionSaved = initial.sessionWritable && writeSessionCollection(collection);

        if (initial.sessionWritable) {
            recordDiagnostic('collection-save', {
                success: sessionSaved,
                cards: collection.cards.length,
                recoveryPending: collection.deletedCard !== null,
                nextId: collection.nextId
            });
        } else {
            recordDiagnostic('collection-save-blocked', {
                reason: initial.session.status,
                cards: collection.cards.length
            });
        }

        setStorageAvailable(sessionSaved);
        if (conflictDetected) return 'conflict';

        return sessionSaved || backupSaved ? 'saved' : 'unsaved';
    }, [charType, charList, deletedCard, conflict, initial]);

    useLayoutEffect(() => {
        saveCollection();
    }, [saveCollection]);
    function resolveConflict(choice: 'current' | 'saved') {
        if (!conflict) return;

        const latest = readLocalBackup();

        if (latest.status === 'unavailable') {
            setBackupWarning(
                'The saved collection is currently inaccessible. ' +
                    'Please try again. No collection has been replaced.'
            );

            return;
        }

        if (latest.status === 'restored' && !backupsMatch(latest.backup, conflict)) {
            setConflict(latest.backup);

            setBackupWarning(
                'The saved collection has changed. ' + 'Review its details before choosing again.'
            );

            return;
        }

        const currentCollection: Collection = {
            charType,
            cards: charList,
            deletedCard,
            nextId: nextId.current
        };

        if (choice === 'saved' && latest.status !== 'restored') {
            setBackupWarning(
                latest.status === 'invalid'
                    ? 'The saved collection is damaged. ' +
                          'Choose Keep current collection to replace it.'
                    : 'The saved collection no longer exists. ' +
                          'Choose Keep current collection to recreate it.'
            );

            return;
        }

        let collection = currentCollection;
        let confirmation: string;

        if (latest.status === 'invalid') {
            confirmation =
                'Discard the damaged backup and save ' + 'your current collection instead?';
        } else if (latest.status === 'empty') {
            confirmation =
                'The saved collection no longer exists. ' + 'Save your current collection instead?';
        } else if (choice === 'saved') {
            collection = latest.backup.collection;

            confirmation = 'Restore the saved collection and ' + 'discard your current collection?';
        } else {
            confirmation = 'Keep your current collection and ' + 'replace the saved collection?';
        }

        if (!window.confirm(confirmation)) return;

        const result = writeLocalBackup(collection, {
            replaceExisting: true,
            expectedBackup:
                latest.status === 'restored'
                    ? latest.backup
                    : latest.status === 'empty'
                      ? null
                      : undefined,
            expectedInvalidRaw: latest.status === 'invalid' ? latest.raw : undefined,
            allowEmpty: true,
            onSaved: saved => {
                expectedBackup.current = saved;
            }
        });

        if (result !== 'saved') {
            setBackupWarning(
                'The collection could not be saved safely. ' +
                    'Please try again. No collection has been ' +
                    'deliberately discarded.'
            );

            const updated = readLocalBackup();

            if (updated.status === 'restored') {
                setConflict(updated.backup);
            }

            return;
        }

        backupWritable.current = true;

        setCharType(collection.charType);
        setCharList(collection.cards);
        setDeletedCard(collection.deletedCard);

        nextId.current = collection.nextId;

        setBackupAvailable(true);
        setBackupWarning('');
        setConflict(null);

        setRecoveryNotice(
            choice === 'saved'
                ? 'Your saved collection has been restored.'
                : 'Your current collection has been retained.'
        );

        recordDiagnostic('backup-conflict-resolved', {
            choice,
            previousBackupStatus: latest.status,
            cards: collection.cards.length,
            recoveryPending: collection.deletedCard !== null
        });
    }

    let storageWarning = '';

    if (initial.session.status === 'invalid') {
        storageWarning =
            'The previous session could not be restored. ' +
            'Its stored data has been retained for recovery. ' +
            (backupAvailable
                ? 'Your current collection is saved separately.'
                : 'New characters will not be saved in this session.');
    } else if (!storageAvailable && !backupAvailable) {
        storageWarning =
            'Session saving is unavailable. ' +
            'Copy any characters you wish to keep ' +
            'before refreshing or closing NPCinator.';
    } else if (!storageAvailable) {
        storageWarning =
            'Session saving is unavailable. ' + 'Your collection is saved in the durable backup.';
    } else if (!backupAvailable && !conflict) {
        storageWarning =
            'Durable collection saving is unavailable. ' +
            'Your collection may not survive closing this tab.';
    }

    if (backupWarning) {
        storageWarning += (storageWarning ? ' ' : '') + backupWarning;
    }

    return {
        charType,
        setCharType,
        charList,
        setCharList,
        deletedCard,
        setDeletedCard,
        nextId,
        storageAvailable,
        storageWarning,
        saveCollection,
        conflict,
        resolveConflict,
        recoveryNotice,
        dismissRecoveryNotice: () => setRecoveryNotice('')
    };
}

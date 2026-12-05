import type { CollectionBackup } from '../services/collectionBackup';

interface CollectionRecoveryNoticeProps {
    notice: string;
    conflict: CollectionBackup | null;
    currentCount: number;
    currentRevivify: boolean;
    currentFirstName?: string;
    currentRevivifyName?: string;
    onDismiss: () => void;
    onResolve: (choice: 'current' | 'saved') => void;
}

function collectionReference(firstName?: string, revivifyName?: string): string {
    if (firstName) {
        return `Starting with ${firstName}`;
    }

    if (revivifyName) {
        return `${revivifyName} awaiting Revivify`;
    }

    return 'Empty collection';
}

export default function CollectionRecoveryNotice({
    notice,
    conflict,
    currentCount,
    currentRevivify,
    currentFirstName,
    currentRevivifyName,
    onDismiss,
    onResolve
}: CollectionRecoveryNoticeProps) {
    if (conflict) {
        const saved = conflict.collection;

        return (
            <section
                className="storage-warning collection-recovery"
                aria-labelledby="collection-conflict-heading"
            >
                <h2 id="collection-conflict-heading">Two collections await</h2>

                <p>
                    Your current collection differs from the saved collection. Neither will be
                    replaced without your confirmation.
                </p>

                <p>
                    Current collection: {currentCount} NPCs
                    {currentRevivify ? ', plus one awaiting Revivify' : ''}
                </p>

                <p>{collectionReference(currentFirstName, currentRevivifyName)}</p>

                <p>
                    Saved collection: {saved.cards.length} NPCs
                    {saved.deletedCard ? ', plus one awaiting Revivify' : ''}
                </p>

                <p>
                    {collectionReference(saved.cards[0]?.firstName, saved.deletedCard?.firstName)}
                </p>

                <p>Last saved: {new Date(conflict.savedAt).toLocaleString('en-AU')}</p>

                <div className="collection-recovery-actions">
                    <button
                        type="button"
                        className="update-button"
                        onClick={() => onResolve('current')}
                    >
                        Keep current collection
                    </button>

                    <button
                        type="button"
                        className="update-button"
                        onClick={() => onResolve('saved')}
                    >
                        Restore saved collection
                    </button>
                </div>
            </section>
        );
    }

    if (!notice) return null;

    return (
        <section className="storage-warning collection-recovery">
            <p role="status">{notice}</p>

            <button type="button" className="update-button" onClick={onDismiss}>
                Dismiss
            </button>
        </section>
    );
}

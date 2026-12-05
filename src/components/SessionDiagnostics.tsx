import { useState } from 'react';

import { clearDiagnostics, formatDiagnostics } from '../services/diagnostics';

export default function SessionDiagnostics() {
    const [report, setReport] = useState('');
    const [message, setMessage] = useState('');

    function refreshReport() {
        setReport(formatDiagnostics());
        setMessage('');
    }

    async function copyReport() {
        const latest = formatDiagnostics();

        setReport(latest);

        try {
            await navigator.clipboard.writeText(latest);

            setMessage('Diagnostics copied.');
        } catch {
            setMessage(
                'Unable to copy automatically. ' + 'Select and copy the diagnostic text instead.'
            );
        }
    }

    function clearReport() {
        if (
            !window.confirm(
                'Clear the local diagnostic history? ' + 'Your NPC collection will not be affected.'
            )
        ) {
            return;
        }

        if (clearDiagnostics()) {
            setReport(formatDiagnostics());
            setMessage('Diagnostic history cleared.');
        } else {
            setMessage('Unable to clear diagnostic history.');
        }
    }

    return (
        <details
            className="session-diagnostics"
            onToggle={event => {
                if (event.currentTarget.open) {
                    refreshReport();
                }
            }}
        >
            <summary>Session diagnostics</summary>

            <p>
                Local diagnostic history for troubleshooting application updates and collection
                restoration.
            </p>

            <textarea
                className="diagnostic-report"
                aria-label="Diagnostic history"
                value={report}
                readOnly
                rows={10}
                spellCheck={false}
            />

            <div className="diagnostic-controls">
                <button
                    type="button"
                    className="footer-update-button"
                    onClick={() => {
                        void copyReport();
                    }}
                >
                    Copy diagnostics
                </button>

                <button type="button" className="footer-update-button" onClick={refreshReport}>
                    Refresh
                </button>

                <button type="button" className="footer-update-button" onClick={clearReport}>
                    Clear diagnostics
                </button>
            </div>

            <p role="status">{message}</p>

            <p className="diagnostic-privacy">
                The latest 100 events are stored locally. No NPC content is recorded and diagnostic
                information is not transmitted.
            </p>
        </details>
    );
}

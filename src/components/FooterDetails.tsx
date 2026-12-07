import { usePWAUpdates } from '../hooks/usePWAUpdates';
import SessionDiagnostics from './SessionDiagnostics';
import { checkForUpdates } from '../pwaUpdates';

export default function FooterDetails() {
    const pwa = usePWAUpdates();
    return (
        <div className="footer-content">
            <p className="footer-brand">NPCinator · Strangers in Fiction</p>

            <p className="footer-tagline">D&D 5e character inspiration</p>

            <details className="footer-details">
                <summary>About & Credits</summary>

                <div className="footer-information">
                    <h2>About NPCinator</h2>
                    <p>
                        NPCinator is a free, independently developed character inspiration
                        application for tabletop role-playing adventures. Sourcebook references
                        encourage discovery and consultation of the original published material.
                    </p>
                    <h2>Copyright & Attribution</h2>
                    <p>
                        Original NPCinator material is copyright 2024–present by{' '}
                        <a href="https://www.linkedin.com/in/jacob-neilands-2748421b4/">
                            Jacob Neilands
                        </a>{' '}
                        and{' '}
                        <a href="https://www.linkedin.com/in/rolandneilands/">Roland Neilands</a>.
                    </p>
                    <p>
                        NPCinator is unofficial Fan Content permitted under the{' '}
                        <a href="https://company.wizards.com/en/legal/fancontentpolicy">
                            Fan Content Policy
                        </a>
                        . Not approved/endorsed by Wizards. Portions of the materials used are
                        property of Wizards of the Coast. © Wizards of the Coast LLC.
                    </p>
                    <p>
                        This work includes material taken from the System Reference Document 5.1
                        (“SRD 5.1”) by Wizards of the Coast LLC and available at{' '}
                        <a href="https://dnd.wizards.com/resources/systems-reference-document">
                            https://dnd.wizards.com/resources/systems-reference-document
                        </a>
                        . The SRD 5.1 is licensed under the Creative Commons Attribution 4.0
                        International License available at{' '}
                        <a href="https://creativecommons.org/licenses/by/4.0/legalcode">
                            https://creativecommons.org/licenses/by/4.0/legalcode
                        </a>
                        .
                    </p>
                    <p>Applicable SRD material is adapted for character inspiration.</p>
                    <p>
                        Cinzel and IM Fell English are licensed under the SIL Open Font License 1.1.
                        Romantique Initials is by Character. The original initial caps were designed
                        by Marwan Aridi.{' '}
                    </p>
                    <p>
                        Built with React and TypeScript. View the{' '}
                        <a href="https://github.com/Wraith908/personal-website">source code</a> and{' '}
                        <a href="https://github.com/Wraith908/personal-website/blob/main/docs/attribution.md">
                            content attribution and licensing
                        </a>{' '}
                        on GitHub.
                    </p>
                    <h2>Privacy & Offline Use</h2>
                    <p>
                        NPCs are generated on your device without sending character information to a
                        server. Your current collection is saved in browser session storage and
                        backed up in local browser storage. The saved collection can be restored
                        automatically after a refresh, application update or reopening NPCinator.
                        Browser storage is specific to your browser and device and may be removed
                        when website data is cleared.
                    </p>
                    <p>
                        NPCinator can work offline once its application files have been cached by
                        your browser.
                    </p>
                    {pwa.supported && (
                        <>
                            <h2>Application Updates</h2>

                            <p>
                                NPCinator automatically checks for new versions while connected to
                                the internet. Available updates can be installed when you are ready.
                            </p>

                            <button
                                type="button"
                                className="footer-update-button"
                                disabled={!pwa.ready || !pwa.online || pwa.checking || pwa.applying}
                                onClick={() => {
                                    void checkForUpdates(true);
                                }}
                            >
                                {pwa.checking ? 'Checking…' : 'Check for updates'}
                            </button>

                            <p role="status">
                                {!pwa.online
                                    ? 'Offline — update checks are paused.'
                                    : pwa.error || pwa.message}
                            </p>
                        </>
                    )}
                    <SessionDiagnostics />
                    <h2>Content Advisory</h2>{' '}
                    <p>
                        Generated characters may include references to death, difficult situations
                        and embarrassing circumstances for dramatic role-playing inspiration.
                    </p>
                    <p>
                        Similarities to real or fictional people are coincidental. Names are
                        generated using combinations of sounds, common names and historical
                        occupations.
                    </p>
                </div>
            </details>

            <p className="build-info">
                v{__APP_VERSION__} · Build {__BUILD_ID__} ·{' '}
                {new Date(__BUILD_DATE__).toLocaleDateString('en-AU', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                })}
            </p>
        </div>
    );
}

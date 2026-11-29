import '../mainstyle.css';

export default function FooterDetails() {
    return (
        <div>
            <p>
                Some information, such as class, race and patrons is copyright Wizards of the Coast
                and/or other authors. Such material is used with permission under the Community
                Content Agreement for Dungeon Masters Guild.
            </p>
            <p>
                All other original material in this{' '}
                <a href="https://github.com/Wraith908/personal-website">
                    D&D 5E NPC (Non Player Character) generator website built with React &
                    Typescript
                </a>{' '}
                is copyright 2024 by{' '}
                <a href="https://www.linkedin.com/in/jacob-neilands-2748421b4/">Jacob Neilands</a> &{' '}
                <a href="https://www.linkedin.com/in/rolandneilands/">Roland Neilands</a> and
                published under the Community Content Agreement for Dungeon Masters Guild.{' '}
            </p>
            <p>
                No private info is requested by this website or sent to our servers. NPCs are
                generated and stored locally on your device to enable offline use, until the browser
                session is closed or refreshed. This site may contain references to death, difficult
                situations and embarrassing conditions for the purposes of dramatic role-playing
                inspiration - by using this site you agree you are taking your own risk of offense
                to yourself and others.
            </p>
            <p>
                Any similarities in generated character names to real or imagined people is
                coincidental. Surnames are a list of historical job titles and common names, and
                first names are randomly alternating vowel and non-vowel sounds.
            </p>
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

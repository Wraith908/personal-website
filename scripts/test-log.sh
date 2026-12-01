#!/usr/bin/env bash

case "$1" in
    build)
        log="build.log"
        command="build"
        report="test-results/unit-results.json"
        ;;
    browser)
        log="browser.log"
        command="test:browser:build"
        report="test-results/browser-results.json"
        ;;
    compatibility)
        log="compatibility.log"
        command="test:browser"
        report="test-results/browser-results.json"
        ;;
    *)
        echo "Usage: test-log.sh build|browser|compatibility"
        exit 2
        ;;
esac

mkdir -p test-results
rm -f "$report"

echo "Running $command..."
echo "Detailed output: $log"

NO_COLOR=1 FORCE_COLOR=0 npm run "$command" > "$log" 2>&1
status=$?

node scripts/test-summary.mjs "$1" "$status" >> "$log" 2>&1

if [ "$status" -ne 0 ]; then
    tail -n 40 "$log"
else
    tail -n 12 "$log"
fi

exit "$status"
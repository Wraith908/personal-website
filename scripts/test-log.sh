#!/usr/bin/env bash

case "$1" in
    build)
        log="build.log"
        command="build"
        ;;
    browser)
        log="browser.log"
        command="test:browser:build"
        ;;
    compatibility)
        log="compatibility.log"
        command="test:browser"
        ;;
    *)
        echo "Usage: test-log.sh build|browser|compatibility"
        exit 2
        ;;
esac

NO_COLOR=1 FORCE_COLOR=0 npm run "$command" > "$log" 2>&1
status=$?

{
    echo
    echo "========================================"
    echo "FINAL TEST SUMMARY"
    echo "========================================"

    if [ "$1" = "build" ]; then
        awk '
            /^[[:space:]]*Tests[[:space:]]/ {
                for (i = 1; i <= NF; i++) {
                    if ($i == "passed") passed = $(i-1)
                    if ($i == "failed") failed = $(i-1)
                    if ($i == "skipped") skipped = $(i-1)
                }
                total = $NF
                gsub(/[()]/, "", total)
                found = 1
            }
            END {
                if (found) {
                    printf "Unit tests: %d of %d passed\n", passed, total
                    printf "Failed:     %d\n", failed
                    printf "Skipped:    %d\n", skipped
                } else {
                    print "Unit test totals unavailable"
                }
            }
        ' "$log"
    else
        awk '
            /^Running [0-9]+ tests?/ {
                total = $2
                found = 1
            }
            /^[[:space:]]*[0-9]+ passed/ {
                passed = $1
            }
            /^[[:space:]]*[0-9]+ failed/ {
                failed = $1
            }
            /^[[:space:]]*[0-9]+ skipped/ {
                skipped = $1
            }
            /^[[:space:]]*[0-9]+ flaky/ {
                flaky = $1
            }
            END {
                if (found) {
                    printf "Browser tests: %d of %d passed\n", passed, total
                    printf "Failed:        %d\n", failed
                    printf "Skipped:       %d\n", skipped
                    printf "Flaky:         %d\n", flaky
                    printf "Other:         %d\n", total-passed-failed-skipped-flaky
                } else {
                    print "Browser test totals unavailable"
                }
            }
        ' "$log"
    fi

    if [ "$status" -eq 0 ]; then
        echo "Result: PASS"
    else
        echo "Result: FAIL"
    fi

    echo "Exit code: $status"
    echo "========================================"
} >> "$log"

tail -n 12 "$log"

exit "$status"
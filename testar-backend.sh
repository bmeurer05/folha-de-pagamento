#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

case "$(uname -s)" in
    MINGW*|MSYS*|CYGWIN*)
        MSYS2_ARG_CONV_EXCL='*' exec cmd.exe /d /c testar-backend.cmd
        ;;
esac

if ! command -v mvn >/dev/null 2>&1; then
    printf '%s\n' 'Maven não encontrado. Instale o Maven e configure um JDK 17 ou superior.' >&2
    exit 1
fi

exec mvn -f backend/pom.xml test

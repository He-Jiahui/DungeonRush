#!/bin/sh
cd "$(dirname "$0")" || exit 1
./start-server.sh "$@" || { echo 'Press Return to close.'; read -r answer; exit 1; }

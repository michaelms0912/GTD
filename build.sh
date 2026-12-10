#!/bin/bash
# PROTOTYPE - NOT FOR PRODUCTION
# Compile src/*.ts into game.js. Run "npm install" once first. A build.local file can set NODE and TSC instead.
cd "$(dirname "$0")"
[ -f build.local ] && . ./build.local
"${NODE:-node}" "${TSC:-node_modules/typescript/lib/tsc.js}" -p .

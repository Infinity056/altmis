#!/bin/sh
# her yayından önce: önbellek için sürüm numarasını yenile
cd "$(dirname "$0")/docs"; V=$(date +%s); sed -i '' -E "s#\?v=[0-9]+#?v=$V#g" index.html motor.js; echo "v=$V"

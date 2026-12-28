#!/bin/bash
cd "$(dirname "$0")"; for i in 0 1; do (uv run -q --python 3.12 --with faster-whisper --with "av<16" --with numpy --with rapidfuzz python gbol.py $i 2 2>&1 | grep -v ctransl) & done; wait

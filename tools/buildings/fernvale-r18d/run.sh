set -e
python serve.py >server.log 2>&1 &
pid=$!
trap 'kill $pid 2>/dev/null || true' EXIT
sleep .6
node render.cjs "$@"

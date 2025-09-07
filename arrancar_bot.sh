
PORT=9071
echo "Arrancha el Bot Ataraxia Channel: -p $PORT"

start http://localhost:$PORT
echo "Por url: introduce ':$PORT', sin credenciales"

http-server -p $PORT


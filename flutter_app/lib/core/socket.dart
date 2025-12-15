import 'package:socket_io_client/socket_io_client.dart' as io

io.Socket createSocket(String url) {
  final socket = io.io(url, io.OptionBuilder().setTransports(['websocket']).enableAutoConnect().build())
  return socket
}

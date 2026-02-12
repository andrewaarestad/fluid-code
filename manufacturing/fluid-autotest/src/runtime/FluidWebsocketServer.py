import threading

from src.dependencies.websocket_server import WebsocketServer

class FluidWebsocketServer:

    @classmethod
    def start(self):

        print("Starting websocket server")


        threading.Thread(target=self.websocket_server_thread).start()




    @classmethod
    def websocket_server_thread(self):
        PORT = 9001
        self.server = WebsocketServer(PORT)
        self.server.set_fn_new_client(FluidWebsocketServer.new_client)
        self.server.set_fn_client_left(FluidWebsocketServer.client_left)
        self.server.set_fn_message_received(FluidWebsocketServer.message_received)
        self.server.run_forever()

    # Called for every client connecting (after handshake)
    @classmethod
    def new_client(self, client, server):
        print("New client connected and was given id %d" % client['id'])
        server.send_message_to_all("Hey all, a new client has joined us")

    # Called for every client disconnecting
    @classmethod
    def client_left(self, client, server):
        print("Client(%d) disconnected" % client['id'])

    # Called when a client sends a message
    @classmethod
    def message_received(self, client, server, message):
        if len(message) > 200:
            message = message[:200] + '..'
        print("Client(%d) said: %s" % (client['id'], message))

    @classmethod
    def sendState(self, stateJson):
        self.server.send_message_to_all(stateJson)
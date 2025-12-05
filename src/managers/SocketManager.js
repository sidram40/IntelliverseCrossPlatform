import socketIO from 'socket.io-client';

class SocketManager {

    userDetails = {}
    socket = socketIO;

    socketConnection(userDetails) {

        this.userDetails = userDetails

        this.socket = socketIO('wss://cts.cap-tek.com:8445', {
            transports: ['websocket'],
            jsonp: false,
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: 99999
        });

        if (this.socket.connected) {
            this.socket.disconnect()
        }

        this.socket.connect();

        this.socket.on('connect', () => {



            if (this.socket.connected) {

                const obj = {
                    token: this.userDetails.access_token,
                    email: this.userDetails.email
                }

                this.socket.emit("con", {
                    doc: obj
                });

            }
        });

        this.socket.on("reconnect", () => {


            if (this.socket.connected) {

                const obj = {
                    token: this.userDetails.access_token,
                    email: this.userDetails.email
                }

                this.socket.emit("con", {
                    doc: obj
                });

            }

        });

        this.socket.on("disconnect", () => {



        });

        this.socket.on("connect_error", () => {



        });

        return this.socket

    }

    sendChatMessage = (data) => {

        const obj = {
            token: this.userDetails.access_token,
            email: this.userDetails.email,
            time: Date.now(),
            group: data.group,
            message: data.message,
        };



        GlobalSocketManager.socket.emit("chat", {
            doc: obj
        });

    }

}

const GlobalSocketManager = new SocketManager();
export default GlobalSocketManager;
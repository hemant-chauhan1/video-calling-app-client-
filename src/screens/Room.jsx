import React, { useReducer, useRef, useState } from "react";
import { useEffect, useCallback } from 'react';
import { useSocket } from "../context/SocketProvider";
import peer from '../service/peer';

const RoomPage = () => {

    const socket = useSocket();

    const [remoteSocketId, setRemoteSocketId] = useState(null)
    const [myStream, setMyStream] = useState()
    const [remoteStream, setRemoteStream] = useState()

    const myVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);


    const handleUserJoined = useCallback(({ email, id }) => {
        console.log(`Email ${email} joined the room`)
        setRemoteSocketId(id);
    }, [])



    const handleCallUser = useCallback(async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
        const offer = await peer.getOffer();
        socket.emit('user:call', { to: remoteSocketId, offer })
        setMyStream(stream);
    }, [remoteSocketId, socket])


    const handleIncommingCall = useCallback(async ({ from, offer }) => {
        setRemoteSocketId(from);
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
        setMyStream(stream);
        const ans = await peer.getAnswer(offer);
        socket.emit('call:accepted', { to: from, ans });
    }, [socket]);



    const sendStream = useCallback(() => {
        for (const track of myStream.getTracks()) {
            peer.peer.addTrack(track, myStream);
        }
    }, [myStream]);


    const handleCallAccepted = useCallback(({ from, ans }) => {
        peer.setLocalDescription(ans);
        sendStream()
    }, [sendStream]);


    const handleNegoNeeded = useCallback(async () => {
        const offer = await peer.getOffer();
        socket.emit('peer:nego:needed', { offer, to: remoteSocketId });
    }, [socket, remoteSocketId]);

    const handleNegoNeedIncoming = useCallback(async ({ from, offer }) => {
        const ans = await peer.getAnswer(offer);
        socket.emit('peer:nego:done', { to: from, ans });
    }, [socket]);


    const handleNegoNeedFinal = useCallback(async ({ from, ans }) => {
        await peer.setLocalDescription(ans);
    }, []);



    useEffect(() => {
        peer.peer.addEventListener('negotiationneeded', handleNegoNeeded);

        return () => {
            peer.peer.removeEventListener('negotiationneeded', handleNegoNeeded);
        }

    }, [handleNegoNeeded]);

    useEffect(() => {
        peer.peer.addEventListener('track', async ev => {
            const remoteStream = ev.streams;
            setRemoteStream(remoteStream[0]);
        }
        )
    }, []);


    useEffect(() => {
        socket.on('user:joined', handleUserJoined);
        socket.on('incomming:call', handleIncommingCall);
        socket.on('call:accepted', handleCallAccepted);
        socket.on('peer:nego:needed', handleNegoNeedIncoming);
        socket.on('peer:nego:final', handleNegoNeedFinal);

        return () => {
            socket.off('user:joined', handleUserJoined)
            socket.off('incomming:call', handleIncommingCall)
            socket.off('call:accepted', handleCallAccepted)
            socket.off('peer:nego:needed', handleNegoNeedIncoming);
            socket.off('peer:nego:final', handleNegoNeedFinal);


        }

    }, [socket, handleUserJoined, handleIncommingCall, handleCallAccepted, handleNegoNeedIncoming, handleNegoNeedFinal])



    useEffect(() => {
        if (myVideoRef.current && myStream) {
            myVideoRef.current.srcObject = myStream;
        }
    }, [myStream])

    useEffect(() => {
        if (remoteVideoRef.current && remoteStream) {
            remoteVideoRef.current.srcObject = remoteStream;
        }
    }, [remoteStream])

    return (
        <div>
            <h1>Room Page</h1>
            <h4>{remoteSocketId ? 'Connected' : 'No one in the room'}</h4>
            {myStream && <button onClick={sendStream}> Send Stream</button>}

            {remoteSocketId && <button onClick={handleCallUser}>CALL</button>}
            {myStream && (
                <>
                    <h1>My Stream</h1>
                    <video
                        ref={myVideoRef}
                        autoPlay
                        muted
                        playsInline
                        height="200px"
                        width="300px"

                    />
                </>
            )
            }

            {remoteStream && (
                <>
                    <h1>Remote Stream</h1>
                    <video
                        ref={remoteVideoRef}
                        autoPlay
                        muted
                        playsInline
                        height="200px"
                        width="300px"

                    />
                </>
            )
            }


        </div>
    )
}

export default RoomPage;
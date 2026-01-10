import React, { useReducer, useRef, useState } from "react";
import { useEffect, useCallback } from 'react';
import { useSocket } from "../context/SocketProvider";
import peer from '../service/peer';

const RoomPage = () => {

    const socket = useSocket();

    const [remoteSocketId, setRemoteSocketId] = useState(null)
    const [myStream, setMyStream] = useState()

    const myVideoRef = useRef(null);


    const handleUserJoined = useCallback(({ email, id }) => {
        console.log(`Email ${email} joined the room`)
        setRemoteSocketId(id);
    }, [])



    const handleCallUser = useCallback(async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
        const offer = await peer.getOffer();
        socket.emit('user:call',{to:remoteSocketId, offer})
        setMyStream(stream);
    }, [remoteSocketId,socket])


    const handleIncommingCall = useCallback(async ({from,offer})=>{
        setRemoteSocketId(from);
        const stream = await navigator.mediaDevices.getUserMedia({audio:true,video:true});
        setMyStream(stream);
        const ans = await peer.getAnswer(offer);
        socket.emit('call:accepted', {to:from,ans});
    },[socket]);


    const handleCallAccepted = useCallback(({from,ans})=>{

    },[])


    useEffect(() => {
        socket.on('user:joined', handleUserJoined);
        socket.on('incomming:call',handleIncommingCall);
        socket.on('call:accepted', handleCallAccepted);

        return () => {
            socket.off('user:joined', handleUserJoined)
            socket.off('incomming:call',handleIncommingCall)
            socket.off('call:accepted', handleCallAccepted)
        }

    }, [socket, handleUserJoined,handleIncommingCall,handleCallAccepted])



    useEffect(()=>{
        if(myVideoRef.current && myStream){
            myVideoRef.current.srcObject = myStream;
        }
    },[myStream])

    return (
        <div>
            <h1>Room Page</h1>
            <h4>{remoteSocketId ? 'Connected' : 'No one in the room'}</h4>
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


        </div>
    )
}

export default RoomPage;
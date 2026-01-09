import React, { useCallback, useState } from "react";


const LobbyScreen = () => {
    const [email,setEmail] = useState("")
    const [room, setRoom] = useState("")

    const handleSubmitForm = useCallback((e)=>{
        e.preventDefault();
        console.log({email,room})
    })

    return (
        <div>
            <h1>Lobby Screen</h1>

            <form onSubmit={handleSubmitForm}>
                <label htmlFor="email">Email Id</label>
                <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)}  />
                <br/>
                <label htmlFor="room">Room Number</label>
                <input type="text" id="room" value={room} onChange={e => setRoom(e.target.value)}  />
                <br />
                <button>join</button>
            </form>

        </div>
    )
}

export default LobbyScreen
import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState, useEffect, useRef } from "react";
import {ScaleLoader} from "react-spinners";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080";

function ChatWindow() {
    const {prompt, setPrompt, setReply, currThreadId, setPrevChats, setNewChat} = useContext(MyContext);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const [error, setError] = useState("");
    const activeThread = useRef(currThreadId);

    useEffect(() => {
        activeThread.current = currThreadId;
        setError("");
    }, [currThreadId]);

    const getReply = async () => {
        const message = prompt.trim();
        if(!message || loading) return;
        const threadId = currThreadId;

        setLoading(true);
        setNewChat(false);
        setReply(null);
        setError("");
        setPrompt("");
        setPrevChats(chats => [...chats, {role: "user", content: message}]);

        try {
    const response = await fetch(`${API}/api/chat`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({message, threadId})
    });
            const res = await response.json();
            if(!response.ok) throw new Error(res.error);
            //ignore the reply here if the user has moved to another chat
            if(activeThread.current === threadId) {
                setPrevChats(chats => [...chats, {role: "assistant", content: res.reply}]);
                setReply(res.reply);
            }
        } catch(err) {
            console.log(err);
            if(activeThread.current === threadId) {
                setPrevChats(chats => chats.slice(0, -1));
                setPrompt(message);
                setError("Message not sent. Check the backend terminal and try again.");
            }
        }
        setLoading(false);
    }

    const handleProfileClick = () => {
        setIsOpen(!isOpen);
    }

    return (
        <div className="chatWindow">
            <div className="navbar">
                <span>SGPT <i className="fa-solid fa-chevron-down"></i></span>
                <div className="userIconDiv" onClick={handleProfileClick}>
                    <span className="userIcon"><i className="fa-solid fa-user"></i></span>
                </div>
            </div>
            {
                isOpen && 
                <div className="dropDown">
                    <div className="dropDownItem"><i className="fa-solid fa-gear"></i> Settings</div>
                    <div className="dropDownItem"><i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan</div>
                    <div className="dropDownItem"><i className="fa-solid fa-arrow-right-from-bracket"></i> Log out</div>
                </div>
            }
            <Chat></Chat>

            <ScaleLoader color="#fff" loading={loading}>
            </ScaleLoader>
            
            <div className="chatInput">
                {error && <p className="info" role="alert">{error}</p>}
                <div className="inputBox">
                    <input placeholder="Ask anything"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter'? getReply() : ''}
                    >
                           
                    </input>
                    <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
                </div>
                <p className="info">
                    SGPT can make mistakes. Check important info. See Cookie Preferences.
                </p>
            </div>
        </div>
    )
}

export default ChatWindow;
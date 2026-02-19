"use client";

import { useState, useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { sendMessage, getMessages } from "./actions";

interface Message {
    id: number;
    content: string;
    createdAt: Date;
    userId: number;
    user: { name: string };
}

interface ChatWindowProps {
    roomId: number;
    currentUserId: number;
}

export function ChatWindow({ roomId, currentUserId }: ChatWindowProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

    // Poll for messages every 2 seconds
    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const msgs = await getMessages(roomId);
                // Simple de-dupe or just replace (React handles diffing)
                setMessages(msgs);
            } catch (error) {
                console.error("Failed to fetch messages", error);
            }
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 2000);
        return () => clearInterval(interval);
    }, [roomId]);

    // Handle scroll events to determine if we should auto-scroll
    const handleScroll = () => {
        if (!scrollRef.current) return;
        const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
        // If user is within 100px of the bottom, enable auto-scroll
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
        setShouldAutoScroll(isNearBottom);
    };

    // Auto-scroll to bottom if allowed
    useEffect(() => {
        if (shouldAutoScroll && scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, shouldAutoScroll]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || isSending) return;

        setIsSending(true);
        const content = newMessage;
        setNewMessage(""); // Optimistic clear
        setShouldAutoScroll(true); // Force scroll on own message

        // Optimistic update
        const optimisticMsg: Message = {
            id: Date.now(), // Temp ID
            content,
            createdAt: new Date(),
            userId: currentUserId,
            user: { name: "Me" } // Placeholder
        };
        setMessages(prev => [...prev, optimisticMsg]);

        const result = await sendMessage(roomId, content);

        if (result.success && result.message) {
            // Replace optimistic with real (or just let poll catch it)
            // For now, let poll catch or replace if ID matches (complex with temp ID)
            // We'll just fetch immediately to align state
            const msgs = await getMessages(roomId);
            setMessages(msgs);
        }

        setIsSending(false);
    };

    return (
        <div className="flex flex-col h-[500px] border border-border rounded-xl bg-card overflow-hidden">
            <div className="p-4 border-b border-border bg-muted/50 flex justify-between items-center">
                <h3 className="font-semibold text-foreground">Room Chat</h3>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    Live
                </span>
            </div>

            <div
                className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
                ref={scrollRef}
                onScroll={handleScroll}
            >
                {messages.length === 0 && (
                    <div className="text-center text-muted-foreground py-10 opacity-50">
                        No messages yet. Start the conversation!
                    </div>
                )}

                {messages.map((msg) => {
                    const isMe = msg.userId === currentUserId;
                    return (
                        <div
                            key={msg.id}
                            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`max-w-[80%] rounded-lg px-4 py-2 text-sm shadow-sm ${isMe
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted text-muted-foreground"
                                    }`}
                            >
                                {!isMe && (
                                    <p className="text-xs font-semibold mb-1 opacity-70">
                                        {msg.user.name}
                                    </p>
                                )}
                                <p className="leading-relaxed">{msg.content}</p>
                                <p className="text-[10px] opacity-70 mt-1 text-right">
                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-border bg-background flex gap-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                />
                <button
                    type="submit"
                    disabled={!newMessage.trim() || isSending}
                    className="p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-sm"
                >
                    <Send className="h-5 w-5" />
                </button>
            </form>
        </div>
    );
}

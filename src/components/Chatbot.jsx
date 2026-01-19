import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import apiService from '../services/api';

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isBotTyping, setIsBotTyping] = useState(false);
    const [user, setUser] = useState(null);
    const [isRegistering, setIsRegistering] = useState(false);
    const [registrationForm, setRegistrationForm] = useState({ name: '', email: '' });
    const [error, setError] = useState(null);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Load user from localStorage on mount
    useEffect(() => {
        const savedUser = localStorage.getItem('chatbot_user');
        if (savedUser) {
            try {
                const userData = JSON.parse(savedUser);
                setUser(userData);
                loadMessages(userData.id);
            } catch (error) {
                console.error('Error loading user from localStorage:', error);
                localStorage.removeItem('chatbot_user');
            }
        }
    }, []);

    // Load previous messages
    const loadMessages = async (userId) => {
        try {
            const response = await apiService.getUserMessages(userId);
            if (response.success && response.messages) {
                const formattedMessages = response.messages.map(msg => ({
                    id: msg.id,
                    text: msg.message,
                    sender: msg.sender,
                    timestamp: new Date(msg.created_at)
                }));
                setMessages(formattedMessages);
            }
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    };

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Handle user registration
    const handleRegister = async (e) => {
        e?.preventDefault();
        if (!registrationForm.name.trim() || !registrationForm.email.trim()) {
            setError('Please enter both name and email');
            return;
        }

        setIsRegistering(true);
        setError(null);

        try {
            const response = await apiService.registerUser(
                registrationForm.name.trim(),
                registrationForm.email.trim()
            );

            if (response.success && response.user) {
                const userData = {
                    id: response.user.id,
                    name: response.user.name,
                    email: response.user.email,
                    session_id: response.user.session_id
                };
                setUser(userData);
                localStorage.setItem('chatbot_user', JSON.stringify(userData));
                setMessages([
                    {
                        id: 1,
                        text: `Hi ${userData.name}! How can I help you today?`,
                        sender: 'bot',
                        timestamp: new Date()
                    }
                ]);
                setRegistrationForm({ name: '', email: '' });
            }
        } catch (error) {
            setError(error.message || 'Failed to register. Please try again.');
            console.error('Registration error:', error);
        } finally {
            setIsRegistering(false);
        }
    };

    // Handle sending messages
    const handleSend = async () => {
        const trimmed = inputValue.trim();
        if (!trimmed || isBotTyping || !user) return;

        const userMessage = {
            id: Date.now(),
            text: trimmed,
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        inputRef.current?.focus();
        setIsBotTyping(true);
        setError(null);

        try {
            const response = await apiService.sendChatMessage(user.id, trimmed);

            if (response.success) {
                const botMessage = {
                    id: response.botMessage.id,
                    text: response.botMessage.message,
                    sender: 'bot',
                    timestamp: new Date(response.botMessage.created_at)
                };
                setMessages(prev => [...prev, botMessage]);
            } else {
                throw new Error(response.message || 'Failed to get response');
            }
        } catch (error) {
            setError(error.message || 'Failed to send message. Please try again.');
            const errorMessage = {
                id: Date.now() + 1,
                text: "Sorry, I'm having trouble connecting. Please try again.",
                sender: 'bot',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
            console.error('Error sending message:', error);
        } finally {
            setIsBotTyping(false);
            inputRef.current?.focus();
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (user) {
                handleSend();
            } else {
                handleRegister();
            }
        }
    };

    const isSendDisabled = !inputValue.trim() || isBotTyping || !user;

    return (
        <div className="fixed bottom-6 right-6 z-50">

            {isOpen && (
                <div className="mb-4 w-96 h-[500px] bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">

                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                                <MessageCircle className="text-blue-600" size={24} />
                            </div>
                            <div>
                                <h3 className="font-semibold">Chat Support</h3>
                                <p className="text-xs text-blue-100">
                                    {user ? `Hello, ${user.name}` : "We're here to help"}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="hover:bg-blue-800 rounded-full p-1 transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Registration Form or Messages Area */}
                    {!user ? (
                        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex items-center justify-center">
                            <div className="w-full max-w-sm">
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                        Welcome! Let's get started
                                    </h3>
                                    <form onSubmit={handleRegister} className="space-y-4">
                                        <div>
                                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                                                Name
                                            </label>
                                            <input
                                                type="text"
                                                id="name"
                                                value={registrationForm.name}
                                                onChange={(e) => setRegistrationForm(prev => ({ ...prev, name: e.target.value }))}
                                                placeholder="Enter your name"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                                Email
                                            </label>
                                            <input
                                                type="email"
                                                id="email"
                                                value={registrationForm.email}
                                                onChange={(e) => setRegistrationForm(prev => ({ ...prev, email: e.target.value }))}
                                                placeholder="Enter your email"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                                required
                                            />
                                        </div>
                                        {error && (
                                            <div className="text-red-600 text-sm bg-red-50 p-2 rounded">
                                                {error}
                                            </div>
                                        )}
                                        <button
                                            type="submit"
                                            disabled={isRegistering}
                                            className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${isRegistering
                                                ? 'bg-blue-300 text-white cursor-not-allowed'
                                                : 'bg-blue-600 text-white hover:bg-blue-700'
                                                }`}
                                        >
                                            {isRegistering ? 'Registering...' : 'Start Chatting'}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Messages Area */}
                            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                                {messages.length === 0 && (
                                    <div className="text-center text-gray-500 mt-4">
                                        <p>Start a conversation!</p>
                                    </div>
                                )}
                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`mb-4 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className="max-w-xs">
                                            <div
                                                className={`px-4 py-2 rounded-lg ${msg.sender === 'user'
                                                    ? 'bg-blue-600 text-white rounded-br-none'
                                                    : 'bg-white text-gray-800 shadow rounded-bl-none'
                                                    }`}
                                            >
                                                {msg.text}
                                            </div>
                                            {!!msg.timestamp && (
                                                <div
                                                    className={`mt-1 text-[10px] ${msg.sender === 'user' ? 'text-right text-gray-200' : 'text-left text-gray-400'}`}
                                                >
                                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {isBotTyping && (
                                    <div className="mb-4 flex justify-start">
                                        <div className="max-w-xs">
                                            <div className="px-4 py-2 rounded-lg bg-white text-gray-800 shadow rounded-bl-none">
                                                <span className="text-gray-500">Typing...</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {error && (
                                    <div className="mb-2 text-red-600 text-sm bg-red-50 p-2 rounded">
                                        {error}
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area */}
                            <div className="p-4 bg-white border-t border-gray-200">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        ref={inputRef}
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder="Type your message..."
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-blue-500"
                                    />
                                    <button
                                        onClick={handleSend}
                                        disabled={isSendDisabled}
                                        className={`p-2 rounded-full transition-colors ${isSendDisabled
                                            ? 'bg-blue-300 text-white cursor-not-allowed'
                                            : 'bg-blue-600 text-white hover:bg-blue-700'
                                            }`}
                                    >
                                        <Send size={20} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}

                </div>
            )}

            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="bg-gradient-to-br from-blue-600 to-blue-700 text-white w-16 h-16 rounded-full shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-110 flex items-center justify-center relative"
                >
                    <Bot size={28} className="relative z-10" />
                    <div className="absolute inset-0 rounded-full bg-white opacity-20 animate-pulse"></div>
                </button>
            )}
        </div>
    );
}
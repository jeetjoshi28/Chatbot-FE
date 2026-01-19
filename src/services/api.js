const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

class ApiService {
    /**
     * Register or login user
     * @param {string} name - User's name
     * @param {string} email - User's email
     * @returns {Promise<Object>} User object with id, name, email, and session_id
     */
    async registerUser(name, email) {
        try {
            const response = await fetch(`${API_BASE_URL}/users/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to register user');
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error registering user:', error);
            throw error;
        }
    }

    /**
     * Get user by session ID
     * @param {string} sessionId - User's session ID
     * @returns {Promise<Object>} User object
     */
    async getUserBySession(sessionId) {
        try {
            const response = await fetch(`${API_BASE_URL}/users/session/${sessionId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to get user');
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error getting user:', error);
            throw error;
        }
    }

    /**
     * Send a chat message and get bot response
     * @param {number} userId - User's ID
     * @param {string} message - User's message
     * @returns {Promise<Object>} Object containing userMessage and botMessage
     */
    async sendChatMessage(userId, message) {
        try {
            const response = await fetch(`${API_BASE_URL}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ user_id: userId, message }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to send message');
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error sending chat message:', error);
            throw error;
        }
    }

    /**
     * Get all messages for a user
     * @param {number} userId - User's ID
     * @returns {Promise<Array>} Array of messages
     */
    async getUserMessages(userId) {
        try {
            const response = await fetch(`${API_BASE_URL}/messages/${userId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to get messages');
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error getting messages:', error);
            throw error;
        }
    }
}

export default new ApiService();


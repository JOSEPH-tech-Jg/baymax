import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { BaymaxChatProps } from '@types/index';

/**
 * BaymaxChat Component
 * Conversation interface for interacting with Baymax AI
 */
export const BaymaxChat: React.FC<BaymaxChatProps> = ({
  conversations,
  isListening,
  isSpeaking,
  onSendMessage,
  onStartListening,
  onStopListening,
}) => {
  const [message, setMessage] = React.useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations]);

  const handleSendMessage = () => {
    if (message.trim()) {
      onSendMessage(message);
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col h-full bg-white rounded-lg shadow-lg border-2 border-blue-200"
    >
      {/* Header */}
      <div className="p-4 border-b-2 border-blue-200 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-800">BAYMAX COMPANION</h3>
          <p className="text-xs text-gray-500">Healthcare & Emotional Support</p>
        </div>
        <motion.div
          animate={{ scale: [1, 1.2] }}
          transition={{ duration: 0.6, repeat: Infinity }}
          className="w-3 h-3 bg-blue-500 rounded-full"
        />
      </div>

      {/* Conversation Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {conversations.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-full flex items-center justify-center text-center text-gray-400"
          >
            <div>
              <div className="text-4xl mb-2">💬</div>
              <p>Start a conversation with Baymax</p>
              <p className="text-sm">Use voice or text input</p>
            </div>
          </motion.div>
        ) : (
          conversations.map((conv, index) => (
            <motion.div
              key={conv.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              {/* User Message */}
              <div className="flex justify-end">
                <div className="max-w-xs px-4 py-2 bg-blue-500 text-white rounded-lg rounded-tr-none">
                  <p className="text-sm">{conv.userMessage}</p>
                </div>
              </div>

              {/* Baymax Response */}
              <div className="flex justify-start">
                <div className="max-w-xs px-4 py-2 bg-gray-200 text-gray-800 rounded-lg rounded-tl-none">
                  <p className="text-sm">{conv.baymaxResponse}</p>
                  {conv.emotion && (
                    <p className="text-xs text-gray-600 mt-1">
                      Emotion: <span className="font-semibold">{conv.emotion.emotion}</span>
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t-2 border-blue-200 space-y-3">
        {/* Status Indicators */}
        <div className="flex items-center gap-2 text-xs text-gray-600">
          {isListening && (
            <motion.span
              animate={{ opacity: [0.5, 1] }}
              className="inline-flex items-center gap-1"
            >
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              Listening...
            </motion.span>
          )}
          {isSpeaking && (
            <motion.span
              animate={{ opacity: [0.5, 1] }}
              className="inline-flex items-center gap-1"
            >
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Speaking...
            </motion.span>
          )}
        </div>

        {/* Text Input */}
        <div className="flex gap-2">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 p-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
            rows={2}
            disabled={isListening}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSendMessage}
            disabled={!message.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 disabled:opacity-50"
          >
            Send
          </motion.button>
        </div>

        {/* Voice Control Buttons */}
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={isListening ? onStopListening : onStartListening}
            className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
              isListening
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-green-500 text-white hover:bg-green-600'
            }`}
          >
            {isListening ? '🎤 Stop' : '🎤 Speak'}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setMessage('')}
            className="flex-1 py-2 bg-gray-300 text-gray-800 rounded-lg font-semibold hover:bg-gray-400"
          >
            Clear
          </motion.button>
        </div>

        <p className="text-xs text-center text-gray-500">
          I'm here to support your health and wellbeing
        </p>
      </div>
    </motion.div>
  );
};

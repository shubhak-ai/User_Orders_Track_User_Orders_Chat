/**
 * Order Chat Screen
 * User ↔ Delivery Partner real-time chat interface
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  getOrCreateChat,
  OrderChatSocket,
  ChatMessage,
  ChatParticipant,
  WsChatEvent,
} from '../services/orderChatService';

export default function OrderChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const orderId = params.orderId as string;

  // State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [participant, setParticipant] = useState<ChatParticipant | null>(null);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isOnline, setIsOnline] = useState(false);

  // Refs
  const flatListRef = useRef<FlatList>(null);
  const socketRef = useRef<OrderChatSocket | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load chat on mount
  useEffect(() => {
    loadChat();
    setupWebSocket();

    return () => {
      cleanup();
    };
  }, [orderId]);

  // Load chat data
  const loadChat = async () => {
    try {
      setLoading(true);
      const response = await getOrCreateChat(orderId);

      setMessages(response.data.messages);
      setParticipant(response.data.participant);
      setIsOnline(response.data.participant?.status === 'online');

      // Scroll to bottom
      setTimeout(() => scrollToBottom(), 100);
    } catch (error: any) {
      console.error('Failed to load chat:', error);
      Alert.alert('Error', error.message || 'Failed to load chat');
    } finally {
      setLoading(false);
    }
  };

  // Setup WebSocket connection
  const setupWebSocket = async () => {
    try {
      const socket = new OrderChatSocket();
      await socket.connect(orderId);
      socketRef.current = socket;

      // Handle incoming messages
      socket.on('message_new', handleNewMessage);
      socket.on('participant_typing', handleParticipantTyping);
      socket.on('participant_online', handleParticipantOnline);
      socket.on('participant_offline', handleParticipantOffline);
      socket.on('error', handleSocketError);
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
    }
  };

  // Cleanup
  const cleanup = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  // WebSocket event handlers
  const handleNewMessage = useCallback((event: WsChatEvent) => {
    if (event.message) {
      setMessages((prev) => {
        // Check if message already exists (avoid duplicates)
        const exists = prev.some((m) => m.messageId === event.message!.messageId);
        if (exists) return prev;
        return [...prev, event.message!];
      });
      setTimeout(() => scrollToBottom(), 100);
    }
  }, []);

  const handleParticipantTyping = useCallback((event: WsChatEvent) => {
    setIsTyping(true);

    // Auto-clear typing indicator after 3 seconds
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 3000);
  }, []);

  const handleParticipantOnline = useCallback((event: WsChatEvent) => {
    setIsOnline(true);
  }, []);

  const handleParticipantOffline = useCallback((event: WsChatEvent) => {
    setIsOnline(false);
  }, []);

  const handleSocketError = useCallback((event: WsChatEvent) => {
    console.error('WebSocket error:', event.error);
    if (!event.recoverable) {
      Alert.alert('Connection Error', event.error || 'Lost connection to chat server');
    }
  }, []);

  // Send message
  const handleSendMessage = async () => {
    if (!messageText.trim() || sending) return;

    const tempMessage: ChatMessage = {
      messageId: `temp-${Date.now()}`,
      chatId: '',
      senderId: 'me',
      senderRole: 'user',
      message: messageText.trim(),
      messageType: 'text',
      readAt: null,
      createdAt: new Date().toISOString(),
    };

    // Optimistic UI update
    setMessages((prev) => [...prev, tempMessage]);
    const textToSend = messageText.trim();
    setMessageText('');
    setSending(true);
    setTimeout(() => scrollToBottom(), 100);

    try {
      // Send via WebSocket
      if (socketRef.current) {
        socketRef.current.sendMessage(textToSend);
        socketRef.current.stopTyping();
      }
    } catch (error: any) {
      console.error('Failed to send message:', error);

      // Remove optimistic message on error
      setMessages((prev) => prev.filter((m) => m.messageId !== tempMessage.messageId));
      setMessageText(textToSend);

      Alert.alert('Error', error.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  // Handle typing indicator
  const handleTextChange = (text: string) => {
    setMessageText(text);

    // Send typing indicator
    if (socketRef.current) {
      if (text.length > 0) {
        socketRef.current.startTyping();
      } else {
        socketRef.current.stopTyping();
      }
    }
  };

  // Scroll to bottom
  const scrollToBottom = () => {
    flatListRef.current?.scrollToEnd({ animated: true });
  };

  // Quick reply buttons
  const quickReplies = [
    { icon: '📍', text: 'Where are you?' },
    { icon: '🚪', text: 'Please leave at the door' },
    { icon: '👍', text: 'Thanks!' },
  ];

  const handleQuickReply = (text: string) => {
    setMessageText(text);
    setTimeout(() => handleSendMessage(), 100);
  };

  // Call partner
  const handleCallPartner = () => {
    if (participant) {
      // In real app, fetch phone number from API
      Alert.alert('Call Partner', `Call ${participant.userName}?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call',
          onPress: () => {
            // Linking.openURL(`tel:+1234567890`);
            Alert.alert('Call Feature', 'Phone number not available');
          },
        },
      ]);
    }
  };

  // Render message bubble
  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isMe = item.senderRole === 'user' || item.senderId === 'me';
    const isSystem = item.senderRole === 'system';

    if (isSystem) {
      return (
        <View style={styles.systemMessageContainer}>
          <Text style={styles.systemMessageText}>{item.message}</Text>
        </View>
      );
    }

    return (
      <View style={[styles.messageRow, isMe && styles.messageRowRight]}>
        {!isMe && participant && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{participant.userName.charAt(0).toUpperCase()}</Text>
          </View>
        )}

        <View style={[styles.messageBubble, isMe ? styles.myMessageBubble : styles.theirMessageBubble]}>
          <Text style={[styles.messageText, isMe && styles.myMessageText]}>{item.message}</Text>
          <Text style={[styles.messageTime, isMe && styles.myMessageTime]}>
            {new Date(item.createdAt).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            })}
          </Text>
        </View>

        {isMe && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>Me</Text>
          </View>
        )}
      </View>
    );
  };

  // Render typing indicator
  const renderTypingIndicator = () => {
    if (!isTyping) return null;

    return (
      <View style={styles.typingContainer}>
        <Text style={styles.typingText}>{participant?.userName} is typing...</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>Loading chat...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <Stack.Screen
        options={{
          headerTitle: () => (
            <View style={styles.headerContent}>
              <Text style={styles.headerName}>{participant?.userName || 'Chat'}</Text>
              <View style={styles.statusContainer}>
                <View style={[styles.statusDot, isOnline && styles.statusDotOnline]} />
                <Text style={styles.statusText}>{isOnline ? 'Active Now' : 'Offline'}</Text>
              </View>
            </View>
          ),
          headerRight: () => (
            <TouchableOpacity onPress={handleCallPartner} style={styles.callButton}>
              <Ionicons name="call" size={24} color="#8B5CF6" />
            </TouchableOpacity>
          ),
        }}
      />

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.messageId}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
        ListFooterComponent={renderTypingIndicator}
        onContentSizeChange={() => scrollToBottom()}
      />

      {/* Quick Replies */}
      <View style={styles.quickRepliesContainer}>
        {quickReplies.map((reply, index) => (
          <TouchableOpacity
            key={index}
            style={styles.quickReplyButton}
            onPress={() => handleQuickReply(reply.text)}
          >
            <Text style={styles.quickReplyIcon}>{reply.icon}</Text>
            <Text style={styles.quickReplyText}>{reply.text}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Input Area */}
      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.attachButton}>
          <Ionicons name="add-circle-outline" size={28} color="#9CA3AF" />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          value={messageText}
          onChangeText={handleTextChange}
          multiline
          maxLength={5000}
        />

        <TouchableOpacity style={styles.voiceButton}>
          <Ionicons name="mic-outline" size={24} color="#9CA3AF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.sendButton, sending && styles.sendButtonDisabled]}
          onPress={handleSendMessage}
          disabled={sending || !messageText.trim()}
        >
          <Ionicons name="send" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  headerContent: {
    alignItems: 'center',
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9CA3AF',
    marginRight: 4,
  },
  statusDotOnline: {
    backgroundColor: '#10B981',
  },
  statusText: {
    fontSize: 12,
    color: '#6B7280',
  },
  callButton: {
    padding: 8,
  },
  messagesList: {
    padding: 16,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  messageRowRight: {
    flexDirection: 'row-reverse',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  messageBubble: {
    maxWidth: '70%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
  },
  theirMessageBubble: {
    backgroundColor: '#E5E7EB',
    borderBottomLeftRadius: 4,
  },
  myMessageBubble: {
    background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
    backgroundColor: '#8B5CF6',
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 15,
    color: '#111827',
    lineHeight: 20,
  },
  myMessageText: {
    color: '#FFFFFF',
  },
  messageTime: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
  },
  myMessageTime: {
    color: '#F3E8FF',
  },
  systemMessageContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  systemMessageText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  typingContainer: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  typingText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  quickRepliesContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  quickReplyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickReplyIcon: {
    marginRight: 4,
  },
  quickReplyText: {
    fontSize: 13,
    color: '#6B7280',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  attachButton: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    fontSize: 15,
    color: '#111827',
  },
  voiceButton: {
    marginLeft: 8,
  },
  sendButton: {
    marginLeft: 8,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});

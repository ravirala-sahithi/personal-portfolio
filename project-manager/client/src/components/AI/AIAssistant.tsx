import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  Avatar,
  Chip,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as AIIcon,
  Person as PersonIcon,
  Code as CodeIcon,
  BugReport as BugIcon,
  Assignment as TaskIcon,
} from '@mui/icons-material';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

const AIAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hello! I\'m your AI development assistant. I can help you with code reviews, debugging, task planning, and project management. How can I assist you today?',
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    // Simulate AI response (in real app, this would call the API)
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: 'I understand your question. This is a simulated response. In the full implementation, this would connect to the backend AI service to provide real assistance with your development needs.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsLoading(false);
    }, 1500);
  };

  const quickActions = [
    { label: 'Code Review', icon: <CodeIcon />, action: 'review' },
    { label: 'Debug Help', icon: <BugIcon />, action: 'debug' },
    { label: 'Task Planning', icon: <TaskIcon />, action: 'tasks' },
  ];

  const handleQuickAction = (action: string) => {
    const prompts = {
      review: 'Can you help me review my code for best practices and potential issues?',
      debug: 'I\'m encountering an error in my code. Can you help me debug it?',
      tasks: 'Can you help me break down my project into manageable tasks?',
    };
    setInputMessage(prompts[action as keyof typeof prompts]);
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
        AI Development Assistant
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Get instant help with coding, debugging, and project management
      </Typography>

      <Grid container spacing={3}>
        {/* Quick Actions */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {quickActions.map((action) => (
                <Chip
                  key={action.action}
                  icon={action.icon}
                  label={action.label}
                  onClick={() => handleQuickAction(action.action)}
                  clickable
                  variant="outlined"
                />
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Chat Interface */}
        <Grid item xs={12}>
          <Paper sx={{ height: '60vh', display: 'flex', flexDirection: 'column' }}>
            {/* Messages */}
            <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2 }}>
              <List>
                {messages.map((message) => (
                  <ListItem key={message.id} sx={{ alignItems: 'flex-start', px: 0 }}>
                    <Box sx={{ display: 'flex', width: '100%', gap: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: message.type === 'ai' ? 'primary.main' : 'secondary.main',
                          width: 40,
                          height: 40,
                        }}
                      >
                        {message.type === 'ai' ? <AIIcon /> : <PersonIcon />}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                          {message.type === 'ai' ? 'AI Assistant' : 'You'}
                        </Typography>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                          {message.content}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {message.timestamp.toLocaleTimeString()}
                        </Typography>
                      </Box>
                    </Box>
                  </ListItem>
                ))}
                {isLoading && (
                  <ListItem sx={{ alignItems: 'flex-start', px: 0 }}>
                    <Box sx={{ display: 'flex', width: '100%', gap: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
                        <AIIcon />
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                          AI Assistant
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Thinking...
                        </Typography>
                      </Box>
                    </Box>
                  </ListItem>
                )}
              </List>
            </Box>

            {/* Input */}
            <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  multiline
                  maxRows={3}
                  placeholder="Ask me anything about your project..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  disabled={isLoading}
                />
                <Button
                  variant="contained"
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  sx={{ minWidth: 'auto', px: 2 }}
                >
                  <SendIcon />
                </Button>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* AI Features */}
        <Grid item xs={12}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <CodeIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    Code Review
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Get instant feedback on your code quality, best practices, and potential improvements.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <BugIcon sx={{ fontSize: 40, color: 'error.main', mb: 1 }} />
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    Debug Assistance
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Troubleshoot errors and get step-by-step debugging guidance for your issues.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <TaskIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    Task Planning
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Break down complex projects into manageable tasks with time estimates.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AIAssistant;
import React, { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  Box,
  Container,
  TextField,
  IconButton,
  Paper,
  Typography,
  CircularProgress,
  AppBar,
  Toolbar,
  Avatar,
  List,
  ListItem,
  Divider,
  useTheme,
  useMediaQuery,
  CssBaseline,
  ThemeProvider,
  createTheme
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as BotIcon,
  LightMode as LightModeIcon,
  DarkMode as DarkModeIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

// Configurar axios con la URL base
const api = axios.create({
  baseURL: 'https://localhost:3000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Create a theme instance
const getTheme = (mode) => ({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
        primary: { main: '#1976d2' },
        secondary: { main: '#dc004e' },
        background: { default: '#f5f5f5', paper: '#ffffff' },
      }
      : {
        primary: { main: '#90caf9' },
        secondary: { main: '#f48fb1' },
        background: { default: '#121212', paper: '#1e1e1e' },
      }),
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h5: {
      fontWeight: 600,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          transition: 'background-color 0.3s ease',
        },
      },
    },
  },
});

const StyledMessage = styled(Paper)(({ theme, sender }) => ({
  maxWidth: '70%',
  padding: theme.spacing(1.5, 2),
  marginBottom: theme.spacing(2),
  marginLeft: sender === 'user' ? 'auto' : theme.spacing(1),
  marginRight: sender === 'user' ? theme.spacing(1) : 'auto',
  borderRadius: 18,
  borderBottomRightRadius: sender === 'user' ? 4 : 18,
  borderBottomLeftRadius: sender === 'user' ? 18 : 4,
  backgroundColor: sender === 'user'
    ? theme.palette.mode === 'dark'
      ? theme.palette.primary.dark
      : theme.palette.primary.light
    : theme.palette.mode === 'dark'
      ? theme.palette.grey[800]
      : theme.palette.grey[100],
  color: sender === 'user'
    ? theme.palette.getContrastText(
      theme.palette.mode === 'dark'
        ? theme.palette.primary.dark
        : theme.palette.primary.light
    )
    : theme.palette.text.primary,
  wordWrap: 'break-word',
  boxShadow: theme.shadows[1],
}));

const StyledInput = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 28,
    backgroundColor: theme.palette.background.paper,
    '& fieldset': {
      borderColor: theme.palette.divider,
    },
    '&:hover fieldset': {
      borderColor: theme.palette.primary.main,
    },
    '&.Mui-focused fieldset': {
      borderColor: theme.palette.primary.main,
      borderWidth: 1,
    },
  },
}));

const StyledSendButton = styled(IconButton)(({ theme }) => ({
  marginLeft: theme.spacing(1),
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
  },
  '&:disabled': {
    backgroundColor: theme.palette.action.disabled,
  },
}));

function App() {
  const [messages, setMessages] = useState([
    {
      text: '¡Hola! Soy tu asistente virtual. ¿En qué puedo ayudarte hoy?',
      sender: 'bot',
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Crear tema basado en la preferencia de modo oscuro
  const appTheme = createTheme(getTheme(darkMode ? 'dark' : 'light'));

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Enfocar el campo de entrada al cargar
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    // Agregar mensaje del usuario
    const userMessage = {
      text: inputValue,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await api.get('/api/chat', {
        params: { question: inputValue }
      });

      const { data } = response;

      if (data.status === 'ok') {
        if (data.type === 'answer' || data.type === 'no_match') {
          setMessages(prev => [...prev, {
            text: data.data.answer,
            sender: 'bot',
            timestamp: new Date().toISOString()
          }]);
        } else if (data.type === 'suggestion' && data.data.suggestions?.length > 0) {
          setMessages(prev => [...prev, {
            text: `${data.data.message}\n\n${data.data.suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
            sender: 'bot',
            timestamp: new Date().toISOString(),
            isSuggestion: true
          }]);
        }
      } else {
        throw new Error(data.message || 'Error en la respuesta del servidor');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al procesar tu solicitud. Por favor, inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          bgcolor: 'background.default',
        }}
      >
        <AppBar position="sticky" color="default" elevation={1}>
          <Toolbar>
            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
              <BotIcon sx={{ mr: 2, color: 'primary.main' }} />
              <Typography variant="h6" component="h1" sx={{ fontWeight: 600 }}>
                Asistente Virtual
              </Typography>
            </Box>
            <IconButton onClick={toggleDarkMode} color="inherit">
              {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Toolbar>
        </AppBar>

        <Container
          maxWidth="md"
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            py: 2,
            px: isMobile ? 1 : 3,
          }}
        >
          <List
            sx={{
              flexGrow: 1,
              overflowY: 'auto',
              mb: 2,
              px: isMobile ? 0 : 2,
              '&::-webkit-scrollbar': {
                width: '6px',
              },
              '&::-webkit-scrollbar-track': {
                background: 'transparent',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: appTheme.palette.mode === 'dark' ? '#555' : '#ccc',
                borderRadius: '3px',
              },
            }}
          >
            {messages.map((message, index) => (
              <React.Fragment key={index}>
                <ListItem
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: message.sender === 'user' ? 'flex-end' : 'flex-start',
                    px: 0,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      mb: 0.5,
                      width: '100%',
                      justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    {message.sender === 'bot' && (
                      <Avatar sx={{ width: 28, height: 28, mr: 1, bgcolor: 'primary.main' }}>
                        <BotIcon fontSize="small" />
                      </Avatar>
                    )}
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        fontSize: '0.7rem',
                        lineHeight: 1,
                      }}
                    >
                      {message.sender === 'user' ? 'Tú' : 'Asistente'} • {formatTime(message.timestamp)}
                    </Typography>
                  </Box>
                  <StyledMessage
                    elevation={2}
                    sender={message.sender}
                    sx={{
                      whiteSpace: 'pre-line',
                      textAlign: 'left',
                      ...(message.isSuggestion && {
                        '&:hover': {
                          cursor: 'pointer',
                          boxShadow: 2,
                        },
                      }),
                    }}
                    onClick={() => {
                      if (message.isSuggestion) {
                        // Extract the first suggestion and set it as input
                        const suggestion = message.text.split('\n')[2]?.replace(/^\d+\.\s*/, '');
                        if (suggestion) {
                          setInputValue(suggestion);
                          inputRef.current?.focus();
                        }
                      }
                    }}
                  >
                    {message.text}
                  </StyledMessage>
                </ListItem>
                {index < messages.length - 1 && <Divider component="li" sx={{ my: 1, opacity: 0.5 }} />}
              </React.Fragment>
            ))}
            <div ref={messagesEndRef} />
          </List>

          <Paper
            component="form"
            onSubmit={handleSubmit}
            elevation={3}
            sx={{
              p: 1.5,
              borderRadius: 2,
              position: 'sticky',
              bottom: 16,
              left: 0,
              right: 0,
              zIndex: 1,
              bgcolor: 'background.paper',
              border: `1px solid ${appTheme.palette.divider}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <StyledInput
                inputRef={inputRef}
                fullWidth
                variant="outlined"
                placeholder="Escribe tu pregunta..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                multiline
                maxRows={4}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    paddingRight: 1,
                  },
                }}
              />
              <StyledSendButton
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                aria-label="Enviar mensaje"
              >
                {isLoading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  <SendIcon />
                )}
              </StyledSendButton>
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: 'block',
                mt: 1,
                textAlign: 'center',
                fontSize: '0.7rem',
              }}
            >
              Presiona Enter para enviar, Shift+Enter para nueva línea
            </Typography>
          </Paper>
        </Container>
      </Box>
      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={darkMode ? 'dark' : 'light'}
      />
    </ThemeProvider>
  );
}

export default App;

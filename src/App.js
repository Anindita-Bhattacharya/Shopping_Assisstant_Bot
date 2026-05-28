import ReactMarkdown from 'react-markdown';
import React, { useState, useRef, useEffect } from 'react';
import { Box, Typography, Paper, TextField, Button, CircularProgress, Card, CardContent, Grid, Avatar, Stack } from '@mui/material';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import PersonIcon from '@mui/icons-material/Person';

function ProductCard({ product }) {
  return (
    <Card sx={{ width: '100%', background: '#f9f9f9', borderRadius: 3, boxShadow: 1, overflow: 'hidden' }} variant="outlined">
      {/* Product Image Banner */}
      {product.ImageURL && (
        <Box sx={{ display: 'flex', justifyContent: 'center', bgcolor: '#fff', p: 1, borderBottom: '1px solid #e0e0e0' }}>
          <img
            src={product.ImageURL}
            alt={product.ProductName || 'Product Image'}
            style={{ width: 'auto', height: 140, maxWidth: '100%', objectFit: 'contain' }}
            loading="lazy"
          />
        </Box>
      )}
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        {/* Title & SKU */}
        <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2, mb: 0.5 }}>
          {product.ProductName || 'Unknown Tool'}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
          SKU: {product.Sku} {product.Catalog ? `• ${product.Catalog}` : ''}
        </Typography>

        {/* Description */}
        {product.ProductDescription && (
          <Typography variant="body2" color="text.primary" sx={{ mb: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {product.ProductDescription}
          </Typography>
        )}

        {/* Price Tag */}
        {product.Price ? (
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
            {product.Price.startsWith('$') ? product.Price : `$${product.Price}`}
          </Typography>
        ) : (
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.secondary' }}>
            Price Unavailable
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}function ChatBubble({ sender, text, products }) {
  return (
    <Box sx={{ display: 'flex', width: '100%', justifyContent: sender === 'user' ? 'flex-end' : 'flex-start', mb: 2 }}>
      <Stack direction="row" spacing={2} alignItems="flex-end">
        {sender !== 'user' && (
          <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
            <ShoppingBagIcon fontSize="large" />
          </Avatar>
        )}
        <Paper elevation={3} sx={{ p: 2.5, maxWidth: 600, borderRadius: 4, bgcolor: sender === 'user' ? 'primary.main' : '#fff', color: sender === 'user' ? '#fff' : '#222', boxShadow: 3, fontSize: '1.15rem' }}>
          <Typography variant="body1" component="div" sx={{ whiteSpace: 'pre-line', fontSize: '1 rem', '& p': { margin: 0 }, '& ul, & ol': { margin: 0, paddingLeft: '1.2em' }, lineHeight: 1.3 }}>
            {typeof text === 'string' ? <ReactMarkdown>{text}</ReactMarkdown> : text}
          </Typography>
          
          {/* FIXED: Filter using ProductName instead of name */}
          {products && products.length > 0 && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              {products.filter(p => p && p.ProductName).map((p, i) => (
                <Grid item key={i} xs={12} sm={12} md={12}>
                  <ProductCard product={p} />
                </Grid>
              ))}
            </Grid>
          )}
        </Paper>
        {sender === 'user' && (
          <Avatar sx={{ bgcolor: '#1976d2', width: 48, height: 48 }}>
            <PersonIcon fontSize="large" />
          </Avatar>
        )}
      </Stack>
    </Box>
  );
}


function App({ isWidget }) {
  const [messages, setMessages] = useState([
    { 
      sender: 'assistant', 
      text: '👋 Welcome to the AXEL Shopping Assistant!\n\nI will recommend the exact tools you need!' 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState({});
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { sender: 'user', text: input };
    setMessages(msgs => [...msgs, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch(process.env.REACT_APP_API_URL + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, context })
      });
      const data = await res.json();
      setMessages(msgs => [...msgs, { sender: 'assistant', text: data.reply, products: data.products }]);
      setContext(data.context || {});
    } catch (e) {
      setMessages(msgs => [...msgs, { sender: 'assistant', text: 'Sorry, something went wrong.' }]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <Box sx={{
    bgcolor: isWidget ? '#f8fafc' : 'linear-gradient(135deg, #e3f2fd 0%, #f0f2f5 100%)',
    minHeight: isWidget ? undefined : '100vh',
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    height: isWidget ? '100%' : undefined,
    maxWidth: isWidget ? '100%' : 950,
    mx: isWidget ? undefined : 'auto',
    pt: isWidget ? 1 : 4,
    pb: 2,
    overflow: 'hidden',
  }}>
        {!isWidget && (
          <Paper elevation={4} sx={{ mb: 3, borderRadius: 3, p: 2, bgcolor: 'primary.main', color: '#fff', textAlign: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: 1 }}>
              <ShoppingBagIcon sx={{ mr: 1, fontSize: 36, verticalAlign: 'middle' }} /> Shopping Assistant
            </Typography>
          </Paper>
        )}
        <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
          {messages.map((msg, idx) => (
            <ChatBubble key={idx} sender={msg.sender} text={msg.text} products={msg.products} />
          ))}
          {loading && <ChatBubble sender="assistant" text={<CircularProgress size={20} />} />}
          <div ref={chatEndRef} />
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', bgcolor: '#fff', borderRadius: 3, p: 2, boxShadow: 2, position: 'sticky', bottom: 0, mt: 2 }}>
          <TextField
            fullWidth
            variant="outlined"
            size="medium"
            placeholder="Type your message..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            sx={{ fontSize: '1.1rem' }}
          />
          <Button variant="contained" onClick={sendMessage} disabled={loading || !input.trim()} sx={{ minWidth: 120, fontWeight: 600, fontSize: '1.1rem', py: 1.2 }}>
            Send
          </Button>
        </Box>
    </Box>
  );
}

export default App;
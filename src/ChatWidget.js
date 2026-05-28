import React, { useState, useEffect } from 'react';
import { Box, Fab, Paper, IconButton, Fade } from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import CloseIcon from '@mui/icons-material/Close';
import RemoveIcon from '@mui/icons-material/Remove'; // Minimize Icon
import FullscreenIcon from '@mui/icons-material/Fullscreen'; // Maximize Icon
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit'; // Restore Icon
import App from './App';

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [position, setPosition] = useState({ x: null, y: null });
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    // Prevent dragging action if the widget is maximized
    if (isMaximized) return;
    
    setDragging(true);
    const widget = document.getElementById('chat-widget-draggable');
    const rect = widget.getBoundingClientRect();
    setOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    e.preventDefault();
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    setPosition({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseUp = () => {
    setDragging(false);
  };

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, offset]);

  // Dynamic layout calculations based on window states
  const currentWidth = isMaximized ? '92vw' : 500;
  const currentHeight = isMinimized ? 56 : (isMaximized ? '85vh' : 680);
  const currentLeft = isMaximized ? '4vw' : (position.x !== null ? position.x : 'auto');
  const currentTop = isMaximized ? '5vh' : (position.y !== null ? position.y : 'auto');
  const currentBottom = isMaximized ? 'auto' : (position.x === null ? 90 : 'auto');
  const currentRight = isMaximized ? 'auto' : (position.y === null ? 40 : 'auto');

  return (
    <>
      <Box sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1300, bgcolor: 'transparent', boxShadow: 'none' }}>
        <Fab color="primary" aria-label="chat" onClick={() => { setOpen(true); setIsMinimized(false); }}>
          <ChatIcon />
        </Fab>
      </Box>
      
      <Fade in={open}>
        <Paper
          id="chat-widget-draggable"
          elevation={8}
          onDoubleClick={() => {
            if (!isMinimized) setIsMaximized(!isMaximized);
          }}
          sx={{
            position: 'fixed',
            left: currentLeft,
            top: currentTop,
            bottom: currentBottom,
            right: currentRight,
            width: currentWidth,
            height: currentHeight,
            minWidth: isMaximized ? '92vw' : 380,
            minHeight: isMinimized ? 56 : (isMaximized ? '85vh' : 550),
            maxWidth: '95vw',
            maxHeight: '95vh',
            resize: isMaximized || isMinimized ? 'none' : 'both', // Disable resizing when maximized/minimized
            overflow: 'hidden',
            borderRadius: 4,
            zIndex: 1400,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: 8,
            bgcolor: '#0a2342',
            userSelect: dragging ? 'none' : 'auto',
            transition: dragging ? 'none' : 'width 0.2s ease, height 0.2s ease, top 0.2s ease, left 0.2s ease', // Smooth window transitions
          }}
        >
          {/* Header */}
          <Box
            className="chat-widget-header"
            sx={{ 
              cursor: isMaximized ? 'default' : 'move', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              p: 2, 
              bgcolor: '#0a2342',
              height: 56,
              boxSizing: 'border-box'
            }}
            onMouseDown={handleMouseDown}
          >
            <Box sx={{ color: '#fff', fontWeight: 700, fontSize: 18, letterSpacing: 1, userSelect: 'none' }}>
              Ask Axel
            </Box>
            
            {/* Window Control Actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {/* Minimize Button */}
              <IconButton 
                onClick={() => {
                  setIsMinimized(!isMinimized);
                  if (isMaximized) setIsMaximized(false);
                }} 
                sx={{ color: '#fff', p: 0.5 }}
                title="Minimize"
              >
                <RemoveIcon fontSize="small" />
              </IconButton>

              {/* Maximize / Restore Button */}
              <IconButton 
                onClick={() => {
                  setIsMaximized(!isMaximized);
                  setIsMinimized(false);
                }} 
                sx={{ color: '#fff', p: 0.5 }}
                title={isMaximized ? "Restore Size" : "Maximize"}
              >
                {isMaximized ? <FullscreenExitIcon fontSize="small" /> : <FullscreenIcon fontSize="small" />}
              </IconButton>

              {/* Close Button */}
              <IconButton 
                onClick={() => setOpen(false)} 
                sx={{ color: '#fff', p: 0.5 }}
                title="Close"
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>
          
          {/* Main App Container - Visually hidden when minimized */}
          <Box 
            sx={{ 
              flex: 1, 
              overflow: 'auto', 
              px: 1, 
              bgcolor: '#f8fafc', 
              fontFamily: 'Segoe UI, Arial, sans-serif', 
              fontSize: '1.08rem',
              display: isMinimized ? 'none' : 'block' 
            }}
          >
            <App isWidget />
          </Box>
        </Paper>
      </Fade>
    </>
  );
}
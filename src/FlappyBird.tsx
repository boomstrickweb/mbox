import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';

interface Bird {
  x: number;
  y: number;
  velocity: number;
  rotation: number;
}

interface Pipe {
  x: number;
  topHeight: number;
  bottomY: number;
  passed: boolean;
  id: number;
}

interface Cloud {
  x: number;
  y: number;
  size: number;
  speed: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

const GAME_CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  BIRD_SIZE: 30,
  BIRD_X: 150,
  GRAVITY: 0.6,
  JUMP_FORCE: -12,
  PIPE_WIDTH: 80,
  PIPE_GAP: 180,
  PIPE_SPEED: 3,
  PIPE_SPAWN_RATE: 120, // frames between pipes
  GROUND_HEIGHT: 80,
};

export function FlappyBird() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const gameStateRef = useRef({
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    score: 0,
    frameCount: 0,
    lastPipeSpawn: 0,
    pipeId: 0,
    soundEnabled: true,
  });

  const birdRef = useRef<Bird>({
    x: GAME_CONFIG.BIRD_X,
    y: GAME_CONFIG.CANVAS_HEIGHT / 2,
    velocity: 0,
    rotation: 0,
  });

  const pipesRef = useRef<Pipe[]>([]);
  const cloudsRef = useRef<Cloud[]>([]);
  const particlesRef = useRef<Particle[]>([]);

  const [displayState, setDisplayState] = useState({
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    score: 0,
    highScore: parseInt(localStorage.getItem('flappyBirdHighScore') || '0'),
    soundEnabled: true,
  });

  // Initialize clouds
  useEffect(() => {
    const initialClouds: Cloud[] = [];
    for (let i = 0; i < 5; i++) {
      initialClouds.push({
        x: Math.random() * GAME_CONFIG.CANVAS_WIDTH,
        y: 50 + Math.random() * 150,
        size: 30 + Math.random() * 40,
        speed: 0.5 + Math.random() * 1,
      });
    }
    cloudsRef.current = initialClouds;
  }, []);

  const updateDisplayState = () => {
    setDisplayState({
      isPlaying: gameStateRef.current.isPlaying,
      isPaused: gameStateRef.current.isPaused,
      gameOver: gameStateRef.current.gameOver,
      score: gameStateRef.current.score,
      highScore: Math.max(gameStateRef.current.score, parseInt(localStorage.getItem('flappyBirdHighScore') || '0')),
      soundEnabled: gameStateRef.current.soundEnabled,
    });
  };

  const playSound = (frequency: number, duration: number, type: 'sine' | 'square' | 'triangle' = 'sine') => {
    if (!gameStateRef.current.soundEnabled) return;
    
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      oscillator.type = type;
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      // Silently fail if audio context is not available
    }
  };

  const jump = useCallback(() => {
    if (!gameStateRef.current.isPlaying || gameStateRef.current.isPaused || gameStateRef.current.gameOver) return;
    
    birdRef.current.velocity = GAME_CONFIG.JUMP_FORCE;
    birdRef.current.rotation = -30;
    
    // Play jump sound
    playSound(400, 0.1, 'square');
    
    // Add jump particles
    for (let i = 0; i < 5; i++) {
      particlesRef.current.push({
        x: birdRef.current.x,
        y: birdRef.current.y + GAME_CONFIG.BIRD_SIZE / 2,
        vx: -2 - Math.random() * 3,
        vy: -1 - Math.random() * 2,
        life: 30,
        maxLife: 30,
        color: `hsl(${60 + Math.random() * 60}, 70%, 60%)`,
      });
    }
  }, []);

  const startGame = () => {
    gameStateRef.current = {
      isPlaying: true,
      isPaused: false,
      gameOver: false,
      score: 0,
      frameCount: 0,
      lastPipeSpawn: 0,
      pipeId: 0,
      soundEnabled: gameStateRef.current.soundEnabled,
    };

    birdRef.current = {
      x: GAME_CONFIG.BIRD_X,
      y: GAME_CONFIG.CANVAS_HEIGHT / 2,
      velocity: 0,
      rotation: 0,
    };

    pipesRef.current = [];
    particlesRef.current = [];
    updateDisplayState();
  };

  const pauseGame = () => {
    gameStateRef.current.isPaused = !gameStateRef.current.isPaused;
    updateDisplayState();
  };

  const resetGame = () => {
    gameStateRef.current.isPlaying = false;
    gameStateRef.current.isPaused = false;
    gameStateRef.current.gameOver = false;
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    updateDisplayState();
  };

  const toggleSound = () => {
    gameStateRef.current.soundEnabled = !gameStateRef.current.soundEnabled;
    updateDisplayState();
  };

  // Collision detection
  const checkCollision = (bird: Bird, pipe: Pipe): boolean => {
    const birdLeft = bird.x;
    const birdRight = bird.x + GAME_CONFIG.BIRD_SIZE;
    const birdTop = bird.y;
    const birdBottom = bird.y + GAME_CONFIG.BIRD_SIZE;

    const pipeLeft = pipe.x;
    const pipeRight = pipe.x + GAME_CONFIG.PIPE_WIDTH;

    // Check if bird is within pipe's x range
    if (birdRight > pipeLeft && birdLeft < pipeRight) {
      // Check if bird hits top or bottom pipe
      if (birdTop < pipe.topHeight || birdBottom > pipe.bottomY) {
        return true;
      }
    }

    return false;
  };

  const spawnPipe = () => {
    const minTopHeight = 50;
    const maxTopHeight = GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT - GAME_CONFIG.PIPE_GAP - 50;
    const topHeight = minTopHeight + Math.random() * (maxTopHeight - minTopHeight);
    
    const newPipe: Pipe = {
      x: GAME_CONFIG.CANVAS_WIDTH,
      topHeight,
      bottomY: topHeight + GAME_CONFIG.PIPE_GAP,
      passed: false,
      id: gameStateRef.current.pipeId++,
    };
    
    pipesRef.current.push(newPipe);
    gameStateRef.current.lastPipeSpawn = gameStateRef.current.frameCount;
  };

  const addExplosionParticles = (x: number, y: number) => {
    for (let i = 0; i < 15; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 60,
        maxLife: 60,
        color: `hsl(${Math.random() * 60}, 70%, 60%)`,
      });
    }
  };

  // Game loop
  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameStateRef.current.isPlaying || gameStateRef.current.isPaused || gameStateRef.current.gameOver) {
      if (gameStateRef.current.isPlaying && !gameStateRef.current.isPaused && !gameStateRef.current.gameOver) {
        animationRef.current = requestAnimationFrame(gameLoop);
      }
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    gameStateRef.current.frameCount++;

    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, GAME_CONFIG.CANVAS_HEIGHT);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.7, '#98D8E8');
    gradient.addColorStop(1, '#B0E0E6');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT);

    // Update and draw clouds
    cloudsRef.current = cloudsRef.current.map(cloud => ({
      ...cloud,
      x: cloud.x - cloud.speed,
    })).filter(cloud => cloud.x > -100);

    // Add new clouds
    if (Math.random() < 0.005 && cloudsRef.current.length < 6) {
      cloudsRef.current.push({
        x: GAME_CONFIG.CANVAS_WIDTH,
        y: 50 + Math.random() * 150,
        size: 30 + Math.random() * 40,
        speed: 0.5 + Math.random() * 1,
      });
    }

    // Draw clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.shadowColor = 'rgba(0,0,0,0.1)';
    ctx.shadowBlur = 5;
    cloudsRef.current.forEach(cloud => {
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, cloud.size * 0.6, 0, Math.PI * 2);
      ctx.arc(cloud.x + cloud.size * 0.4, cloud.y, cloud.size * 0.8, 0, Math.PI * 2);
      ctx.arc(cloud.x + cloud.size * 0.8, cloud.y, cloud.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Update bird physics
    birdRef.current.velocity += GAME_CONFIG.GRAVITY;
    birdRef.current.y += birdRef.current.velocity;
    
    // Update bird rotation based on velocity
    birdRef.current.rotation = Math.min(Math.max(birdRef.current.velocity * 3, -30), 90);

    // Check ground collision
    const groundY = GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT;
    if (birdRef.current.y + GAME_CONFIG.BIRD_SIZE >= groundY) {
      gameStateRef.current.gameOver = true;
      gameStateRef.current.isPlaying = false;
      
      // Add explosion particles
      addExplosionParticles(birdRef.current.x + GAME_CONFIG.BIRD_SIZE / 2, groundY);
      
      // Play crash sound
      playSound(150, 0.5, 'square');
      
      const newHighScore = Math.max(gameStateRef.current.score, parseInt(localStorage.getItem('flappyBirdHighScore') || '0'));
      localStorage.setItem('flappyBirdHighScore', newHighScore.toString());
      
      updateDisplayState();
      return;
    }

    // Check ceiling collision
    if (birdRef.current.y <= 0) {
      birdRef.current.y = 0;
      birdRef.current.velocity = 0;
    }

    // Draw bird with smooth animation
    ctx.save();
    ctx.translate(birdRef.current.x + GAME_CONFIG.BIRD_SIZE / 2, birdRef.current.y + GAME_CONFIG.BIRD_SIZE / 2);
    ctx.rotate((birdRef.current.rotation * Math.PI) / 180);
    
    // Bird body (gradient)
    const birdGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, GAME_CONFIG.BIRD_SIZE / 2);
    birdGradient.addColorStop(0, '#FFD700');
    birdGradient.addColorStop(0.7, '#FFA500');
    birdGradient.addColorStop(1, '#FF8C00');
    ctx.fillStyle = birdGradient;
    ctx.beginPath();
    ctx.arc(0, 0, GAME_CONFIG.BIRD_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Bird wing (animated)
    const wingFlap = Math.sin(gameStateRef.current.frameCount * 0.3) * 5;
    ctx.fillStyle = '#FF6347';
    ctx.beginPath();
    ctx.ellipse(-5, wingFlap, 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Bird eye
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(5, -5, 6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(7, -5, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Bird beak
    ctx.fillStyle = '#FFA500';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(20, -2);
    ctx.lineTo(20, 2);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();

    // Spawn pipes
    if (gameStateRef.current.frameCount - gameStateRef.current.lastPipeSpawn >= GAME_CONFIG.PIPE_SPAWN_RATE) {
      spawnPipe();
    }

    // Update pipes
    let scoreIncreased = false;
    pipesRef.current = pipesRef.current.map(pipe => {
      const newPipe = {
        ...pipe,
        x: pipe.x - GAME_CONFIG.PIPE_SPEED,
      };
      
      // Check if pipe is passed for scoring
      if (!newPipe.passed && newPipe.x + GAME_CONFIG.PIPE_WIDTH < birdRef.current.x) {
        newPipe.passed = true;
        gameStateRef.current.score++;
        scoreIncreased = true;
      }
      
      return newPipe;
    }).filter(pipe => pipe.x > -GAME_CONFIG.PIPE_WIDTH);

    // Play score sound
    if (scoreIncreased) {
      playSound(800, 0.1, 'sine');
    }

    // Draw pipes with 3D effect
    pipesRef.current.forEach(pipe => {
      // Pipe gradient
      const pipeGradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + GAME_CONFIG.PIPE_WIDTH, 0);
      pipeGradient.addColorStop(0, '#228B22');
      pipeGradient.addColorStop(0.3, '#32CD32');
      pipeGradient.addColorStop(0.7, '#228B22');
      pipeGradient.addColorStop(1, '#006400');
      
      // Top pipe
      ctx.fillStyle = pipeGradient;
      ctx.fillRect(pipe.x, 0, GAME_CONFIG.PIPE_WIDTH, pipe.topHeight);
      
      // Top pipe cap
      ctx.fillStyle = '#32CD32';
      ctx.fillRect(pipe.x - 5, pipe.topHeight - 30, GAME_CONFIG.PIPE_WIDTH + 10, 30);
      
      // Bottom pipe
      ctx.fillStyle = pipeGradient;
      ctx.fillRect(pipe.x, pipe.bottomY, GAME_CONFIG.PIPE_WIDTH, GAME_CONFIG.CANVAS_HEIGHT - pipe.bottomY - GAME_CONFIG.GROUND_HEIGHT);
      
      // Bottom pipe cap
      ctx.fillStyle = '#32CD32';
      ctx.fillRect(pipe.x - 5, pipe.bottomY, GAME_CONFIG.PIPE_WIDTH + 10, 30);
      
      // Pipe highlights
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(pipe.x + 5, 0, 10, pipe.topHeight);
      ctx.fillRect(pipe.x + 5, pipe.bottomY, 10, GAME_CONFIG.CANVAS_HEIGHT - pipe.bottomY - GAME_CONFIG.GROUND_HEIGHT);
    });

    // Check collisions
    let collisionDetected = false;
    pipesRef.current.forEach(pipe => {
      if (checkCollision(birdRef.current, pipe)) {
        collisionDetected = true;
      }
    });

    // Handle collision
    if (collisionDetected) {
      gameStateRef.current.gameOver = true;
      gameStateRef.current.isPlaying = false;
      
      // Add explosion particles
      addExplosionParticles(birdRef.current.x + GAME_CONFIG.BIRD_SIZE / 2, birdRef.current.y + GAME_CONFIG.BIRD_SIZE / 2);
      
      // Play crash sound
      playSound(150, 0.5, 'square');
      
      const newHighScore = Math.max(gameStateRef.current.score, parseInt(localStorage.getItem('flappyBirdHighScore') || '0'));
      localStorage.setItem('flappyBirdHighScore', newHighScore.toString());
      
      updateDisplayState();
      return;
    }

    // Update and draw particles
    particlesRef.current = particlesRef.current.filter(particle => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.2; // gravity
      particle.life--;
      
      const alpha = particle.life / particle.maxLife;
      ctx.fillStyle = particle.color.replace(')', `, ${alpha})`).replace('hsl', 'hsla');
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
      ctx.fill();
      
      return particle.life > 0;
    });

    // Draw ground with texture
    const groundGradient = ctx.createLinearGradient(0, groundY, 0, GAME_CONFIG.CANVAS_HEIGHT);
    groundGradient.addColorStop(0, '#8B4513');
    groundGradient.addColorStop(0.3, '#A0522D');
    groundGradient.addColorStop(1, '#654321');
    ctx.fillStyle = groundGradient;
    ctx.fillRect(0, groundY, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.GROUND_HEIGHT);
    
    // Ground texture
    ctx.fillStyle = '#654321';
    for (let x = 0; x < GAME_CONFIG.CANVAS_WIDTH; x += 20) {
      for (let y = groundY + 10; y < GAME_CONFIG.CANVAS_HEIGHT; y += 15) {
        if (Math.random() > 0.7) {
          ctx.fillRect(x + Math.random() * 10, y + Math.random() * 5, 3, 3);
        }
      }
    }

    // Draw score
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.strokeText(gameStateRef.current.score.toString(), GAME_CONFIG.CANVAS_WIDTH / 2, 80);
    ctx.fillText(gameStateRef.current.score.toString(), GAME_CONFIG.CANVAS_WIDTH / 2, 80);

    // Update display state periodically
    if (gameStateRef.current.frameCount % 10 === 0) {
      updateDisplayState();
    }

    // Continue game loop
    animationRef.current = requestAnimationFrame(gameLoop);
  }, []);

  // Start game loop
  useEffect(() => {
    if (gameStateRef.current.isPlaying && !gameStateRef.current.isPaused && !gameStateRef.current.gameOver) {
      animationRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [displayState.isPlaying, displayState.isPaused, displayState.gameOver, gameLoop]);

  // Controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (gameStateRef.current.gameOver) {
          startGame();
        } else {
          jump();
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyPress);
    };
  }, [jump]);

  // Touch and mouse controls
  const handleInteraction = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (gameStateRef.current.gameOver) {
      startGame();
    } else {
      jump();
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-blue-200 to-blue-300 dark:from-blue-900 dark:to-blue-800 p-2 sm:p-4">
      {/* Mobile-Optimized Game Controls */}
      <div className="flex flex-col gap-2 sm:gap-4 mb-2 sm:mb-4">
        {/* Title Row */}
        <div className="flex items-center justify-center sm:justify-between">
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white text-center">
            🐦 Flappy Bird
          </h3>
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={toggleSound}
              className="p-2 rounded-lg bg-white/20 text-gray-700 dark:text-gray-300 hover:bg-white/30 transition-colors"
              title={displayState.soundEnabled ? 'Mute Sound' : 'Enable Sound'}
            >
              {displayState.soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
          </div>
        </div>
        
        {/* Stats Row - Mobile Optimized */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
          <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
            <Trophy size={14} />
            <span>High: {displayState.highScore}</span>
          </div>
          <div className="font-bold text-yellow-600 bg-white/20 px-2 py-1 rounded">
            Score: {displayState.score}
          </div>
          <div className="sm:hidden">
            <button
              onClick={toggleSound}
              className="p-1 rounded bg-white/20 text-gray-700 dark:text-gray-300"
              title={displayState.soundEnabled ? 'Mute' : 'Sound'}
            >
              {displayState.soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
          </div>
        </div>
        
        {/* Control Buttons Row - Mobile Optimized */}
        <div className="flex flex-wrap gap-2 justify-center">
          {!displayState.isPlaying && !displayState.gameOver && (
            <button
              onClick={startGame}
              className="flex-1 min-w-[120px] px-3 py-2 sm:px-4 sm:py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2 transition-colors text-sm sm:text-base"
            >
              <Play size={16} />
              <span>Start Game</span>
            </button>
          )}
          
          {displayState.isPlaying && !displayState.gameOver && (
            <button
              onClick={pauseGame}
              className="flex-1 min-w-[100px] px-3 py-2 sm:px-4 sm:py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 flex items-center justify-center gap-2 transition-colors text-sm sm:text-base"
            >
              <Pause size={16} />
              <span>{displayState.isPaused ? 'Resume' : 'Pause'}</span>
            </button>
          )}
          
          <button
            onClick={resetGame}
            className="px-3 py-2 sm:px-4 sm:py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center justify-center gap-2 transition-colors text-sm sm:text-base"
            title="Reset Game"
          >
            <RotateCcw size={16} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Game Canvas - Mobile Responsive */}
      <div className="flex-1 flex items-center justify-center min-h-0">
        <div className="relative bg-white rounded-lg shadow-lg overflow-hidden border-2 border-gray-300 w-full max-w-4xl">
          <canvas
            ref={canvasRef}
            width={GAME_CONFIG.CANVAS_WIDTH}
            height={GAME_CONFIG.CANVAS_HEIGHT}
            className="block cursor-pointer w-full h-auto max-h-[60vh] sm:max-h-none"
            onTouchStart={handleInteraction}
            onMouseDown={handleInteraction}
            style={{ 
              touchAction: 'none',
              userSelect: 'none'
            }}
          />
          
          {/* Game Over Overlay - Mobile Optimized */}
          {displayState.gameOver && (
            <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 text-center shadow-xl max-w-sm w-full">
                <div className="text-3xl sm:text-4xl mb-2">💥</div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">Game Over!</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-2">
                  Score: <span className="font-bold text-yellow-600">{displayState.score}</span>
                </p>
                {displayState.score === displayState.highScore && displayState.score > 0 && (
                  <p className="text-green-600 dark:text-green-400 mb-2 font-bold">🎉 New High Score!</p>
                )}
                <p className="text-gray-600 dark:text-gray-300 mb-4">High Score: {displayState.highScore}</p>
                <button
                  onClick={startGame}
                  className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-base sm:text-lg"
                >
                  Play Again
                </button>
              </div>
            </div>
          )}

          {/* Pause Overlay - Mobile Optimized */}
          {displayState.isPaused && (
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 text-center shadow-xl max-w-sm w-full">
                <div className="text-2xl sm:text-3xl mb-2">⏸️</div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-4">Game Paused</h3>
                <button
                  onClick={pauseGame}
                  className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-base sm:text-lg"
                >
                  Resume Game
                </button>
              </div>
            </div>
          )}

          {/* Start Screen - Mobile Optimized */}
          {!displayState.isPlaying && !displayState.gameOver && (
            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 text-center shadow-xl max-w-sm w-full">
                <div className="text-3xl sm:text-4xl mb-2">🐦</div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-2">Flappy Bird</h3>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-4">
                  Navigate through pipes and achieve the highest score!
                </p>
                <button
                  onClick={startGame}
                  className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-base sm:text-lg font-semibold"
                >
                  🚀 Start Flying
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Instructions - Mobile Optimized */}
      <div className="mt-2 sm:mt-4 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-300 px-2">
        <p className="mb-1">
          🎮 <strong>Controls:</strong> Press SPACE, ↑ arrow, or tap/click to flap
        </p>
        <p className="mb-1">
          🎯 <strong>Goal:</strong> Navigate through pipes without hitting them or the ground
        </p>
        <p className="text-xs opacity-75">
          💡 Each pipe passed = +1 point • Smooth physics • Sound effects
        </p>
      </div>
    </div>
  );
}
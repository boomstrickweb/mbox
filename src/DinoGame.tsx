import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Trophy } from 'lucide-react';

interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'cactus' | 'bird';
  passed: boolean;
  id: number;
}

interface Cloud {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

const GAME_CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 200,
  GROUND_HEIGHT: 20,
  DINO_WIDTH: 28,
  DINO_HEIGHT: 32,
  DINO_X: 50,
  JUMP_FORCE: -12,
  GRAVITY: 0.5,
  INITIAL_SPEED: 4,
  SPEED_INCREMENT: 0.1,
  MAX_SPEED: 12,
  // AGGRESSIVE OBSTACLE SPAWNING
  MIN_OBSTACLE_GAP: 120,  // Much smaller gap!
  MAX_OBSTACLE_GAP: 180,  // Closer obstacles!
  SPAWN_RATE: 0.8,        // 80% chance per check!
  // CONTINUOUS SCORING
  SCORE_RATE: 0.1,        // Score increases by 0.1 every frame while running
};

export function DinoGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const gameStateRef = useRef({
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    score: 0,
    distanceScore: 0,      // NEW: Continuous distance-based score
    obstacleBonus: 0,      // NEW: Bonus points from obstacles
    speed: GAME_CONFIG.INITIAL_SPEED,
    frameCount: 0,
    lastObstacleX: 0,
    obstacleId: 0,
    nextObstacleDistance: GAME_CONFIG.MIN_OBSTACLE_GAP,
  });

  const dinoRef = useRef({
    x: GAME_CONFIG.DINO_X,
    y: GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT - GAME_CONFIG.DINO_HEIGHT,
    width: GAME_CONFIG.DINO_WIDTH,
    height: GAME_CONFIG.DINO_HEIGHT,
    velocityY: 0,
    isJumping: false,
  });

  const obstaclesRef = useRef<Obstacle[]>([]);
  const cloudsRef = useRef<Cloud[]>([]);

  const [displayState, setDisplayState] = useState({
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    score: 0,
    distanceScore: 0,
    obstacleBonus: 0,
    highScore: parseInt(localStorage.getItem('dinoHighScore') || '0'),
    speed: GAME_CONFIG.INITIAL_SPEED,
    obstacleCount: 0,
  });

  // Initialize clouds
  useEffect(() => {
    const initialClouds: Cloud[] = [];
    for (let i = 0; i < 3; i++) {
      initialClouds.push({
        x: Math.random() * GAME_CONFIG.CANVAS_WIDTH,
        y: 20 + Math.random() * 40,
        width: 40,
        height: 20,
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
      distanceScore: gameStateRef.current.distanceScore,
      obstacleBonus: gameStateRef.current.obstacleBonus,
      highScore: Math.max(gameStateRef.current.score, parseInt(localStorage.getItem('dinoHighScore') || '0')),
      speed: gameStateRef.current.speed,
      obstacleCount: obstaclesRef.current.length,
    });
  };

  const jump = useCallback(() => {
    if (!dinoRef.current.isJumping && gameStateRef.current.isPlaying && !gameStateRef.current.isPaused && !gameStateRef.current.gameOver) {
      dinoRef.current.velocityY = GAME_CONFIG.JUMP_FORCE;
      dinoRef.current.isJumping = true;
    }
  }, []);

  const startGame = () => {
    gameStateRef.current = {
      isPlaying: true,
      isPaused: false,
      gameOver: false,
      score: 0,
      distanceScore: 0,
      obstacleBonus: 0,
      speed: GAME_CONFIG.INITIAL_SPEED,
      frameCount: 0,
      lastObstacleX: 0,
      obstacleId: 0,
      nextObstacleDistance: GAME_CONFIG.MIN_OBSTACLE_GAP,
    };

    const groundY = GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT - GAME_CONFIG.DINO_HEIGHT;
    dinoRef.current = {
      x: GAME_CONFIG.DINO_X,
      y: groundY,
      width: GAME_CONFIG.DINO_WIDTH,
      height: GAME_CONFIG.DINO_HEIGHT,
      velocityY: 0,
      isJumping: false,
    };

    obstaclesRef.current = [];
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

  // Collision detection
  const checkCollision = (dino: typeof dinoRef.current, obstacle: Obstacle): boolean => {
    const padding = 4;
    return (
      dino.x + padding < obstacle.x + obstacle.width - padding &&
      dino.x + dino.width - padding > obstacle.x + padding &&
      dino.y + padding < obstacle.y + obstacle.height - padding &&
      dino.y + dino.height - padding > obstacle.y + padding
    );
  };

  // AGGRESSIVE OBSTACLE SPAWNING FUNCTION
  const spawnObstacle = () => {
    const obstacleTypes = ['cactus', 'bird', 'cactus', 'cactus']; // More cacti for variety
    const obstacleType = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)] as 'cactus' | 'bird';
    
    const newObstacle: Obstacle = {
      id: gameStateRef.current.obstacleId++,
      x: GAME_CONFIG.CANVAS_WIDTH,
      y: obstacleType === 'cactus' 
        ? GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT - 32
        : GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT - 55,
      width: obstacleType === 'cactus' ? 16 : 24,
      height: obstacleType === 'cactus' ? 32 : 16,
      type: obstacleType,
      passed: false,
    };
    
    obstaclesRef.current.push(newObstacle);
    gameStateRef.current.lastObstacleX = GAME_CONFIG.CANVAS_WIDTH;
    
    // Set next obstacle distance (shorter gaps = more obstacles!)
    gameStateRef.current.nextObstacleDistance = 
      GAME_CONFIG.MIN_OBSTACLE_GAP + Math.random() * (GAME_CONFIG.MAX_OBSTACLE_GAP - GAME_CONFIG.MIN_OBSTACLE_GAP);
    
    console.log(`🌵 Spawned ${obstacleType} #${newObstacle.id} | Total: ${obstaclesRef.current.length} | Next in: ${gameStateRef.current.nextObstacleDistance}px`);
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

    // 🏃‍♂️ CONTINUOUS SCORE INCREASE WHILE RUNNING!
    gameStateRef.current.distanceScore += GAME_CONFIG.SCORE_RATE;
    gameStateRef.current.score = Math.floor(gameStateRef.current.distanceScore) + gameStateRef.current.obstacleBonus;

    // Clear canvas
    ctx.clearRect(0, 0, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT);

    // Draw sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, GAME_CONFIG.CANVAS_HEIGHT);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT);

    // Update and draw clouds
    cloudsRef.current = cloudsRef.current.map(cloud => ({
      ...cloud,
      x: cloud.x - cloud.speed,
    })).filter(cloud => cloud.x > -60);

    // Add new clouds
    if (Math.random() < 0.002 && cloudsRef.current.length < 4) {
      cloudsRef.current.push({
        x: GAME_CONFIG.CANVAS_WIDTH,
        y: 20 + Math.random() * 40,
        width: 40,
        height: 20,
        speed: 0.5 + Math.random() * 1,
      });
    }

    // Draw clouds
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.1)';
    ctx.shadowBlur = 2;
    cloudsRef.current.forEach(cloud => {
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, 8, 0, Math.PI * 2);
      ctx.arc(cloud.x + 8, cloud.y, 12, 0, Math.PI * 2);
      ctx.arc(cloud.x + 16, cloud.y, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Draw ground
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.GROUND_HEIGHT);
    
    // Draw ground line
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT);
    ctx.lineTo(GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT);
    ctx.stroke();

    // Update dino physics
    if (dinoRef.current.isJumping) {
      dinoRef.current.velocityY += GAME_CONFIG.GRAVITY;
      dinoRef.current.y += dinoRef.current.velocityY;
    }

    const groundY = GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT - GAME_CONFIG.DINO_HEIGHT;
    if (dinoRef.current.y >= groundY) {
      dinoRef.current.y = groundY;
      dinoRef.current.velocityY = 0;
      dinoRef.current.isJumping = false;
    }

    // Draw dino
    ctx.save();
    
    // Dino body (main body)
    ctx.fillStyle = '#228B22';
    ctx.fillRect(dinoRef.current.x + 4, dinoRef.current.y + 8, 18, 16);
    
    // Dino head
    ctx.fillRect(dinoRef.current.x + 16, dinoRef.current.y, 12, 16);
    
    // Dino eye
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(dinoRef.current.x + 20, dinoRef.current.y + 4, 4, 4);
    ctx.fillStyle = '#000000';
    ctx.fillRect(dinoRef.current.x + 22, dinoRef.current.y + 5, 2, 2);
    
    // Dino legs (animated when running)
    ctx.fillStyle = '#228B22';
    if (!dinoRef.current.isJumping) {
      const legAnimation = Math.floor(gameStateRef.current.frameCount / 6) % 2;
      if (legAnimation === 0) {
        ctx.fillRect(dinoRef.current.x + 8, dinoRef.current.y + 24, 4, 8);
        ctx.fillRect(dinoRef.current.x + 16, dinoRef.current.y + 24, 4, 8);
      } else {
        ctx.fillRect(dinoRef.current.x + 6, dinoRef.current.y + 24, 4, 8);
        ctx.fillRect(dinoRef.current.x + 18, dinoRef.current.y + 24, 4, 8);
      }
    }
    
    // Dino tail
    ctx.fillRect(dinoRef.current.x, dinoRef.current.y + 12, 8, 8);
    
    // Dino arms
    ctx.fillRect(dinoRef.current.x + 2, dinoRef.current.y + 10, 6, 3);
    
    ctx.restore();

    // 🚀 UNLIMITED OBSTACLE SPAWNING - MUCH MORE AGGRESSIVE!
    const distanceFromLastObstacle = GAME_CONFIG.CANVAS_WIDTH - gameStateRef.current.lastObstacleX;
    
    // Spawn obstacles much more frequently!
    if (distanceFromLastObstacle >= gameStateRef.current.nextObstacleDistance) {
      spawnObstacle();
    }
    
    // BONUS: Spawn additional obstacles randomly for chaos!
    if (gameStateRef.current.frameCount % 30 === 0 && Math.random() < 0.3) {
      if (obstaclesRef.current.length === 0 || 
          (obstaclesRef.current[obstaclesRef.current.length - 1].x < GAME_CONFIG.CANVAS_WIDTH - 100)) {
        spawnObstacle();
      }
    }

    // Update obstacles and check for obstacle bonus scoring
    let obstacleBonus = false;
    obstaclesRef.current = obstaclesRef.current.map(obstacle => {
      const newObstacle = {
        ...obstacle,
        x: obstacle.x - gameStateRef.current.speed,
      };
      
      // Check if obstacle is passed for BONUS points
      if (!newObstacle.passed && newObstacle.x + newObstacle.width < dinoRef.current.x) {
        newObstacle.passed = true;
        gameStateRef.current.obstacleBonus += 10; // 10 bonus points per obstacle!
        obstacleBonus = true;
        console.log(`🎯 BONUS! +10 points | Passed ${newObstacle.type} #${newObstacle.id} | Total Bonus: ${gameStateRef.current.obstacleBonus}`);
      }
      
      return newObstacle;
    }).filter(obstacle => obstacle.x > -50);

    // Update speed based on total score (faster progression)
    if (obstacleBonus || gameStateRef.current.frameCount % 60 === 0) {
      gameStateRef.current.speed = Math.min(
        GAME_CONFIG.INITIAL_SPEED + (Math.floor(gameStateRef.current.score / 100) * GAME_CONFIG.SPEED_INCREMENT), 
        GAME_CONFIG.MAX_SPEED
      );
    }

    // Draw obstacles with enhanced visuals
    obstaclesRef.current.forEach(obstacle => {
      if (obstacle.type === 'cactus') {
        // Draw detailed cactus
        ctx.fillStyle = '#228B22';
        ctx.fillRect(obstacle.x + 2, obstacle.y, 12, obstacle.height);
        
        // Cactus details
        ctx.fillStyle = '#006400';
        ctx.fillRect(obstacle.x + 3, obstacle.y + 1, 10, obstacle.height - 2);
        
        // Cactus arms
        ctx.fillStyle = '#228B22';
        ctx.fillRect(obstacle.x - 2, obstacle.y + 8, 6, 12);
        ctx.fillRect(obstacle.x + 12, obstacle.y + 6, 6, 10);
        
        // Cactus spikes
        ctx.fillStyle = '#006400';
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(obstacle.x + 1, obstacle.y + 4 + i * 8, 2, 2);
          ctx.fillRect(obstacle.x + 13, obstacle.y + 6 + i * 8, 2, 2);
        }
      } else {
        // Draw detailed bird
        ctx.fillStyle = '#8B4513';
        
        // Bird body
        ctx.fillRect(obstacle.x + 4, obstacle.y + 4, 16, 8);
        
        // Bird head
        ctx.fillRect(obstacle.x + 16, obstacle.y + 2, 8, 6);
        
        // Bird beak
        ctx.fillStyle = '#FFA500';
        ctx.fillRect(obstacle.x + 22, obstacle.y + 4, 3, 2);
        
        // Bird eye
        ctx.fillStyle = '#000000';
        ctx.fillRect(obstacle.x + 18, obstacle.y + 3, 2, 2);
        
        // Animated wings
        const wingFlap = Math.sin(gameStateRef.current.frameCount * 0.3) * 3;
        ctx.fillStyle = '#654321';
        ctx.fillRect(obstacle.x + 2, obstacle.y + 2 + wingFlap, 8, 4);
        ctx.fillRect(obstacle.x + 14, obstacle.y + 2 - wingFlap, 8, 4);
        
        // Bird tail
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(obstacle.x, obstacle.y + 6, 6, 4);
      }
    });

    // Check collisions
    let collisionDetected = false;
    obstaclesRef.current.forEach(obstacle => {
      if (checkCollision(dinoRef.current, obstacle)) {
        collisionDetected = true;
        console.log(`💥 Collision with ${obstacle.type} #${obstacle.id} at x:${obstacle.x}`);
      }
    });

    // Handle collision
    if (collisionDetected) {
      gameStateRef.current.gameOver = true;
      gameStateRef.current.isPlaying = false;
      
      const newHighScore = Math.max(gameStateRef.current.score, parseInt(localStorage.getItem('dinoHighScore') || '0'));
      localStorage.setItem('dinoHighScore', newHighScore.toString());
      
      updateDisplayState();
      return;
    }

    // Update display state every few frames
    if (gameStateRef.current.frameCount % 5 === 0 || obstacleBonus) {
      updateDisplayState();
    }

    // Draw UI with enhanced scoring display
    ctx.fillStyle = '#333333';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`Score: ${gameStateRef.current.score}`, GAME_CONFIG.CANVAS_WIDTH - 20, 30);
    
    ctx.font = '14px Arial';
    ctx.fillText(`High: ${displayState.highScore}`, GAME_CONFIG.CANVAS_WIDTH - 20, 50);
    
    // Show score breakdown
    ctx.font = '12px Arial';
    ctx.fillStyle = '#666666';
    ctx.fillText(`Distance: ${Math.floor(gameStateRef.current.distanceScore)}`, GAME_CONFIG.CANVAS_WIDTH - 20, 70);
    ctx.fillStyle = '#228B22';
    ctx.fillText(`Bonus: ${gameStateRef.current.obstacleBonus}`, GAME_CONFIG.CANVAS_WIDTH - 20, 85);
    
    // Draw speed indicator
    ctx.fillStyle = '#333333';
    ctx.fillText(`Speed: ${gameStateRef.current.speed.toFixed(1)}`, GAME_CONFIG.CANVAS_WIDTH - 20, 105);

    // Draw obstacle count
    ctx.fillText(`Obstacles: ${obstaclesRef.current.length}`, GAME_CONFIG.CANVAS_WIDTH - 20, 120);
    
    // Draw next obstacle distance
    ctx.fillText(`Next: ${Math.max(0, gameStateRef.current.nextObstacleDistance - distanceFromLastObstacle).toFixed(0)}px`, GAME_CONFIG.CANVAS_WIDTH - 20, 135);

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

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (gameStateRef.current.gameOver) {
          startGame();
        } else {
          jump();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [jump]);

  // Touch controls
  const handleTouch = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (gameStateRef.current.gameOver) {
      startGame();
    } else {
      jump();
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-blue-100 to-blue-200 dark:from-gray-900 dark:to-gray-800 p-2 sm:p-4">
      {/* Mobile-Optimized Game Controls */}
      <div className="flex flex-col gap-2 sm:gap-4 mb-2 sm:mb-4">
        {/* Title Row */}
        <div className="flex items-center justify-center sm:justify-start">
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white text-center">
            🦕 Dino Runner - UNLIMITED MODE!
          </h3>
        </div>
        
        {/* Stats Row - Mobile Optimized */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
          <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
            <Trophy size={14} />
            <span>High: {displayState.highScore}</span>
          </div>
          <div className="font-bold text-green-600 bg-white/20 px-2 py-1 rounded">
            Score: {displayState.score}
          </div>
          <div className="bg-white/20 px-2 py-1 rounded">Speed: {displayState.speed.toFixed(1)}</div>
          <div className="text-blue-600 bg-white/20 px-2 py-1 rounded">Distance: {Math.floor(displayState.distanceScore)}</div>
          <div className="text-green-600 bg-white/20 px-2 py-1 rounded">Bonus: {displayState.obstacleBonus}</div>
        </div>
        
        {/* Control Buttons Row - Mobile Optimized */}
        <div className="flex flex-wrap gap-2 justify-center">
          {!displayState.isPlaying && !displayState.gameOver && (
            <button
              onClick={startGame}
              className="flex-1 min-w-[120px] px-3 py-2 sm:px-4 sm:py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2 transition-colors text-sm sm:text-base"
            >
              <Play size={16} />
              <span>Start Unlimited</span>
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
            className="block cursor-pointer w-full h-auto max-h-[50vh] sm:max-h-none"
            onTouchStart={handleTouch}
            onClick={handleTouch}
            style={{ 
              touchAction: 'none', // Prevent scrolling on touch
              userSelect: 'none'   // Prevent text selection
            }}
          />
          
          {/* Game Over Overlay - Mobile Optimized */}
          {displayState.gameOver && (
            <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 text-center shadow-xl max-w-sm w-full">
                <div className="text-3xl sm:text-4xl mb-2">💀</div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">Game Over!</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-2">
                  Final Score: <span className="font-bold text-green-600">{displayState.score}</span>
                </p>
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                  <p>Distance: {Math.floor(displayState.distanceScore)} • Bonus: {displayState.obstacleBonus}</p>
                </div>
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
                <div className="text-3xl sm:text-4xl mb-2">🦕</div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-2">UNLIMITED OBSTACLES!</h3>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-2">🏃‍♂️ Score increases while running!</p>
                <p className="text-sm sm:text-base text-green-600 dark:text-green-400 mb-2">🌵 +10 bonus per obstacle!</p>
                <p className="text-sm sm:text-base text-blue-600 dark:text-blue-400 mb-4 font-bold">Prepare for CHAOS!</p>
                <button
                  onClick={startGame}
                  className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-base sm:text-lg font-semibold"
                >
                  🚀 Start Unlimited Mode
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Instructions - Mobile Optimized */}
      <div className="mt-2 sm:mt-4 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-300 px-2">
        <p className="mb-1">
          🎮 <strong>Controls:</strong> Press SPACE or tap/click to jump
        </p>
        <p className="mb-1">
          🏃‍♂️ <strong>SCORING:</strong> Distance score increases while running • +10 bonus per obstacle passed!
        </p>
        <p className="text-xs opacity-75">
          💡 Speed increases every 100 points • Max speed: {GAME_CONFIG.MAX_SPEED} • Obstacles spawn every 120-180px!
        </p>
      </div>
    </div>
  );
}
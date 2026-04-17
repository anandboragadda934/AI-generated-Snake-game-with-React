import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GRID_SIZE, CELL_SIZE, INITIAL_SNAKE, INITIAL_DIRECTION, GAME_SPEED } from '../constants';
import { Point, Direction } from '../types';

export default function SnakeGame({ onScoreChange }: { onScoreChange?: (s: number) => void }) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);

  // Sync internal score to parent
  useEffect(() => {
    onScoreChange?.(score);
  }, [score, onScoreChange]);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      if (!currentSnake.some(segment => segment.x === newFood!.x && segment.y === newFood!.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setFood(generateFood(INITIAL_SNAKE));
  };

  const update = useCallback(() => {
    if (gameOver || isPaused) return;

    setSnake((prevSnake) => {
      const head = { ...prevSnake[0] };

      switch (direction) {
        case 'UP': head.y -= 1; break;
        case 'DOWN': head.y += 1; break;
        case 'LEFT': head.x -= 1; break;
        case 'RIGHT': head.x += 1; break;
      }

      // Check wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true);
        return prevSnake;
      }

      // Check self collision
      if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [head, ...prevSnake];

      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameOver, isPaused, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    const loop = (time: number) => {
      if (time - lastUpdateRef.current > GAME_SPEED) {
        update();
        lastUpdateRef.current = time;
      }
      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [update]);

  // Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#050005';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid (Scanline effect style)
    ctx.strokeStyle = '#100010';
    ctx.lineWidth = 1;
    for (let i = 0; i < GRID_SIZE; i++) {
       ctx.beginPath();
       ctx.moveTo(i * CELL_SIZE, 0);
       ctx.lineTo(i * CELL_SIZE, canvas.height);
       ctx.stroke();
       ctx.beginPath();
       ctx.moveTo(0, i * CELL_SIZE);
       ctx.lineTo(canvas.width, i * CELL_SIZE);
       ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#00ffff' : '#ff00ff';
      ctx.shadowBlur = index === 0 ? 10 : 0;
      ctx.shadowColor = '#00ffff';
      
      const padding = 1;
      ctx.fillRect(
        segment.x * CELL_SIZE + padding,
        segment.y * CELL_SIZE + padding,
        CELL_SIZE - padding * 2,
        CELL_SIZE - padding * 2
      );
      
      // Add a small "glitch" block occasionally
      if (Math.random() > 0.99) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE, 2);
      }
    });

    // Draw food
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ffffff';
    
    // Draw pixelated food
    ctx.fillRect(
        food.x * CELL_SIZE + 4,
        food.y * CELL_SIZE + 4,
        CELL_SIZE - 8,
        CELL_SIZE - 8
    );

    // Reset shadow
    ctx.shadowBlur = 0;
  }, [snake, food]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative group p-4 bg-black pixel-border">
        {/* Scanline overlay inside game area */}
        <div className="absolute inset-4 z-10 pointer-events-none overflow-hidden opacity-30">
          <div className="w-full h-full glitch-overlay" />
        </div>

        <canvas
          ref={canvasRef}
          width={GRID_SIZE * CELL_SIZE}
          height={GRID_SIZE * CELL_SIZE}
          className="relative block bg-[#050005] cursor-none"
        />

        <AnimatePresence>
          {(isPaused || gameOver) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20 px-8 text-center font-pixel"
            >
              {gameOver ? (
                <>
                  <h2 className="text-2xl text-[#ff00ff] mb-4 crt-text animate-pulse decoration-double underline">SIGNAL LOST</h2>
                  <p className="text-[#00ffff] text-[10px] mb-8 uppercase tracking-widest">FRAGMENTS SAVED: {score}</p>
                  <button
                    onClick={resetGame}
                    className="px-6 py-3 bg-[#00ffff] text-black font-bold uppercase tracking-widest hover:bg-[#ff00ff] transition-colors"
                  >
                    REBOOT
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-2xl text-white mb-6 animate-pulse">SYSTEM HALT</h2>
                  <p className="text-white/40 text-[8px] mb-8 leading-relaxed">PULSE FREQUENCY INTERRUPTED<br/>PRESS SPACE TO SYNC</p>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="w-16 h-16 border-2 border-[#ff00ff] flex items-center justify-center text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-all"
                  >
                    <svg viewBox="0 0 24 24" className="w-8 h-8 fill-current ml-1"><path d="M8 5v14l11-7z"/></svg>
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-8 text-[#ff00ff]/50 font-mono text-[8px] uppercase tracking-[0.3em] font-pixel">INPUT: ARROW_KEYS // STATUS: RUNNING</p>
    </div>
  );
}

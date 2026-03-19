import React, { useEffect, useRef, useState } from 'react';

const TILE_SIZE = 20;
const MAP = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 3, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 3, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 2, 1, 1, 1, 0, 1, 0, 1, 1, 1, 2, 1, 1, 1, 1],
  [0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0],
  [1, 1, 1, 1, 2, 1, 0, 1, 1, 4, 1, 1, 0, 1, 2, 1, 1, 1, 1],
  [0, 0, 0, 0, 2, 0, 0, 1, 4, 4, 4, 1, 0, 0, 2, 0, 0, 0, 0],
  [1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1],
  [0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0],
  [1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 2, 1],
  [1, 3, 2, 1, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2, 2, 1, 2, 3, 1],
  [1, 1, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 1, 1],
  [1, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

// 0: Empty, 1: Wall, 2: Pellet, 3: Power Pellet, 4: Ghost House

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | null;

interface Position {
  x: number;
  y: number;
}

interface Ghost {
  pos: Position;
  dir: Direction;
  color: string;
  isFrightened: boolean;
}

export default function PacmanGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [gameMap, setGameMap] = useState(MAP.map(row => [...row]));
  
  const pacmanPos = useRef<Position>({ x: 9 * TILE_SIZE, y: 15 * TILE_SIZE });
  const pacmanDir = useRef<Direction>(null);
  const nextDir = useRef<Direction>(null);
  const ghosts = useRef<Ghost[]>([
    { pos: { x: 9 * TILE_SIZE, y: 8 * TILE_SIZE }, dir: 'UP', color: 'red', isFrightened: false },
    { pos: { x: 8 * TILE_SIZE, y: 9 * TILE_SIZE }, dir: 'LEFT', color: 'pink', isFrightened: false },
    { pos: { x: 9 * TILE_SIZE, y: 9 * TILE_SIZE }, dir: 'UP', color: 'cyan', isFrightened: false },
    { pos: { x: 10 * TILE_SIZE, y: 9 * TILE_SIZE }, dir: 'RIGHT', color: 'orange', isFrightened: false },
  ]);

  const frightenedTimer = useRef<number | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': nextDir.current = 'UP'; break;
        case 'ArrowDown': nextDir.current = 'DOWN'; break;
        case 'ArrowLeft': nextDir.current = 'LEFT'; break;
        case 'ArrowRight': nextDir.current = 'RIGHT'; break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isWall = (x: number, y: number) => {
    const row = Math.floor(y / TILE_SIZE);
    const col = Math.floor(x / TILE_SIZE);
    if (row < 0 || row >= gameMap.length || col < 0 || col >= gameMap[0].length) return true;
    return gameMap[row][col] === 1;
  };

  const movePacman = () => {
    if (gameOver) return;

    let { x, y } = pacmanPos.current;
    const speed = 2;

    // Try to change direction
    if (nextDir.current) {
      let canChange = false;
      if (nextDir.current === 'UP' && x % TILE_SIZE === 0 && !isWall(x, y - speed)) canChange = true;
      if (nextDir.current === 'DOWN' && x % TILE_SIZE === 0 && !isWall(x, y + TILE_SIZE)) canChange = true;
      if (nextDir.current === 'LEFT' && y % TILE_SIZE === 0 && !isWall(x - speed, y)) canChange = true;
      if (nextDir.current === 'RIGHT' && y % TILE_SIZE === 0 && !isWall(x + TILE_SIZE, y)) canChange = true;

      if (canChange) {
        pacmanDir.current = nextDir.current;
        nextDir.current = null;
      }
    }

    // Move in current direction
    if (pacmanDir.current === 'UP' && !isWall(x, y - speed)) y -= speed;
    if (pacmanDir.current === 'DOWN' && !isWall(x, y + TILE_SIZE)) y += speed;
    if (pacmanDir.current === 'LEFT' && !isWall(x - speed, y)) x -= speed;
    if (pacmanDir.current === 'RIGHT' && !isWall(x + TILE_SIZE, y)) x += speed;

    // Wrap around
    if (x < 0) x = (gameMap[0].length - 1) * TILE_SIZE;
    if (x > (gameMap[0].length - 1) * TILE_SIZE) x = 0;

    pacmanPos.current = { x, y };

    // Eat pellets
    const row = Math.floor((y + TILE_SIZE / 2) / TILE_SIZE);
    const col = Math.floor((x + TILE_SIZE / 2) / TILE_SIZE);
    if (gameMap[row][col] === 2) {
      const newMap = [...gameMap];
      newMap[row] = [...newMap[row]];
      newMap[row][col] = 0;
      setGameMap(newMap);
      setScore(s => s + 10);
    } else if (gameMap[row][col] === 3) {
      const newMap = [...gameMap];
      newMap[row] = [...newMap[row]];
      newMap[row][col] = 0;
      setGameMap(newMap);
      setScore(s => s + 50);
      activatePowerPellet();
    }
  };

  const activatePowerPellet = () => {
    ghosts.current.forEach(g => g.isFrightened = true);
    if (frightenedTimer.current) clearTimeout(frightenedTimer.current);
    frightenedTimer.current = window.setTimeout(() => {
      ghosts.current.forEach(g => g.isFrightened = false);
    }, 10000);
  };

  const moveGhosts = () => {
    if (gameOver) return;

    ghosts.current.forEach(ghost => {
      const speed = ghost.isFrightened ? 1 : 2;
      let { x, y } = ghost.pos;

      // Simple AI: Move in current direction until wall, then pick random new direction
      const possibleDirs: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
      
      const canMove = (dir: Direction) => {
        if (dir === 'UP') return !isWall(x, y - speed);
        if (dir === 'DOWN') return !isWall(x, y + TILE_SIZE);
        if (dir === 'LEFT') return !isWall(x - speed, y);
        if (dir === 'RIGHT') return !isWall(x + TILE_SIZE, y);
        return false;
      };

      if (!canMove(ghost.dir) || Math.random() < 0.02) {
        const validDirs = possibleDirs.filter(d => canMove(d));
        if (validDirs.length > 0) {
          ghost.dir = validDirs[Math.floor(Math.random() * validDirs.length)];
        }
      }

      if (ghost.dir === 'UP') y -= speed;
      if (ghost.dir === 'DOWN') y += speed;
      if (ghost.dir === 'LEFT') x -= speed;
      if (ghost.dir === 'RIGHT') x += speed;

      // Wrap around
      if (x < 0) x = (gameMap[0].length - 1) * TILE_SIZE;
      if (x > (gameMap[0].length - 1) * TILE_SIZE) x = 0;

      ghost.pos = { x, y };

      // Collision with Pacman
      const dx = x - pacmanPos.current.x;
      const dy = y - pacmanPos.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < TILE_SIZE * 0.8) {
        if (ghost.isFrightened) {
          ghost.pos = { x: 9 * TILE_SIZE, y: 9 * TILE_SIZE };
          ghost.isFrightened = false;
          setScore(s => s + 200);
        } else {
          handleDeath();
        }
      }
    });
  };

  const handleDeath = () => {
    if (lives > 1) {
      setLives(l => l - 1);
      pacmanPos.current = { x: 9 * TILE_SIZE, y: 15 * TILE_SIZE };
      pacmanDir.current = null;
      nextDir.current = null;
      ghosts.current = [
        { pos: { x: 9 * TILE_SIZE, y: 8 * TILE_SIZE }, dir: 'UP', color: 'red', isFrightened: false },
        { pos: { x: 8 * TILE_SIZE, y: 9 * TILE_SIZE }, dir: 'LEFT', color: 'pink', isFrightened: false },
        { pos: { x: 9 * TILE_SIZE, y: 9 * TILE_SIZE }, dir: 'UP', color: 'cyan', isFrightened: false },
        { pos: { x: 10 * TILE_SIZE, y: 9 * TILE_SIZE }, dir: 'RIGHT', color: 'orange', isFrightened: false },
      ];
    } else {
      setGameOver(true);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const render = () => {
      movePacman();
      moveGhosts();

      // Clear
      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Map
      gameMap.forEach((row, r) => {
        row.forEach((cell, c) => {
          if (cell === 1) {
            ctx.fillStyle = '#1919A6';
            ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
          } else if (cell === 2) {
            ctx.fillStyle = '#FFB8AE';
            ctx.beginPath();
            ctx.arc(c * TILE_SIZE + TILE_SIZE / 2, r * TILE_SIZE + TILE_SIZE / 2, 2, 0, Math.PI * 2);
            ctx.fill();
          } else if (cell === 3) {
            ctx.fillStyle = '#FFB8AE';
            ctx.beginPath();
            ctx.arc(c * TILE_SIZE + TILE_SIZE / 2, r * TILE_SIZE + TILE_SIZE / 2, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      });

      // Draw Pacman
      ctx.fillStyle = 'yellow';
      ctx.beginPath();
      const centerX = pacmanPos.current.x + TILE_SIZE / 2;
      const centerY = pacmanPos.current.y + TILE_SIZE / 2;
      const radius = TILE_SIZE / 2 - 2;
      
      let startAngle = 0.2 * Math.PI;
      let endAngle = 1.8 * Math.PI;
      if (pacmanDir.current === 'UP') { startAngle = 1.7 * Math.PI; endAngle = 1.3 * Math.PI; }
      if (pacmanDir.current === 'DOWN') { startAngle = 0.7 * Math.PI; endAngle = 0.3 * Math.PI; }
      if (pacmanDir.current === 'LEFT') { startAngle = 1.2 * Math.PI; endAngle = 0.8 * Math.PI; }
      if (pacmanDir.current === 'RIGHT') { startAngle = 0.2 * Math.PI; endAngle = 1.8 * Math.PI; }

      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.lineTo(centerX, centerY);
      ctx.fill();

      // Draw Ghosts
      ghosts.current.forEach(ghost => {
        ctx.fillStyle = ghost.isFrightened ? '#2121FF' : ghost.color;
        ctx.beginPath();
        ctx.arc(ghost.pos.x + TILE_SIZE / 2, ghost.pos.y + TILE_SIZE / 2 - 2, TILE_SIZE / 2 - 2, Math.PI, 0);
        ctx.lineTo(ghost.pos.x + TILE_SIZE - 2, ghost.pos.y + TILE_SIZE - 2);
        ctx.lineTo(ghost.pos.x + 2, ghost.pos.y + TILE_SIZE - 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(ghost.pos.x + TILE_SIZE / 2 - 4, ghost.pos.y + TILE_SIZE / 2 - 4, 2, 0, Math.PI * 2);
        ctx.arc(ghost.pos.x + TILE_SIZE / 2 + 4, ghost.pos.y + TILE_SIZE / 2 - 4, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      if (gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
        ctx.font = '20px Arial';
        ctx.fillText('Press R to Restart', canvas.width / 2, canvas.height / 2 + 40);
      }

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationId);
  }, [gameMap, gameOver]);

  useEffect(() => {
    const handleRestart = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        if (gameOver) {
          setGameMap(MAP.map(row => [...row]));
          setScore(0);
          setLives(3);
          setGameOver(false);
          pacmanPos.current = { x: 9 * TILE_SIZE, y: 15 * TILE_SIZE };
          pacmanDir.current = null;
          nextDir.current = null;
          ghosts.current = [
            { pos: { x: 9 * TILE_SIZE, y: 8 * TILE_SIZE }, dir: 'UP', color: 'red', isFrightened: false },
            { pos: { x: 8 * TILE_SIZE, y: 9 * TILE_SIZE }, dir: 'LEFT', color: 'pink', isFrightened: false },
            { pos: { x: 9 * TILE_SIZE, y: 9 * TILE_SIZE }, dir: 'UP', color: 'cyan', isFrightened: false },
            { pos: { x: 10 * TILE_SIZE, y: 9 * TILE_SIZE }, dir: 'RIGHT', color: 'orange', isFrightened: false },
          ];
        }
      }
    };
    window.addEventListener('keydown', handleRestart);
    return () => window.removeEventListener('keydown', handleRestart);
  }, [gameOver]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-900 text-white font-mono p-4">
      <div className="mb-4 text-center">
        <h1 className="text-4xl font-bold mb-2 text-yellow-400">PAC-MAN</h1>
        <div className="flex gap-8 text-xl">
          <div>SCORE: <span className="text-yellow-400">{score}</span></div>
          <div>LIVES: <span className="text-red-500">{'❤'.repeat(lives)}</span></div>
        </div>
      </div>
      
      <div className="relative border-4 border-blue-900 rounded-lg overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          width={MAP[0].length * TILE_SIZE}
          height={MAP.length * TILE_SIZE}
          className="bg-black"
        />
      </div>

      <div className="mt-6 text-neutral-400 text-sm max-w-md text-center">
        <p>Use ARROW KEYS to move Pac-Man.</p>
        <p>Eat all pellets to clear the stage. Avoid the ghosts!</p>
        <p>Power pellets let you eat ghosts for extra points.</p>
      </div>
    </div>
  );
}

// Made By: Vicky2k7. Enhanced Edition
// Advanced Tic Tac Toe with multiple game modes

let c, ctx;
let gameState = {
    quit: false,
    gameOver: false,
    mouseX: 0,
    mouseY: 0,
    turn: 0,
    gridSize: 3,
    winCondition: 3,
    boardType: '3x3',
    gameMode: 'pvp',
    aiDifficulty: 'easy',
    timePerMove: 10,
    currentTimeLeft: 10,
    totalGameTime: 0,
    timerInterval: null,
    totalTimerInterval: null,
    soundEnabled: true,
    theme: 'light',
    currentLayer: 0,
    nestedActiveGrid: null,
    lastMove: null,
    animationQueue: [],
    winLine: null,
    particles: []
};

const EMOJI_ICONS = {
    heart: '❤️',
    star: '⭐',
    flame: '🔥',
    diamond: '💎'
};

const PLAYERS = [
    { name: 'Player 1', color: '#0066ff', icon: 'circle', customSymbol: 'O' },
    { name: 'Player 2', color: '#ff3300', icon: 'cross', customSymbol: 'X' }
];

const THEMES = {
    light: {
        bg: 'lightgray',
        lines: 'black',
        gridBg: 'lightgray'
    },
    dark: {
        bg: '#16213e',
        lines: '#e94560',
        gridBg: '#16213e'
    },
    cartoon: {
        bg: '#fcb69f',
        lines: '#ff6b6b',
        gridBg: '#fcb69f'
    },
    retro: {
        bg: '#daad86',
        lines: '#659dbd',
        gridBg: '#daad86'
    }
};

let grid = [];
let layerGrid = [];
let nestedGrid = [];

function initGrid() {
    grid = [];
    layerGrid = [];
    nestedGrid = [];
    
    switch (gameState.boardType) {
        case '3x3':
            gameState.gridSize = 3;
            gameState.winCondition = 3;
            for (let i = 0; i < 3; i++) {
                grid[i] = [];
                for (let j = 0; j < 3; j++) {
                    grid[i][j] = false;
                }
            }
            break;
            
        case '5x5':
            gameState.gridSize = 5;
            gameState.winCondition = 4;
            for (let i = 0; i < 5; i++) {
                grid[i] = [];
                for (let j = 0; j < 5; j++) {
                    grid[i][j] = false;
                }
            }
            break;
            
        case '3d':
            gameState.gridSize = 3;
            gameState.winCondition = 3;
            for (let layer = 0; layer < 2; layer++) {
                layerGrid[layer] = [];
                for (let i = 0; i < 3; i++) {
                    layerGrid[layer][i] = [];
                    for (let j = 0; j < 3; j++) {
                        layerGrid[layer][i][j] = false;
                    }
                }
            }
            gameState.currentLayer = 0;
            break;
            
        case 'nested':
            gameState.gridSize = 3;
            gameState.winCondition = 3;
            for (let bigI = 0; bigI < 3; bigI++) {
                nestedGrid[bigI] = [];
                for (let bigJ = 0; bigJ < 3; bigJ++) {
                    nestedGrid[bigI][bigJ] = {
                        winner: false,
                        grid: []
                    };
                    for (let i = 0; i < 3; i++) {
                        nestedGrid[bigI][bigJ].grid[i] = [];
                        for (let j = 0; j < 3; j++) {
                            nestedGrid[bigI][bigJ].grid[i][j] = false;
                        }
                    }
                }
            }
            gameState.nestedActiveGrid = null;
            break;
    }
}

function getCurrentGrid() {
    if (gameState.boardType === '3d') {
        return layerGrid[gameState.currentLayer];
    }
    return grid;
}

function setGridValue(i, j, value) {
    if (gameState.boardType === '3d') {
        layerGrid[gameState.currentLayer][i][j] = value;
    } else if (gameState.boardType === 'nested') {
        if (gameState.nestedActiveGrid) {
            const { bigI, bigJ } = gameState.nestedActiveGrid;
            nestedGrid[bigI][bigJ].grid[i][j] = value;
        }
    } else {
        grid[i][j] = value;
    }
}

function getGridValue(i, j) {
    if (gameState.boardType === '3d') {
        return layerGrid[gameState.currentLayer][i][j];
    } else if (gameState.boardType === 'nested') {
        if (gameState.nestedActiveGrid) {
            const { bigI, bigJ } = gameState.nestedActiveGrid;
            return nestedGrid[bigI][bigJ].grid[i][j];
        }
        return false;
    }
    return grid[i][j];
}

const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    if (!gameState.soundEnabled) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    switch (type) {
        case 'click':
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
            break;
            
        case 'win':
            oscillator.frequency.value = 523.25;
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
            
            const osc2 = audioContext.createOscillator();
            const gain2 = audioContext.createGain();
            osc2.connect(gain2);
            gain2.connect(audioContext.destination);
            osc2.frequency.value = 659.25;
            osc2.type = 'sine';
            gain2.gain.setValueAtTime(0.4, audioContext.currentTime);
            
            const osc3 = audioContext.createOscillator();
            const gain3 = audioContext.createGain();
            osc3.connect(gain3);
            gain3.connect(audioContext.destination);
            osc3.frequency.value = 783.99;
            osc3.type = 'sine';
            gain3.gain.setValueAtTime(0.4, audioContext.currentTime);
            
            oscillator.start(audioContext.currentTime);
            osc2.start(audioContext.currentTime + 0.15);
            osc3.start(audioContext.currentTime + 0.3);
            
            oscillator.stop(audioContext.currentTime + 0.5);
            osc2.stop(audioContext.currentTime + 0.65);
            osc3.stop(audioContext.currentTime + 0.8);
            break;
            
        case 'draw':
            oscillator.frequency.value = 300;
            oscillator.type = 'triangle';
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.3);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
            break;
            
        case 'lose':
            oscillator.frequency.value = 200;
            oscillator.type = 'sawtooth';
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.4);
            break;
    }
}

function addAnimation(type, data) {
    gameState.animationQueue.push({ type, data, startTime: performance.now() });
}

function updateAnimations(currentTime) {
    gameState.animationQueue = gameState.animationQueue.filter(anim => {
        const elapsed = currentTime - anim.startTime;
        
        switch (anim.type) {
            case 'dropIn':
                if (elapsed > 300) return false;
                break;
            case 'winLine':
                if (elapsed > 800) return false;
                break;
            case 'celebrate':
                if (elapsed > 2000) return false;
                break;
        }
        return true;
    });
}

function createParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
        gameState.particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            life: 1,
            color: color,
            size: Math.random() * 6 + 2
        });
    }
}

function updateParticles() {
    gameState.particles = gameState.particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        p.vy += 0.2;
        return p.life > 0;
    });
}

function drawParticles() {
    gameState.particles.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;
}

function checkForWin(checkGrid, size, winCond) {
    const g = checkGrid;
    const n = size;
    const w = winCond;
    
    for (let i = 0; i < n; i++) {
        for (let j = 0; j <= n - w; j++) {
            let first = g[i][j];
            if (first !== false) {
                let match = true;
                for (let k = 1; k < w; k++) {
                    if (g[i][j + k] !== first) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    return { winner: first, line: [{ i, j }, { i, j: j + w - 1 }], type: 'horizontal' };
                }
            }
        }
    }
    
    for (let j = 0; j < n; j++) {
        for (let i = 0; i <= n - w; i++) {
            let first = g[i][j];
            if (first !== false) {
                let match = true;
                for (let k = 1; k < w; k++) {
                    if (g[i + k][j] !== first) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    return { winner: first, line: [{ i, j }, { i: i + w - 1, j }], type: 'vertical' };
                }
            }
        }
    }
    
    for (let i = 0; i <= n - w; i++) {
        for (let j = 0; j <= n - w; j++) {
            let first = g[i][j];
            if (first !== false) {
                let match = true;
                for (let k = 1; k < w; k++) {
                    if (g[i + k][j + k] !== first) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    return { winner: first, line: [{ i, j }, { i: i + w - 1, j: j + w - 1 }], type: 'diagonal' };
                }
            }
        }
    }
    
    for (let i = 0; i <= n - w; i++) {
        for (let j = w - 1; j < n; j++) {
            let first = g[i][j];
            if (first !== false) {
                let match = true;
                for (let k = 1; k < w; k++) {
                    if (g[i + k][j - k] !== first) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    return { winner: first, line: [{ i, j }, { i: i + w - 1, j: j - w + 1 }], type: 'diagonal' };
                }
            }
        }
    }
    
    return null;
}

function checkForDraw(checkGrid, size) {
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            if (checkGrid[i][j] === false) return false;
        }
    }
    return true;
}

function check3DWin() {
    for (let layer = 0; layer < 2; layer++) {
        const result = checkForWin(layerGrid[layer], 3, 3);
        if (result) {
            return { ...result, layer };
        }
    }
    
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (layerGrid[0][i][j] !== false && layerGrid[0][i][j] === layerGrid[1][i][j]) {
                return { winner: layerGrid[0][i][j], line: [{ i, j, layer: 0 }, { i, j, layer: 1 }], type: 'vertical-3d' };
            }
        }
    }
    
    return null;
}

function checkNestedWin() {
    const bigGrid = [];
    for (let i = 0; i < 3; i++) {
        bigGrid[i] = [];
        for (let j = 0; j < 3; j++) {
            bigGrid[i][j] = nestedGrid[i][j].winner;
        }
    }
    
    return checkForWin(bigGrid, 3, 3);
}

function check3DDraw() {
    for (let layer = 0; layer < 2; layer++) {
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (layerGrid[layer][i][j] === false) {
                    return false;
                }
            }
        }
    }
    return true;
}

function get3DEmptyCells() {
    const emptyCells = [];
    for (let layer = 0; layer < 2; layer++) {
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (layerGrid[layer][i][j] === false) {
                    emptyCells.push({ layer, i, j });
                }
            }
        }
    }
    return emptyCells;
}

function evaluate3DPosition(player) {
    let score = 0;
    const opponent = player === 0 ? 1 : 0;
    
    for (let layer = 0; layer < 2; layer++) {
        score += evaluatePosition(layerGrid[layer], player, 3, 3);
    }
    
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            const l0 = layerGrid[0][i][j];
            const l1 = layerGrid[1][i][j];
            if (l0 === player && l1 === player) {
                score += 500;
            } else if (l0 === player && l1 === false) {
                score += 50;
            } else if (l0 === false && l1 === player) {
                score += 50;
            }
            if (l0 === opponent && l1 === opponent) {
                score -= 500;
            } else if (l0 === opponent && l1 === false) {
                score -= 50;
            } else if (l0 === false && l1 === opponent) {
                score -= 50;
            }
        }
    }
    
    return score;
}

function get3DAIMove() {
    const emptyCells = get3DEmptyCells();
    if (emptyCells.length === 0) return null;
    
    if (gameState.aiDifficulty === 'easy') {
        return emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }
    
    for (const cell of emptyCells) {
        layerGrid[cell.layer][cell.i][cell.j] = 1;
        const win = check3DWin();
        layerGrid[cell.layer][cell.i][cell.j] = false;
        if (win) return cell;
    }
    
    for (const cell of emptyCells) {
        layerGrid[cell.layer][cell.i][cell.j] = 0;
        const win = check3DWin();
        layerGrid[cell.layer][cell.i][cell.j] = false;
        if (win) return cell;
    }
    
    if (gameState.aiDifficulty === 'medium') {
        if (Math.random() < 0.6) {
            return emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }
    }
    
    let bestScore = -Infinity;
    let bestMove = emptyCells[0];
    
    for (const cell of emptyCells) {
        layerGrid[cell.layer][cell.i][cell.j] = 1;
        const score = evaluate3DPosition(1);
        layerGrid[cell.layer][cell.i][cell.j] = false;
        
        if (score > bestScore) {
            bestScore = score;
            bestMove = cell;
        }
    }
    
    return bestMove;
}

function evaluatePosition(checkGrid, player, size, winCond) {
    let score = 0;
    const opponent = player === 0 ? 1 : 0;
    
    for (let i = 0; i < size; i++) {
        for (let j = 0; j <= size - winCond; j++) {
            let playerCount = 0;
            let opponentCount = 0;
            let emptyCount = 0;
            for (let k = 0; k < winCond; k++) {
                const val = checkGrid[i][j + k];
                if (val === player) playerCount++;
                else if (val === opponent) opponentCount++;
                else emptyCount++;
            }
            if (opponentCount === 0) {
                score += Math.pow(10, playerCount);
            }
            if (playerCount === 0 && opponentCount > 0) {
                score -= Math.pow(10, opponentCount);
            }
        }
    }
    
    for (let j = 0; j < size; j++) {
        for (let i = 0; i <= size - winCond; i++) {
            let playerCount = 0;
            let opponentCount = 0;
            for (let k = 0; k < winCond; k++) {
                const val = checkGrid[i + k][j];
                if (val === player) playerCount++;
                else if (val === opponent) opponentCount++;
            }
            if (opponentCount === 0) {
                score += Math.pow(10, playerCount);
            }
            if (playerCount === 0 && opponentCount > 0) {
                score -= Math.pow(10, opponentCount);
            }
        }
    }
    
    return score;
}

function minimax(checkGrid, depth, isMaximizing, alpha, beta, size, winCond) {
    const winResult = checkForWin(checkGrid, size, winCond);
    if (winResult) {
        return winResult.winner === 1 ? 1000 - depth : -1000 + depth;
    }
    
    if (checkForDraw(checkGrid, size)) return 0;
    
    if (isMaximizing) {
        let maxEval = -Infinity;
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (checkGrid[i][j] === false) {
                    checkGrid[i][j] = 1;
                    const evalScore = minimax(checkGrid, depth + 1, false, alpha, beta, size, winCond);
                    checkGrid[i][j] = false;
                    maxEval = Math.max(maxEval, evalScore);
                    alpha = Math.max(alpha, evalScore);
                    if (beta <= alpha) break;
                }
            }
        }
        return maxEval;
    } else {
        let minEval = Infinity;
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (checkGrid[i][j] === false) {
                    checkGrid[i][j] = 0;
                    const evalScore = minimax(checkGrid, depth + 1, true, alpha, beta, size, winCond);
                    checkGrid[i][j] = false;
                    minEval = Math.min(minEval, evalScore);
                    beta = Math.min(beta, evalScore);
                    if (beta <= alpha) break;
                }
            }
        }
        return minEval;
    }
}

function getAIMove() {
    const currentGrid = getCurrentGrid();
    const size = gameState.gridSize;
    const winCond = gameState.winCondition;
    const emptyCells = [];
    
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            if (currentGrid[i][j] === false) {
                emptyCells.push({ i, j });
            }
        }
    }
    
    if (emptyCells.length === 0) return null;
    
    switch (gameState.aiDifficulty) {
        case 'easy':
            return emptyCells[Math.floor(Math.random() * emptyCells.length)];
            
        case 'medium':
            for (const cell of emptyCells) {
                currentGrid[cell.i][cell.j] = 1;
                const win = checkForWin(currentGrid, size, winCond);
                currentGrid[cell.i][cell.j] = false;
                if (win) return cell;
            }
            
            for (const cell of emptyCells) {
                currentGrid[cell.i][cell.j] = 0;
                const win = checkForWin(currentGrid, size, winCond);
                currentGrid[cell.i][cell.j] = false;
                if (win) return cell;
            }
            
            if (Math.random() < 0.7) {
                return emptyCells[Math.floor(Math.random() * emptyCells.length)];
            }
            
        case 'hard':
            const gridCopy = [];
            for (let i = 0; i < size; i++) {
                gridCopy[i] = [];
                for (let j = 0; j < size; j++) {
                    gridCopy[i][j] = currentGrid[i][j];
                }
            }
            
            let bestScore = -Infinity;
            let bestMove = emptyCells[0];
            
            for (const cell of emptyCells) {
                gridCopy[cell.i][cell.j] = 1;
                const score = minimax(gridCopy, 0, false, -Infinity, Infinity, size, winCond);
                gridCopy[cell.i][cell.j] = false;
                
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = cell;
                }
            }
            
            return bestMove;
    }
    
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function findBoxFromPos(x, y, d = 3) {
    const i = Math.floor(x / (c.width / d));
    const j = Math.floor(y / (c.height / d));
    
    return {
        x: i * (c.width / d) + c.width / (d * 2),
        y: j * (c.width / d) + c.height / (d * 2),
        i, j
    };
}

function withinCanvasBounds(x, y) {
    return (x >= 0 && x <= c.width && y >= 0 && y <= c.height);
}

function drawPlayerIcon(x, y, player, size, alpha = 1) {
    const p = PLAYERS[player];
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = p.color;
    ctx.fillStyle = p.color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.font = `${size * 1.5}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    switch (p.icon) {
        case 'circle':
            ctx.beginPath();
            ctx.arc(x, y, size * 0.8, 0, Math.PI * 2);
            ctx.stroke();
            break;
            
        case 'cross':
            ctx.beginPath();
            ctx.moveTo(x - size * 0.7, y - size * 0.7);
            ctx.lineTo(x + size * 0.7, y + size * 0.7);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x - size * 0.7, y + size * 0.7);
            ctx.lineTo(x + size * 0.7, y - size * 0.7);
            ctx.stroke();
            break;
            
        case 'heart':
        case 'star':
        case 'flame':
        case 'diamond':
            ctx.fillText(EMOJI_ICONS[p.icon], x, y);
            break;
            
        case 'custom':
            ctx.fillText(p.customSymbol, x, y);
            break;
    }
    
    ctx.globalAlpha = 1;
}

function drawGrid() {
    const theme = THEMES[gameState.theme];
    const size = gameState.gridSize;
    
    ctx.fillStyle = theme.gridBg;
    ctx.fillRect(0, 0, c.width, c.height);
    
    ctx.strokeStyle = theme.lines;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    
    if (gameState.boardType === 'nested') {
        for (let i = 1; i <= 2; i++) {
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(0, i * (c.width / 3));
            ctx.lineTo(c.width, i * (c.width / 3));
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(i * (c.height / 3), 0);
            ctx.lineTo(i * (c.height / 3), c.height);
            ctx.stroke();
        }
        
        const cellSize = c.width / 3;
        for (let bigI = 0; bigI < 3; bigI++) {
            for (let bigJ = 0; bigJ < 3; bigJ++) {
                const offsetX = bigI * cellSize;
                const offsetY = bigJ * cellSize;
                const smallCellSize = cellSize / 3;
                
                ctx.lineWidth = 1;
                for (let i = 1; i <= 2; i++) {
                    ctx.beginPath();
                    ctx.moveTo(offsetX, offsetY + i * smallCellSize);
                    ctx.lineTo(offsetX + cellSize, offsetY + i * smallCellSize);
                    ctx.stroke();
                    
                    ctx.beginPath();
                    ctx.moveTo(offsetX + i * smallCellSize, offsetY);
                    ctx.lineTo(offsetX + i * smallCellSize, offsetY + cellSize);
                    ctx.stroke();
                }
                
                if (nestedGrid[bigI][bigJ].winner !== false) {
                    const winner = nestedGrid[bigI][bigJ].winner;
                    ctx.globalAlpha = 0.3;
                    drawPlayerIcon(offsetX + cellSize / 2, offsetY + cellSize / 2, winner, cellSize * 0.35, 0.3);
                    ctx.globalAlpha = 1;
                }
                
                if (gameState.nestedActiveGrid && 
                    gameState.nestedActiveGrid.bigI === bigI && 
                    gameState.nestedActiveGrid.bigJ === bigJ) {
                    ctx.strokeStyle = PLAYERS[gameState.turn].color;
                    ctx.lineWidth = 3;
                    ctx.strokeRect(offsetX + 5, offsetY + 5, cellSize - 10, cellSize - 10);
                    ctx.strokeStyle = theme.lines;
                }
            }
        }
        
        for (let bigI = 0; bigI < 3; bigI++) {
            for (let bigJ = 0; bigJ < 3; bigJ++) {
                if (nestedGrid[bigI][bigJ].winner !== false) continue;
                
                const offsetX = bigI * cellSize;
                const offsetY = bigJ * cellSize;
                const smallCellSize = cellSize / 3;
                
                for (let i = 0; i < 3; i++) {
                    for (let j = 0; j < 3; j++) {
                        const val = nestedGrid[bigI][bigJ].grid[i][j];
                        if (val !== false) {
                            drawPlayerIcon(
                                offsetX + i * smallCellSize + smallCellSize / 2,
                                offsetY + j * smallCellSize + smallCellSize / 2,
                                val, smallCellSize * 0.3
                            );
                        }
                    }
                }
            }
        }
        
    } else if (gameState.boardType === '3d') {
        const layerOffset = gameState.currentLayer * 30;
        
        ctx.save();
        ctx.translate(15, 15);
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = '#888';
        
        const cellSize3d = (c.width - 30) / 3;
        for (let i = 1; i <= 2; i++) {
            ctx.beginPath();
            ctx.moveTo(0, i * cellSize3d);
            ctx.lineTo(c.width - 30, i * cellSize3d);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(i * cellSize3d, 0);
            ctx.lineTo(i * cellSize3d, c.height - 30);
            ctx.stroke();
        }
        
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                const val = layerGrid[gameState.currentLayer === 0 ? 1 : 0][i][j];
                if (val !== false) {
                    drawPlayerIcon(
                        i * cellSize3d + cellSize3d / 2,
                        j * cellSize3d + cellSize3d / 2,
                        val, cellSize3d * 0.25, 0.3
                    );
                }
            }
        }
        
        ctx.restore();
        ctx.globalAlpha = 1;
        ctx.translate(-layerOffset, -layerOffset);
        
        const currentCellSize = (c.width - 30) / 3;
        for (let i = 1; i <= 2; i++) {
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(layerOffset, layerOffset + i * currentCellSize);
            ctx.lineTo(c.width - 30 + layerOffset, layerOffset + i * currentCellSize);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(layerOffset + i * currentCellSize, layerOffset);
            ctx.lineTo(layerOffset + i * currentCellSize, c.height - 30 + layerOffset);
            ctx.stroke();
        }
        
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                const val = layerGrid[gameState.currentLayer][i][j];
                if (val !== false) {
                    drawPlayerIcon(
                        layerOffset + i * currentCellSize + currentCellSize / 2,
                        layerOffset + j * currentCellSize + currentCellSize / 2,
                        val, currentCellSize * 0.3
                    );
                }
            }
        }
        
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        
        ctx.font = 'bold 16px Arial';
        ctx.fillStyle = PLAYERS[0].color;
        ctx.textAlign = 'center';
        ctx.fillText(`Layer ${gameState.currentLayer + 1}`, c.width / 2, 20);
        
        ctx.font = '12px Arial';
        ctx.fillStyle = theme.lines;
        ctx.fillText('Click outside grid to switch layers', c.width / 2, c.height - 10);
        
    } else {
        const cellSize = c.width / size;
        
        for (let i = 1; i < size; i++) {
            ctx.beginPath();
            ctx.moveTo(0, i * cellSize);
            ctx.lineTo(c.width, i * cellSize);
            ctx.stroke();
        }
        for (let i = 1; i < size; i++) {
            ctx.beginPath();
            ctx.moveTo(i * cellSize, 0);
            ctx.lineTo(i * cellSize, c.height);
            ctx.stroke();
        }
        
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (grid[i][j] !== false) {
                    drawPlayerIcon(
                        i * cellSize + cellSize / 2,
                        j * cellSize + cellSize / 2,
                        grid[i][j], cellSize * 0.3
                    );
                }
            }
        }
    }
}

function drawWinLine(winResult) {
    if (!winResult) return;
    
    const size = gameState.gridSize;
    const cellSize = c.width / size;
    const theme = THEMES[gameState.theme];
    
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.7)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    
    if (gameState.boardType === '3d' && winResult.layer !== undefined) {
        const layerOffset = winResult.layer * 30;
        const currentCellSize = (c.width - 30) / 3;
        
        ctx.beginPath();
        ctx.moveTo(
            layerOffset + winResult.line[0].i * currentCellSize + currentCellSize / 2,
            layerOffset + winResult.line[0].j * currentCellSize + currentCellSize / 2
        );
        ctx.lineTo(
            layerOffset + winResult.line[1].i * currentCellSize + currentCellSize / 2,
            layerOffset + winResult.line[1].j * currentCellSize + currentCellSize / 2
        );
        ctx.stroke();
    } else if (gameState.boardType === 'nested') {
        const cellSize = c.width / 3;
        ctx.beginPath();
        ctx.moveTo(
            winResult.line[0].i * cellSize + cellSize / 2,
            winResult.line[0].j * cellSize + cellSize / 2
        );
        ctx.lineTo(
            winResult.line[1].i * cellSize + cellSize / 2,
            winResult.line[1].j * cellSize + cellSize / 2
        );
        ctx.stroke();
    } else {
        ctx.beginPath();
        ctx.moveTo(
            winResult.line[0].i * cellSize + cellSize / 2,
            winResult.line[0].j * cellSize + cellSize / 2
        );
        ctx.lineTo(
            winResult.line[1].i * cellSize + cellSize / 2,
            winResult.line[1].j * cellSize + cellSize / 2
        );
        ctx.stroke();
    }
}

function drawPreview() {
    if (gameState.quit || gameState.gameOver) return;
    
    const theme = THEMES[gameState.theme];
    const size = gameState.gridSize;
    
    if (!withinCanvasBounds(gameState.mouseX, gameState.mouseY)) return;
    
    if (gameState.boardType === 'nested') {
        const bigCellSize = c.width / 3;
        const bigI = Math.floor(gameState.mouseX / bigCellSize);
        const bigJ = Math.floor(gameState.mouseY / bigCellSize);
        
        if (gameState.nestedActiveGrid) {
            if (bigI === gameState.nestedActiveGrid.bigI && bigJ === gameState.nestedActiveGrid.bigJ) {
                const smallCellSize = bigCellSize / 3;
                const localX = gameState.mouseX - bigI * bigCellSize;
                const localY = gameState.mouseY - bigJ * bigCellSize;
                const i = Math.floor(localX / smallCellSize);
                const j = Math.floor(localY / smallCellSize);
                
                if (nestedGrid[bigI][bigJ].grid[i][j] === false) {
                    const centerX = bigI * bigCellSize + i * smallCellSize + smallCellSize / 2;
                    const centerY = bigJ * bigCellSize + j * smallCellSize + smallCellSize / 2;
                    ctx.globalAlpha = 0.3;
                    drawPlayerIcon(centerX, centerY, gameState.turn, smallCellSize * 0.3);
                    ctx.globalAlpha = 1;
                }
            }
        } else {
            if (nestedGrid[bigI][bigJ].winner === false) {
                const smallCellSize = bigCellSize / 3;
                const localX = gameState.mouseX - bigI * bigCellSize;
                const localY = gameState.mouseY - bigJ * bigCellSize;
                const i = Math.floor(localX / smallCellSize);
                const j = Math.floor(localY / smallCellSize);
                
                if (i >= 0 && i < 3 && j >= 0 && j < 3 && nestedGrid[bigI][bigJ].grid[i][j] === false) {
                    const centerX = bigI * bigCellSize + i * smallCellSize + smallCellSize / 2;
                    const centerY = bigJ * bigCellSize + j * smallCellSize + smallCellSize / 2;
                    ctx.globalAlpha = 0.3;
                    drawPlayerIcon(centerX, centerY, gameState.turn, smallCellSize * 0.3);
                    ctx.globalAlpha = 1;
                }
            }
        }
    } else if (gameState.boardType === '3d') {
        const layerOffset = gameState.currentLayer * 30;
        const cellSize = (c.width - 30) / 3;
        const adjustedX = gameState.mouseX - layerOffset;
        const adjustedY = gameState.mouseY - layerOffset;
        
        if (adjustedX >= 0 && adjustedX <= c.width - 30 && adjustedY >= 0 && adjustedY <= c.height - 30) {
            const i = Math.floor(adjustedX / cellSize);
            const j = Math.floor(adjustedY / cellSize);
            
            if (i >= 0 && i < 3 && j >= 0 && j < 3 && layerGrid[gameState.currentLayer][i][j] === false) {
                const centerX = layerOffset + i * cellSize + cellSize / 2;
                const centerY = layerOffset + j * cellSize + cellSize / 2;
                ctx.globalAlpha = 0.3;
                drawPlayerIcon(centerX, centerY, gameState.turn, cellSize * 0.3);
                ctx.globalAlpha = 1;
            }
        }
    } else {
        const pos = findBoxFromPos(gameState.mouseX, gameState.mouseY, size);
        const currentGrid = getCurrentGrid();
        
        if (pos.i >= 0 && pos.i < size && pos.j >= 0 && pos.j < size && currentGrid[pos.i][pos.j] === false) {
            ctx.globalAlpha = 0.3;
            const cellSize = c.width / size;
            drawPlayerIcon(pos.x, pos.y, gameState.turn, cellSize * 0.3);
            ctx.globalAlpha = 1;
        }
    }
}

function draw(currentTime = performance.now()) {
    updateAnimations(currentTime);
    updateParticles();
    
    ctx.clearRect(0, 0, c.width, c.height);
    
    drawGrid();
    drawParticles();
    
    if (!gameState.quit && !gameState.gameOver) {
        drawPreview();
        requestAnimationFrame(draw);
    } else {
        let winResult = null;
        
        if (gameState.boardType === '3d') {
            winResult = check3DWin();
        } else if (gameState.boardType === 'nested') {
            winResult = checkNestedWin();
        } else {
            winResult = checkForWin(grid, gameState.gridSize, gameState.winCondition);
        }
        
        if (winResult) {
            drawWinLine(winResult);
        }
    }
}

function handleNestedClick(bigI, bigJ, localX, localY) {
    const smallCellSize = (c.width / 3) / 3;
    const i = Math.floor(localX / smallCellSize);
    const j = Math.floor(localY / smallCellSize);
    
    if (i < 0 || i >= 3 || j < 0 || j >= 3) return false;
    if (nestedGrid[bigI][bigJ].grid[i][j] !== false) return false;
    if (nestedGrid[bigI][bigJ].winner !== false) return false;
    
    nestedGrid[bigI][bigJ].grid[i][j] = gameState.turn;
    playSound('click');
    
    const smallWin = checkForWin(nestedGrid[bigI][bigJ].grid, 3, 3);
    if (smallWin) {
        nestedGrid[bigI][bigJ].winner = gameState.turn;
    }
    
    const nextBigGrid = nestedGrid[i][j];
    if (nextBigGrid.winner === false && !checkForDraw(nextBigGrid.grid, 3)) {
        gameState.nestedActiveGrid = { bigI: i, bigJ: j };
    } else {
        gameState.nestedActiveGrid = null;
    }
    
    const bigWin = checkNestedWin();
    if (bigWin) {
        gameState.quit = true;
        gameState.gameOver = true;
        gameState.winLine = bigWin;
        stopTimers();
        playSound('win');
        showResult('win', PLAYERS[gameState.turn].name);
        return false;
    }
    
    let allGridsFull = true;
    for (let bi = 0; bi < 3; bi++) {
        for (let bj = 0; bj < 3; bj++) {
            if (nestedGrid[bi][bj].winner === false) {
                for (let si = 0; si < 3; si++) {
                    for (let sj = 0; sj < 3; sj++) {
                        if (nestedGrid[bi][bj].grid[si][sj] === false) {
                            allGridsFull = false;
                            break;
                        }
                    }
                    if (!allGridsFull) break;
                }
            }
            if (!allGridsFull) break;
        }
        if (!allGridsFull) break;
    }
    
    if (allGridsFull) {
        gameState.quit = true;
        gameState.gameOver = true;
        stopTimers();
        playSound('draw');
        showResult('draw');
        return false;
    }
    
    return true;
}

function handleClick() {
    if (gameState.quit || gameState.gameOver) return;
    
    if (gameState.gameMode === 'ai' && gameState.turn === 1) return;
    
    if (!withinCanvasBounds(gameState.mouseX, gameState.mouseY)) {
        if (gameState.boardType === '3d') {
            gameState.currentLayer = 1 - gameState.currentLayer;
            draw();
        }
        return;
    }
    
    let moveMade = false;
    
    if (gameState.boardType === 'nested') {
        const bigCellSize = c.width / 3;
        const bigI = Math.floor(gameState.mouseX / bigCellSize);
        const bigJ = Math.floor(gameState.mouseY / bigCellSize);
        
        if (gameState.nestedActiveGrid) {
            if (bigI === gameState.nestedActiveGrid.bigI && bigJ === gameState.nestedActiveGrid.bigJ) {
                const localX = gameState.mouseX - bigI * bigCellSize;
                const localY = gameState.mouseY - bigJ * bigCellSize;
                moveMade = handleNestedClick(bigI, bigJ, localX, localY);
            }
        } else {
            if (nestedGrid[bigI][bigJ].winner === false) {
                const localX = gameState.mouseX - bigI * bigCellSize;
                const localY = gameState.mouseY - bigJ * bigCellSize;
                moveMade = handleNestedClick(bigI, bigJ, localX, localY);
            }
        }
        
        if (moveMade !== false) {
            gameState.turn = 1 - gameState.turn;
            updateTurnDisplay();
            resetMoveTimer();
            
            if (gameState.gameMode === 'ai' && gameState.turn === 1 && !gameState.quit) {
                setTimeout(makeAIMove, 500);
            }
        }
        return;
    }
    
    if (gameState.boardType === '3d') {
        const layerOffset = gameState.currentLayer * 30;
        const cellSize = (c.width - 30) / 3;
        const adjustedX = gameState.mouseX - layerOffset;
        const adjustedY = gameState.mouseY - layerOffset;
        
        if (adjustedX >= 0 && adjustedX <= c.width - 30 && adjustedY >= 0 && adjustedY <= c.height - 30) {
            const i = Math.floor(adjustedX / cellSize);
            const j = Math.floor(adjustedY / cellSize);
            
            if (i >= 0 && i < 3 && j >= 0 && j < 3 && layerGrid[gameState.currentLayer][i][j] === false) {
                layerGrid[gameState.currentLayer][i][j] = gameState.turn;
                playSound('click');
                moveMade = true;
            }
        }
    } else {
        const pos = findBoxFromPos(gameState.mouseX, gameState.mouseY, gameState.gridSize);
        const currentGrid = getCurrentGrid();
        
        if (pos.i >= 0 && pos.i < gameState.gridSize && 
            pos.j >= 0 && pos.j < gameState.gridSize && 
            currentGrid[pos.i][pos.j] === false) {
            setGridValue(pos.i, pos.j, gameState.turn);
            playSound('click');
            moveMade = true;
        }
    }
    
    if (moveMade) {
        let winResult = null;
        let isDraw = false;
        
        if (gameState.boardType === '3d') {
            winResult = check3DWin();
            if (!winResult) {
                isDraw = check3DDraw();
            }
        } else {
            const currentGrid = getCurrentGrid();
            winResult = checkForWin(currentGrid, gameState.gridSize, gameState.winCondition);
            if (!winResult) {
                isDraw = checkForDraw(currentGrid, gameState.gridSize);
            }
        }
        
        if (winResult) {
            gameState.quit = true;
            gameState.gameOver = true;
            gameState.winLine = winResult;
            stopTimers();
            playSound('win');
            showResult('win', PLAYERS[gameState.turn].name);
        } else if (isDraw) {
            gameState.quit = true;
            gameState.gameOver = true;
            stopTimers();
            playSound('draw');
            showResult('draw');
        } else {
            gameState.turn = 1 - gameState.turn;
            updateTurnDisplay();
            resetMoveTimer();
            
            if (gameState.gameMode === 'ai' && gameState.turn === 1) {
                setTimeout(makeAIMove, 500);
            }
        }
    }
}

function makeAIMove() {
    if (gameState.quit || gameState.gameOver) return;
    if (gameState.boardType === 'nested') {
        makeNestedAIMove();
        return;
    }
    
    let move = null;
    
    if (gameState.boardType === '3d') {
        move = get3DAIMove();
    } else {
        move = getAIMove();
    }
    
    if (!move) {
        if (gameState.boardType === '3d' && check3DDraw()) {
            gameState.quit = true;
            gameState.gameOver = true;
            stopTimers();
            playSound('draw');
            showResult('draw');
        }
        return;
    }
    
    if (gameState.boardType === '3d') {
        layerGrid[move.layer][move.i][move.j] = 1;
    } else {
        grid[move.i][move.j] = 1;
    }
    
    playSound('click');
    
    let winResult = null;
    let isDraw = false;
    
    if (gameState.boardType === '3d') {
        winResult = check3DWin();
        if (!winResult) {
            isDraw = check3DDraw();
        }
    } else {
        winResult = checkForWin(grid, gameState.gridSize, gameState.winCondition);
        if (!winResult) {
            isDraw = checkForDraw(grid, gameState.gridSize);
        }
    }
    
    if (winResult) {
        gameState.quit = true;
        gameState.gameOver = true;
        gameState.winLine = winResult;
        stopTimers();
        playSound('lose');
        showResult('lose', 'AI');
    } else if (isDraw) {
        gameState.quit = true;
        gameState.gameOver = true;
        stopTimers();
        playSound('draw');
        showResult('draw');
    } else {
        gameState.turn = 0;
        updateTurnDisplay();
        resetMoveTimer();
    }
    
    draw();
}

function makeNestedAIMove() {
    let availableMoves = [];
    
    if (gameState.nestedActiveGrid) {
        const { bigI, bigJ } = gameState.nestedActiveGrid;
        if (nestedGrid[bigI][bigJ].winner === false) {
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    if (nestedGrid[bigI][bigJ].grid[i][j] === false) {
                        availableMoves.push({ bigI, bigJ, i, j });
                    }
                }
            }
        }
    } else {
        for (let bigI = 0; bigI < 3; bigI++) {
            for (let bigJ = 0; bigJ < 3; bigJ++) {
                if (nestedGrid[bigI][bigJ].winner === false) {
                    for (let i = 0; i < 3; i++) {
                        for (let j = 0; j < 3; j++) {
                            if (nestedGrid[bigI][bigJ].grid[i][j] === false) {
                                availableMoves.push({ bigI, bigJ, i, j });
                            }
                        }
                    }
                }
            }
        }
    }
    
    if (availableMoves.length === 0) return;
    
    let bestMove = null;
    let bestScore = -Infinity;
    
    for (const move of availableMoves) {
        nestedGrid[move.bigI][move.bigJ].grid[move.i][move.j] = 1;
        
        let score = 0;
        const smallWin = checkForWin(nestedGrid[move.bigI][move.bigJ].grid, 3, 3);
        if (smallWin) {
            nestedGrid[move.bigI][move.bigJ].winner = 1;
        }
        
        const bigWin = checkNestedWin();
        if (bigWin && bigWin.winner === 1) {
            score = 10000;
        } else {
            score = evaluateNestedPosition(1);
        }
        
        nestedGrid[move.bigI][move.bigJ].grid[move.i][move.j] = false;
        if (smallWin) {
            nestedGrid[move.bigI][move.bigJ].winner = false;
        }
        
        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }
    
    if (!bestMove) {
        bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
    
    nestedGrid[bestMove.bigI][bestMove.bigJ].grid[bestMove.i][bestMove.j] = 1;
    playSound('click');
    
    const smallWin = checkForWin(nestedGrid[bestMove.bigI][bestMove.bigJ].grid, 3, 3);
    if (smallWin) {
        nestedGrid[bestMove.bigI][bestMove.bigJ].winner = 1;
    }
    
    const nextBigGrid = nestedGrid[bestMove.i][bestMove.j];
    if (nextBigGrid.winner === false && !checkForDraw(nextBigGrid.grid, 3)) {
        gameState.nestedActiveGrid = { bigI: bestMove.i, bigJ: bestMove.j };
    } else {
        gameState.nestedActiveGrid = null;
    }
    
    const bigWin = checkNestedWin();
    if (bigWin) {
        gameState.quit = true;
        gameState.gameOver = true;
        stopTimers();
        playSound('lose');
        showResult('lose', 'AI');
        return;
    }
    
    let allGridsFull = true;
    for (let bi = 0; bi < 3; bi++) {
        for (let bj = 0; bj < 3; bj++) {
            if (nestedGrid[bi][bj].winner === false) {
                for (let si = 0; si < 3; si++) {
                    for (let sj = 0; sj < 3; sj++) {
                        if (nestedGrid[bi][bj].grid[si][sj] === false) {
                            allGridsFull = false;
                            break;
                        }
                    }
                    if (!allGridsFull) break;
                }
            }
            if (!allGridsFull) break;
        }
        if (!allGridsFull) break;
    }
    
    if (allGridsFull) {
        gameState.quit = true;
        gameState.gameOver = true;
        stopTimers();
        playSound('draw');
        showResult('draw');
        return;
    }
    
    gameState.turn = 0;
    updateTurnDisplay();
    resetMoveTimer();
    draw();
}

function evaluateNestedPosition(player) {
    let score = 0;
    const opponent = player === 0 ? 1 : 0;
    
    for (let bigI = 0; bigI < 3; bigI++) {
        for (let bigJ = 0; bigJ < 3; bigJ++) {
            if (nestedGrid[bigI][bigJ].winner === player) {
                score += 100;
            } else if (nestedGrid[bigI][bigJ].winner === opponent) {
                score -= 100;
            } else {
                score += evaluatePosition(nestedGrid[bigI][bigJ].grid, player, 3, 3);
            }
        }
    }
    
    return score;
}

function updateTurnDisplay() {
    const turnEl = document.getElementById('player-turn');
    const playerName = PLAYERS[gameState.turn].name;
    turnEl.textContent = `${playerName}'s Turn`;
    turnEl.style.color = PLAYERS[gameState.turn].color;
}

function getBoardTypeDescription() {
    switch (gameState.boardType) {
        case '3x3':
            return 'Standard 3×3';
        case '5x5':
            return '5×5 Four-in-a-Row';
        case '3d':
            return '3D Double Layer';
        case 'nested':
            return 'Nested Ultimate';
        default:
            return '';
    }
}

function showResult(type, winner = '') {
    const modal = document.getElementById('result-modal');
    const title = document.getElementById('result-title');
    const message = document.getElementById('result-message');
    const boardType = getBoardTypeDescription();
    
    modal.classList.remove('hidden');
    message.className = '';
    
    switch (type) {
        case 'win':
            title.textContent = '🎉 Victory!';
            message.textContent = `${winner} wins the ${boardType} Tic Tac Toe game! Congratulations!`;
            message.classList.add('win');
            break;
        case 'lose':
            title.textContent = '😔 Defeat';
            message.textContent = `${winner} wins this ${boardType} game. Better luck next time!`;
            message.classList.add('lose');
            break;
        case 'draw':
            title.textContent = '🤝 Draw';
            message.textContent = `It's a tie in this ${boardType} game! Both players played well. Click "Play Again" to start a new game.`;
            message.classList.add('draw');
            break;
        case 'timeout':
            title.textContent = '⏰ Time\'s Up!';
            message.textContent = `${winner} wins by timeout in this timed ${boardType} match!`;
            message.classList.add('lose');
            break;
    }
}

function hideResult() {
    document.getElementById('result-modal').classList.add('hidden');
}

function resetMoveTimer() {
    if (gameState.gameMode !== 'timed') return;
    
    gameState.currentTimeLeft = gameState.timePerMove;
    updateTimerDisplay();
    
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
    
    gameState.timerInterval = setInterval(() => {
        gameState.currentTimeLeft--;
        updateTimerDisplay();
        
        if (gameState.currentTimeLeft <= 0) {
            handleTimeout();
        }
    }, 1000);
}

function startTotalTimer() {
    if (gameState.gameMode !== 'timed') return;
    
    if (gameState.totalTimerInterval) {
        clearInterval(gameState.totalTimerInterval);
    }
    
    gameState.totalGameTime = 0;
    updateTotalTimerDisplay();
    
    gameState.totalTimerInterval = setInterval(() => {
        gameState.totalGameTime++;
        updateTotalTimerDisplay();
    }, 1000);
}

function stopTimers() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
    if (gameState.totalTimerInterval) {
        clearInterval(gameState.totalTimerInterval);
        gameState.totalTimerInterval = null;
    }
}

function handleTimeout() {
    stopTimers();
    gameState.quit = true;
    gameState.gameOver = true;
    playSound('lose');
    
    const winner = gameState.turn === 0 ? PLAYERS[1].name : PLAYERS[0].name;
    showResult('timeout', winner);
}

function updateTimerDisplay() {
    const timerEl = document.getElementById('timer-value');
    timerEl.textContent = gameState.currentTimeLeft;
    
    timerEl.classList.remove('warning', 'critical');
    if (gameState.currentTimeLeft <= 3) {
        timerEl.classList.add('critical');
    } else if (gameState.currentTimeLeft <= 5) {
        timerEl.classList.add('warning');
    }
}

function updateTotalTimerDisplay() {
    const timerEl = document.getElementById('total-timer-value');
    const minutes = Math.floor(gameState.totalGameTime / 60);
    const seconds = gameState.totalGameTime % 60;
    timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function restartGame() {
    stopTimers();
    hideResult();
    
    gameState.quit = false;
    gameState.gameOver = false;
    gameState.turn = 0;
    gameState.winLine = null;
    gameState.particles = [];
    gameState.animationQueue = [];
    
    initGrid();
    updateTurnDisplay();
    
    if (gameState.gameMode === 'timed') {
        document.getElementById('timer-display').classList.remove('hidden');
        document.getElementById('total-time-display').classList.remove('hidden');
        resetMoveTimer();
        startTotalTimer();
    } else {
        document.getElementById('timer-display').classList.add('hidden');
        document.getElementById('total-time-display').classList.add('hidden');
    }
    
    draw();
}

function openSettings() {
    document.getElementById('settings-modal').classList.remove('hidden');
}

function closeSettings() {
    document.getElementById('settings-modal').classList.add('hidden');
}

function applySettings() {
    PLAYERS[0].name = document.getElementById('player1-name').value || 'Player 1';
    PLAYERS[0].color = document.getElementById('player1-color').value;
    PLAYERS[0].icon = document.getElementById('player1-icon').value;
    PLAYERS[0].customSymbol = document.getElementById('player1-custom').value || 'O';
    
    PLAYERS[1].name = document.getElementById('player2-name').value || 'Player 2';
    PLAYERS[1].color = document.getElementById('player2-color').value;
    PLAYERS[1].icon = document.getElementById('player2-icon').value;
    PLAYERS[1].customSymbol = document.getElementById('player2-custom').value || 'X';
    
    const activeModeBtn = document.querySelector('.mode-btn.active');
    if (activeModeBtn) {
        gameState.gameMode = activeModeBtn.dataset.mode;
    }
    
    gameState.aiDifficulty = document.getElementById('ai-difficulty').value;
    gameState.timePerMove = parseInt(document.getElementById('move-time').value);
    gameState.boardType = document.getElementById('board-type').value;
    
    const activeThemeBtn = document.querySelector('.theme-btn.active');
    if (activeThemeBtn) {
        gameState.theme = activeThemeBtn.dataset.theme;
        applyTheme(gameState.theme);
    }
    
    closeSettings();
    restartGame();
}

function applyTheme(theme) {
    document.body.className = '';
    if (theme !== 'light') {
        document.body.classList.add(`theme-${theme}`);
    }
}

function setupEventListeners() {
    window.addEventListener('mousemove', e => {
        const rect = c.getBoundingClientRect();
        gameState.mouseX = e.clientX - rect.x;
        gameState.mouseY = e.clientY - rect.y;
    });
    
    window.addEventListener('click', handleClick);
    
    document.getElementById('restart').addEventListener('click', restartGame);
    document.getElementById('settings-btn').addEventListener('click', openSettings);
    document.getElementById('close-settings').addEventListener('click', closeSettings);
    document.getElementById('apply-settings').addEventListener('click', applySettings);
    document.getElementById('play-again').addEventListener('click', () => {
        hideResult();
        restartGame();
    });
    
    document.getElementById('sound-toggle').addEventListener('change', (e) => {
        gameState.soundEnabled = e.target.checked;
    });
    
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const mode = btn.dataset.mode;
            document.getElementById('ai-settings').classList.toggle('hidden', mode !== 'ai');
            document.getElementById('timed-settings').classList.toggle('hidden', mode !== 'timed');
        });
    });
    
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    document.getElementById('player1-icon').addEventListener('change', (e) => {
        document.getElementById('player1-custom').classList.toggle('hidden', e.target.value !== 'custom');
    });
    
    document.getElementById('player2-icon').addEventListener('change', (e) => {
        document.getElementById('player2-custom').classList.toggle('hidden', e.target.value !== 'custom');
    });
    
    document.getElementById('settings-modal').addEventListener('click', (e) => {
        if (e.target.id === 'settings-modal') {
            closeSettings();
        }
    });
    
    document.getElementById('result-modal').addEventListener('click', (e) => {
        if (e.target.id === 'result-modal') {
            hideResult();
        }
    });
}

window.onload = () => {
    c = document.getElementById('gc');
    ctx = c.getContext('2d');
    
    initGrid();
    setupEventListeners();
    updateTurnDisplay();
    draw();
};

import { useEffect, useRef, useState } from 'react';
import { Dices, Disc3, Grid2x2, HelpCircle, Snowflake, Sparkles, Target, X } from 'lucide-react';
import { stealthAudio } from '../utils/stealthAudio';

interface PlayArcadeModalProps {
  coins: number;
  onAdjustCoins: (delta: number) => void;
  onClose: () => void;
}

type ArcadeTab = 'archery' | 'tictactoe' | 'betting' | 'memory' | 'wheel';
type CellMark = 'X' | 'O' | null;

const MEMORY_ICONS = ['🎄', '🎁', '⛄', '🔔', '🦌', '🍪'];
const WHEEL_SLICES: Array<{ label: string; mult: number; color: string }> = [
  { label: '5× GOLD', mult: 5, color: '#f59e0b' },
  { label: '0× COAL', mult: 0, color: '#334155' },
  { label: '2× BELL', mult: 2, color: '#d62828' },
  { label: '1× CANDY', mult: 1, color: '#166534' },
  { label: '3× STAR', mult: 3, color: '#eab308' },
  { label: '0.5× SNOW', mult: 0.5, color: '#0284c7' },
  { label: '1.5× HOLLY', mult: 1.5, color: '#15803d' },
  { label: '2× GIFT', mult: 2, color: '#b91c1c' },
];

const ARCADE_GUIDES: Record<
  ArcadeTab,
  {
    title: string;
    goal: string;
    steps: string[];
    payouts: string;
    tip: string;
  }
> = {
  archery: {
    title: '🎯 Bullseye Wreath Archery',
    goal: 'Hit as close to the Golden Star Bullseye center of the round Christmas wreath target as possible to multiply your staked Candy Coins!',
    steps: [
      'Pick your coin wager: 🪙 10, 🪙 20, or 🪙 50.',
      'Watch the glowing bow sight sweep in a smooth figure-8 curve across the round target board.',
      'Click "Release Arrow!" (or click/tap directly on the round target board) right when the crosshair passes over the center Star.',
    ],
    payouts: '⭐ Gold Star Center: Win +3× Coins | 🍬 Crimson Inner Ring: Win +1.5× Coins | 🌲 Pine Outer Ring: Safe (0 lost) | ❄️ Outside Rim: Lose stake.',
    tip: 'Count the beat of the figure-8 swing! Wait until the reticle passes dead-center before tapping.',
  },
  tictactoe: {
    title: '❄️ Frozen Ice Tic-Tac-Toe',
    goal: 'Outsmart the Snow Elf (⛄) on the enchanted ice grid by freezing 3 Grinch tiles (😈) in a straight horizontal, vertical, or diagonal line.',
    steps: [
      'Choose a stake (🪙 20, 🪙 30, or 🪙 60) and press "Freeze & Play (2.2×)". Your stake locks in when the ice arena begins.',
      'Tap any frosted ice tile to freeze your 😈 mark with an icy chime.',
      'The Snow Elf immediately responds with a ⛄ tile and tries to block your lines or claim three in a row.',
    ],
    payouts: '❄️ Win (3 in a row): Win 2.2× your stake | 🤝 Draw (full board): 100% stake refunded | 🥶 Elf Wins: Lose stake.',
    tip: 'Grab the center tile or a corner first, then build a fork with two simultaneous winning threats!',
  },
  betting: {
    title: "🎲 Santa's Golden Dice",
    goal: 'Predict the roll range of Santa’s oversized crimson & gold festive die to double or quintuple your Candy Coins!',
    steps: [
      'Pick your prediction type: Snow Low (1–3), Merry High (4–6), or high-risk Lucky 6.',
      'Select how many Candy Coins you want to wager (🪙 15, 🪙 25, or 🪙 60).',
      'Hit "Roll Festive Dice!" to spin the cube and reveal your roll.',
    ],
    payouts: '❄️ 1–3 Snow Low: +1× Profit (2× total) | 🎄 4–6 Merry High: +1× Profit (2× total) | ⭐ Lucky 6 Exact Roll: +4× Profit (5× total)!',
    tip: 'Low & High give steady 50/50 coin-building odds before you try Lucky 6 jackpots!',
  },
  memory: {
    title: '🃏 North Pole Gift Memory',
    goal: 'Uncover and match all 6 hidden Christmas pairs across the 12 frosted gift cards before running out of tries!',
    steps: [
      'Choose a stake (🪙 15, 🪙 25, or 🪙 50) and click "Shuffle & Play (2.5×)" to deal 12 face-down ice cards.',
      'Tap two frosted cards per turn to flip them over and reveal hidden holiday symbols (🎄 🎁 ⛄ 🔔 🦌 🍪).',
      'Matching pairs turn golden and stay open; mismatched pairs flip back over after a brief peek.',
    ],
    payouts: '🎉 Match all 6 pairs within 11 tries: Win 2.5× your stake | ❄️ Run out of tries: Lose stake.',
    tip: 'Focus on memorizing the top row first and pair newly uncovered icons right away to save tries!',
  },
  wheel: {
    title: "🎡 Santa's Candy Prize Wheel",
    goal: 'Spin the 8-slice festive prize wheel and land on high-multiplier Christmas wedges under the golden top pointer!',
    steps: [
      'Select your spin cost: 🪙 15, 🪙 30, or 🪙 60.',
      'Click "Spin Prize Wheel!" to set the 8-slice wheel spinning clockwise with ticking clacker chimes.',
      'When the wheel slows to a halt, whichever slice stops directly beneath the golden ▼ pointer decides your reward!',
    ],
    payouts: '⭐ 5× GOLD | 🌟 3× STAR | 🔔/🎁 2× BELL/GIFT | 🌿 1.5× HOLLY | 🍬 1× CANDY (Refund) | ❄️ 0.5× SNOW | 🪨 0× COAL.',
    tip: 'Over 6 out of 8 slices pay back 1× to 5×—a thrilling way to multiply coins before visiting the Dress or Equipment shops!',
  },
};

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function findWinningLine(board: CellMark[]): { winner: CellMark | 'draw' | null; line: number[] } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) return { winner: 'draw', line: [] };
  return { winner: null, line: [] };
}

function chooseElfMove(board: CellMark[]): number {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  if (empty.length === 0) return -1;
  // Check winning move for O, then block X
  for (const mark of ['O', 'X'] as const) {
    for (const idx of empty) {
      const test = [...board];
      test[idx] = mark;
      if (findWinningLine(test).winner === mark) return idx;
    }
  }
  if (empty.includes(4) && Math.random() < 0.7) return 4;
  return empty[Math.floor(Math.random() * empty.length)];
}

export function PlayArcadeModal({ coins, onAdjustCoins, onClose }: PlayArcadeModalProps) {
  const [tab, setTab] = useState<ArcadeTab>('archery');
  const [helpGame, setHelpGame] = useState<ArcadeTab | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
        window.clearInterval(id);
      }
    };
  }, []);

  // ---- 1. CIRCULAR NORTH POLE DARTBOARD ARCHERY ----
  const [aimPoint, setAimPoint] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [stuckArrows, setStuckArrows] = useState<Array<{ id: number; x: number; y: number; tier: string }>>([]);
  const [archeryBet, setArcheryBet] = useState(20);
  const [archeryResult, setArcheryResult] = useState<string>(
    'Track the swaying crosshair on the round wreath target and click Release Arrow!'
  );
  const aimPointRef = useRef<{ x: number; y: number }>({ x: 50, y: 50 });
  const arrowIdRef = useRef(1);

  useEffect(() => {
    if (tab !== 'archery') return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const sec = (now - t0) / 1000;
      // Smooth sweeping figure-8 crosshair sweeping across the round bullseye board
      const x = 50 + Math.sin(sec * 2.35) * 34;
      const y = 50 + Math.sin(sec * 3.15) * 26;
      const next = { x, y };
      aimPointRef.current = next;
      setAimPoint(next);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [tab]);

  const shootArrow = () => {
    if (coins < archeryBet) {
      setArcheryResult('Not enough Candy Coins for this throw!');
      return;
    }
    stealthAudio.playBowTwang();
    const { x, y } = aimPointRef.current;
    const radialDist = Math.hypot(x - 50, y - 50);

    let tier = 'miss';
    if (radialDist <= 10) {
      tier = 'gold';
      const net = archeryBet * 3;
      onAdjustCoins(net);
      window.setTimeout(() => stealthAudio.playVictory(), 120);
      setArcheryResult(`🎯 GOLDEN STAR BULLSEYE! Won +${net} Candy Coins!`);
    } else if (radialDist <= 22) {
      tier = 'crimson';
      const net = Math.round(archeryBet * 1.5);
      onAdjustCoins(net);
      window.setTimeout(() => stealthAudio.playLoot(), 120);
      setArcheryResult(`🏹 Peppermint Inner Ring! Won +${net} Candy Coins!`);
    } else if (radialDist <= 35) {
      tier = 'pine';
      setArcheryResult('🎄 Holly Outer Ring! Safe shot — coins refunded!');
    } else {
      onAdjustCoins(-archeryBet);
      window.setTimeout(() => stealthAudio.playSuspicious(), 120);
      setArcheryResult(`❄️ Snowy Rim Miss! Lost ${archeryBet} Candy Coins.`);
    }

    const id = arrowIdRef.current++;
    setStuckArrows((prev) => [...prev.slice(-4), { id, x, y, tier }]);
  };

  // ---- 2. FROZEN NORTH POLE TIC-TAC-TOE ----
  const [tttStake, setTttStake] = useState(30);
  const [tttActive, setTttActive] = useState(false);
  const [board, setBoard] = useState<CellMark[]>(Array(9).fill(null));
  const [winLine, setWinLine] = useState<number[]>([]);
  const [lastFrozenIdx, setLastFrozenIdx] = useState<number | null>(null);
  const [tttMsg, setTttMsg] = useState('Freeze 3 in a row to beat the Ice Elf for 2.2× Coins!');

  const startTicTacToe = () => {
    if (coins < tttStake) {
      setTttMsg('Not enough Candy Coins to start an Ice Match!');
      return;
    }
    onAdjustCoins(-tttStake);
    setBoard(Array(9).fill(null));
    setWinLine([]);
    setLastFrozenIdx(null);
    setTttActive(true);
    setTttMsg(`❄️ Frozen Arena Active (${tttStake} coins)! Your turn — freeze a tile!`);
    stealthAudio.playIcePlace();
  };

  const handleTttCell = (idx: number) => {
    if (!tttActive || board[idx] !== null) return;
    const next = [...board];
    next[idx] = 'X';
    setLastFrozenIdx(idx);
    stealthAudio.playIcePlace();

    let result = findWinningLine(next);
    if (!result.winner) {
      const aiPick = chooseElfMove(next);
      if (aiPick >= 0) {
        next[aiPick] = 'O';
        result = findWinningLine(next);
      }
    }
    setBoard(next);
    setWinLine(result.line);

    if (result.winner === 'X') {
      const reward = Math.round(tttStake * 2.2);
      onAdjustCoins(reward);
      setTttActive(false);
      stealthAudio.playFrozenWin();
      setTttMsg(`❄️🎉 FROST VICTORY! You won +${reward} Candy Coins!`);
    } else if (result.winner === 'O') {
      setTttActive(false);
      stealthAudio.playBusted();
      setTttMsg('🥶 The Snow Elf froze the board! Play another match?');
    } else if (result.winner === 'draw') {
      onAdjustCoins(tttStake);
      setTttActive(false);
      stealthAudio.playIcePlace();
      setTttMsg(`❄️ Frozen Draw! ${tttStake} Candy Coins refunded.`);
    }
  };

  // ---- 3. SANTA'S GOLDEN SLEIGH DICE ROLLER ----
  const [betAmount, setBetAmount] = useState(25);
  const [betPick, setBetPick] = useState<'low' | 'high' | 'lucky6'>('high');
  const [diceVal, setDiceVal] = useState<number>(6);
  const [diceRolling, setDiceRolling] = useState(false);
  const [betMsg, setBetMsg] = useState('Choose a lucky holiday wager and roll Santa’s Golden Die!');

  const rollBetDice = () => {
    if (diceRolling) return;
    if (coins < betAmount) {
      setBetMsg('Not enough Candy Coins for that wager!');
      return;
    }
    setDiceRolling(true);
    stealthAudio.playDiceRoll();

    let spins = 0;
    const rollTimer = window.setInterval(() => {
      spins += 1;
      setDiceVal(Math.floor(Math.random() * 6) + 1);
      if (spins >= 7) {
        window.clearInterval(rollTimer);
        const rolled = Math.floor(Math.random() * 6) + 1;
        setDiceVal(rolled);
        setDiceRolling(false);
        if (betPick === 'lucky6' && rolled === 6) {
          const win = betAmount * 4;
          onAdjustCoins(win);
          stealthAudio.playVictory();
          setBetMsg(`🎲 Lucky 6 JACKPOT! Won +${win} Candy Coins!`);
        } else if (betPick === 'high' && rolled >= 4) {
          onAdjustCoins(betAmount);
          stealthAudio.playLoot();
          setBetMsg(`🎲 Rolled ${rolled} (Merry High)! Won +${betAmount} Candy Coins!`);
        } else if (betPick === 'low' && rolled <= 3) {
          onAdjustCoins(betAmount);
          stealthAudio.playLoot();
          setBetMsg(`🎲 Rolled ${rolled} (Snow Low)! Won +${betAmount} Candy Coins!`);
        } else {
          onAdjustCoins(-betAmount);
          stealthAudio.playSuspicious();
          setBetMsg(`🎲 Rolled ${rolled}. Lost ${betAmount} Candy Coins — roll again!`);
        }
      }
    }, 55);
    timersRef.current.push(rollTimer);
  };

  // ---- 4. NORTH POLE GIFT MEMORY MATCH ----
  const [memStake, setMemStake] = useState(25);
  const [memActive, setMemActive] = useState(false);
  const [memCards, setMemCards] = useState<Array<{ id: number; icon: string; matched: boolean; flipped: boolean }>>([]);
  const [memMovesLeft, setMemMovesLeft] = useState(11);
  const [memSelected, setMemSelected] = useState<number[]>([]);
  const [memLocked, setMemLocked] = useState(false);
  const [memMsg, setMemMsg] = useState('Match all 6 Christmas pairs within 11 tries to win 2.5× Coins!');

  const startMemoryMatch = () => {
    if (coins < memStake) {
      setMemMsg('Not enough Candy Coins to start Gift Memory!');
      return;
    }
    onAdjustCoins(-memStake);
    const shuffled = [...MEMORY_ICONS, ...MEMORY_ICONS]
      .sort(() => Math.random() - 0.5)
      .map((icon, idx) => ({ id: idx, icon, matched: false, flipped: false }));
    setMemCards(shuffled);
    setMemSelected([]);
    setMemMovesLeft(11);
    setMemLocked(false);
    setMemActive(true);
    setMemMsg(`🃏 Match all 6 pairs (${memStake} staked)! You have 11 tries!`);
    stealthAudio.playIcePlace();
  };

  const handleMemoryFlip = (idx: number) => {
    if (!memActive || memLocked) return;
    const target = memCards[idx];
    if (!target || target.flipped || target.matched) return;

    stealthAudio.playIcePlace();
    const updated = memCards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const sel = [...memSelected, idx];
    setMemCards(updated);
    setMemSelected(sel);

    if (sel.length === 2) {
      const [aIdx, bIdx] = sel;
      const nextMoves = memMovesLeft - 1;
      setMemMovesLeft(nextMoves);

      if (updated[aIdx].icon === updated[bIdx].icon) {
        const matchedCards = updated.map((c, i) =>
          i === aIdx || i === bIdx ? { ...c, matched: true } : c
        );
        setMemCards(matchedCards);
        setMemSelected([]);
        stealthAudio.playLoot();

        if (matchedCards.every((c) => c.matched)) {
          const reward = Math.round(memStake * 2.5);
          onAdjustCoins(reward);
          setMemActive(false);
          stealthAudio.playFrozenWin();
          setMemMsg(`🎉 Memory Master! Matched all 6 pairs for +${reward} Candy Coins!`);
        } else if (nextMoves <= 0) {
          setMemActive(false);
          stealthAudio.playBusted();
          setMemMsg('❄️ Out of moves! Better luck next shuffle!');
        }
      } else {
        setMemLocked(true);
        const memTimer = window.setTimeout(() => {
          setMemCards((prev) =>
            prev.map((c, i) => (i === aIdx || i === bIdx ? { ...c, flipped: false } : c))
          );
          setMemSelected([]);
          setMemLocked(false);
          if (nextMoves <= 0) {
            setMemActive(false);
            stealthAudio.playBusted();
            setMemMsg('❄️ Out of moves! Better luck next shuffle!');
          }
        }, 560);
        timersRef.current.push(memTimer);
      }
    }
  };

  // ---- 5. SANTA'S CANDY PRIZE WHEEL ----
  const [wheelStake, setWheelStake] = useState(30);
  const [wheelDeg, setWheelDeg] = useState(0);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelMsg, setWheelMsg] = useState('Spin the festive North Pole Prize Wheel for up to 5× Coins!');

  const spinPrizeWheel = () => {
    if (wheelSpinning) return;
    if (coins < wheelStake) {
      setWheelMsg('Not enough Candy Coins to spin the wheel!');
      return;
    }
    onAdjustCoins(-wheelStake);
    setWheelSpinning(true);
    const chosenIdx = Math.floor(Math.random() * WHEEL_SLICES.length);
    const sliceDeg = 360 / WHEEL_SLICES.length;
    // Align chosen slice's center cleanly under the top 12-o'clock pointer
    const targetOffset = 360 - (chosenIdx * sliceDeg + sliceDeg / 2);
    const currentBase = Math.floor(wheelDeg / 360) * 360;
    const nextDeg = currentBase + 360 * 5 + targetOffset + (Math.random() - 0.5) * 18;
    setWheelDeg(nextDeg);
    setWheelMsg('🎡 Spinning Santa’s Lucky Wheel...');

    let ticks = 0;
    const tickTimer = window.setInterval(() => {
      ticks += 1;
      stealthAudio.playClick();
      if (ticks >= 10) window.clearInterval(tickTimer);
    }, 180);
    timersRef.current.push(tickTimer);

    const endTimer = window.setTimeout(() => {
      window.clearInterval(tickTimer);
      const prize = WHEEL_SLICES[chosenIdx];
      const payout = Math.round(wheelStake * prize.mult);
      if (payout > 0) onAdjustCoins(payout);
      setWheelSpinning(false);
      if (prize.mult >= 2) {
        stealthAudio.playVictory();
      } else if (prize.mult > 0) {
        stealthAudio.playLoot();
      } else {
        stealthAudio.playSuspicious();
      }
      setWheelMsg(
        payout > 0
          ? `🎡 Landed on ${prize.label}! Won +${payout} Candy Coins!`
          : '🪨 Landed on 0× Coal! Spin again!'
      );
    }, 2400);
    timersRef.current.push(endTimer);
  };

  return (
    <div className="stealth-overlay" role="dialog" aria-modal="true">
      <div className="stealth-modal shop-modal arcade-modal xmas-tapestry-modal">
        <div className="modal-top-row widget-header-pill">
          <h2>
            <Sparkles size={20} /> 🎪 North Pole Play &amp; Win Mini-Games
          </h2>
          <div className="header-btn-group">
            <button
              type="button"
              className="icon-btn help-q-btn"
              onClick={() => {
                stealthAudio.playClick();
                setHelpGame(tab);
              }}
              aria-label="How to Play Mini-Games"
              title="How to Play"
            >
              <HelpCircle size={18} />
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close Arcade">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="market-wallet-bar">
          <span>🎅 Arcade Wallet:</span>
          <strong>🪙 {coins} Candy Coins</strong>
        </div>

        {/* Rich Horizontal Game-Card Selector */}
        <div className="arcade-game-cards">
          <button
            type="button"
            className={`arcade-cabinet-card ${tab === 'archery' ? 'active' : ''}`}
            onClick={() => setTab('archery')}
          >
            <div className="cabinet-badge"><Target size={15} /> Mini-Game 1</div>
            <strong>Bullseye Wreath Archery</strong>
            <small>Win up to 3× Coins!</small>
          </button>
          <button
            type="button"
            className={`arcade-cabinet-card frozen ${tab === 'tictactoe' ? 'active' : ''}`}
            onClick={() => setTab('tictactoe')}
          >
            <div className="cabinet-badge"><Snowflake size={15} /> Mini-Game 2</div>
            <strong>Frozen Ice Tic-Tac-Toe</strong>
            <small>Win 2.2× Coins!</small>
          </button>
          <button
            type="button"
            className={`arcade-cabinet-card ${tab === 'betting' ? 'active' : ''}`}
            onClick={() => setTab('betting')}
          >
            <div className="cabinet-badge"><Dices size={15} /> Mini-Game 3</div>
            <strong>Santa&apos;s Golden Dice</strong>
            <small>Win up to 5× Coins!</small>
          </button>
          <button
            type="button"
            className={`arcade-cabinet-card frozen ${tab === 'memory' ? 'active' : ''}`}
            onClick={() => setTab('memory')}
          >
            <div className="cabinet-badge"><Grid2x2 size={15} /> Mini-Game 4</div>
            <strong>Gift Memory Match</strong>
            <small>Win 2.5× Coins!</small>
          </button>
          <button
            type="button"
            className={`arcade-cabinet-card ${tab === 'wheel' ? 'active' : ''}`}
            onClick={() => setTab('wheel')}
          >
            <div className="cabinet-badge"><Disc3 size={15} /> Mini-Game 5</div>
            <strong>Candy Prize Wheel</strong>
            <small>Win up to 5× Coins!</small>
          </button>
        </div>

        {/* MINI-GAME 1: ROUND CHRISTMAS TARGET ARCHERY */}
        {tab === 'archery' && (
          <div className="arcade-panel rich-archery-stage">
            <div className="archery-layout">
              <div
                className="round-target-board"
                onClick={shootArrow}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') shootArrow();
                }}
                aria-label="Circular Christmas Archery Target"
              >
                <div className="target-wreath-rim" />
                <div className="target-ring snow-outer" />
                <div className="target-ring pine-ring" />
                <div className="target-ring peppermint-ring" />
                <div className="target-ring gold-bullseye">
                  <span>⭐</span>
                </div>

                {/* Stuck Arrows on Target */}
                {stuckArrows.map((arr) => (
                  <div
                    key={arr.id}
                    className={`stuck-arrow-pin ${arr.tier}`}
                    style={{ left: `${arr.x}%`, top: `${arr.y}%` }}
                  >
                    📍
                  </div>
                ))}

                {/* Live Moving Aim Sight */}
                <div
                  className="target-reticle"
                  style={{ left: `${aimPoint.x}%`, top: `${aimPoint.y}%` }}
                >
                  <div className="reticle-ring" />
                  <span className="reticle-arrow">🏹</span>
                </div>
              </div>

              <div className="archery-controls-card">
                <h3>🎯 Circular Wreath Bullseye</h3>
                <p className="arcade-desc">
                  Watch the moving bow sight on the round Christmas target!
                </p>
                <div className="payout-legend">
                  <span className="legend-pill gold">⭐ Center: 3×</span>
                  <span className="legend-pill red">🍬 Red Ring: 1.5×</span>
                  <span className="legend-pill green">🌲 Green Ring: Safe</span>
                </div>
                <div className="stake-row">
                  {[10, 20, 50].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`stake-pill ${archeryBet === s ? 'selected' : ''}`}
                      onClick={() => setArcheryBet(s)}
                    >
                      🪙 {s}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn-heist-primary" onClick={shootArrow}>
                  🏹 Release Arrow!
                </button>
                <p className="arcade-status">{archeryResult}</p>
              </div>
            </div>
          </div>
        )}

        {/* MINI-GAME 2: FROZEN ICE TIC-TAC-TOE */}
        {tab === 'tictactoe' && (
          <div className="arcade-panel frozen-ttt-stage">
            <div className="frost-sparkles-layer" aria-hidden="true">
              <span>❄️</span>
              <span>✨</span>
              <span>❄️</span>
              <span>🧊</span>
            </div>
            <div className="frozen-header-bar">
              <h3>❄️ Frozen North Pole Duel</h3>
              <span className="frozen-vs-pill">😈 Grinch vs ⛄ Snow Elf</span>
            </div>

            <div className="ttt-layout">
              <div className="ttt-grid frozen-ice-grid">
                {board.map((cell, i) => {
                  const isWin = winLine.includes(i);
                  const justFroze = lastFrozenIdx === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!tttActive || cell !== null}
                      className={`ttt-cell frozen-ice-tile ${cell ?? ''} ${isWin ? 'ice-win' : ''} ${
                        justFroze ? 'just-froze' : ''
                      }`}
                      onClick={() => handleTttCell(i)}
                    >
                      {cell === 'X' ? (
                        <span className="ice-piece grinch-ice">😈</span>
                      ) : cell === 'O' ? (
                        <span className="ice-piece elf-ice">⛄</span>
                      ) : (
                        <span className="ice-empty-flake">❄️</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="ttt-controls-card">
                <p className="arcade-desc">
                  Each tap freezes an enchanted ice block with crystal chimes! Connect 3 in a row
                  to claim <strong>2.2× Coins</strong>.
                </p>
                {!tttActive && (
                  <div className="stake-row">
                    {[20, 30, 60].map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`stake-pill ${tttStake === s ? 'selected' : ''}`}
                        onClick={() => setTttStake(s)}
                      >
                        Stake 🪙 {s}
                      </button>
                    ))}
                  </div>
                )}
                {!tttActive && (
                  <button type="button" className="btn-heist-primary" onClick={startTicTacToe}>
                    ❄️ Freeze &amp; Play (2.2×)
                  </button>
                )}
                <p className="arcade-status">{tttMsg}</p>
              </div>
            </div>
          </div>
        )}

        {/* MINI-GAME 3: SANTA'S GOLDEN DICE */}
        {tab === 'betting' && (
          <div className="arcade-panel rich-dice-stage">
            <div className="dice-layout">
              <div className={`festive-die-cube ${diceRolling ? 'rolling' : ''}`}>
                <span className="die-face">{['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][diceVal - 1]}</span>
                <small>Rolled: {diceVal}</small>
              </div>
              <div className="dice-controls-card">
                <h3>🎲 Santa&apos;s Lucky Sleigh Dice</h3>
                <div className="stake-row">
                  <button
                    type="button"
                    className={`stake-pill ${betPick === 'low' ? 'selected' : ''}`}
                    onClick={() => setBetPick('low')}
                  >
                    ❄️ 1–3 Low (2×)
                  </button>
                  <button
                    type="button"
                    className={`stake-pill ${betPick === 'high' ? 'selected' : ''}`}
                    onClick={() => setBetPick('high')}
                  >
                    🎄 4–6 High (2×)
                  </button>
                  <button
                    type="button"
                    className={`stake-pill ${betPick === 'lucky6' ? 'selected' : ''}`}
                    onClick={() => setBetPick('lucky6')}
                  >
                    ⭐ Lucky 6 (5×)
                  </button>
                </div>
                <div className="stake-row">
                  {[15, 25, 60].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`stake-pill ${betAmount === s ? 'selected' : ''}`}
                      onClick={() => setBetAmount(s)}
                    >
                      Bet 🪙 {s}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={diceRolling}
                  className="btn-heist-primary"
                  onClick={rollBetDice}
                >
                  🎲 {diceRolling ? 'Rolling...' : 'Roll Festive Dice!'}
                </button>
                <p className="arcade-status">{betMsg}</p>
              </div>
            </div>
          </div>
        )}

        {/* MINI-GAME 4: FROSTED CHRISTMAS GIFT MEMORY MATCH */}
        {tab === 'memory' && (
          <div className="arcade-panel frozen-ttt-stage">
            <div className="frozen-header-bar">
              <h3>🃏 North Pole Gift Memory</h3>
              <span className="frozen-vs-pill">❄️ Tries Left: {memMovesLeft}</span>
            </div>
            <div className="memory-layout">
              <div className="memory-grid">
                {(memCards.length > 0
                  ? memCards
                  : Array.from({ length: 12 }, (_, idx) => ({
                      id: idx,
                      icon: '🎁',
                      matched: false,
                      flipped: false,
                    }))
                ).map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    disabled={!memActive || c.flipped || c.matched || memLocked}
                    className={`memory-card ${c.flipped || c.matched ? 'open' : ''} ${
                      c.matched ? 'matched' : ''
                    }`}
                    onClick={() => handleMemoryFlip(idx)}
                  >
                    {c.flipped || c.matched ? c.icon : '❄️'}
                  </button>
                ))}
              </div>
              <div className="ttt-controls-card">
                <p className="arcade-desc">
                  Flip pairs of frosted holiday presents! Match all 6 pairs in 11 tries to win{' '}
                  <strong>2.5× Coins</strong>.
                </p>
                {!memActive && (
                  <div className="stake-row">
                    {[15, 25, 50].map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`stake-pill ${memStake === s ? 'selected' : ''}`}
                        onClick={() => setMemStake(s)}
                      >
                        Stake 🪙 {s}
                      </button>
                    ))}
                  </div>
                )}
                {!memActive && (
                  <button type="button" className="btn-heist-primary" onClick={startMemoryMatch}>
                    🃏 Shuffle &amp; Play (2.5×)
                  </button>
                )}
                <p className="arcade-status">{memMsg}</p>
              </div>
            </div>
          </div>
        )}

        {/* MINI-GAME 5: SANTA'S CANDY PRIZE WHEEL */}
        {tab === 'wheel' && (
          <div className="arcade-panel rich-wheel-stage">
            <div className="wheel-layout">
              <div className="prize-wheel-wrap">
                <div className="wheel-pointer" aria-hidden="true">▼</div>
                <svg
                  className="prize-wheel-svg"
                  viewBox="-110 -110 220 220"
                  style={{ transform: `rotate(${wheelDeg}deg)` }}
                >
                  {WHEEL_SLICES.map((sl, i) => {
                    const step = (Math.PI * 2) / WHEEL_SLICES.length;
                    const a0 = i * step - Math.PI / 2;
                    const a1 = (i + 1) * step - Math.PI / 2;
                    const x0 = Math.cos(a0) * 100;
                    const y0 = Math.sin(a0) * 100;
                    const x1 = Math.cos(a1) * 100;
                    const y1 = Math.sin(a1) * 100;
                    const midA = (a0 + a1) / 2;
                    const tx = Math.cos(midA) * 63;
                    const ty = Math.sin(midA) * 63;
                    const rotText = (midA * 180) / Math.PI;
                    return (
                      <g key={i}>
                        <path
                          d={`M 0,0 L ${x0},${y0} A 100,100 0 0,1 ${x1},${y1} Z`}
                          fill={sl.color}
                          stroke="#fffaf2"
                          strokeWidth="2.5"
                        />
                        <text
                          x={tx}
                          y={ty}
                          fill="#ffffff"
                          fontSize="10"
                          fontWeight="700"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${rotText}, ${tx}, ${ty})`}
                        >
                          {sl.label}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="0" cy="0" r="18" fill="#ffffff" stroke="#c92a2a" strokeWidth="4" />
                  <text x="0" y="2" textAnchor="middle" dominantBaseline="middle" fontSize="14">🎅</text>
                </svg>
              </div>
              <div className="dice-controls-card">
                <h3>🎡 Santa&apos;s Candy Prize Wheel</h3>
                <p className="arcade-desc">
                  Spin the golden holiday wheel for multipliers up to <strong>5× Candy Coins</strong>!
                </p>
                <div className="stake-row">
                  {[15, 30, 60].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`stake-pill ${wheelStake === s ? 'selected' : ''}`}
                      onClick={() => setWheelStake(s)}
                    >
                      Spin 🪙 {s}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={wheelSpinning}
                  className="btn-heist-primary"
                  onClick={spinPrizeWheel}
                >
                  🎡 {wheelSpinning ? 'Spinning...' : 'Spin Prize Wheel!'}
                </button>
                <p className="arcade-status">{wheelMsg}</p>
              </div>
            </div>
          </div>
        )}

        {/* WHITE BACKGROUND DETAILED MINI-GAME HOW-TO-PLAY POPUP */}
        {helpGame && (
          <div className="arcade-help-backdrop" role="dialog" aria-modal="true" aria-label="How to Play Mini-Game">
            <div className="arcade-help-white-card">
              <div className="modal-top-row">
                <h2>{ARCADE_GUIDES[helpGame].title}</h2>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => {
                    stealthAudio.playClick();
                    setHelpGame(null);
                  }}
                  aria-label="Close Help"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="help-game-switcher">
                {(
                  [
                    ['archery', '🎯 Archery'],
                    ['tictactoe', '❄️ Tic-Tac-Toe'],
                    ['betting', '🎲 Dice'],
                    ['memory', '🃏 Memory'],
                    ['wheel', '🎡 Wheel'],
                  ] as Array<[ArcadeTab, string]>
                ).map(([gKey, gLabel]) => (
                  <button
                    key={gKey}
                    type="button"
                    className={`stake-pill ${helpGame === gKey ? 'selected' : ''}`}
                    onClick={() => {
                      stealthAudio.playClick();
                      setHelpGame(gKey);
                    }}
                  >
                    {gLabel}
                  </button>
                ))}
              </div>

              <div className="help-section-box">
                <strong>🎯 Objective</strong>
                <p>{ARCADE_GUIDES[helpGame].goal}</p>
              </div>

              <div className="help-section-box">
                <strong>🕹️ How to Play Step-by-Step</strong>
                <ol className="help-steps-list">
                  {ARCADE_GUIDES[helpGame].steps.map((st, idx) => (
                    <li key={idx}>{st}</li>
                  ))}
                </ol>
              </div>

              <div className="help-section-box payouts">
                <strong>🪙 Payouts &amp; Rules</strong>
                <p>{ARCADE_GUIDES[helpGame].payouts}</p>
              </div>

              <div className="help-tip-pill">
                💡 <strong>Grinch Pro Tip:</strong> {ARCADE_GUIDES[helpGame].tip}
              </div>

              <div className="widget-cta-row">
                <button
                  type="button"
                  className="btn-heist-primary"
                  onClick={() => {
                    stealthAudio.playClick();
                    setTab(helpGame);
                    setHelpGame(null);
                  }}
                >
                  Got It — Play Now! 🎄
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

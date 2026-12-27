import { useCallback, useEffect, useState } from 'react';
import { Crown, RefreshCw, Trophy, X } from 'lucide-react';
import { fetchLeaderboard, LeaderboardEntry } from '../utils/supabaseClient';
import { stealthAudio } from '../utils/stealthAudio';

interface LeaderboardModalProps {
  currentUserId?: string | null;
  onClose: () => void;
}

export function LeaderboardModal({ currentUserId, onClose }: LeaderboardModalProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await fetchLeaderboard(50);
    setEntries(res.entries);
    if (res.error) setError(res.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const myIndex = currentUserId
    ? entries.findIndex((e) => e.user_id === currentUserId)
    : -1;

  return (
    <div className="stealth-overlay" role="dialog" aria-modal="true" aria-label="Village Net Worth Leaderboard">
      <div className="stealth-modal shop-modal white-guide-modal leaderboard-modal">
        <div className="modal-top-row widget-header-pill">
          <div className="lb-title-wrap">
            <Trophy size={22} color="#d97706" />
            <div>
              <h2>Grinch Net Worth Leaderboard</h2>
              <span className="lb-sub">Ranked by Total Coins (Net Worth) &amp; Heist Score</span>
            </div>
          </div>
          <div className="lb-head-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                stealthAudio.playClick();
                void load();
              }}
              aria-label="Refresh leaderboard"
              title="Refresh"
            >
              <RefreshCw size={17} className={loading ? 'lb-spin' : ''} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                stealthAudio.playClick();
                onClose();
              }}
              aria-label="Close leaderboard"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {myIndex >= 0 && (
          <div className="lb-my-rank-banner">
            <span>
              😈 Your Rank: <strong>#{myIndex + 1}</strong> of {entries.length}
            </span>
            <span>
              Net Worth: <strong>🪙 {entries[myIndex].coins.toLocaleString()}</strong>
            </span>
          </div>
        )}

        {error && <div className="lb-error-box">⚠️ {error}</div>}

        {loading && entries.length === 0 ? (
          <div className="lb-empty">Loading Santa&apos;s Village Leaderboard...</div>
        ) : entries.length === 0 ? (
          <div className="lb-empty">
            No Grinch heists recorded yet! Create an account and complete a house to claim #1!
          </div>
        ) : (
          <div className="lb-list-scroll">
            <div className="lb-row lb-header-row">
              <span>Rank</span>
              <span>Grinch Player</span>
              <span>Net Worth</span>
              <span>Score</span>
              <span>House</span>
            </div>
            {entries.map((row, idx) => {
              const isMe = Boolean(currentUserId && row.user_id === currentUserId);
              const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
              return (
                <div key={row.user_id} className={`lb-row ${isMe ? 'me' : ''}`}>
                  <span className="lb-rank-col">
                    {idx === 0 && <Crown size={14} color="#eab308" />} {medal}
                  </span>
                  <span className="lb-player-col">
                    <strong>
                      {row.grinch_name} {isMe && <em className="lb-you-pill">YOU</em>}
                    </strong>
                    <small>@{row.username}</small>
                  </span>
                  <span className="lb-coins-col">🪙 {row.coins.toLocaleString()}</span>
                  <span className="lb-score-col">🏆 {row.total_score.toLocaleString()}</span>
                  <span className="lb-house-col">#{row.unlocked_level}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface LeaderboardPreviewProps {
  currentUserId?: string | null;
  refreshToken?: number;
  onOpenFull: () => void;
}

/**
 * Compact live top-4 net worth preview embedded inside the Level Victory screen.
 */
export function VictoryLeaderboardPreview({
  currentUserId,
  refreshToken = 0,
  onOpenFull,
}: LeaderboardPreviewProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const res = await fetchLeaderboard(5);
      if (active) {
        setEntries(res.entries);
        setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [refreshToken]);

  return (
    <div className="victory-lb-preview">
      <div className="victory-lb-head">
        <strong>🏆 Live Net Worth Leaderboard</strong>
        <button
          type="button"
          className="victory-lb-full-btn"
          onClick={() => {
            stealthAudio.playClick();
            onOpenFull();
          }}
        >
          See All Players →
        </button>
      </div>
      {loading && entries.length === 0 ? (
        <div className="victory-lb-loading">Syncing scores with leaderboard...</div>
      ) : entries.length === 0 ? (
        <div className="victory-lb-loading">First score saved!</div>
      ) : (
        <div className="victory-lb-rows">
          {entries.slice(0, 4).map((e, i) => {
            const isMe = Boolean(currentUserId && e.user_id === currentUserId);
            return (
              <div key={e.user_id} className={`victory-lb-row ${isMe ? 'me' : ''}`}>
                <span>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`} {e.grinch_name}
                </span>
                <strong>🪙 {e.coins.toLocaleString()}</strong>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Crown, RefreshCw, Trophy, TrendingDown } from 'lucide-react';
import ProfileAvatar from '../profile/ProfileAvatar';

function SnakeLeaderboard({ highest, lowest, userId, loading, error, onRefresh }) {
  const [view, setView] = useState('highest');
  const rows = view === 'highest' ? highest : lowest;

  return (
    <section className="section-card snake-leaderboard" aria-label="Snake game leaderboard">
      <div className="snake-leaderboard-title">
        <div className="snake-title-icon"><Trophy size={20} aria-hidden="true" /></div>
        <div><h2>Leaderboard</h2><p>One personal record per member</p></div>
        <button className="snake-refresh" type="button" aria-label="Refresh leaderboard" title="Refresh leaderboard" onClick={onRefresh} disabled={loading}>
          <RefreshCw size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="snake-leaderboard-tabs" role="tablist" aria-label="Leaderboard ranking">
        <button type="button" role="tab" aria-selected={view === 'highest'} className={view === 'highest' ? 'is-selected' : ''} onClick={() => setView('highest')}>
          <Crown size={15} aria-hidden="true" /> Highest
        </button>
        <button type="button" role="tab" aria-selected={view === 'lowest'} className={view === 'lowest' ? 'is-selected' : ''} onClick={() => setView('lowest')}>
          <TrendingDown size={15} aria-hidden="true" /> Lowest
        </button>
      </div>
      <div className="snake-leaderboard-body" role="tabpanel">
        {error && <p className="form-error" role="alert">{error}</p>}
        {loading && <p className="snake-leaderboard-empty" role="status">Loading scores...</p>}
        {!loading && !error && rows.length === 0 && (
          <p className="snake-leaderboard-empty">No completed games yet. Be the first to play!</p>
        )}
        {!loading && !error && rows.map((player, index) => {
          const isYou = player.user_id === userId;
          const name = player.full_name || 'Team Member';
          return (
            <div className={`snake-player ${isYou ? 'is-you' : ''}`} key={player.user_id}>
              <span className="snake-rank">{index + 1}</span>
              <ProfileAvatar src={player.avatar_url} name={name} size={38} />
              <div className="snake-player-info">
                <strong title={name}>{name}{isYou && <span className="snake-you-tag"> You</span>}</strong>
                <span>{player.display_role || 'Team Member'}</span>
                <time dateTime={player.played_at}>{new Date(player.played_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time>
              </div>
              <strong className="snake-player-score">{player.score}</strong>
            </div>
          );
        })}
      </div>
      <p className="snake-leaderboard-footer">Highest: each member’s best run · Lowest: each member’s lowest completed run.</p>
    </section>
  );
}

export default SnakeLeaderboard;

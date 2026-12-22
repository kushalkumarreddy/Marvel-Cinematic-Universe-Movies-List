import { Award, CheckCircle2, Lock, Trophy } from 'lucide-react';
import { ARCHIVE_MILESTONES } from '../data/constants.js';

/**
 * THE ARCHIVE MILESTONE — Read-only cinematic achievement panel.
 * Dynamically evaluates real released watched progress only (never counts upcoming titles
 * and never modifies watch progress).
 */
export function ArchiveMilestone({ watchedCount, releasedTotal, remaining, percent }) {
  const milestones = ARCHIVE_MILESTONES.map((m) => {
    const effectiveTarget = m.target === null ? releasedTotal : m.target;
    const achievable = effectiveTarget <= releasedTotal;
    const unlocked = achievable && watchedCount >= effectiveTarget;
    const progress = effectiveTarget > 0 ? Math.min(100, Math.round((watchedCount / effectiveTarget) * 100)) : 0;
    return { ...m, effectiveTarget, achievable, unlocked, progress };
  });

  const unlockedCount = milestones.filter((m) => m.unlocked).length;
  const highestUnlocked = [...milestones].reverse().find((m) => m.unlocked) || null;
  const nextMilestone = milestones.find((m) => !m.unlocked && m.achievable) || null;

  return (
    <section className="milestone-panel" aria-labelledby="archiveMilestoneHeading">
      <div className="milestone-head">
        <div>
          <p className="milestone-eyebrow">
            <Trophy size={13} aria-hidden="true" />
            The Archive Milestone
          </p>
          <h3 className="milestone-title" id="archiveMilestoneHeading">
            {highestUnlocked ? highestUnlocked.label : 'Begin Your Watch Journey'}
          </h3>
          <p className="milestone-meta">
            {watchedCount} watched · {remaining} remaining · {percent}% of {releasedTotal} released titles
          </p>
        </div>
        <div className="milestone-score-badge">
          <span className="milestone-score-val">{unlockedCount}/{milestones.length}</span>
          <span className="milestone-score-lbl">Milestones</span>
        </div>
      </div>

      <div className="milestone-progress-wrap">
        <div className="milestone-progress-head">
          <span>
            {nextMilestone
              ? `Next: ${nextMilestone.label} (${watchedCount}/${nextMilestone.effectiveTarget})`
              : watchedCount >= releasedTotal
                ? 'All currently released milestones achieved'
                : 'Track your first title to unlock First Chapter'}
          </span>
          <span>{percent}%</span>
        </div>
        <div
          className="progress-bar-track"
          style={{ height: 8 }}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Overall archive milestone progress"
        >
          <div className="progress-bar-fill milestone-bar-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="milestone-grid">
        {milestones.map((m) => (
          <div
            key={m.id}
            className={`milestone-tile${m.unlocked ? ' is-unlocked' : ''}${!m.achievable ? ' is-future' : ''}`}
          >
            <div className="milestone-tile-top">
              <span className="milestone-tile-icon" aria-hidden="true">
                {m.unlocked ? (
                  <CheckCircle2 size={15} />
                ) : !m.achievable ? (
                  <Lock size={14} />
                ) : (
                  <Award size={15} />
                )}
              </span>
              <span className="milestone-tile-target">
                {`${Math.min(watchedCount, m.effectiveTarget)}/${m.effectiveTarget}`}
              </span>
            </div>
            <h4 className="milestone-tile-name">{m.label}</h4>
            <p className="milestone-tile-desc">
              {!m.achievable
                ? `Requires ${m.effectiveTarget} released titles (${releasedTotal} released so far).`
                : m.description}
            </p>
            <div className="milestone-mini-track">
              <div className="milestone-mini-fill" style={{ width: `${m.progress}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

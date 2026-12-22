import { CheckCircle2, Play } from 'lucide-react';
import { getNextUnwatchedMcuTitle } from '../utils/filters.js';
import { formatCategoryLabel } from '../utils/formatters.js';
import { PosterFallback } from './PosterFallback.jsx';
import { ArchiveMilestone } from './ArchiveMilestone.jsx';
import { DataManagementPanel } from './DataManagementPanel.jsx';

export function Dashboard({
  titles,
  watched,
  stats,
  storageAvailable,
  onJumpToTitle,
  onJumpToPhase,
  onExportJson,
  onImportJson,
  onRestoreDefaults,
  onResetProgress,
}) {
  const nextTitle = getNextUnwatchedMcuTitle(titles, watched);

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - stats.releasedPercent / 100);

  const categoryRows = [
    { key: 'movie', label: 'MCU Movies', data: stats.byCategory.movie },
    { key: 'series', label: 'Live-Action Series', data: stats.byCategory.series },
  ];

  return (
    <section className="dashboard section-band" id="dashboard">
      <div className="section-inner">
        <div className="dashboard-top reveal">
          <div>
            <p className="section-eyebrow">Your Archive Status</p>
            <h2 className="section-title">Watch Progress</h2>
          </div>

          <div className="completion-ring-wrap" aria-label={`Overall completion: ${stats.releasedPercent}%`}>
            <svg className="completion-ring" viewBox="0 0 112 112" aria-hidden="true">
              <circle className="completion-ring-track" cx="56" cy="56" r={ringRadius} />
              <circle
                className="completion-ring-fill"
                cx="56"
                cy="56"
                r={ringRadius}
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div className="completion-ring-center">
              <span className="completion-ring-pct">{stats.releasedPercent}%</span>
              <span className="completion-ring-label">Complete</span>
            </div>
          </div>
        </div>

        <div className="dashboard-grid reveal">
          <div className="stat-card">
            <span className="stat-label">Total Movies &amp; Series</span>
            <span className="stat-value" id="statTotal">{stats.releasedTotal}</span>
            <span className="stat-sub">
              {stats.unreleasedCount > 0
                ? `${stats.unreleasedCount} upcoming · ${stats.total} in archive`
                : `${stats.total} released`}
            </span>
          </div>
          <div className="stat-card stat-card-accent">
            <span className="stat-label">Watched</span>
            <span className="stat-value" id="statWatched">{stats.watchedCount}</span>
            <span className="stat-sub">Saved locally in browser</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Remaining</span>
            <span className="stat-value" id="statRemaining">{stats.remaining}</span>
            <span className="stat-sub">Unwatched released titles</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completion</span>
            <span className="stat-value" id="statPercent">{stats.releasedPercent}%</span>
            <span className="stat-sub">Movies &amp; live-action series</span>
          </div>
        </div>

        <div
          className="progress-bar-track reveal"
          role="progressbar"
          aria-valuenow={stats.releasedPercent}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Released MCU completion"
        >
          <div className="progress-bar-fill" style={{ width: `${stats.releasedPercent}%` }} />
        </div>

        {/* Category & Phase Breakdown */}
        <div className="breakdown-grid reveal">
          <div className="breakdown-panel">
            <p className="breakdown-heading">Completion by Saga &amp; Format</p>
            <div className="breakdown-bars">
              {stats.bySaga.map((s) => (
                <div key={s.saga} className="breakdown-row">
                  <div className="breakdown-row-head">
                    <span>{s.saga}</span>
                    <span className="breakdown-row-val">
                      {s.watched}/{s.total} ({s.percent}%)
                    </span>
                  </div>
                  <div className="progress-bar-track" style={{ height: 6 }}>
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${s.percent}%`,
                        background: 'linear-gradient(90deg, var(--gold-accent), var(--marvel-red))',
                      }}
                    />
                  </div>
                </div>
              ))}
              {categoryRows.map(({ key, label, data }) => (
                <div key={key} className="breakdown-row">
                  <div className="breakdown-row-head">
                    <span>{label}</span>
                    <span className="breakdown-row-val">
                      {data.watched}/{data.total} ({data.percent}%)
                    </span>
                  </div>
                  <div className="progress-bar-track" style={{ height: 6 }}>
                    <div className="progress-bar-fill" style={{ width: `${data.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="breakdown-panel">
            <p className="breakdown-heading">Phase Completion</p>
            <div className="phase-mini-grid">
              {stats.byPhase.map((p) => (
                <button
                  key={p.phase}
                  type="button"
                  className="phase-mini-card"
                  onClick={() => onJumpToPhase(p.phase)}
                  aria-label={`Filter timeline to ${p.phase}: ${p.watched} of ${p.total} watched`}
                >
                  <div className="phase-mini-top">
                    <span className="phase-mini-name">{p.phase}</span>
                    <span className="phase-mini-pct">{p.percent}%</span>
                  </div>
                  <div className="progress-bar-track" style={{ height: 5 }}>
                    <div className="progress-bar-fill" style={{ width: `${p.percent}%` }} />
                  </div>
                  <span className="phase-mini-sub">
                    {p.watched}/{p.total} watched{p.upcoming > 0 ? ` · ${p.upcoming} upcoming` : ''}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {nextTitle ? (
          <div className="continue-card" id="continueCard">
            <div className="continue-card-left">
              <PosterFallback
                title={nextTitle.title}
                year={(nextTitle.releaseDate || nextTitle.date || '').slice(0, 4)}
                phase={nextTitle.phase}
                category={nextTitle.category}
                posterUrl={nextTitle.poster}
                size="md"
              />
              <div className="continue-card-info">
                <p className="continue-card-label">Continue Watching</p>
                <h3 className="continue-card-title" id="continueTitle">{nextTitle.title}</h3>
                <p className="continue-card-meta" id="continueMeta">
                  {nextTitle.displayDate} · {formatCategoryLabel(nextTitle.category)} · {nextTitle.phase}
                </p>
                <p className="continue-card-context">
                  {stats.watchedCount} of {stats.releasedTotal} released watched · Up next in release order
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              id="continueLink"
              onClick={() => onJumpToTitle(nextTitle.id, { expand: true })}
            >
              <Play size={14} fill="currentColor" aria-hidden="true" />
              Continue
            </button>
          </div>
        ) : (
          <div className="continue-card continue-card-complete" id="continueCardComplete">
            <div className="continue-card-left">
              <CheckCircle2 size={32} style={{ color: 'var(--gold-accent)', flexShrink: 0 }} aria-hidden="true" />
              <div className="continue-card-info">
                <p className="continue-card-label">Archive Complete</p>
                <h3 className="continue-card-title">Every Released Title Watched</h3>
                <p className="continue-card-meta">
                  {stats.releasedTotal} of {stats.releasedTotal} released movies and series completed.
                  {stats.unreleasedCount > 0 ? ` ${stats.unreleasedCount} upcoming entries remain on the horizon.` : ''}
                </p>
              </div>
            </div>
            <a href="#/timeline" className="btn btn-outline">Browse Timeline</a>
          </div>
        )}

        <ArchiveMilestone
          watchedCount={stats.watchedCount}
          releasedTotal={stats.releasedTotal}
          remaining={stats.remaining}
          percent={stats.releasedPercent}
        />

        <DataManagementPanel
          storageAvailable={storageAvailable}
          onExportJson={onExportJson}
          onImportJson={onImportJson}
          onRestoreDefaults={onRestoreDefaults}
          onResetProgress={onResetProgress}
        />
      </div>
    </section>
  );
}

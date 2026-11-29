/**
 * Structural placeholder sections following the cinematic scroll signature reveal.
 * Designed solely to test scroll continuity cleanly in the dark olive editorial palette.
 */
export function PlaceholderSections() {
  return (
    <div className="placeholders-shell" aria-label="Portfolio sections">
      {/* Placeholder 01 — ABOUT */}
      <section className="placeholder-section" id="about">
        <div className="placeholder-inner">
          <span className="placeholder-index">01 / ABOUT</span>
          <h2 className="placeholder-heading">ABOUT</h2>
          <div className="placeholder-grid-two">
            <p className="placeholder-copy">
              Temporary editorial bio block for Shaheem. Focuses on systems architecture,
              cybersecurity curiosity, custom hardware tinkering, and expressive interactive
              experiences on the web.
            </p>
            <p className="placeholder-copy placeholder-copy--muted">
              This section validates seamless transition continuity after the hero photograph
              and handwritten signature rise upward into the editorial canvas.
            </p>
          </div>
        </div>
      </section>

      {/* Placeholder 02 — PROJECTS */}
      <section className="placeholder-section" id="projects">
        <div className="placeholder-inner">
          <span className="placeholder-index">02 / PROJECTS</span>
          <h2 className="placeholder-heading">PROJECTS</h2>
          <div className="placeholder-projects-list">
            <article className="placeholder-project-block">
              <span className="placeholder-block-tag">01</span>
              <h3 className="placeholder-block-title">PROJECT PLACEHOLDER ONE</h3>
              <p className="placeholder-block-desc">
                Structural placeholder block reserved for upcoming selected systems work.
              </p>
            </article>
            <article className="placeholder-project-block">
              <span className="placeholder-block-tag">02</span>
              <h3 className="placeholder-block-title">PROJECT PLACEHOLDER TWO</h3>
              <p className="placeholder-block-desc">
                Structural placeholder block reserved for security and hardware engineering.
              </p>
            </article>
            <article className="placeholder-project-block">
              <span className="placeholder-block-tag">03</span>
              <h3 className="placeholder-block-title">PROJECT PLACEHOLDER THREE</h3>
              <p className="placeholder-block-desc">
                Structural placeholder block reserved for experimental interactive web studies.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Placeholder 03 — EXPERIMENTS */}
      <section className="placeholder-section" id="experiments">
        <div className="placeholder-inner">
          <span className="placeholder-index">03 / EXPERIMENTS</span>
          <h2 className="placeholder-heading">EXPERIMENTS</h2>
          <div className="placeholder-grid-two">
            <div className="placeholder-note-block">
              <h3 className="placeholder-block-title">EXPERIMENT LOG 01</h3>
              <p className="placeholder-block-desc">
                Temporary space for interactive sketches, motion prototypes, and shader tests.
              </p>
            </div>
            <div className="placeholder-note-block">
              <h3 className="placeholder-block-title">EXPERIMENT LOG 02</h3>
              <p className="placeholder-block-desc">
                Temporary space for low-level tools, hardware interfaces, and lab notes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Placeholder 04 — CONTACT */}
      <section className="placeholder-section placeholder-section--last" id="contact">
        <div className="placeholder-inner">
          <span className="placeholder-index">04 / CONTACT</span>
          <h2 className="placeholder-heading">CONTACT</h2>
          <p className="placeholder-copy">
            Temporary contact placeholder block — direct inquiries, links, and closing footer
            layout will be finalized in the next phase.
          </p>
        </div>
      </section>
    </div>
  );
}

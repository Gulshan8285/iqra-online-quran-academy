import { REVIEWS } from "@/data/academyData";

export default function ReviewsMarquee() {
  // Duplicate array for seamless infinite right-to-left scroll loop
  const trackItems = [...REVIEWS, ...REVIEWS];

  return (
    <section id="reviews" style={{ overflow: "hidden", paddingBottom: 60 }}>
      <div className="container">
        <div className="sec-head" style={{ marginBottom: 26 }}>
          <span className="sec-pill">★ Parent &amp; Student Reviews</span>
          <h2>Trusted by Families in India &amp; Worldwide</h2>
          <p>Real feedback from parents and students learning 1-on-1 with Jamia Islamia Arabia Tajweed-ul-Quran.</p>
        </div>
      </div>

      <div className="reviews-marquee-wrap" aria-label="Scrolling Parent and Student Reviews">
        <div className="reviews-track">
          {trackItems.map((r, idx) => (
            <article key={`${r.name}-${idx}`} className="card review-card">
              <div className="review-stars" aria-label="5 out of 5 stars">★★★★★</div>
              <p className="review-quote">&ldquo;{r.quote}&rdquo;</p>
              <div className="review-footer">
                <div>
                  <strong className="review-name">{r.name}</strong>
                  <span className="review-city">📍 {r.city}</span>
                </div>
                <span className="review-course-tag">{r.course}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useState, useEffect } from 'react';
import { getAllCaseStudies } from '../../services/api/trustService';

export default function CaseStudiesPage() {
  const [caseStudies, setCaseStudies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStudy, setSelectedStudy] = useState(null);

  useEffect(() => {
    fetchCaseStudies();
  }, []);

  const fetchCaseStudies = async () => {
    try {
      setLoading(true);
      const data = await getAllCaseStudies({ isPublic: true });
      setCaseStudies(data.caseStudies || data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching case studies:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading case studies...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="case-studies-page">
      <div className="page-header">
        <h1>Success Stories</h1>
        <p>See how our clients transformed their businesses</p>
      </div>

      {selectedStudy ? (
        <div className="case-study-detail">
          <button onClick={() => setSelectedStudy(null)} className="back-btn">
            ← Back to List
          </button>
          <article className="study-content">
            <h2>{selectedStudy.title}</h2>
            
            <div className="company-info">
              <h3>{selectedStudy.organizationName}</h3>
              <p className="industry">
                Industry: {selectedStudy.industry?.name.replace(/_/g, ' ')} | 
                Country: {selectedStudy.country}
              </p>
            </div>

            <div className="study-section">
              <h3>The Challenge</h3>
              <p>{selectedStudy.problemStatement}</p>
            </div>

            <div className="study-section">
              <h3>The Solution</h3>
              <p>{selectedStudy.solution}</p>
            </div>

            <div className="results-section">
              <h3>Results</h3>
              <div className="results-content">
                {selectedStudy.results && typeof selectedStudy.results === 'object' ? (
                  <div className="metrics">
                    {Object.entries(selectedStudy.results).map(([key, value]) => (
                      <div key={key} className="metric">
                        <div className="metric-value">{value}</div>
                        <div className="metric-label">{key.replace(/([A-Z])/g, ' $1')}</div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            {selectedStudy.testimonial && (
              <div className="testimonial-section">
                <h3>Testimonial</h3>
                <blockquote>
                  <p>"{selectedStudy.testimonial}"</p>
                  <footer>
                    <strong>{selectedStudy.testimonialAuthor}</strong>
                    <span className="role">{selectedStudy.testimonialRole}</span>
                  </footer>
                </blockquote>
              </div>
            )}
          </article>
        </div>
      ) : (
        <div className="case-studies-grid">
          {caseStudies.map((study) => (
            <div
              key={study.id}
              className={`case-study-card ${study.isFeatured ? 'featured' : ''}`}
              onClick={() => setSelectedStudy(study)}
            >
              <div className="card-header">
                <h3>{study.title}</h3>
                {study.isFeatured && <span className="featured-badge">Featured</span>}
              </div>
              <p className="company">{study.organizationName}</p>
              <p className="meta">
                {study.industry?.name.replace(/_/g, ' ')} • {study.country}
              </p>
              <p className="problem">{study.problemStatement}</p>
              <div className="card-footer">
                <button className="read-more">Read More →</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .case-studies-page {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .page-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .page-header h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
          color: #333;
        }

        .page-header p {
          font-size: 1.1rem;
          color: #666;
        }

        .case-study-detail {
          position: relative;
        }

        .back-btn {
          background: none;
          border: none;
          color: #667eea;
          font-size: 1rem;
          cursor: pointer;
          margin-bottom: 1rem;
          text-decoration: none;
        }

        .back-btn:hover {
          text-decoration: underline;
        }

        .study-content {
          background: #fff;
          padding: 2rem;
          border-radius: 8px;
          border: 1px solid #e0e0e0;
        }

        .study-content h2 {
          font-size: 2rem;
          margin-bottom: 1rem;
          color: #333;
        }

        .company-info {
          background: #f8f9fa;
          padding: 1rem;
          border-radius: 4px;
          margin-bottom: 2rem;
        }

        .company-info h3 {
          margin: 0;
          color: #667eea;
          font-size: 1.3rem;
        }

        .industry {
          margin: 0.5rem 0 0 0;
          color: #666;
          font-size: 0.95rem;
        }

        .study-section {
          margin-bottom: 2rem;
        }

        .study-section h3 {
          font-size: 1.4rem;
          color: #333;
          margin-bottom: 0.5rem;
        }

        .study-section p {
          line-height: 1.6;
          color: #555;
        }

        .results-section {
          background: #f8f9fa;
          padding: 1.5rem;
          border-radius: 4px;
          margin-bottom: 2rem;
        }

        .metrics {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin-top: 1rem;
        }

        .metric {
          background: white;
          padding: 1rem;
          border-radius: 4px;
          border-left: 4px solid #667eea;
          text-align: center;
        }

        .metric-value {
          font-size: 1.8rem;
          font-weight: bold;
          color: #667eea;
        }

        .metric-label {
          font-size: 0.9rem;
          color: #666;
          margin-top: 0.5rem;
        }

        .testimonial-section {
          background: #f0f1ff;
          padding: 1.5rem;
          border-radius: 4px;
          border-left: 4px solid #667eea;
        }

        blockquote {
          margin: 0;
          font-style: italic;
        }

        blockquote p {
          font-size: 1.1rem;
          color: #333;
          margin-bottom: 1rem;
        }

        blockquote footer {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #666;
        }

        blockquote strong {
          color: #333;
        }

        .role {
          font-size: 0.9rem;
          color: #999;
        }

        .case-studies-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 2rem;
        }

        .case-study-card {
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 1.5rem;
          background: #fff;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;
        }

        .case-study-card:hover {
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
          transform: translateY(-4px);
        }

        .case-study-card.featured {
          border-color: #667eea;
          border-width: 2px;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 1rem;
        }

        .card-header h3 {
          flex: 1;
          margin: 0;
          font-size: 1.3rem;
          color: #333;
        }

        .featured-badge {
          background: #667eea;
          color: white;
          padding: 0.3rem 0.8rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: bold;
          white-space: nowrap;
        }

        .company {
          font-weight: bold;
          color: #667eea;
          margin: 0.5rem 0;
        }

        .meta {
          font-size: 0.9rem;
          color: #999;
          margin: 0.5rem 0;
        }

        .problem {
          color: #555;
          font-size: 0.95rem;
          margin: 1rem 0;
          line-height: 1.5;
        }

        .card-footer {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #e0e0e0;
        }

        .read-more {
          background: none;
          border: none;
          color: #667eea;
          cursor: pointer;
          font-weight: bold;
          text-decoration: none;
        }

        .read-more:hover {
          text-decoration: underline;
        }

        .loading,
        .error {
          text-align: center;
          padding: 2rem;
          font-size: 1.1rem;
        }

        .error {
          color: #dc3545;
        }
      `}</style>
    </div>
  );
}

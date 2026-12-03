import type { ValidationError } from '../geometry/triangle/types';

interface ValidationBannerProps {
  error?: ValidationError;
  hint?: string;
  isEmpty?: boolean;
}

export function ValidationBanner({ error, hint, isEmpty }: ValidationBannerProps) {
  if (error) {
    return (
      <div className="banner banner-error" role="alert">
        <h3 className="banner-title">{error.title}</h3>
        <p className="banner-text">{error.details}</p>
      </div>
    );
  }

  if (hint) {
    return (
      <div className="banner banner-hint" role="status">
        <h3 className="banner-title">More information needed</h3>
        <p className="banner-text">{hint}</p>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="banner banner-hint" role="status">
        <h3 className="banner-title">Enter any known sides or angles</h3>
        <p className="banner-text">
          Type directly into the triangle pills on the left—for example, all 3 sides (SSS), 2 sides and
          an angle (SAS / SSA), or 1 side and 2 angles (ASA / AAS)—or pick a preset above.
        </p>
      </div>
    );
  }

  return null;
}

interface ValidationBannerProps {
  error?: { title: string; details: string };
  hint?: string;
  isEmpty?: boolean;
  emptyText?: string;
}

export function ValidationBanner({
  error,
  hint,
  isEmpty,
  emptyText,
}: ValidationBannerProps) {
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
        <h3 className="banner-title">Enter any known measurements</h3>
        <p className="banner-text">
          {emptyText ??
            'Type directly into the pills on the left, or pick a preset above.'}
        </p>
      </div>
    );
  }

  return null;
}

import React from 'react';

// Map symbol of a control point: a triangle with the mark at its centre
export default function SurveyMark({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none">
      <path d="M12 3.2 22 20.5H2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="14.6" r="1.9" fill="currentColor" />
    </svg>
  );
}

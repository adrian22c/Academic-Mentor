import * as React from 'react';

export const ULeadLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 450 69"
    aria-label="Lead University Logo"
    {...props}
  >
    <style>
      {`
        .lead-text {
          font-family: 'Inter', sans-serif;
          font-size: 58px;
          font-weight: 500;
          fill: currentColor;
        }
        .university-text {
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 500;
          fill: currentColor;
          letter-spacing: 2px;
        }
      `}
    </style>
    {/* LE */}
    <text x="0" y="50" className="lead-text">
      LE
    </text>

    {/* A */}
    <path d="M 85 50 L 115 5 L 115 50 Z" fill="currentColor" />
    <rect x="95" y="30" width="30" height="6" fill="var(--primary)" />

    {/* I */}
    <rect x="120" y="5" width="8" height="45" fill="currentColor" />

    {/* Star */}
    <path
      d="M124 0 L126.6,6.4 L133,7.4 L128.5,12.3 L129.6,18.6 L124,15.4 L118.4,18.6 L119.5,12.3 L115,7.4 L121.4,6.4Z"
      fill="var(--primary)"
    />

    {/* D */}
    <text x="138" y="50" className="lead-text">
      D
    </text>

    {/* UNIVERSITY */}
    <text x="230" y="42" className="university-text">
      UNIVERSITY
    </text>
  </svg>
);

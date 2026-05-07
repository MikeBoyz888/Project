import React from "react";

const HeaderLayoutPreview = ({ layoutId }) => {
  const previews = {
    modern: (
      <svg width="100%" height="80" viewBox="0 0 320 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="80" fill="#f5f5f5"/>
        <rect width="320" height="80" fill="#2d2d2d"/>
        <circle cx="30" cy="40" r="15" fill="#ff9921"/>
        <rect x="55" y="32" width="60" height="16" rx="2" fill="#666"/>
        <rect x="130" y="32" width="50" height="16" rx="2" fill="#666"/>
        <rect x="190" y="32" width="50" height="16" rx="2" fill="#666"/>
        <circle cx="265" cy="40" r="12" fill="#666"/>
        <circle cx="290" cy="40" r="12" fill="#666"/>
      </svg>
    ),
    classic: (
      <svg width="100%" height="70" viewBox="0 0 320 70" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="70" fill="#f8f8f8"/>
        <rect width="320" height="70" fill="#1a1a1a"/>
        <circle cx="25" cy="35" r="14" fill="#ff9921"/>
        <rect x="48" y="28" width="55" height="14" rx="2" fill="#666"/>
        <rect x="120" y="28" width="45" height="14" rx="2" fill="#666"/>
        <rect x="175" y="28" width="45" height="14" rx="2" fill="#666"/>
        <circle cx="260" cy="35" r="10" fill="#666"/>
        <circle cx="283" cy="35" r="10" fill="#666"/>
        <circle cx="306" cy="35" r="10" fill="#666"/>
      </svg>
    ),
    minimal: (
      <svg width="100%" height="60" viewBox="0 0 320 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="60" fill="#ffffff"/>
        <rect width="320" height="60" fill="#fafafa"/>
        <rect width="320" height="1" y="59" fill="#e0e0e0"/>
        <circle cx="20" cy="30" r="12" fill="#333"/>
        <rect x="120" y="24" width="40" height="12" rx="1" fill="#999"/>
        <rect x="170" y="24" width="40" height="12" rx="1" fill="#999"/>
        <circle cx="290" cy="30" r="9" fill="#999"/>
      </svg>
    ),
    bold: (
      <svg width="100%" height="85" viewBox="0 0 320 85" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="85" fill="#0f0f0f"/>
        <circle cx="35" cy="42" r="18" fill="#ff9921"/>
        <rect x="65" y="34" width="65" height="16" rx="3" fill="#666"/>
        <rect x="145" y="34" width="55" height="16" rx="3" fill="#666"/>
        <rect x="215" y="34" width="55" height="16" rx="3" fill="#666"/>
        <rect x="285" y="30" width="25" height="25" rx="12" fill="#666"/>
      </svg>
    ),
    compact: (
      <svg width="100%" height="55" viewBox="0 0 320 55" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="55" fill="#f5f5f5"/>
        <rect width="320" height="55" fill="#252525"/>
        <circle cx="20" cy="27" r="11" fill="#ff9921"/>
        <rect x="105" y="22" width="35" height="10" rx="1" fill="#666"/>
        <rect x="150" y="22" width="35" height="10" rx="1" fill="#666"/>
        <circle cx="275" cy="27" r="8" fill="#666"/>
        <circle cx="297" cy="27" r="8" fill="#666"/>
      </svg>
    ),
    centered: (
      <svg width="100%" height="90" viewBox="0 0 320 90" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="90" fill="#2d2d2d"/>
        <circle cx="160" cy="25" r="15" fill="#ff9921"/>
        <line x1="20" y1="50" x2="300" y2="50" stroke="#444" strokeWidth="1"/>
        <rect x="70" y="62" width="40" height="12" rx="2" fill="#666"/>
        <rect x="120" y="62" width="40" height="12" rx="2" fill="#666"/>
        <rect x="170" y="62" width="40" height="12" rx="2" fill="#666"/>
        <rect x="220" y="62" width="40" height="12" rx="2" fill="#666"/>
        <circle cx="30" cy="25" r="10" fill="#666"/>
        <circle cx="290" cy="25" r="10" fill="#666"/>
      </svg>
    ),
    split: (
      <svg width="100%" height="75" viewBox="0 0 320 75" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="75" fill="#2d2d2d"/>
        <circle cx="30" cy="37" r="14" fill="#ff9921"/>
        <rect x="55" y="30" width="50" height="14" rx="2" fill="#666"/>
        <rect x="150" y="30" width="45" height="14" rx="2" fill="#666"/>
        <rect x="205" y="30" width="45" height="14" rx="2" fill="#666"/>
        <circle cx="275" cy="37" r="11" fill="#666"/>
        <circle cx="299" cy="37" r="11" fill="#666"/>
      </svg>
    ),
    mega: (
      <svg width="100%" height="85" viewBox="0 0 320 85" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="85" fill="#2d2d2d"/>
        <circle cx="30" cy="42" r="15" fill="#ff9921"/>
        <rect x="60" y="35" width="50" height="14" rx="2" fill="#666"/>
        <rect x="120" y="35" width="50" height="14" rx="2" fill="#ff9921" fillOpacity="0.3"/>
        <rect x="115" y="55" width="60" height="22" rx="3" fill="#1a1a1a"/>
        <rect x="180" y="35" width="50" height="14" rx="2" fill="#666"/>
        <circle cx="280" cy="42" r="11" fill="#666"/>
      </svg>
    ),
    sidebar: (
      <svg width="100%" height="70" viewBox="0 0 320 70" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="70" fill="#2d2d2d"/>
        <rect width="70" height="70" fill="#1a1a1a"/>
        <circle cx="35" cy="35" r="12" fill="#ff9921"/>
        <rect x="90" y="28" width="45" height="14" rx="2" fill="#666"/>
        <rect x="145" y="28" width="45" height="14" rx="2" fill="#666"/>
        <rect x="200" y="28" width="45" height="14" rx="2" fill="#666"/>
        <circle cx="280" cy="35" r="10" fill="#666"/>
      </svg>
    ),
    topbar: (
      <svg width="100%" height="110" viewBox="0 0 320 110" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="110" fill="#2d2d2d"/>
        <rect width="320" height="30" fill="#1a1a1a"/>
        <rect x="10" y="8" width="100" height="14" rx="2" fill="#666"/>
        <rect x="240" y="8" width="70" height="14" rx="2" fill="#666"/>
        <circle cx="30" cy="60" r="15" fill="#ff9921"/>
        <rect x="60" y="53" width="50" height="14" rx="2" fill="#666"/>
        <rect x="120" y="53" width="50" height="14" rx="2" fill="#666"/>
        <rect x="180" y="53" width="50" height="14" rx="2" fill="#666"/>
        <circle cx="280" cy="60" r="11" fill="#666"/>
      </svg>
    ),
    transparent: (
      <svg width="100%" height="80" viewBox="0 0 320 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="transparentBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="#000000" stopOpacity="0"/>
          </linearGradient>
        </defs>
        <rect width="320" height="80" fill="url(#transparentBg)"/>
        <circle cx="30" cy="40" r="15" fill="#ffffff" fillOpacity="0.9"/>
        <rect x="60" y="32" width="50" height="16" rx="2" fill="#ffffff" fillOpacity="0.8"/>
        <rect x="120" y="32" width="50" height="16" rx="2" fill="#ffffff" fillOpacity="0.8"/>
        <rect x="180" y="32" width="50" height="16" rx="2" fill="#ffffff" fillOpacity="0.8"/>
        <circle cx="280" cy="40" r="12" fill="#ffffff" fillOpacity="0.8"/>
      </svg>
    ),
    floating: (
      <svg width="100%" height="90" viewBox="0 0 320 90" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="90" fill="#f5f5f5"/>
        <rect x="10" y="10" width="300" height="70" rx="12" fill="#2d2d2d"/>
        <circle cx="35" cy="45" r="15" fill="#ff9921"/>
        <rect x="65" y="37" width="50" height="16" rx="2" fill="#666"/>
        <rect x="125" y="37" width="50" height="16" rx="2" fill="#666"/>
        <rect x="185" y="37" width="50" height="16" rx="2" fill="#666"/>
        <circle cx="275" cy="45" r="12" fill="#666"/>
      </svg>
    ),
    vertical: (
      <svg width="100%" height="120" viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="120" fill="#f5f5f5"/>
        <rect width="80" height="120" fill="#2d2d2d"/>
        <circle cx="40" cy="20" r="12" fill="#ff9921"/>
        <rect x="15" y="50" width="50" height="12" rx="2" fill="#666"/>
        <rect x="15" y="70" width="50" height="12" rx="2" fill="#666"/>
        <rect x="15" y="90" width="50" height="12" rx="2" fill="#666"/>
        <rect x="100" y="20" width="200" height="80" rx="4" fill="#e0e0e0"/>
        <rect x="110" y="30" width="60" height="8" rx="1" fill="#ccc"/>
        <rect x="110" y="45" width="180" height="45" rx="2" fill="#ddd"/>
      </svg>
    )
  };

  return (
    <div>
      {previews[layoutId] || previews.modern}
    </div>
  );
};

export default HeaderLayoutPreview;

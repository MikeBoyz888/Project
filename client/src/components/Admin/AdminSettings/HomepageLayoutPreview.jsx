import React from "react";

const HomepageLayoutPreview = ({ layoutId, isActive }) => {
  const previews = {
    default: (
      <svg width="100%" height="280" viewBox="0 0 220 280" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Dark background */}
        <rect width="220" height="280" rx="8" fill="#0a0a0a"/>
        
        {/* Banner/Hero */}
        <rect x="8" y="8" width="204" height="60" rx="6" fill="#1a1a1a"/>
        <circle cx="40" cy="38" r="15" fill="#ffa500" opacity="0.8"/>
        <rect x="65" y="28" width="80" height="8" rx="2" fill="#555"/>
        <rect x="65" y="40" width="60" height="6" rx="2" fill="#333"/>
        
        {/* Flash Sale Bar */}
        <rect x="8" y="74" width="204" height="16" rx="4" fill="#ff4444" opacity="0.8"/>
        <rect x="16" y="79" width="50" height="6" rx="2" fill="#fff" opacity="0.7"/>
        
        {/* Category row */}
        <rect x="8" y="96" width="204" height="30" rx="4" fill="#1a1a1a"/>
        {[0,1,2,3,4,5].map(i => (
          <g key={i}>
            <rect x={16 + i * 33} y="100" width="26" height="22" rx="4" fill="#2a2a2a"/>
            <rect x={20 + i * 33} y="114" width="18" height="4" rx="1" fill="#555"/>
          </g>
        ))}
        
        {/* Product Grid - Brand section */}
        <rect x="8" y="132" width="204" height="12" rx="2" fill="#1a1a1a"/>
        <rect x="14" y="135" width="40" height="6" rx="2" fill="#fff" opacity="0.6"/>
        <rect x="8" y="148" width="48" height="40" rx="4" fill="#1a1a1a"/>
        <rect x="60" y="148" width="48" height="40" rx="4" fill="#1a1a1a"/>
        <rect x="112" y="148" width="48" height="40" rx="4" fill="#1a1a1a"/>
        <rect x="164" y="148" width="48" height="40" rx="4" fill="#1a1a1a"/>
        
        {/* Another Brand section */}
        <rect x="8" y="194" width="204" height="12" rx="2" fill="#1a1a1a"/>
        <rect x="14" y="197" width="30" height="6" rx="2" fill="#fff" opacity="0.6"/>
        <rect x="8" y="210" width="48" height="35" rx="4" fill="#1a1a1a"/>
        <rect x="60" y="210" width="48" height="35" rx="4" fill="#1a1a1a"/>
        <rect x="112" y="210" width="48" height="35" rx="4" fill="#1a1a1a"/>
        <rect x="164" y="210" width="48" height="35" rx="4" fill="#1a1a1a"/>
        
        {/* Video/Blog */}
        <rect x="8" y="250" width="204" height="22" rx="4" fill="#1a1a1a"/>
        <polygon points="100,255 100,268 113,261" fill="#ffa500" opacity="0.6"/>
      </svg>
    ),
    ecommerce: (
      <svg width="100%" height="280" viewBox="0 0 220 280" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Light background */}
        <rect width="220" height="280" rx="8" fill="#f5f5f5"/>
        
        {/* Banner with promo */}
        <rect x="8" y="8" width="140" height="55" rx="6" fill="#e3f2fd"/>
        <rect x="16" y="16" width="60" height="8" rx="2" fill="#1976d2"/>
        <rect x="16" y="28" width="80" height="6" rx="2" fill="#666"/>
        <rect x="16" y="40" width="40" height="14" rx="4" fill="#ff5722"/>
        <rect x="152" y="8" width="60" height="55" rx="6" fill="#fff3e0"/>
        <rect x="158" y="16" width="48" height="6" rx="2" fill="#ff9800"/>
        <rect x="158" y="26" width="40" height="6" rx="2" fill="#999"/>
        
        {/* Promo banner */}
        <rect x="8" y="68" width="204" height="18" rx="4" fill="#e8f5e9"/>
        <rect x="16" y="73" width="80" height="8" rx="2" fill="#4caf50"/>
        
        {/* Category icons row */}
        <rect x="8" y="92" width="204" height="35" rx="4" fill="#fff"/>
        {[0,1,2,3,4,5,6].map(i => (
          <g key={i}>
            <circle cx={22 + i * 29} cy="104" r="9" fill={["#ff9800","#2196f3","#4caf50","#9c27b0","#f44336","#00bcd4","#ff5722"][i]} opacity="0.2"/>
            <rect x={14 + i * 29} y="116" width="16" height="4" rx="1" fill="#999"/>
          </g>
        ))}
        
        {/* Featured category with banner */}
        <rect x="8" y="133" width="70" height="45" rx="4" fill="#e3f2fd"/>
        <rect x="14" y="138" width="35" height="6" rx="2" fill="#1976d2"/>
        
        {/* Product grid - white cards */}
        <rect x="82" y="133" width="42" height="45" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
        <rect x="128" y="133" width="42" height="45" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
        <rect x="174" y="133" width="38" height="45" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
        
        {/* Another category row */}
        <rect x="8" y="184" width="70" height="45" rx="4" fill="#fce4ec"/>
        <rect x="14" y="189" width="35" height="6" rx="2" fill="#e91e63"/>
        <rect x="82" y="184" width="42" height="45" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
        <rect x="128" y="184" width="42" height="45" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
        <rect x="174" y="184" width="38" height="45" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
        
        {/* Another category row */}
        <rect x="8" y="235" width="70" height="38" rx="4" fill="#e8eaf6"/>
        <rect x="14" y="240" width="35" height="6" rx="2" fill="#3f51b5"/>
        <rect x="82" y="235" width="42" height="38" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
        <rect x="128" y="235" width="42" height="38" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
        <rect x="174" y="235" width="38" height="38" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
      </svg>
    ),
    minimal: (
      <svg width="100%" height="280" viewBox="0 0 220 280" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Clean white background */}
        <rect width="220" height="280" rx="8" fill="#fafafa"/>
        
        {/* Hero section - large clean banner */}
        <rect x="16" y="16" width="188" height="70" rx="8" fill="#f0f0f0"/>
        <rect x="30" y="35" width="100" height="10" rx="3" fill="#333"/>
        <rect x="30" y="50" width="60" height="8" rx="3" fill="#999"/>
        <rect x="30" y="64" width="50" height="14" rx="7" fill="#333"/>
        
        {/* Minimal separator */}
        <line x1="30" y1="100" x2="190" y2="100" stroke="#e0e0e0" strokeWidth="1"/>
        
        {/* Featured products - large cards */}
        <rect x="16" y="110" width="91" height="70" rx="6" fill="#fff" stroke="#eee" strokeWidth="1"/>
        <rect x="113" y="110" width="91" height="70" rx="6" fill="#fff" stroke="#eee" strokeWidth="1"/>
        
        {/* Section title */}
        <rect x="16" y="192" width="80" height="8" rx="3" fill="#333"/>
        
        {/* Grid of smaller cards */}
        <rect x="16" y="208" width="58" height="60" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
        <rect x="80" y="208" width="58" height="60" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
        <rect x="144" y="208" width="60" height="60" rx="4" fill="#fff" stroke="#eee" strokeWidth="1"/>
      </svg>
    ),
    magazine: (
      <svg width="100%" height="280" viewBox="0 0 220 280" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Background */}
        <rect width="220" height="280" rx="8" fill="#f8f9fa"/>
        
        {/* Hero article */}
        <rect x="8" y="8" width="130" height="80" rx="6" fill="#1a1a2e"/>
        <rect x="16" y="60" width="80" height="8" rx="2" fill="#fff" opacity="0.9"/>
        <rect x="16" y="72" width="50" height="6" rx="2" fill="#fff" opacity="0.5"/>
        
        {/* Side articles */}
        <rect x="142" y="8" width="70" height="38" rx="4" fill="#e8eaf6"/>
        <rect x="148" y="32" width="40" height="5" rx="1" fill="#333"/>
        <rect x="142" y="50" width="70" height="38" rx="4" fill="#fff3e0"/>
        <rect x="148" y="74" width="40" height="5" rx="1" fill="#333"/>
        
        {/* Trending strip */}
        <rect x="8" y="94" width="204" height="20" rx="4" fill="#fff"/>
        <rect x="14" y="100" width="40" height="8" rx="2" fill="#ff5722"/>
        <rect x="60" y="101" width="60" height="6" rx="2" fill="#999"/>
        
        {/* Product/Article grid */}
        <rect x="8" y="120" width="100" height="50" rx="4" fill="#fff"/>
        <rect x="14" y="148" width="60" height="6" rx="2" fill="#333"/>
        <rect x="14" y="158" width="80" height="5" rx="1" fill="#999"/>
        <rect x="112" y="120" width="100" height="50" rx="4" fill="#fff"/>
        <rect x="118" y="148" width="60" height="6" rx="2" fill="#333"/>
        <rect x="118" y="158" width="80" height="5" rx="1" fill="#999"/>
        
        {/* Category section */}
        <rect x="8" y="178" width="204" height="10" rx="2" fill="transparent"/>
        <rect x="8" y="180" width="60" height="8" rx="2" fill="#333"/>
        
        <rect x="8" y="194" width="64" height="40" rx="4" fill="#fff"/>
        <rect x="76" y="194" width="64" height="40" rx="4" fill="#fff"/>
        <rect x="144" y="194" width="68" height="40" rx="4" fill="#fff"/>
        
        {/* Blog/News section */}
        <rect x="8" y="242" width="60" height="8" rx="2" fill="#333"/>
        <rect x="8" y="256" width="100" height="18" rx="4" fill="#fff"/>
        <rect x="112" y="256" width="100" height="18" rx="4" fill="#fff"/>
      </svg>
    ),
    showcase: (
      <svg width="100%" height="280" viewBox="0 0 220 280" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Gradient background */}
        <defs>
          <linearGradient id="showcaseBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f0c29"/>
            <stop offset="50%" stopColor="#302b63"/>
            <stop offset="100%" stopColor="#24243e"/>
          </linearGradient>
        </defs>
        <rect width="220" height="280" rx="8" fill="url(#showcaseBg)"/>
        
        {/* Hero product showcase */}
        <rect x="16" y="16" width="188" height="80" rx="8" fill="rgba(255,255,255,0.05)"/>
        <circle cx="165" cy="56" r="30" fill="rgba(255,255,255,0.1)"/>
        <rect x="30" y="30" width="80" height="10" rx="3" fill="#fff" opacity="0.9"/>
        <rect x="30" y="46" width="60" height="7" rx="2" fill="#fff" opacity="0.4"/>
        <rect x="30" y="62" width="50" height="16" rx="8" fill="#6366f1"/>
        <rect x="34" y="67" width="42" height="6" rx="2" fill="#fff" opacity="0.9"/>
        
        {/* Featured products - glass cards */}
        <rect x="8" y="108" width="65" height="75" rx="8" fill="rgba(255,255,255,0.08)"/>
        <rect x="77" y="108" width="65" height="75" rx="8" fill="rgba(255,255,255,0.08)"/>
        <rect x="146" y="108" width="66" height="75" rx="8" fill="rgba(255,255,255,0.08)"/>
        <rect x="16" y="162" width="50" height="5" rx="1" fill="#fff" opacity="0.6"/>
        <rect x="16" y="170" width="30" height="5" rx="1" fill="#6366f1" opacity="0.8"/>
        <rect x="85" y="162" width="50" height="5" rx="1" fill="#fff" opacity="0.6"/>
        <rect x="85" y="170" width="30" height="5" rx="1" fill="#6366f1" opacity="0.8"/>
        <rect x="154" y="162" width="50" height="5" rx="1" fill="#fff" opacity="0.6"/>
        <rect x="154" y="170" width="30" height="5" rx="1" fill="#6366f1" opacity="0.8"/>
        
        {/* Recommendation slider */}
        <rect x="16" y="196" width="80" height="8" rx="3" fill="#fff" opacity="0.7"/>
        <rect x="8" y="212" width="100" height="55" rx="6" fill="rgba(255,255,255,0.06)"/>
        <rect x="112" y="212" width="100" height="55" rx="6" fill="rgba(255,255,255,0.06)"/>
      </svg>
    ),
  };

  return (
    <div style={{ 
      borderRadius: "8px", 
      overflow: "hidden",
      border: isActive ? "3px solid #4caf50" : "2px solid transparent",
      transition: "all 0.3s ease"
    }}>
      {previews[layoutId] || previews.default}
    </div>
  );
};

export default HomepageLayoutPreview;

import React, { useEffect, useState, useMemo } from "react";
import Footter from "../footer/Footter";
import Header from "../header/Header";
import { useSettings } from "../../contexts/SettingsContext";

function Layout({ children }) {
  const { settings } = useSettings();
  const [isScrolled, setIsScrolled] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const layoutStyle = settings?.header?.layoutStyle || "modern";
  const headerHeight = settings?.header?.headerHeight || 80;
  const stickyHeader = settings?.header?.stickyHeader || false;
  const isVertical = layoutStyle === "vertical";
  const isTopbar = layoutStyle === "topbar";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Calculate main content + footer style to prevent layout breakage
  const contentStyle = useMemo(() => {
    const style = {};

    if (isVertical) {
      // Vertical sidebar: 280px desktop, 70px tablet
      if (windowWidth > 920) {
        style.marginLeft = "280px";
        style.width = "calc(100% - 280px)";
      } else {
        style.marginLeft = "70px";
        style.width = "calc(100% - 70px)";
      }
      style.minHeight = "100vh";
      style.overflowX = "hidden";
    } else if (stickyHeader && isScrolled) {
      // When sticky header is fixed, add padding to prevent content jump
      if (isTopbar) {
        // Topbar has extra top bar (~40px) + main header
        style.paddingTop = `${headerHeight + 40}px`;
      } else {
        style.paddingTop = `${headerHeight}px`;
      }
    }

    return style;
  }, [isVertical, isTopbar, stickyHeader, isScrolled, headerHeight, windowWidth]);

  const wrapperStyle = useMemo(() => ({
    overflowX: "clip",
    maxWidth: "100vw",
    boxSizing: "border-box",
    minHeight: "100vh",
    position: "relative",
  }), []);

  return (
    <div style={wrapperStyle}>
      <Header />
      <main style={contentStyle}>
        {children}
      </main>
      <div style={isVertical ? { 
        marginLeft: windowWidth > 920 ? "280px" : "70px",
        width: windowWidth > 920 ? "calc(100% - 280px)" : "calc(100% - 70px)",
      } : {}}>
        <Footter />
      </div>
    </div>
  );
}

export default Layout;

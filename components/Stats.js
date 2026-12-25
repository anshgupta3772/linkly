
"use client";

import { useEffect, useRef } from "react";

import {
  Link2,
  MousePointerClick,
  TrendingUp,
  Activity,
} from "lucide-react";

function AnimatedNumber({ value, delay = 0 }) {
  const numberRef = useRef(null);

  useEffect(() => {
    const element = numberRef.current;
    if (!element) return;

    const target = Number(value) || 0;
    let frameId;
    let timeoutId;
    let startTime = null;

    const duration = 1500;

    element.textContent = Number.isInteger(target)
      ? "0"
      : "0.0";

    const animate = (timestamp) => {
      if (startTime === null) startTime = timestamp;

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      );

      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      element.textContent = Number.isInteger(target)
        ? Math.round(current).toLocaleString()
        : current.toFixed(1);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        element.textContent = Number.isInteger(target)
          ? target.toLocaleString()
          : target.toFixed(1);
      }
    };

    timeoutId = setTimeout(() => {
      frameId = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
      cancelAnimationFrame(frameId);
    };
  }, [value, delay]);

  return <span ref={numberRef}>0</span>;
}

export default function Stats({ links }) {
  const totalLinks = links.length;

  const totalClicks = links.reduce(
    (total, link) => total + (link.clicks || 0),
    0
  );

  const topLink = [...links].sort(
    (a, b) => (b.clicks || 0) - (a.clicks || 0)
  )[0];

  const stats = [
    {
      label: "Total links",
      value: totalLinks,
      icon: Link2,
      description: "Links created",
    },
    {
      label: "Total clicks",
      value: totalClicks,
      icon: MousePointerClick,
      description: "Across all links",
    },
    {
      label: "Average clicks",
      value: totalLinks
        ? Number((totalClicks / totalLinks).toFixed(1))
        : 0,
      icon: TrendingUp,
      description: "Clicks per link",
    },
    {
      label: "Top performing",
      value: topLink?.clicks || 0,
      icon: Activity,
      description: "Clicks on best link",
    },
  ];

  return (
    <div className="stats-grid">
      {stats.map((stat, index) => {
        const Icon = stat.icon;

        return (
          <div className="stat-card" key={stat.label}>
            <div className="stat-top">
              <span>{stat.label}</span>

              <div className="stat-icon">
                <Icon size={20} />
              </div>
            </div>

            <h3>
              <AnimatedNumber
                value={stat.value}
                delay={index * 120}
              />
            </h3>

            <p>{stat.description}</p>
          </div>
        );
      })}
    </div>
  );
}

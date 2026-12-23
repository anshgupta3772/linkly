"use client";

import {
Link2,
MousePointerClick,
TrendingUp,
Activity,
} from "lucide-react";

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
? (totalClicks / totalLinks).toFixed(1)
: "0",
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
{stats.map((stat) => {
const Icon = stat.icon;

return (

<div className="stat-card" key={stat.label}>
<div className="stat-top">
<span>{stat.label}</span>
<div className="stat-icon">
<Icon size={20} />
</div>
</div>

<h3>{stat.value}</h3>
<p>{stat.description}</p>
</div>
);
})}
</div>
);
}
import "./globals.css";

export const metadata = {
title: "Linkly | Smart URL Shortener",
description:
"Shorten, manage and track your URLs with Linkly.",
};

export default function RootLayout({ children }) {
return (
<html lang="en">
<body>{children}</body>
</html>
);
}
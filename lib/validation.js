export function validateUrl(value) {
  try {
    const url = new URL(value);


if (!["http:", "https:"].includes(url.protocol)) {
return false;
}

if (!url.hostname.includes(".")) {
return false;
}

return true;
} catch {
return false;
}
}

export function validateAlias(value) {
if (!value) return true;

return /^[a-zA-Z0-9_-]{3,30}$/.test(value);
}
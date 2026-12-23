import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Link from "@/lib/models/Link";


export const runtime = "nodejs";

export async function GET(request, { params }) {
try {
const { shortCode } = await params;

await connectDB();

const link = await Link.findOneAndUpdate(
{ shortCode },
{
$inc: { clicks: 1 },
$set: { lastClickedAt: new Date() },
},
{ new: true }
);

if (!link) {
return NextResponse.redirect(
new URL("/?error=notfound", request.url)
);
}

return NextResponse.redirect(link.originalUrl, 302);
} catch (error) {
console.error("Redirect error:", error);

return NextResponse.redirect(
new URL("/?error=server", request.url)
);
}
}
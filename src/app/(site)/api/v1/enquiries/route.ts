import { handleEnquiryPost } from "@/lib/enquiry-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handleEnquiryPost(request);
}

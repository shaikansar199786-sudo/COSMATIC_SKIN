import { NextResponse } from "next/server";

// Fallback mapping by Indian PIN code prefixes (first 2 digits)
const PINCODE_PREFIX_MAP: Record<string, { state: string; city: string }> = {
  "11": { state: "Delhi", city: "New Delhi" },
  "12": { state: "Haryana", city: "Gurugram" },
  "13": { state: "Haryana", city: "Faridabad" },
  "14": { state: "Punjab", city: "Ludhiana" },
  "15": { state: "Punjab", city: "Amritsar" },
  "16": { state: "Chandigarh", city: "Chandigarh" },
  "17": { state: "Himachal Pradesh", city: "Shimla" },
  "18": { state: "Jammu and Kashmir", city: "Jammu" },
  "19": { state: "Jammu and Kashmir", city: "Srinagar" },
  "20": { state: "Uttar Pradesh", city: "Noida" },
  "21": { state: "Uttar Pradesh", city: "Prayagraj" },
  "22": { state: "Uttar Pradesh", city: "Lucknow" },
  "24": { state: "Uttarakhand", city: "Dehradun" },
  "28": { state: "Uttar Pradesh", city: "Agra" },
  "30": { state: "Rajasthan", city: "Jaipur" },
  "31": { state: "Rajasthan", city: "Udaipur" },
  "32": { state: "Rajasthan", city: "Kota" },
  "34": { state: "Rajasthan", city: "Jodhpur" },
  "36": { state: "Gujarat", city: "Rajkot" },
  "38": { state: "Gujarat", city: "Ahmedabad" },
  "39": { state: "Gujarat", city: "Surat" },
  "40": { state: "Maharashtra", city: "Mumbai" },
  "41": { state: "Maharashtra", city: "Pune" },
  "42": { state: "Maharashtra", city: "Nashik" },
  "44": { state: "Maharashtra", city: "Nagpur" },
  "45": { state: "Madhya Pradesh", city: "Indore" },
  "46": { state: "Madhya Pradesh", city: "Bhopal" },
  "49": { state: "Chhattisgarh", city: "Raipur" },
  "50": { state: "Telangana", city: "Hyderabad" },
  "51": { state: "Andhra Pradesh", city: "Tirupati" },
  "52": { state: "Andhra Pradesh", city: "Vijayawada" },
  "53": { state: "Andhra Pradesh", city: "Visakhapatnam" },
  "56": { state: "Karnataka", city: "Bengaluru" },
  "57": { state: "Karnataka", city: "Mangaluru" },
  "58": { state: "Karnataka", city: "Hubballi" },
  "60": { state: "Tamil Nadu", city: "Chennai" },
  "61": { state: "Tamil Nadu", city: "Thanjavur" },
  "62": { state: "Tamil Nadu", city: "Madurai" },
  "63": { state: "Tamil Nadu", city: "Salem" },
  "64": { state: "Tamil Nadu", city: "Coimbatore" },
  "67": { state: "Kerala", city: "Kozhikode" },
  "68": { state: "Kerala", city: "Kochi" },
  "69": { state: "Kerala", city: "Thiruvananthapuram" },
  "70": { state: "West Bengal", city: "Kolkata" },
  "71": { state: "West Bengal", city: "Howrah" },
  "75": { state: "Odisha", city: "Bhubaneswar" },
  "78": { state: "Assam", city: "Guwahati" },
  "80": { state: "Bihar", city: "Patna" },
  "83": { state: "Jharkhand", city: "Ranchi" },
};

export async function GET(
  req: Request,
  { params }: { params: { code: string } }
) {
  const pincode = params.code?.trim().replace(/\D/g, "");

  if (!pincode || pincode.length !== 6) {
    return NextResponse.json(
      { error: "Invalid PIN code format. Must be 6 digits." },
      { status: 400 }
    );
  }

  // 1. Try Live Postal PIN code API with a fast 1500ms timeout
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1500);

    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data[0]?.Status === "Success" && data[0]?.PostOffice?.length > 0) {
        const po = data[0].PostOffice[0];
        const city = po.District || po.Block || po.Name;
        const state = po.State;
        if (city && state) {
          return NextResponse.json({
            success: true,
            city,
            state,
            pincode,
          });
        }
      }
    }
  } catch (err) {
    // Timeout or network unavailable, fall through to prefix dictionary
  }

  // 2. Offline fallback by 2-digit PIN code prefix
  const prefix = pincode.slice(0, 2);
  const fallback = PINCODE_PREFIX_MAP[prefix];

  if (fallback) {
    return NextResponse.json({
      success: true,
      city: fallback.city,
      state: fallback.state,
      pincode,
      source: "dictionary",
    });
  }

  return NextResponse.json({
    success: false,
    error: "Pincode not found",
  }, { status: 404 });
}


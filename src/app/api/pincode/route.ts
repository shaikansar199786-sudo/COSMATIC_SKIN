import { NextResponse } from "next/server";

// Comprehensive Indian Pincode Directory & Prefix Rules
const PINCODE_MAP: Record<string, { city: string; state: string; days: string }> = {
  // Metros & Major Skincare Hubs
  "110001": { city: "New Delhi", state: "Delhi", days: "2-3 business days" },
  "110017": { city: "South Delhi", state: "Delhi", days: "2-3 business days" },
  "110092": { city: "East Delhi", state: "Delhi", days: "2-3 business days" },
  "400001": { city: "Mumbai", state: "Maharashtra", days: "2-3 business days" },
  "400050": { city: "Bandra, Mumbai", state: "Maharashtra", days: "2-3 business days" },
  "411001": { city: "Pune", state: "Maharashtra", days: "2-3 business days" },
  "560001": { city: "Bengaluru", state: "Karnataka", days: "2-3 business days" },
  "560038": { city: "Indiranagar, Bengaluru", state: "Karnataka", days: "2-3 business days" },
  "560100": { city: "Electronic City, Bengaluru", state: "Karnataka", days: "2-3 business days" },
  "500001": { city: "Hyderabad", state: "Telangana", days: "2-4 business days" },
  "500081": { city: "HITEC City, Hyderabad", state: "Telangana", days: "2-4 business days" },
  "600001": { city: "Chennai", state: "Tamil Nadu", days: "2-4 business days" },
  "700001": { city: "Kolkata", state: "West Bengal", days: "3-5 business days" },
  "380001": { city: "Ahmedabad", state: "Gujarat", days: "2-4 business days" },
  "302001": { city: "Jaipur", state: "Rajasthan", days: "3-4 business days" },
  "201301": { city: "Noida", state: "Uttar Pradesh", days: "2-3 business days" },
  "122001": { city: "Gurugram", state: "Haryana", days: "2-3 business days" },
  "160017": { city: "Chandigarh", state: "Punjab", days: "2-4 business days" },
  "682001": { city: "Kochi", state: "Kerala", days: "3-5 business days" },
  "226001": { city: "Lucknow", state: "Uttar Pradesh", days: "3-5 business days" },
};

function getRegionFromPrefix(prefix2: string): { state: string; city: string } {
  switch (prefix2) {
    case "11": return { state: "Delhi", city: "New Delhi" };
    case "12":
    case "13": return { state: "Haryana", city: "Gurugram / Faridabad" };
    case "14":
    case "15":
    case "16": return { state: "Punjab", city: "Ludhiana / Chandigarh" };
    case "17": return { state: "Himachal Pradesh", city: "Shimla" };
    case "18":
    case "19": return { state: "Jammu & Kashmir", city: "Srinagar / Jammu" };
    case "20":
    case "21":
    case "22":
    case "23":
    case "24":
    case "25":
    case "26":
    case "27":
    case "28": return { state: "Uttar Pradesh", city: "Lucknow / Kanpur / Noida" };
    case "30":
    case "31":
    case "32":
    case "33":
    case "34": return { state: "Rajasthan", city: "Jaipur / Jodhpur" };
    case "36":
    case "37":
    case "38":
    case "39": return { state: "Gujarat", city: "Ahmedabad / Surat / Vadodara" };
    case "40":
    case "41":
    case "42":
    case "43":
    case "44": return { state: "Maharashtra", city: "Mumbai / Pune / Nagpur" };
    case "45":
    case "46":
    case "47":
    case "48":
    case "49": return { state: "Madhya Pradesh", city: "Bhopal / Indore" };
    case "50": return { state: "Telangana", city: "Hyderabad" };
    case "51":
    case "52":
    case "53": return { state: "Andhra Pradesh", city: "Visakhapatnam / Vijayawada" };
    case "56":
    case "57":
    case "58":
    case "59": return { state: "Karnataka", city: "Bengaluru / Mysuru" };
    case "60":
    case "61":
    case "62":
    case "63":
    case "64": return { state: "Tamil Nadu", city: "Chennai / Coimbatore" };
    case "67":
    case "68":
    case "69": return { state: "Kerala", city: "Kochi / Thiruvananthapuram" };
    case "70":
    case "71":
    case "72":
    case "73":
    case "74": return { state: "West Bengal", city: "Kolkata / Siliguri" };
    case "75":
    case "76":
    case "77": return { state: "Odisha", city: "Bhubaneswar" };
    case "78": return { state: "Assam", city: "Guwahati" };
    case "79": return { state: "North East", city: "Shillong / Imphal" };
    case "80":
    case "81":
    case "82":
    case "83":
    case "84":
    case "85": return { state: "Bihar / Jharkhand", city: "Patna / Ranchi" };
    default: return { state: "India", city: "Standard Metro / Urban" };
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code")?.trim() || "";

  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { error: "Please enter a valid 6-digit Indian PIN code" },
      { status: 400 }
    );
  }

  // Calculate delivery date 3-5 days from today
  const deliveryDateObj = new Date();
  deliveryDateObj.setDate(deliveryDateObj.getDate() + 4);
  const formattedDeliveryDate = deliveryDateObj.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const exactMatch = PINCODE_MAP[code];
  if (exactMatch) {
    return NextResponse.json({
      pincode: code,
      city: exactMatch.city,
      state: exactMatch.state,
      estimatedDays: exactMatch.days,
      deliveryDate: formattedDeliveryDate,
      codAvailable: true,
      freeShipping: true,
    });
  }

  // Prefix fallback based on Indian Postal circles
  const prefix2 = code.slice(0, 2);
  const region = getRegionFromPrefix(prefix2);

  return NextResponse.json({
    pincode: code,
    city: region.city,
    state: region.state,
    estimatedDays: "3-5 business days",
    deliveryDate: formattedDeliveryDate,
    codAvailable: true,
    freeShipping: true,
  });
}


import { kv } from "@vercel/kv";
import { NextResponse } from "next/server";

const DATA_KEY = "yoga-dashboard-data";

const defaultData = {
  campaigns: [],
  bloggers: [
    { id: "b001", name: "한혜원", phone: "010-9061-6195", month: "2월", channel: "네이버블로그", blog: "", followers: "", campaignId: "", status: "리뷰완료", visitDate: "", reviewDate: "", reviewUrl: "https://blog.naver.com/mansae_happy/224190728640", placeSaved: false, rating: "", memo: "", createdAt: "2025-02-25T01:00:00Z" },
    { id: "b002", name: "황찬미", phone: "010-5368-3277", month: "2월", channel: "네이버블로그", blog: "", followers: "", campaignId: "", status: "리뷰완료", visitDate: "", reviewDate: "", reviewUrl: "https://blog.naver.com/whatacozymoments/224190496566", placeSaved: false, rating: "", memo: "", createdAt: "2025-02-25T02:00:00Z" },
    { id: "b003", name: "정소원", phone: "010-4225-7822", month: "2월", channel: "네이버블로그", blog: "", followers: "", campaignId: "", status: "리뷰완료", visitDate: "", reviewDate: "", reviewUrl: "https://m.blog.naver.com/sophia7870/224183858637", placeSaved: false, rating: "", memo: "", createdAt: "2025-02-25T03:00:00Z" },
    { id: "b004", name: "고경희", phone: "010-6317-1958", month: "2월", channel: "네이버블로그", blog: "", followers: "", campaignId: "", status: "리뷰완료", visitDate: "", reviewDate: "", reviewUrl: "https://blog.naver.com/donnago_/224186546878", placeSaved: false, rating: "", memo: "", createdAt: "2025-02-25T04:00:00Z" },
    { id: "b005", name: "윤영주", phone: "010-4996-3324", month: "2월", channel: "네이버블로그", blog: "", followers: "", campaignId: "", status: "리뷰완료", visitDate: "", reviewDate: "", reviewUrl: "https://m.blog.naver.com/hihello_hellohi/224190808314", placeSaved: false, rating: "", memo: "", createdAt: "2025-02-25T05:00:00Z" },
  ],
  settings: { studioName: "요가원" },
};

export async function GET() {
  try {
    const data = await kv.get(DATA_KEY);
    return NextResponse.json(data || defaultData);
  } catch (e) {
    console.error("KV GET error:", e);
    return NextResponse.json(defaultData);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    await kv.set(DATA_KEY, body);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("KV POST error:", e);
    return NextResponse.json({ error: "저장 실패" }, { status: 500 });
  }
}

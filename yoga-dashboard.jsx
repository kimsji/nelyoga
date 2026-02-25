import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "yoga-dashboard-v3";

const STATUS_CONFIG = {
  접수완료: { color: "#6B7280", bg: "#F3F4F6", icon: "📋" },
  컨택중: { color: "#D97706", bg: "#FEF3C7", icon: "📞" },
  방문예정: { color: "#2563EB", bg: "#DBEAFE", icon: "📅" },
  방문완료: { color: "#7C3AED", bg: "#EDE9FE", icon: "✅" },
  리뷰작성중: { color: "#EA580C", bg: "#FFF7ED", icon: "✍️" },
  리뷰완료: { color: "#059669", bg: "#D1FAE5", icon: "🎉" },

};

const CHANNELS = ["네이버블로그", "인스타그램", "당근마켓", "기타"];
const MONTHS = ["1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월"];

const defaultData = {
  campaigns: [],
  bloggers: [
    { id: "b001", name: "한혜원", phone: "010-9061-6195", month: "2월", channel: "네이버블로그", blog: "", followers: "", campaignId: "", status: "리뷰완료", visitDate: "", reviewDate: "", reviewUrl: "https://blog.naver.com/mansae_happy/224190728640", placeSaved: false, rating: "", memo: "", createdAt: "2025-02-25T01:00:00Z" },
    { id: "b002", name: "황찬미", phone: "010-5368-3277", month: "2월", channel: "네이버블로그", blog: "", followers: "", campaignId: "", status: "리뷰완료", visitDate: "", reviewDate: "", reviewUrl: "https://blog.naver.com/whatacozymoments/224190496566", placeSaved: false, rating: "", memo: "", createdAt: "2025-02-25T02:00:00Z" },
    { id: "b003", name: "정소원", phone: "010-4225-7822", month: "2월", channel: "네이버블로그", blog: "", followers: "", campaignId: "", status: "리뷰완료", visitDate: "", reviewDate: "", reviewUrl: "https://m.blog.naver.com/sophia7870/224183858637", placeSaved: false, rating: "", memo: "", createdAt: "2025-02-25T03:00:00Z" },
    { id: "b004", name: "고경희", phone: "010-6317-1958", month: "2월", channel: "네이버블로그", blog: "", followers: "", campaignId: "", status: "리뷰완료", visitDate: "", reviewDate: "", reviewUrl: "https://blog.naver.com/donnago_/224186546878", placeSaved: false, rating: "", memo: "", createdAt: "2025-02-25T04:00:00Z" },
    { id: "b005", name: "윤영주", phone: "010-4996-3324", month: "2월", channel: "네이버블로그", blog: "", followers: "", campaignId: "", status: "리뷰완료", visitDate: "", reviewDate: "", reviewUrl: "https://m.blog.naver.com/hihello_hellohi/224190808314", placeSaved: false, rating: "", memo: "", createdAt: "2025-02-25T05:00:00Z" },
  ],
  settings: { studioName: "요가원" }
};

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}
function formatDate(d) { if (!d) return "-"; const x = new Date(d); return `${x.getMonth()+1}/${x.getDate()}`; }

// ─── Components ───

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div onClick={onClose} style={{
      position:"fixed",inset:0,zIndex:1000,background:"rgba(0,0,0,0.4)",
      backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",padding:20
    }}>
      <div onClick={e=>e.stopPropagation()} style={{
        background:"#fff",borderRadius:16,width:"100%",maxWidth:540,maxHeight:"88vh",
        overflow:"auto",boxShadow:"0 25px 60px rgba(0,0,0,0.15)"
      }}>
        <div style={{
          padding:"18px 24px",borderBottom:"1px solid #E5E7EB",display:"flex",
          justifyContent:"space-between",alignItems:"center",position:"sticky",
          top:0,background:"#fff",borderRadius:"16px 16px 0 0",zIndex:1
        }}>
          <h3 style={{margin:0,fontSize:17,fontWeight:700,color:"#1F2937",fontFamily:"'Pretendard',sans-serif"}}>{title}</h3>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:"#9CA3AF",padding:4}}>×</button>
        </div>
        <div style={{padding:24}}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type="text", placeholder, required, options, textarea }) {
  const base = {
    width:"100%",padding:"10px 14px",border:"1.5px solid #E5E7EB",borderRadius:10,
    fontSize:14,fontFamily:"'Pretendard',sans-serif",outline:"none",
    transition:"border-color 0.2s",boxSizing:"border-box",background:"#FAFAFA"
  };
  return (
    <div style={{marginBottom:16}}>
      <label style={{display:"block",marginBottom:6,fontSize:13,fontWeight:600,color:"#374151",fontFamily:"'Pretendard',sans-serif"}}>
        {label} {required && <span style={{color:"#EF4444"}}>*</span>}
      </label>
      {options ? (
        <select value={value} onChange={e=>onChange(e.target.value)} style={{...base,cursor:"pointer"}}>
          <option value="">선택</option>
          {options.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      ) : textarea ? (
        <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={3} style={{...base,resize:"vertical"}} />
      ) : (
        <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={base} />
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG["접수완료"];
  return (
    <span style={{
      display:"inline-flex",alignItems:"center",gap:4,padding:"4px 10px",borderRadius:20,
      fontSize:12,fontWeight:600,color:c.color,background:c.bg,fontFamily:"'Pretendard',sans-serif"
    }}>{c.icon} {status}</span>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background:"#fff",borderRadius:14,padding:"18px 20px",
      boxShadow:"0 1px 3px rgba(0,0,0,0.05)",border:"1px solid #F3F4F6",
      flex:"1 1 140px",minWidth:140
    }}>
      <div style={{fontSize:12,color:"#9CA3AF",fontWeight:500,marginBottom:6,fontFamily:"'Pretendard',sans-serif"}}>{label}</div>
      <div style={{fontSize:28,fontWeight:800,color:accent||"#1F2937",fontFamily:"'Pretendard',sans-serif",lineHeight:1.1}}>{value}</div>
      {sub && <div style={{fontSize:11,color:"#9CA3AF",marginTop:4,fontFamily:"'Pretendard',sans-serif"}}>{sub}</div>}
    </div>
  );
}

const btnPrimary = {
  padding:"10px 24px",borderRadius:10,border:"none",
  background:"linear-gradient(135deg,#7C5CFC,#A78BFA)",color:"#fff",
  fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"'Pretendard',sans-serif",
  boxShadow:"0 2px 8px rgba(124,92,252,0.3)"
};
const btnSecondary = {
  padding:"10px 20px",borderRadius:10,border:"1.5px solid #E5E7EB",
  background:"#fff",fontSize:14,fontWeight:600,cursor:"pointer",
  fontFamily:"'Pretendard',sans-serif",color:"#6B7280"
};

// ─── Forms ───

function BloggerForm({ onSave, onCancel, initial, campaigns }) {
  const currentMonth = (new Date().getMonth()+1)+"월";
  const [f, setF] = useState(initial || {
    name:"",phone:"",month:currentMonth,channel:"네이버블로그",blog:"",followers:"",
    campaignId:"",status:"접수완료",visitDate:"",reviewDate:"",
    reviewUrl:"",placeSaved:false,rating:"",memo:"",
  });
  const s = (k,v) => setF(p=>({...p,[k]:v}));

  return (
    <div>
      {/* ★ 핵심 3개 필드: 이름, 연락처, 후기 URL */}
      <div style={{
        padding:16,background:"#F8F7FF",borderRadius:12,border:"1px solid #EDE9FE",marginBottom:20
      }}>
        <div style={{fontSize:13,fontWeight:700,color:"#7C5CFC",marginBottom:12,fontFamily:"'Pretendard',sans-serif"}}>
          ✏️ 기본 정보 (필수)
        </div>
        <Field label="이름" value={f.name} onChange={v=>s("name",v)} required placeholder="예: 한혜원" />
        <Field label="연락처" value={f.phone} onChange={v=>s("phone",v)} required placeholder="예: 010-9061-6195" />
        <Field label="진행 월" value={f.month} onChange={v=>s("month",v)} required options={MONTHS} />
        <Field label="후기 URL 링크" value={f.reviewUrl} onChange={v=>s("reviewUrl",v)} placeholder="https://blog.naver.com/..." />
      </div>

      {/* 추가 정보 */}
      <div style={{fontSize:13,fontWeight:700,color:"#6B7280",marginBottom:12,fontFamily:"'Pretendard',sans-serif"}}>
        📎 추가 정보 (선택)
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 16px"}}>
        <Field label="채널" value={f.channel} onChange={v=>s("channel",v)} options={CHANNELS} />
        <Field label="블로그/SNS 주소" value={f.blog} onChange={v=>s("blog",v)} placeholder="블로그 홈 URL" />
        <Field label="팔로워/일방문자" value={f.followers} onChange={v=>s("followers",v)} placeholder="예: 1500" />
        <Field label="캠페인" value={f.campaignId} onChange={v=>s("campaignId",v)}
          options={campaigns.map(c=>c.id+"|"+c.name).concat(["없음"])} />
        <Field label="진행 상태" value={f.status} onChange={v=>s("status",v)} options={Object.keys(STATUS_CONFIG)} />
        <Field label="별점 (1~5)" value={f.rating} onChange={v=>s("rating",v)} type="number" placeholder="리뷰 별점" />
        <Field label="방문 예정일" value={f.visitDate} onChange={v=>s("visitDate",v)} type="date" />
        <Field label="리뷰 등록일" value={f.reviewDate} onChange={v=>s("reviewDate",v)} type="date" />
      </div>
      <div style={{marginBottom:16}}>
        <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",fontSize:14,fontFamily:"'Pretendard',sans-serif"}}>
          <input type="checkbox" checked={f.placeSaved} onChange={e=>s("placeSaved",e.target.checked)}
            style={{width:18,height:18,accentColor:"#7C5CFC"}} />
          <span style={{fontWeight:500,color:"#374151"}}>플레이스 저장 완료</span>
        </label>
      </div>
      <Field label="메모" value={f.memo} onChange={v=>s("memo",v)} textarea placeholder="특이사항, 리뷰 품질 피드백 등" />
      <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
        <button onClick={onCancel} style={btnSecondary}>취소</button>
        <button onClick={()=>{
          if(!f.name) return alert("이름을 입력해주세요");
          if(!f.phone) return alert("연락처를 입력해주세요");
          onSave(f);
        }} style={btnPrimary}>저장</button>
      </div>
    </div>
  );
}

function CampaignForm({ onSave, onCancel, initial }) {
  const [f,setF] = useState(initial || {
    name:"",month:(new Date().getMonth()+1)+"월",targetCount:4,
    budget:0,keyword:"",description:"",status:"진행중"
  });
  const s = (k,v) => setF(p=>({...p,[k]:v}));
  return (
    <div>
      <Field label="캠페인명" value={f.name} onChange={v=>s("name",v)} required placeholder="예: 3월 봄맞이 체험단" />
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 16px"}}>
        <Field label="월" value={f.month} onChange={v=>s("month",v)} options={MONTHS} />
        <Field label="상태" value={f.status} onChange={v=>s("status",v)} options={["준비중","진행중","완료"]} />
        <Field label="모집 인원" value={f.targetCount} onChange={v=>s("targetCount",v)} type="number" />
        <Field label="예산 (원)" value={f.budget} onChange={v=>s("budget",v)} type="number" placeholder="0" />
      </div>
      <Field label="주요 키워드" value={f.keyword} onChange={v=>s("keyword",v)} placeholder="예: 강남요가, 요가체험" />
      <Field label="캠페인 설명" value={f.description} onChange={v=>s("description",v)} textarea placeholder="가이드라인 요약, 특이사항 등" />
      <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
        <button onClick={onCancel} style={btnSecondary}>취소</button>
        <button onClick={()=>{if(!f.name) return alert("캠페인명을 입력해주세요"); onSave(f);}} style={btnPrimary}>저장</button>
      </div>
    </div>
  );
}

// ─── Main App ───

export default function YogaDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("dashboard");
  const [modal, setModal] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [filterStatus, setFilterStatus] = useState("전체");
  const [filterCampaign, setFilterCampaign] = useState("전체");
  const [filterMonth, setFilterMonth] = useState((new Date().getMonth()+1)+"월");

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(STORAGE_KEY, true);
        setData(r && r.value ? JSON.parse(r.value) : defaultData);
      } catch { setData(defaultData); }
      setLoading(false);
    })();
  }, []);

  const save = useCallback(async (d) => {
    setData(d);
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(d), true); } catch(e) { console.error(e); }
  }, []);

  const addCampaign = f => { save({...data,campaigns:[...data.campaigns,{...f,id:generateId(),createdAt:new Date().toISOString()}]}); setModal(null); };
  const updateCampaign = f => { save({...data,campaigns:data.campaigns.map(c=>c.id===editItem.id?{...c,...f}:c)}); setModal(null); setEditItem(null); };
  const deleteCampaign = id => { if(!confirm("캠페인을 삭제하시겠습니까?")) return; save({...data,campaigns:data.campaigns.filter(c=>c.id!==id)}); };
  const addBlogger = f => { save({...data,bloggers:[...data.bloggers,{...f,id:generateId(),createdAt:new Date().toISOString()}]}); setModal(null); };
  const updateBlogger = f => { save({...data,bloggers:data.bloggers.map(b=>b.id===editItem.id?{...b,...f}:b)}); setModal(null); setEditItem(null); };
  const deleteBlogger = id => { if(!confirm("블로거를 삭제하시겠습니까?")) return; save({...data,bloggers:data.bloggers.filter(b=>b.id!==id)}); };

  if (loading || !data) return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#F8F7FF",fontFamily:"'Pretendard',sans-serif"}}>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:40,marginBottom:12,animation:"pulse 1.5s ease-in-out infinite"}}>🧘‍♀️</div>
        <div style={{color:"#9CA3AF",fontSize:14}}>로딩 중...</div>
      </div>
    </div>
  );

  // Stats
  const total = data.bloggers.length;
  const reviewDone = data.bloggers.filter(b=>b.status==="리뷰완료").length;
  const inProgress = data.bloggers.filter(b=>b.status!=="리뷰완료").length;
  const avgRating = data.bloggers.filter(b=>b.rating).length > 0
    ? (data.bloggers.filter(b=>b.rating).reduce((s,b)=>s+Number(b.rating),0)/data.bloggers.filter(b=>b.rating).length).toFixed(1) : "-";

  const filtered = data.bloggers.filter(b => {
    if(filterMonth!=="전체" && b.month!==filterMonth) return false;
    if(filterStatus!=="전체" && b.status!==filterStatus) return false;
    if(filterCampaign!=="전체" && b.campaignId!==filterCampaign) return false;
    return true;
  });

  const getCampaignName = cid => { if(!cid||cid==="없음") return "-"; const p=cid.split("|"); return p[1]||cid; };

  const tabStyle = t => ({
    padding:"10px 18px",border:"none",borderRadius:10,fontSize:13,
    fontWeight:tab===t?700:500,cursor:"pointer",
    background:tab===t?"#7C5CFC":"transparent",
    color:tab===t?"#fff":"#6B7280",fontFamily:"'Pretendard',sans-serif",transition:"all 0.2s"
  });

  return (
    <div style={{
      minHeight:"100vh",
      background:"linear-gradient(180deg,#F8F7FF 0%,#F1F0FB 50%,#EDE9FE 100%)",
      fontFamily:"'Pretendard',-apple-system,BlinkMacSystemFont,sans-serif"
    }}>
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css');
        *{box-sizing:border-box}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        .card-hover{transition:transform .15s,box-shadow .15s}
        .card-hover:hover{transform:translateY(-2px);box-shadow:0 4px 16px rgba(124,92,252,.12)!important}
        ::-webkit-scrollbar{width:6px}
        ::-webkit-scrollbar-thumb{background:#D1D5DB;border-radius:3px}
      `}</style>

      {/* Header */}
      <div style={{
        background:"rgba(255,255,255,0.8)",backdropFilter:"blur(20px)",
        borderBottom:"1px solid rgba(124,92,252,0.08)",
        padding:"14px 24px",position:"sticky",top:0,zIndex:100
      }}>
        <div style={{maxWidth:1100,margin:"0 auto",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:24}}>🧘‍♀️</span>
            <div>
              <div style={{fontSize:17,fontWeight:800,color:"#1F2937",fontFamily:"'Pretendard',sans-serif"}}>체험단 관리 대시보드</div>
              <div style={{fontSize:11,color:"#9CA3AF",fontFamily:"'Pretendard',sans-serif"}}>{data.settings.studioName} · 실시간 공유</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{maxWidth:1100,margin:"0 auto",padding:"20px 24px"}}>
        {/* Tabs */}
        <div style={{display:"flex",gap:4,marginBottom:24,background:"rgba(255,255,255,0.6)",borderRadius:12,padding:4,width:"fit-content"}}>
          <button style={tabStyle("dashboard")} onClick={()=>setTab("dashboard")}>📊 대시보드</button>
          <button style={tabStyle("bloggers")} onClick={()=>setTab("bloggers")}>👥 블로거 관리</button>
          <button style={tabStyle("campaigns")} onClick={()=>setTab("campaigns")}>📣 캠페인</button>
          <button style={tabStyle("guide")} onClick={()=>setTab("guide")}>📋 가이드라인</button>
        </div>

        {/* ════════ DASHBOARD ════════ */}
        {tab === "dashboard" && (
          <div style={{animation:"fadeIn 0.3s ease"}}>
            <div style={{display:"flex",flexWrap:"wrap",gap:12,marginBottom:24}}>
              <StatCard label="총 블로거" value={total} sub="누적 등록" accent="#7C5CFC" />
              <StatCard label="리뷰 완료" value={reviewDone} sub={`완료율 ${total?Math.round(reviewDone/total*100):0}%`} accent="#059669" />
              <StatCard label="진행 중" value={inProgress} sub="리뷰 대기" accent="#D97706" />
              <StatCard label="평균 별점" value={avgRating} sub="리뷰 품질" accent="#EA580C" />
            </div>

            {/* Pipeline */}
            <div style={{background:"#fff",borderRadius:16,padding:"20px 24px",boxShadow:"0 1px 3px rgba(0,0,0,0.05)",marginBottom:20,border:"1px solid #F3F4F6"}}>
              <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700,color:"#1F2937",fontFamily:"'Pretendard',sans-serif"}}>📈 진행 현황 파이프라인</h3>
              <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                {Object.entries(STATUS_CONFIG).map(([status,cfg])=>{
                  const cnt = data.bloggers.filter(b=>b.status===status).length;
                  return (
                    <div key={status} style={{flex:"1 1 100px",textAlign:"center",padding:"14px 10px",borderRadius:12,background:cfg.bg,minWidth:90}}>
                      <div style={{fontSize:22,marginBottom:4}}>{cfg.icon}</div>
                      <div style={{fontSize:22,fontWeight:800,color:cfg.color,fontFamily:"'Pretendard',sans-serif"}}>{cnt}</div>
                      <div style={{fontSize:11,color:cfg.color,fontWeight:600,fontFamily:"'Pretendard',sans-serif"}}>{status}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent - Table style like the spreadsheet */}
            <div style={{background:"#fff",borderRadius:16,padding:"20px 24px",boxShadow:"0 1px 3px rgba(0,0,0,0.05)",border:"1px solid #F3F4F6"}}>
              <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700,color:"#1F2937",fontFamily:"'Pretendard',sans-serif"}}>🕐 최근 등록 블로거</h3>
              {data.bloggers.length === 0 ? (
                <div style={{textAlign:"center",padding:30,color:"#9CA3AF",fontSize:14}}>아직 등록된 블로거가 없습니다.</div>
              ) : (
                <div style={{overflowX:"auto"}}>
                  <table style={{width:"100%",borderCollapse:"collapse",fontSize:13,fontFamily:"'Pretendard',sans-serif"}}>
                    <thead>
                      <tr style={{borderBottom:"2px solid #E5E7EB"}}>
                        <th style={{padding:"10px 12px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>이름</th>
                        <th style={{padding:"10px 12px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>연락처</th>
                        <th style={{padding:"10px 12px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>상태</th>
                        <th style={{padding:"10px 12px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>후기 URL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.bloggers.slice(-5).reverse().map(b=>(
                        <tr key={b.id} style={{borderBottom:"1px solid #F3F4F6"}}>
                          <td style={{padding:"10px 12px",fontWeight:600,color:"#1F2937",whiteSpace:"nowrap"}}>{b.name}</td>
                          <td style={{padding:"10px 12px",color:"#4B5563",whiteSpace:"nowrap"}}>{b.phone || "-"}</td>
                          <td style={{padding:"10px 12px"}}><StatusBadge status={b.status} /></td>
                          <td style={{padding:"10px 12px",maxWidth:250,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                            {b.reviewUrl ? (
                              <a href={b.reviewUrl} target="_blank" rel="noreferrer" style={{color:"#7C5CFC",fontWeight:500,textDecoration:"none"}}>
                                {b.reviewUrl.length > 40 ? b.reviewUrl.substring(0,40)+"..." : b.reviewUrl}
                              </a>
                            ) : <span style={{color:"#D1D5DB"}}>미등록</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ════════ BLOGGERS ════════ */}
        {tab === "bloggers" && (
          <div style={{animation:"fadeIn 0.3s ease"}}>
            {/* Month tabs */}
            <div style={{display:"flex",gap:6,marginBottom:16,overflowX:"auto",paddingBottom:4}}>
              {["전체",...MONTHS].map(m=>{
                const count = m==="전체" ? data.bloggers.length : data.bloggers.filter(b=>b.month===m).length;
                return (
                  <button key={m} onClick={()=>setFilterMonth(m)} style={{
                    padding:"8px 16px",borderRadius:20,border:"none",fontSize:13,fontWeight:filterMonth===m?700:500,
                    cursor:"pointer",whiteSpace:"nowrap",transition:"all 0.2s",fontFamily:"'Pretendard',sans-serif",
                    background:filterMonth===m?"#7C5CFC":"rgba(255,255,255,0.7)",
                    color:filterMonth===m?"#fff":"#6B7280",
                    boxShadow:filterMonth===m?"0 2px 8px rgba(124,92,252,0.3)":"none",
                  }}>
                    {m} {count>0 && <span style={{marginLeft:4,fontSize:11,opacity:0.8}}>({count})</span>}
                  </button>
                );
              })}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10,marginBottom:16}}>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}
                  style={{padding:"8px 12px",borderRadius:8,border:"1.5px solid #E5E7EB",fontSize:13,fontFamily:"'Pretendard',sans-serif",background:"#fff",cursor:"pointer"}}>
                  <option value="전체">전체 상태</option>
                  {Object.keys(STATUS_CONFIG).map(s=><option key={s} value={s}>{s}</option>)}
                </select>
                <select value={filterCampaign} onChange={e=>setFilterCampaign(e.target.value)}
                  style={{padding:"8px 12px",borderRadius:8,border:"1.5px solid #E5E7EB",fontSize:13,fontFamily:"'Pretendard',sans-serif",background:"#fff",cursor:"pointer"}}>
                  <option value="전체">전체 캠페인</option>
                  {data.campaigns.map(c=><option key={c.id} value={c.id+"|"+c.name}>{c.name}</option>)}
                </select>
              </div>
              {(
                <button onClick={()=>{setEditItem(null);setModal("blogger");}} style={btnPrimary}>+ 블로거 추가</button>
              )}
            </div>

            {filtered.length === 0 ? (
              <div style={{background:"#fff",borderRadius:16,padding:"50px 20px",textAlign:"center",color:"#9CA3AF",fontSize:14,boxShadow:"0 1px 3px rgba(0,0,0,0.05)"}}>
                {data.bloggers.length===0?"블로거를 추가해주세요 ✨":"조건에 맞는 블로거가 없습니다."}
              </div>
            ) : (
              <div style={{background:"#fff",borderRadius:16,boxShadow:"0 1px 3px rgba(0,0,0,0.05)",border:"1px solid #F3F4F6",overflow:"hidden"}}>
                <div style={{overflowX:"auto"}}>
                  <table style={{width:"100%",borderCollapse:"collapse",fontSize:13,fontFamily:"'Pretendard',sans-serif"}}>
                    <thead>
                      <tr style={{background:"#FAFAFA",borderBottom:"2px solid #E5E7EB"}}>
                        <th style={{padding:"12px 16px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>이름</th>
                        <th style={{padding:"12px 16px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>연락처</th>
                        <th style={{padding:"12px 16px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>진행월</th>
                        <th style={{padding:"12px 16px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>채널</th>
                        <th style={{padding:"12px 16px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>상태</th>
                        <th style={{padding:"12px 16px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>방문일</th>
                        <th style={{padding:"12px 16px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>후기 URL 링크</th>
                        <th style={{padding:"12px 16px",textAlign:"left",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>📍</th>
                        <th style={{padding:"12px 16px",textAlign:"center",color:"#6B7280",fontWeight:600,whiteSpace:"nowrap"}}>관리</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map(b=>(
                        <tr key={b.id} className="card-hover" style={{borderBottom:"1px solid #F3F4F6",cursor:"default"}}>
                          <td style={{padding:"12px 16px",fontWeight:600,color:"#1F2937",whiteSpace:"nowrap"}}>{b.name}</td>
                          <td style={{padding:"12px 16px",color:"#4B5563",whiteSpace:"nowrap"}}>{b.phone||"-"}</td>
                          <td style={{padding:"12px 16px",whiteSpace:"nowrap"}}>
                            <span style={{fontSize:11,padding:"2px 8px",borderRadius:6,background:"#EDE9FE",color:"#7C3AED",fontWeight:600}}>{b.month||"-"}</span>
                          </td>
                          <td style={{padding:"12px 16px",whiteSpace:"nowrap"}}>
                            <span style={{fontSize:11,padding:"2px 8px",borderRadius:6,background:"#F3F4F6",color:"#6B7280",fontWeight:500}}>{b.channel}</span>
                          </td>
                          <td style={{padding:"12px 16px"}}><StatusBadge status={b.status} /></td>
                          <td style={{padding:"12px 16px",color:"#6B7280",whiteSpace:"nowrap"}}>{formatDate(b.visitDate)}</td>
                          <td style={{padding:"12px 16px",maxWidth:220,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                            {b.reviewUrl ? (
                              <a href={b.reviewUrl} target="_blank" rel="noreferrer" style={{color:"#7C5CFC",fontWeight:500,textDecoration:"none",fontSize:12}}>
                                {b.reviewUrl.length>35?b.reviewUrl.substring(0,35)+"...":b.reviewUrl}
                              </a>
                            ) : <span style={{color:"#D1D5DB"}}>미등록</span>}
                          </td>
                          <td style={{padding:"12px 16px",textAlign:"center"}}>{b.placeSaved?"✅":""}</td>
                          {(
                            <td style={{padding:"12px 16px",whiteSpace:"nowrap",textAlign:"center"}}>
                              <button onClick={()=>{setEditItem(b);setModal("blogger");}}
                                style={{padding:"4px 8px",borderRadius:6,border:"1px solid #E5E7EB",background:"#fff",fontSize:12,cursor:"pointer",marginRight:4}}>✏️</button>
                              <button onClick={()=>deleteBlogger(b.id)}
                                style={{padding:"4px 8px",borderRadius:6,border:"1px solid #FEE2E2",background:"#FFF5F5",fontSize:12,cursor:"pointer"}}>🗑️</button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Detail expandable: show memo if any */}
                {filtered.some(b=>b.memo) && (
                  <div style={{padding:"12px 16px",borderTop:"1px solid #F3F4F6",fontSize:12,color:"#9CA3AF"}}>
                    💬 메모가 있는 블로거: {filtered.filter(b=>b.memo).map(b=>b.name).join(", ")}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ════════ CAMPAIGNS ════════ */}
        {tab === "campaigns" && (
          <div style={{animation:"fadeIn 0.3s ease"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <h3 style={{margin:0,fontSize:16,fontWeight:700,color:"#1F2937",fontFamily:"'Pretendard',sans-serif"}}>캠페인 목록</h3>
              {(
                <button onClick={()=>{setEditItem(null);setModal("campaign");}} style={btnPrimary}>+ 캠페인 추가</button>
              )}
            </div>
            {data.campaigns.length===0 ? (
              <div style={{background:"#fff",borderRadius:16,padding:"50px 20px",textAlign:"center",color:"#9CA3AF",fontSize:14,boxShadow:"0 1px 3px rgba(0,0,0,0.05)"}}>
                캠페인을 추가해주세요 📣
              </div>
            ) : (
              <div style={{display:"flex",flexDirection:"column",gap:12}}>
                {data.campaigns.map(c=>{
                  const bl = data.bloggers.filter(b=>b.campaignId===c.id+"|"+c.name);
                  const done = bl.filter(b=>b.status==="리뷰완료").length;
                  const saved = bl.filter(b=>b.placeSaved).length;
                  const sc = c.status==="진행중"?"#059669":c.status==="준비중"?"#D97706":"#6B7280";
                  return (
                    <div key={c.id} className="card-hover" style={{background:"#fff",borderRadius:14,padding:"20px 24px",boxShadow:"0 1px 3px rgba(0,0,0,0.05)",border:"1px solid #F3F4F6"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:10}}>
                        <div style={{flex:1}}>
                          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                            <span style={{fontSize:16,fontWeight:700,color:"#1F2937",fontFamily:"'Pretendard',sans-serif"}}>{c.name}</span>
                            <span style={{fontSize:11,padding:"3px 10px",borderRadius:20,background:sc+"15",color:sc,fontWeight:600}}>{c.status}</span>
                          </div>
                          <div style={{display:"flex",flexWrap:"wrap",gap:16,fontSize:13,color:"#6B7280",fontFamily:"'Pretendard',sans-serif"}}>
                            <span>📅 {c.month}</span>
                            <span>👥 {bl.length}/{c.targetCount}명</span>
                            <span>✅ 리뷰완료 {done}건</span>
                            <span>📍 저장 {saved}건</span>
                            {c.budget>0 && <span>💰 {Number(c.budget).toLocaleString()}원</span>}
                          </div>
                          {c.keyword && <div style={{marginTop:8,fontSize:12,color:"#7C5CFC",fontFamily:"'Pretendard',sans-serif"}}>🏷️ {c.keyword}</div>}
                          {c.description && <div style={{marginTop:6,fontSize:12,color:"#9CA3AF"}}>{c.description}</div>}
                          <div style={{marginTop:12,background:"#F3F4F6",borderRadius:6,height:6,width:200,overflow:"hidden"}}>
                            <div style={{height:"100%",borderRadius:6,background:"linear-gradient(90deg,#7C5CFC,#A78BFA)",width:`${c.targetCount>0?Math.min(100,(done/c.targetCount)*100):0}%`,transition:"width 0.3s"}} />
                          </div>
                        </div>
                        {(
                          <div style={{display:"flex",gap:4}}>
                            <button onClick={()=>{setEditItem(c);setModal("campaign");}} style={{padding:"6px 10px",borderRadius:8,border:"1px solid #E5E7EB",background:"#fff",fontSize:12,cursor:"pointer"}}>✏️</button>
                            <button onClick={()=>deleteCampaign(c.id)} style={{padding:"6px 10px",borderRadius:8,border:"1px solid #FEE2E2",background:"#FFF5F5",fontSize:12,cursor:"pointer"}}>🗑️</button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ════════ GUIDE ════════ */}
        {tab === "guide" && (
          <div style={{animation:"fadeIn 0.3s ease"}}>
            <div style={{background:"#fff",borderRadius:16,padding:24,boxShadow:"0 1px 3px rgba(0,0,0,0.05)",border:"1px solid #F3F4F6",marginBottom:16}}>
              <h3 style={{margin:"0 0 16px",fontSize:16,fontWeight:700,color:"#1F2937",fontFamily:"'Pretendard',sans-serif"}}>📋 체험단 가이드라인 (블로거 전달용)</h3>
              <div style={{fontSize:14,color:"#374151",lineHeight:1.8,fontFamily:"'Pretendard',sans-serif"}}>
                <div style={{marginBottom:16,padding:16,background:"#F8F7FF",borderRadius:12,border:"1px solid #EDE9FE"}}>
                  <strong style={{color:"#7C5CFC"}}>✅ 필수 포함 사항</strong>
                  <div style={{marginTop:8,color:"#4B5563"}}>
                    1. 체험 후기 블로그 포스팅 (사진 10장 이상 + 본문 800자 이상)<br/>
                    2. 네이버 플레이스 리뷰 작성 (별점 + 사진 3장 이상)<br/>
                    3. 네이버 플레이스 "저장하기" 클릭<br/>
                    4. 지역명 + 업종 키워드 제목에 포함 (예: "강남 요가 체험")<br/>
                    5. 본문에 자연스러운 키워드 3회 이상 노출
                  </div>
                </div>
                <div style={{marginBottom:16,padding:16,background:"#FFF7ED",borderRadius:12,border:"1px solid #FED7AA"}}>
                  <strong style={{color:"#EA580C"}}>⚠️ 주의사항</strong>
                  <div style={{marginTop:8,color:"#4B5563"}}>
                    1. 광고/협찬 문구 명시 필수 ("업체로부터 제공받아 작성")<br/>
                    2. 과도한 수정 요청은 1회로 제한<br/>
                    3. 포스팅 후 최소 30일 유지 필수<br/>
                    4. 타 업체와 비교하는 내용 금지
                  </div>
                </div>
                <div style={{padding:16,background:"#D1FAE5",borderRadius:12,border:"1px solid #A7F3D0"}}>
                  <strong style={{color:"#059669"}}>💡 리뷰 품질 체크포인트</strong>
                  <div style={{marginTop:8,color:"#4B5563"}}>
                    1. 실제 체험 사진 (시설, 수업 장면, 소품 등)<br/>
                    2. 개인적인 후기와 느낀 점 서술<br/>
                    3. 접근성 정보 (주차, 대중교통, 위치 설명)<br/>
                    4. 프로그램/수업 정보 구체적 언급<br/>
                    5. 재방문 의사 표현
                  </div>
                </div>
              </div>
            </div>
            <div style={{background:"#fff",borderRadius:16,padding:24,boxShadow:"0 1px 3px rgba(0,0,0,0.05)",border:"1px solid #F3F4F6"}}>
              <h3 style={{margin:"0 0 12px",fontSize:16,fontWeight:700,color:"#1F2937",fontFamily:"'Pretendard',sans-serif"}}>📊 리뷰 품질 평가 기준</h3>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:10}}>
                {[
                  {score:"5점",label:"우수",desc:"키워드·사진·본문 모두 완벽",color:"#059669"},
                  {score:"4점",label:"양호",desc:"전체적으로 좋으나 일부 보완",color:"#2563EB"},
                  {score:"3점",label:"보통",desc:"기본 요건 충족",color:"#D97706"},
                  {score:"2점",label:"미흡",desc:"사진 부족 또는 키워드 누락",color:"#EA580C"},
                  {score:"1점",label:"부적합",desc:"가이드라인 미준수",color:"#DC2626"},
                ].map(item=>(
                  <div key={item.score} style={{padding:"14px 16px",borderRadius:10,border:`1.5px solid ${item.color}20`,background:`${item.color}08`}}>
                    <div style={{fontSize:18,fontWeight:800,color:item.color,fontFamily:"'Pretendard',sans-serif"}}>{item.score}</div>
                    <div style={{fontSize:13,fontWeight:600,color:item.color,fontFamily:"'Pretendard',sans-serif"}}>{item.label}</div>
                    <div style={{fontSize:11,color:"#6B7280",marginTop:2,fontFamily:"'Pretendard',sans-serif"}}>{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal isOpen={modal==="blogger"} onClose={()=>{setModal(null);setEditItem(null)}} title={editItem?"블로거 수정":"블로거 추가"}>
        <BloggerForm initial={editItem} campaigns={data.campaigns} onSave={editItem?updateBlogger:addBlogger} onCancel={()=>{setModal(null);setEditItem(null)}} />
      </Modal>
      <Modal isOpen={modal==="campaign"} onClose={()=>{setModal(null);setEditItem(null)}} title={editItem?"캠페인 수정":"캠페인 추가"}>
        <CampaignForm initial={editItem} onSave={editItem?updateCampaign:addCampaign} onCancel={()=>{setModal(null);setEditItem(null)}} />
      </Modal>
    </div>
  );
}

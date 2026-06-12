import type { Page } from "./types"

let counter = 0
export function uid(prefix = "id") {
  counter += 1
  return `${prefix}-${Date.now().toString(36)}-${counter}`
}

const now = Date.now()

export const initialPages: Page[] = [
  {
    id: "page-getting-started",
    title: "시작하기",
    icon: "👋",
    parentId: null,
    favorite: true,
    createdAt: now,
    updatedAt: now,
    blocks: [
      { id: "b1", type: "heading1", content: "워크스페이스에 오신 것을 환영합니다" },
      {
        id: "b2",
        type: "text",
        content:
          "Notion 스타일의 데모입니다. 사이드바를 사용해 페이지를 생성, 이름 변경, 중첩, 삭제할 수 있습니다. 이곳을 클릭하면 내용을 편집할 수 있습니다.",
      },
      { id: "b3", type: "heading2", content: "기본 사용법" },
      { id: "b4", type: "todo", content: "사이드바에서 새 페이지 만들기", checked: true },
      { id: "b5", type: "todo", content: "마우스를 올리고 메뉴를 눌러 페이지 이름 바꾸기", checked: false },
      { id: "b6", type: "todo", content: "아이디어를 구조로 정리하기", checked: false },
      { id: "b7", type: "quote", content: "머리는 아이디어를 떠올리기 위한 것이지, 담아 두기 위한 것이 아닙니다." },
    ],
  },
  {
    id: "page-roadmap",
    title: "제품 로드맵",
    icon: "🗺️",
    parentId: null,
    createdAt: now,
    updatedAt: now,
    blocks: [
      { id: "r1", type: "heading1", content: "제품 로드맵" },
      { id: "r2", type: "text", content: "이번 분기에 출시할 항목입니다." },
      { id: "r3", type: "heading3", content: "진행 중" },
      { id: "r4", type: "bullet", content: "실시간 협업" },
      { id: "r5", type: "bullet", content: "오프라인 모드" },
      { id: "r6", type: "heading3", content: "다음" },
      { id: "r7", type: "bullet", content: "템플릿 갤러리" },
    ],
  },
  {
    id: "page-q1",
    title: "1분기 목표",
    icon: "🎯",
    parentId: "page-roadmap",
    createdAt: now,
    updatedAt: now,
    blocks: [
      { id: "q1", type: "heading1", content: "1분기 목표" },
      { id: "q2", type: "todo", content: "활성 사용자 1,000명 달성", checked: false },
      { id: "q3", type: "todo", content: "모바일 베타 출시", checked: false },
    ],
  },
  {
    id: "page-meeting",
    title: "회의록",
    icon: "📝",
    parentId: null,
    createdAt: now,
    updatedAt: now,
    blocks: [
      { id: "m1", type: "heading1", content: "회의록" },
      { id: "m2", type: "text", content: "스탠드업 — 참석자, 결정 사항, 실행 항목." },
      { id: "m3", type: "divider", content: "" },
      { id: "m4", type: "bullet", content: "지난 스프린트 검토" },
    ],
  },
  {
    id: "page-reading",
    title: "읽을 거리 목록",
    icon: "📚",
    parentId: null,
    createdAt: now,
    updatedAt: now,
    blocks: [
      { id: "rl1", type: "heading1", content: "읽을 거리 목록" },
      { id: "rl2", type: "todo", content: "생각에 관한 생각", checked: true },
      { id: "rl3", type: "todo", content: "실용주의 프로그래머", checked: false },
    ],
  },
]

export const pageEmojis = [
  "📄", "📝", "📒", "📓", "📔", "📕", "📗", "📘", "📙", "📚",
  "🗂️", "🗒️", "📌", "🎯", "🚀", "💡", "🔥", "⭐", "✅", "🗺️",
  "👋", "🎨", "🧠", "💼", "🏠", "🌱", "☕", "🎵", "🐱", "🍎",
]

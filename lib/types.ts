export interface Block {
  id: string
  type: "text" | "heading1" | "heading2" | "heading3" | "todo" | "bullet" | "quote" | "divider"
  content: string
  checked?: boolean
}

export interface Page {
  id: string
  title: string
  icon: string
  parentId: string | null
  blocks: Block[]
  coverColor?: string
  favorite?: boolean
  createdAt: number
  updatedAt: number
}

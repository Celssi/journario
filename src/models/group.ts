export interface GroupItem {
  id: string;
  title: string;
  subtitle?: string;
  tags?: string[];
  href: string;
}

export interface Group {
  title: string;
  items: GroupItem[];
}

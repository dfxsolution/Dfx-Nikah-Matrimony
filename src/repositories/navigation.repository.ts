export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon?: string;
  location: 'HEADER' | 'FOOTER' | 'SIDEBAR' | 'DASHBOARD';
  order: number;
  isVisible: boolean;
  requiredRole?: string;
}

export interface INavigationRepository {
  getItems(location: NavigationItem['location']): Promise<NavigationItem[]>;
  updateItem(id: string, updates: Partial<NavigationItem>): Promise<void>;
  addItem(item: Omit<NavigationItem, 'id'>): Promise<NavigationItem>;
}

export class NavigationRepository implements INavigationRepository {
  private items: NavigationItem[] = [
    { id: 'nav-1', label: 'Matches', href: '/matches', location: 'HEADER', order: 1, isVisible: true },
    { id: 'nav-2', label: 'Guidance', href: '/guidance', location: 'HEADER', order: 2, isVisible: true },
    { id: 'nav-3', label: 'Verification', href: '/account/verification', location: 'HEADER', order: 3, isVisible: true },
    { id: 'nav-4', label: 'Messages', href: '/chat', location: 'HEADER', order: 4, isVisible: true },
  ];

  public async getItems(location: NavigationItem['location']): Promise<NavigationItem[]> {
    return this.items.filter((i) => i.location === location && i.isVisible);
  }

  public async updateItem(id: string, updates: Partial<NavigationItem>): Promise<void> {
    this.items = this.items.map((i) => (i.id === id ? { ...i, ...updates } : i));
  }

  public async addItem(item: Omit<NavigationItem, 'id'>): Promise<NavigationItem> {
    const newItem: NavigationItem = { ...item, id: `nav-${Date.now()}` };
    this.items.push(newItem);
    return newItem;
  }
}

export const navigationRepository = new NavigationRepository();

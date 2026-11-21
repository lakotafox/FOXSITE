// Helper functions for category names
//
// The names Kyle publishes from the visibility editor are saved in category-visibility.json
// (its categoryNames), and the site is rebuilt when he publishes, so they come with the
// build. There is no /category-names.json: asking for it cost every page a 404.

import publishedVisibility from '@/public/category-visibility.json'

type CategoryNames = { groups: Record<string, string>; subcategories: Record<string, string> }

export async function getCategoryNames(): Promise<CategoryNames> {
  const defaults = defaultCategoryNames()
  const published = (publishedVisibility as { categoryNames?: Partial<CategoryNames> }).categoryNames
  return {
    groups: { ...defaults.groups, ...published?.groups },
    subcategories: { ...defaults.subcategories, ...published?.subcategories },
  }
}

function defaultCategoryNames(): CategoryNames {
  return {
    groups: {
      'desks-workstations': 'Desks & Workstations',
      'cubicles': 'Cubicles',
      'seating': 'Seating',
      'storage': 'Storage',
      'conference-meeting': 'Conference & Meeting',
      'reception-lounge': 'Reception & Lounge'
    },
    subcategories: {
      'executive-desks': 'Executive Desks',
      'computer-desks': 'Computer Desks',
      'standing-desks': 'Standing Desks',
      'modular-benching': 'Modular Benching Systems',
      'cubicle-workstations': 'Cubicle Workstations',
      'panel-systems': 'Panel Systems',
      'modular-cubicles': 'Modular Cubicles',
      'privacy-screens': 'Privacy Screens',
      'task-chairs': 'Task Chairs',
      'executive-chairs': 'Executive Chairs',
      'conference-chairs': 'Conference Chairs',
      'drafting-stools': 'Drafting Stools',
      'ergonomic-seating': 'Ergonomic Seating',
      'filing-cabinets': 'Filing Cabinets',
      'shelving-units': 'Shelving Units',
      'bookcases': 'Bookcases',
      'lockers': 'Lockers',
      'credenzas': 'Credenzas',
      'conference-tables': 'Conference Tables',
      'meeting-chairs': 'Meeting Room Chairs',
      'collaborative-tables': 'Collaborative Tables',
      'av-carts': 'AV Carts',
      'reception-desks': 'Reception Desks',
      'sofas': 'Sofas',
      'lounge-chairs': 'Lounge Chairs',
      'coffee-tables': 'Coffee Tables',
      'side-tables': 'Side Tables'
    }
  }
}
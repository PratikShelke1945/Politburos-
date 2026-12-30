export interface ClubVenue {
  id: string;
  label: string;
  city: 'PCMC' | 'Pune';
}

export const CLUB_VENUES: ClubVenue[] = [
  {
    id: 'pcmc-1',
    label: 'Pimpri Central Library, Pimpri (PCMC)',
    city: 'PCMC',
  },
  {
    id: 'pcmc-2',
    label: 'Bird Valley Pavilion, Chinchwad (PCMC)',
    city: 'PCMC',
  },
  {
    id: 'pune-1',
    label: 'FC Road Book Café, Shivajinagar (Pune)',
    city: 'Pune',
  },
  {
    id: 'pune-2',
    label: 'Bhandarkar Courtyard, Deccan (Pune)',
    city: 'Pune',
  },
];

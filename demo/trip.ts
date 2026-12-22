import type { TreeItem } from '@nosferatu500/react-sortable-tree'

export type Kind = 'day' | 'food' | 'museum' | 'ruins' | 'walk'
export type Stop = { id: string; kind: Kind }

const stop = (id: string, kind: Kind, title: string, subtitle: string): TreeItem<Stop> => ({ id, kind, title, subtitle })

export const trip: TreeItem<Stop>[] = [
  {
    ...stop('day-1', 'day', 'Friday', 'Historic centre'),
    expanded: true,
    children: [
      stop('plaza', 'walk', 'Plaza Mayor', 'On foot, 09:00'),
      {
        ...stop('san-francisco', 'museum', 'San Francisco convent', 'Guided, 10:30'),
        expanded: true,
        children: [
          stop('library', 'museum', 'Old library', 'Upper cloister'),
          stop('catacombs', 'museum', 'Catacombs', 'Last stop of the tour')
        ]
      },
      stop('lunch-1', 'food', 'Lunch in Barrio Chino', '13:00')
    ]
  },
  {
    ...stop('day-2', 'day', 'Saturday', 'Barranco'),
    expanded: true,
    children: [
      stop('market', 'food', 'Surquillo market', 'Breakfast, 08:30'),
      stop('bridge', 'walk', 'Bridge of Sighs', '11:00'),
      stop('mac', 'museum', 'Museum of Contemporary Art', '15:00')
    ]
  },
  {
    ...stop('day-3', 'day', 'Sunday', 'Ruins and the coast'),
    children: [
      stop('pucllana', 'ruins', 'Huaca Pucllana', 'Guided, 10:00'),
      stop('malecon', 'walk', 'Malecon de Miraflores', 'For the sunset, 16:30')
    ]
  },
  stop('pachacamac', 'ruins', 'Pachacamac', 'If there is time')
]

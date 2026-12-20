export type AssemblyPartId = 'bed' | 'head' | 'chuck' | 'jaws' | 'stock' | 'carriage' | 'tool' | 'tail' | 'guard' | 'control'

export type AssemblyTreeNode = {
  id: string
  label: string
  partId?: AssemblyPartId
  children?: AssemblyTreeNode[]
}

export const ASSEMBLY_TREE: AssemblyTreeNode[] = [
  {
    id: 'structure',
    label: 'Несущая структура',
    children: [
      { id: 'bed', label: 'Станина', partId: 'bed' },
      { id: 'head', label: 'Шпиндельная бабка', partId: 'head' },
      { id: 'carriage', label: 'Суппорт', partId: 'carriage' },
      { id: 'tail', label: 'Задняя бабка', partId: 'tail' },
    ],
  },
  {
    id: 'spindle-group',
    label: 'Шпиндельная и зажимная группа',
    children: [
      { id: 'chuck', label: 'Патрон', partId: 'chuck', children: [
        { id: 'jaws', label: 'Кулачки', partId: 'jaws' },
      ] },
    ],
  },
  {
    id: 'working-zone',
    label: 'Рабочая зона',
    children: [
      { id: 'stock', label: 'Заготовка', partId: 'stock' },
      { id: 'tool', label: 'Резцедержатель', partId: 'tool' },
    ],
  },
  {
    id: 'protection',
    label: 'Защита и интерфейс',
    children: [
      { id: 'guard', label: 'Защитное ограждение', partId: 'guard' },
      { id: 'control', label: 'Пульт управления', partId: 'control' },
    ],
  },
]

export function getAssemblyTreePath(nodes: readonly AssemblyTreeNode[], partId: AssemblyPartId, path: string[] = []): string[] | null {
  for (const node of nodes) {
    const next = [...path, node.id]
    if (node.partId === partId) return next
    const nested = node.children ? getAssemblyTreePath(node.children, partId, next) : null
    if (nested) return nested
  }
  return null
}

export function getAssemblyTreePartIds(nodes: readonly AssemblyTreeNode[] = ASSEMBLY_TREE): AssemblyPartId[] {
  return nodes.flatMap(node => [
    ...(node.partId ? [node.partId] : []),
    ...(node.children ? getAssemblyTreePartIds(node.children) : []),
  ])
}

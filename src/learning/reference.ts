export function parseReferenceIds(raw:string|null,allowed:string[],limit=100):string[]{
  try{
    const value:unknown=JSON.parse(raw??'[]')
    return Array.isArray(value)?[...new Set(value.filter((id):id is string=>typeof id==='string'&&allowed.includes(id)))].slice(0,limit):[]
  }catch{return []}
}

export function toggleReferenceFavorite(ids:string[],id:string):string[]{
  return ids.includes(id)?ids.filter(item=>item!==id):[...ids,id]
}

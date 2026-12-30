// Stable internal keys protect old orders, saved designs, media IDs and inventory.
export function routeMap(products){
 const names=[
  'custom-buffalo-cowboy-boots','custom-crocodile-cowboy-boots',
  'womens-crocodile-cowboy-boots','rattlesnake-cowboy-boots',
  'crocodile-belly-cowboy-boots','roughout-crocodile-cowboy-boots',
  'embroidered-ostrich-cowboy-boots','alligator-cowboy-boots',
  'lizard-cowboy-boots','ostrich-leg-cowboy-boots','brown-buffalo-cowboy-boots',
  'gray-ostrich-cowboy-boots','cowhide-cowgirl-boots','black-crocodile-cowboy-boots'
 ]
 return Object.fromEntries([
  ['shop','exotic-cowboy-boots'],['custom','custom-cowboy-boots'],
  ['collections/buffalo','collections/buffalo-leather-cowboy-boots'],
  ['collections/ostrich','collections/ostrich-cowboy-boots'],
  ['collections/crocodile','collections/crocodile-cowboy-boots'],
  ...products.map(p=>['products/'+p.slug,'products/'+names[p.number-1]])
 ])
}
export const oldPaths={
 'products/two-tone-buffalo-cowboy-boots':'products/custom-buffalo-cowboy-boots',
 'products/two-tone-crocodile-cowboy-boots':'products/custom-crocodile-cowboy-boots'
}
export function publicPath(path,cfg){
 return Object.hasOwn(cfg.routes,path)?cfg.routes[path]:Object.hasOwn(cfg.oldPaths,path)?cfg.oldPaths[path]:path
}
export function routeKey(path,cfg){
 if(Object.hasOwn(cfg.oldPaths,path))path=cfg.oldPaths[path]
 return Object.entries(cfg.routes).find(([,out])=>out===path)?.[0]??path
}

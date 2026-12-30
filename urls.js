// Stable internal keys protect old orders, saved designs, media IDs and inventory.
export function routeMap(products){
 const names=[
  'two-tone-buffalo-cowboy-boots','two-tone-crocodile-cowboy-boots',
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
export function publicPath(path,cfg){
 return Object.hasOwn(cfg.routes,path)?cfg.routes[path]:path
}
export function routeKey(path,cfg){
 return Object.entries(cfg.routes).find(([,out])=>out===path)?.[0]??path
}

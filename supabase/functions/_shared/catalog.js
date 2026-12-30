// Numbering and prices follow the owner's five collection screenshots in order.
// Only explicit listings belong here. Media uploads and custom designs never create listings.
const listings = [
  ["Buffalo Vamp with Piping Design Shaft",800,"Buffalo","brown-textured-vamp-and-black-scroll-piping"],
  ["Moreletii Crocodile Vamp with Piping Design Shaft",1500,"Crocodile","burgundy-scale-boots-with-black-scroll-shafts"],
  ["Women's Moreletii Crocodile Vamp with Calf Shaft & Western Heel",1250,"Crocodile"],
  ["Rattlesnake Vamp with Rattlesnake & Calf Shaft",1250,"Rattlesnake","natural-snakeskin-extended-vamp-with-chestnut-sides"],
  ["Moreletii Crocodile Belly Vamp with Calf Shaft & Western Heel",1500,"Crocodile"],
  ["Roughout Crocodile Vamp with Lion Mane Embroidered Shaft",1000,"Crocodile"],
  ["Ostrich Vamp with Lion Mane Embroidered Shaft",900,"Ostrich","golden-ostrich-boots-with-brown-lion-mane-shafts"],
  ["Tail Cut Alligator Vamp with Alligator Shaft",3500,"Alligator"],
  ["Lizard Vamp with Lion Mane Embroidered Shaft",900,"Lizard"],
  ["Ostrich Leg Vamp with Lion Mane Embroidered Shaft",900,"Ostrich","cognac-scale-boots-with-gold-embroidered-shafts"],
  ["Buffalo Vamp with Calf Shaft",800,"Buffalo"],
  ["Ostrich Vamp with Calf Shaft",900,"Ostrich","charcoal-ostrich-boots-with-textured-pull-tabs"],
  ["Women's Crocodile Vamp with Cowhide Shaft",1500,"Crocodile"],
  ["Black Crocodile with Lion Mane Shaft",1500,"Crocodile"]
]
const copy = [
  [
    "Custom Buffalo Cowboy Boots",
    "Choose the toe and heel for your custom buffalo cowboy boots. Brown buffalo leather pairs with a black top, raised scrollwork and brown pull straps.",
    "Brown buffalo cowboy boot with black scrollwork and brown pull straps"
  ],
  [
    "Custom Crocodile Cowboy Boots",
    "Customize these brown Moreletii crocodile cowboy boots with your choice of toe and heel. Black leather with raised scrollwork frames the glossy scales.",
    "Brown crocodile cowboy boots with black tops and raised detailing"
  ],
  [
    "Women's Crocodile Cowboy Boots",
    "These brown crocodile cowgirl boots pair Moreletii leather with a western heel. Curved stitching runs up the calf leather in a lighter shade of brown.",
    "Women's brown crocodile boots with stitched calf leather and western heels"
  ],
  [
    "Rattlesnake Cowboy Boots",
    "A line of dark diamonds runs from the toe to the top of these rattlesnake cowboy boots. Brown calf leather along the sides frames the natural snakeskin pattern.",
    "Rattlesnake cowboy boot with a diamond pattern and brown leather sides"
  ],
  [
    "Crocodile Belly Cowboy Boots",
    "Broad, glossy scales give these brown crocodile cowboy boots their distinctive look. Moreletii belly leather pairs with smooth calf leather and a western heel.",
    "Brown crocodile belly cowboy boots shown from the front and back with spurs"
  ],
  [
    "Roughout Crocodile Cowboy Boots",
    "These tan crocodile cowboy boots have a matte finish. Wide bands of texture across the toe give way to sweeping Lion Mane embroidery above the ankle.",
    "Tan roughout crocodile boots with tonal Lion Mane embroidery"
  ],
  [
    "Embroidered Ostrich Cowboy Boots",
    "Golden tan ostrich leather gives these cowboy boots a distinctive dotted texture. The same warm tones run through the Lion Mane embroidery on the dark leather above.",
    "Golden tan ostrich boots with dark tops and gold embroidery"
  ],
  [
    "Alligator Cowboy Boots",
    "Large scales run from toe to top on these brown alligator boots. For custom alligator boots, choose a toe shape and heel and request a quote.",
    "Brown alligator cowboy boots with large scales from the toes to the tops"
  ],
  [
    "Lizard Cowboy Boots",
    "Fine rows of scales give these dark brown lizard boots a subtle sheen. Gold Lion Mane embroidery stands out against the black leather above the ankle.",
    "Dark brown lizard cowboy boots with golden embroidery on black leather"
  ],
  [
    "Ostrich Leg Cowboy Boots",
    "Ostrich leg leather forms broad, glossy bands down the front of these brown cowboy boots. Copper and gold Lion Mane embroidery picks up the warm color of the leather.",
    "Brown ostrich leg boots with large center scales and gold embroidery"
  ],
  [
    "Classic Buffalo Leather Cowboy Boots",
    "These brown buffalo cowboy boots pair a textured foot with smooth calf leather. A narrow line of contrasting trim follows the side of the boot from the top to the ankle.",
    "Brown buffalo leather boots with plain calf leather tops, shown with spurs"
  ],
  [
    "Gray Ostrich Cowboy Boots",
    "The raised quill pattern stands out against smoky gray ostrich leather. These cowboy boots pair that texture with a simple dark calf leather top and subtle trim.",
    "Gray ostrich boots with a raised quill pattern and dark calf leather tops"
  ],
  [
    "Women's Crocodile & Cowhide Cowboy Boots",
    "These women's crocodile cowboy boots pair pale scales with bold patches of brown and white cowhide. A narrow strip of brown trim traces the edge of the toe.",
    "Women's light crocodile cowboy boot with brown and white cowhide"
  ],
  [
    "Black Crocodile Cowboy Boots",
    "Glossy black crocodile leather gives these cowboy boots a polished look. The gold lines of the Lion Mane design stand out against the black leather up the leg.",
    "Black crocodile boots with a gold Lion Mane design"
  ]
]
// Preserve existing URLs, photo IDs, order references and bookmarks.
export const products=listings.map(([details,price,group,file],i)=>{
  const slug=String(details).toLowerCase().replaceAll("'","").replace(/[^a-z]+/g,"-")
  const [name,description,alt]=copy[i]
  const department=[3,13].includes(i+1)?"Women":"Men"
  return {number:i+1,name,price:Number(price),group,slug,image:'vittorio-'+(file||slug)+'.webp',
    description,details,department,alt,active:true,direct:false,stock:0}
})

// Only replace the original template values. Keep owner changes, extra products and inventory.
export function refreshCopy(catalog,defaults){
 if(catalog.copyEdition>=2)return
 const prior=[["Two-Tone Buffalo Cowboy Boots", "Deep brown buffalo leather meets a black top with raised scrolls. The brown pull straps match the leather at the toe."], ["Two-Tone Crocodile Cowboy Boots", "Glossy brown Moreletii crocodile catches the light across the toe. Raised curves in the black leather above it echo the shape of the scales on these two-tone cowboy boots."]]
 for(const p of catalog.products){
  const seed=defaults.find(x=>x.slug===p.slug)
  if(!seed)continue
  const initial=prior[seed.number-1]
  if(initial){
   if(p.name===initial[0])p.name=seed.name
   if(p.description===initial[1])p.description=seed.description
   if(p.title===initial[0]||p.title===initial[0]+' | Vittorio')p.title=seed.name+' | Vittorio'
  }
  if(catalog.copyEdition===1)continue
  const previous='Vittorio No. '+String(seed.number).padStart(2,'0')+' · '+seed.details+'. Contact the workshop to confirm sizing and availability.'
  if(p.name===seed.details)p.name=seed.name
  if(p.description===previous)p.description=seed.description
  p.department??=seed.department
  p.details??=seed.details
  const asset=catalog.media?.find(m=>m.id===seed.image)
  if(asset?.alt==='Vittorio cowboy boots — '+seed.details)asset.alt=seed.alt
 }
 catalog.copyEdition=2
}

export const departments={
 'mens-cowboy-boots':{filter:'Men',name:"Men's Cowboy Boots",description:"Explore men's cowboy boots in alligator, ostrich, crocodile and more. Compare the leathers, then request your preferred toe shape, heel and fit."},
 'womens-cowboy-boots':{filter:'Women',name:"Women's Cowboy Boots",description:"Shop women's crocodile cowboy boots. Compare brown leather and a western heel with the bold brown and white pattern of cowhide, or design your own pair."}
}

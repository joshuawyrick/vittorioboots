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
export const products=listings.map(([name,price,group,file],i)=>{
  const slug=String(name).toLowerCase().replaceAll("'","").replace(/[^a-z]+/g,"-")
  return {number:i+1,name,price:Number(price),group,slug,image:'vittorio-'+(file||slug)+'.webp',
    description:'Vittorio No. '+String(i+1).padStart(2,'0')+' · '+name+'. Contact the workshop to confirm sizing and availability.',
    active:true,direct:false,stock:0}
})

export const wishes = [
  ['Mi planchita','Alisadora Siegen SG-3540 morada.','Para que mi pelito siempre esté lindo y arregladito','iron'],
  ['Mis botitas','Botas.','Porque unas botitas lindas siempre hacen falta','boots'],
  ['Shorts','Shorts de Ripley.','Para disfrutar el verano cómoda y bonita','shorts'],
  ['Mi mantita de Minnie','Manta de Minnie Mouse.','Para estar calentita y acompañada de mi Minnie favorita','blanket'],
  ['Cariño','Cariño.','Porque el cariño también es un regalo, y uno de los más importantes','heart'],
];

export function giftNote(index) {
  const [title,product,message,id] = wishes[index];
  return `<svg class="gift-art" aria-hidden="true" viewBox="0 0 180 115"><use href="./assets/images/wishes.svg#${id}"/></svg><h2 id="wish-title">${title}</h2>${id==='heart'?'':`<strong>${product}</strong>`}<p>${message}</p>`;
}

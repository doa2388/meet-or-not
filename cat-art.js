// Character imagery: coat and iris are independent.
export function catImage(coat,eye){return `<span class="cat-sprite" data-coat="${coat}" data-eye="${eye}"><img draggable="false" src="./assets/characters/cats/${coat}.png" alt=""><img draggable="false" class="cat-iris" src="./assets/characters/cats/${coat}-iris.png" alt=""></span>`}

import { uid } from './id.js';

const r = (name, servings, ingredients, steps) => ({
  id: uid(),
  name,
  servings,
  ingredients: ingredients.map(([n, qty, unit, aisle]) => ({ name: n, qty, unit, aisle })),
  steps,
});

export function sampleRecipes() {
  return [
    r('Pâtes bolognaise', 4, [
      ['Spaghetti', 400, 'g', 'Épicerie'],
      ['Bœuf haché', 500, 'g', 'Boucherie & poissonnerie'],
      ['Oignon', 1, '', 'Fruits & légumes'],
      ['Carotte', 1, '', 'Fruits & légumes'],
      ['Ail', 2, 'gousse', 'Fruits & légumes'],
      ['Coulis de tomate', 500, 'g', 'Épicerie'],
      ['Huile d’olive', 2, 'c. à soupe', 'Épicerie'],
      ['Parmesan', 50, 'g', 'Frais'],
    ], [
      'Émincer l’oignon, la carotte et l’ail, les faire revenir dans l’huile.',
      'Ajouter le bœuf haché et le faire dorer.',
      'Verser le coulis, saler, poivrer et laisser mijoter 30 min.',
      'Cuire les pâtes, servir avec la sauce et le parmesan.',
    ]),
    r('Curry de lentilles corail', 4, [
      ['Lentilles corail', 300, 'g', 'Épicerie'],
      ['Lait de coco', 400, 'ml', 'Épicerie'],
      ['Tomates concassées', 1, 'boîte', 'Épicerie'],
      ['Oignon', 1, '', 'Fruits & légumes'],
      ['Ail', 2, 'gousse', 'Fruits & légumes'],
      ['Curry en poudre', 2, 'c. à soupe', 'Épicerie'],
      ['Riz basmati', 300, 'g', 'Épicerie'],
      ['Coriandre', 1, 'botte', 'Fruits & légumes'],
    ], [
      'Faire revenir l’oignon et l’ail avec le curry.',
      'Ajouter les lentilles rincées, les tomates et le lait de coco.',
      'Laisser cuire 20 min en remuant.',
      'Servir avec le riz et la coriandre ciselée.',
    ]),
    r('Quiche lorraine', 6, [
      ['Pâte brisée', 1, '', 'Frais'],
      ['Lardons', 200, 'g', 'Frais'],
      ['Œufs', 3, '', 'Frais'],
      ['Crème fraîche', 20, 'cl', 'Frais'],
      ['Lait', 20, 'cl', 'Frais'],
      ['Gruyère râpé', 100, 'g', 'Frais'],
      ['Salade verte', 1, '', 'Fruits & légumes'],
    ], [
      'Préchauffer le four à 180 °C et étaler la pâte dans un moule.',
      'Faire dorer les lardons à la poêle.',
      'Battre œufs, crème et lait, ajouter lardons et gruyère.',
      'Verser sur la pâte et cuire 35 min. Servir avec la salade.',
    ]),
    r('Salade de poulet & avocat', 2, [
      ['Blanc de poulet', 300, 'g', 'Boucherie & poissonnerie'],
      ['Avocat', 1, '', 'Fruits & légumes'],
      ['Tomates cerises', 250, 'g', 'Fruits & légumes'],
      ['Salade verte', 1, '', 'Fruits & légumes'],
      ['Maïs', 1, 'boîte', 'Épicerie'],
      ['Huile d’olive', 2, 'c. à soupe', 'Épicerie'],
      ['Citron', 1, '', 'Fruits & légumes'],
    ], [
      'Cuire le poulet à la poêle puis le couper en lamelles.',
      'Couper l’avocat et les tomates, égoutter le maïs.',
      'Mélanger avec la salade, assaisonner d’huile et de jus de citron.',
    ]),
  ];
}

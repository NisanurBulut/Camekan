import {Basket} from './basket.model';

describe('Basket', () => {

it('starts with an empty basket', () => {

  const basket = new Basket();
  expect(basket.items).toEqual([]);
  });

it('generates a unique id for each basket', () => {
  const basket1 = new Basket();
  const basket2 = new Basket();
  expect(basket1.id).not.toEqual(basket2.id);
  })

});
